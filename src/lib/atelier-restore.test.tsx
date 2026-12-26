import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bootstrap } from '../bootstrap';
import { BackupDialog } from '../components/BackupDialog';
import { readLocalePreference, writeLocalePreference } from '../i18n/locale';
import { installFakeIndexedDb, type FakeIndexedDbController } from '../test/indexeddb-mock';
import { prepareVerifiedAtelierBackup } from './atelier-backup';
import {
    executeAtelierRestore,
    previewAtelierRestore,
    recoverInterruptedRestore,
    RESTORE_JOURNAL_KEY,
    rollbackToSafetyBackup,
} from './atelier-restore';
import {
    getLearningSnapshot,
    replaceLearningCompletedRooms,
    resetLearningProgressForTests,
} from './learning-progress';
import {
    createProject,
    createProjectRevision,
    flushWorkspaceWrites,
    getWorkspaceSnapshot,
    hydrateWorkspace,
    MAX_PROJECTS,
    patchActiveProject,
    resetWorkspaceStoreForTests,
    setProjectSetting,
    setWorkspaceStorageAdapter,
} from './project-workspace';
import {
    getReadingPreferenceSnapshot,
    resetReadingPreferenceForTests,
    setReadingPreference,
} from './reading-preference';
import * as referenceFonts from './reference-fonts';
import { readSessionPlace, saveSessionPlace } from './session-place';
import { getThemeMode, setThemeMode } from './theme-preference';
import { createIndexedDbWorkspaceAdapter, type LegacyWorkspaceReader } from './workspace-storage';
import { downloadBlob } from './zip-store';

vi.mock('./zip-store', () => ({ downloadBlob: vi.fn() }));

const emptyLegacyReader: LegacyWorkspaceReader = {
    readLegacyWorkspaceRaw: () => null,
    parseWorkspace: () => null,
    recoverWorkspace: () => ({ version: 1, activeByFace: {}, projects: [] }),
    readSavedRecovery: () => null,
    backupRecovery: () => false,
    readAllLegacyFaces: () => ({ projects: [], recovered: false }),
    readLegacyFace: () => ({ project: null, recovered: false }),
    serializeLegacyWorkspace: w => JSON.stringify(w),
    writeLegacyWorkspaceRaw: () => true,
};

async function createSampleBackupJson() {
    const project = createProject('garamond', 'Garamond Restauré')!;
    patchActiveProject('garamond', {
        glyphs: [
            {
                char: 'é',
                advance: 520,
                source: 'construction',
                commands: [
                    { command: 'moveTo', args: [40, 0] },
                    { command: 'lineTo', args: [460, 0] },
                    { command: 'lineTo', args: [250, 700] },
                    { command: 'closePath', args: [] },
                ],
            },
        ],
        bold: [
            {
                char: 'é',
                advance: 560,
                source: 'construction',
                commands: [
                    { command: 'moveTo', args: [30, 0] },
                    { command: 'lineTo', args: [500, 0] },
                    { command: 'lineTo', args: [265, 700] },
                    { command: 'closePath', args: [] },
                ],
            },
        ],
    });
    setProjectSetting('garamond', 'fonte.note', 'Observation accentuée : éàœ — « test »');
    createProjectRevision(project.id, 'Jalon initial é');
    replaceLearningCompletedRooms(['specimen', 'fonte']);
    setReadingPreference('comfort');
    setThemeMode('dark');
    writeLocalePreference(localStorage, 'en');
    saveSessionPlace({ room: 'fonte', faceId: 'garamond' });

    const prepared = await prepareVerifiedAtelierBackup({ includeProofFontMetadata: false });
    return {
        json: prepared.json,
        sourceProjectId: project.id,
        sourceRevisionId: prepared.backup.workspace.projects[0].revisions[0].id,
    };
}

let activeFakeIdb: FakeIndexedDbController | null = null;

function resetAllLocalState() {
    activeFakeIdb?.uninstall();
    activeFakeIdb = null;
    localStorage.clear();
    resetWorkspaceStoreForTests();
    resetLearningProgressForTests();
    resetReadingPreferenceForTests();
    setReadingPreference('standard');
    setThemeMode('light');
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(downloadBlob).mockClear();
    resetAllLocalState();
});

describe('Atelier restore engine and crash recovery (0.5)', () => {
    it('restores a verified 0.2 backup into a fresh IndexedDB workspace with remapped IDs and full concordance', async () => {
        const sample = await createSampleBackupJson();

        // Simulate a completely fresh browser with IndexedDB storage
        resetAllLocalState();
        activeFakeIdb = installFakeIndexedDb();
        const adapter = createIndexedDbWorkspaceAdapter(emptyLegacyReader, {
            dbName: 'atelier-restore-fresh-test',
        });
        setWorkspaceStorageAdapter(adapter);
        await hydrateWorkspace();

        const preview = previewAtelierRestore(sample.json);
        if (!preview.ok) throw new Error(`Expected valid preview: ${preview.error.detail}`);
        expect(preview.counts.additions).toBe(1);
        expect(preview.counts.duplicates).toBe(0);
        expect(preview.counts.collisions).toBe(0);
        expect(preview.requiresCollisionChoice).toBe(false);
        expect(preview.recommendedMode).toBe('add-as-copies');

        const result = await executeAtelierRestore(sample.json, { mode: 'add-as-copies' });
        if (!result.ok) throw new Error(`Expected restore success: ${result.reason}`);
        expect(result.addedCount).toBe(1);
        expect(result.skippedDuplicates).toBe(0);
        expect(result.remappedIds[sample.sourceProjectId]).toBeDefined();
        expect(result.remappedIds[sample.sourceProjectId]).not.toBe(sample.sourceProjectId);

        // Reload from IndexedDB to prove full persistence
        resetWorkspaceStoreForTests();
        const reloadAdapter = createIndexedDbWorkspaceAdapter(emptyLegacyReader, {
            dbName: 'atelier-restore-fresh-test',
        });
        setWorkspaceStorageAdapter(reloadAdapter);
        await hydrateWorkspace();

        const restored = getWorkspaceSnapshot().workspace;
        expect(restored.projects).toHaveLength(1);
        const restoredProject = restored.projects[0];
        expect(restoredProject.id).toBe(result.remappedIds[sample.sourceProjectId]);
        expect(restoredProject.id).not.toBe(sample.sourceProjectId);
        expect(restoredProject.revisions[0].id).not.toBe(sample.sourceRevisionId);
        expect(restored.activeByFace.garamond).toBe(restoredProject.id);
        expect(restoredProject.familyName).toBe('Garamond Restauré');
        expect(restoredProject.glyphs[0].char).toBe('é');
        expect(restoredProject.bold[0].advance).toBe(560);
        expect(restoredProject.settings['fonte.note']).toBe(
            'Observation accentuée : éàœ — « test »'
        );
        expect(restoredProject.revisions).toHaveLength(1);
        expect(restoredProject.revisions[0].label).toBe('Jalon initial é');

        expect([...getLearningSnapshot().completed].sort()).toEqual(['fonte', 'specimen']);
        expect(getReadingPreferenceSnapshot().mode).toBe('comfort');
        expect(getThemeMode()).toBe('dark');
        expect(readLocalePreference(localStorage)).toBe('en');
        expect(readSessionPlace()).toEqual({ room: 'fonte', faceId: 'garamond' });
        expect(localStorage.getItem(RESTORE_JOURNAL_KEY)).toBeNull();
    });

    it('preserves occupied workspace with add-as-copies, detects duplicates on second restore, and supports replace-all + safety rollback', async () => {
        const sample = await createSampleBackupJson();

        // Set up an occupied workspace with a different existing project & a default blank garamond project
        resetAllLocalState();
        const existing = createProject('didot', 'Didot Courant')!;
        setProjectSetting('didot', 'fonte.note', 'Travail existant protégé');
        const blankGaramond = createProject('garamond', 'Atelier TD')!;
        replaceLearningCompletedRooms(['echelle']);
        setReadingPreference('standard');
        setThemeMode('light');
        saveSessionPlace({ room: 'echelle', faceId: 'didot' });

        // 1. First restore into occupied workspace as copies: keeps existing projects AND activates restored copy
        const first = await executeAtelierRestore(sample.json, { mode: 'add-as-copies' });
        if (!first.ok) throw new Error(`Expected first restore ok: ${first.reason}`);
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(3);
        expect(getWorkspaceSnapshot().workspace.activeByFace.garamond).toBe(
            first.remappedIds[sample.sourceProjectId]
        );
        expect(getWorkspaceSnapshot().workspace.projects.some(p => p.id === blankGaramond.id)).toBe(
            true
        );
        expect([...getLearningSnapshot().completed].sort()).toEqual([
            'echelle',
            'fonte',
            'specimen',
        ]);

        // 2. Second restore of the SAME archive must detect exact duplicate and require collision choice
        const secondPreview = previewAtelierRestore(sample.json);
        if (!secondPreview.ok) throw new Error('Expected valid second preview');
        expect(secondPreview.counts.duplicates).toBe(1);
        expect(secondPreview.counts.additions).toBe(0);
        expect(secondPreview.requiresCollisionChoice).toBe(true);
        expect(secondPreview.recommendedMode).toBe('skip-duplicates');

        const skipped = await executeAtelierRestore(sample.json, { mode: 'skip-duplicates' });
        if (!skipped.ok) throw new Error(`Expected skip-duplicates ok: ${skipped.reason}`);
        expect(skipped.addedCount).toBe(0);
        expect(skipped.skippedDuplicates).toBe(1);
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(3);

        // 3. Explicit replace-all captures verifiable safety backup and allows exact rollback
        const replaced = await executeAtelierRestore(sample.json, { mode: 'replace-all' });
        if (!replaced.ok) throw new Error(`Expected replace-all ok: ${replaced.reason}`);
        expect(replaced.safetyBackup).not.toBeNull();
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(1);
        expect(getWorkspaceSnapshot().workspace.projects[0].familyName).toBe('Garamond Restauré');
        expect(getThemeMode()).toBe('dark');
        expect(readSessionPlace()).toEqual({ room: 'fonte', faceId: 'garamond' });

        const rolledBack = await rollbackToSafetyBackup(replaced.safetyBackup!);
        if (!rolledBack.ok) throw new Error(`Expected rollback ok: ${rolledBack.reason}`);
        const afterRollback = getWorkspaceSnapshot().workspace;
        expect(afterRollback.projects).toHaveLength(3);
        const restoredExisting = afterRollback.projects.find(p => p.id === existing.id);
        expect(restoredExisting?.familyName).toBe('Didot Courant');
        expect(restoredExisting?.settings['fonte.note']).toBe('Travail existant protégé');
        expect(getThemeMode()).toBe('light');
        expect(readSessionPlace()).toEqual({ room: 'echelle', faceId: 'didot' });
    });

    it('never reattaches a reference font on filename alone — requires exact SHA-256 contentHash', async () => {
        // Capture backup while a reference font with known SHA-256 is registered
        const expectedHash = 'a'.repeat(64);
        const differentHash = 'b'.repeat(64);

        vi.spyOn(referenceFonts, 'getReferenceSnapshot').mockReturnValue({
            revision: 1,
            loading: false,
            restoreError: false,
            fonts: [
                {
                    key: 'garamond',
                    faceId: 'garamond',
                    slot: 'regular',
                    name: 'EBGaramond-Regular.otf',
                    familyName: 'EB Garamond',
                    contentHash: expectedHash,
                    storage: 'local',
                    buffer: new ArrayBuffer(3),
                },
            ],
        });

        const sample = await createSampleBackupJson();

        // Now local browser has a DIFFERENT file that happens to share the exact same filename!
        vi.spyOn(referenceFonts, 'getReferenceSnapshot').mockReturnValue({
            revision: 2,
            loading: false,
            restoreError: false,
            fonts: [
                {
                    key: 'garamond',
                    faceId: 'garamond',
                    slot: 'regular',
                    name: 'EBGaramond-Regular.otf',
                    familyName: 'EB Garamond',
                    contentHash: differentHash,
                    storage: 'local',
                    buffer: new ArrayBuffer(3),
                },
            ],
        });

        const mismatchedPreview = previewAtelierRestore(sample.json);
        if (!mismatchedPreview.ok) throw new Error('Expected valid preview');
        const refAsset = mismatchedPreview.assets.find(a => a.asset.kind === 'reference-font');
        expect(refAsset?.status).toBe('missing-unmatched-name');
        expect(mismatchedPreview.counts.missingAssets).toBeGreaterThanOrEqual(1);

        // When exact SHA-256 matches, status becomes matched-by-hash
        vi.spyOn(referenceFonts, 'getReferenceSnapshot').mockReturnValue({
            revision: 3,
            loading: false,
            restoreError: false,
            fonts: [
                {
                    key: 'garamond',
                    faceId: 'garamond',
                    slot: 'regular',
                    name: 'Renamed-Same-Binary.otf',
                    familyName: 'EB Garamond',
                    contentHash: expectedHash,
                    storage: 'local',
                    buffer: new ArrayBuffer(3),
                },
            ],
        });
        const matchedPreview = previewAtelierRestore(sample.json);
        if (!matchedPreview.ok) throw new Error('Expected valid preview');
        const matchedAsset = matchedPreview.assets.find(a => a.asset.kind === 'reference-font');
        expect(matchedAsset?.status).toBe('matched-by-hash');
    });

    it('rejects unknown future versions, internal duplicates, capacity overflow, and abort with zero mutation', async () => {
        const sample = await createSampleBackupJson();
        resetAllLocalState();
        const guard = createProject('didot', 'Projet Témoin')!;
        replaceLearningCompletedRooms(['echelle']);

        // 1. Unknown future version
        const futureObj = JSON.parse(sample.json) as Record<string, unknown>;
        futureObj.schemaVersion = 99;
        const futureRes = await executeAtelierRestore(JSON.stringify(futureObj));
        expect(futureRes.ok).toBe(false);
        if (futureRes.ok) throw new Error('Expected failure');
        expect(futureRes.reason).toBe('invalid-backup');
        expect(getWorkspaceSnapshot().workspace.projects.map(p => p.id)).toEqual([guard.id]);

        // 2. Internal duplicate inside archive is surfaced in preview
        const dupObj = JSON.parse(sample.json) as {
            workspace: { projects: Array<Record<string, unknown>> };
        };
        const cloneProject = structuredClone(dupObj.workspace.projects[0]);
        cloneProject.id = 'project-internal-dup-2';
        dupObj.workspace.projects.push(cloneProject);
        const dupPreview = previewAtelierRestore(JSON.stringify(dupObj));
        if (!dupPreview.ok) throw new Error('Expected valid preview with internal duplicate');
        expect(dupPreview.counts.internalDuplicates).toBe(1);

        // 3. Cancellation via AbortSignal leaves workspace untouched
        const controller = new AbortController();
        controller.abort();
        const aborted = await executeAtelierRestore(sample.json, { signal: controller.signal });
        expect(aborted.ok).toBe(false);
        if (aborted.ok) throw new Error('Expected abort failure');
        expect(aborted.reason).toBe('aborted');
        expect(getWorkspaceSnapshot().workspace.projects.map(p => p.id)).toEqual([guard.id]);

        // 4. Capacity refusal (fill to MAX_PROJECTS)
        for (let i = 1; i < MAX_PROJECTS; i++) {
            createProject('didot', `Projet ${i}`);
        }
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(MAX_PROJECTS);
        const capRes = await executeAtelierRestore(sample.json, { mode: 'add-as-copies' });
        expect(capRes.ok).toBe(false);
        if (capRes.ok) throw new Error('Expected capacity failure');
        expect(capRes.reason).toBe('capacity');
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(MAX_PROJECTS);
        expect([...getLearningSnapshot().completed]).toEqual(['echelle']);
    });

    it('leaves previous workspace and learning 100% untouched on IndexedDB quota refusal', async () => {
        const sample = await createSampleBackupJson();
        resetAllLocalState();

        activeFakeIdb = installFakeIndexedDb();
        const adapter = createIndexedDbWorkspaceAdapter(emptyLegacyReader, {
            dbName: 'atelier-restore-quota-test',
        });
        setWorkspaceStorageAdapter(adapter);
        await hydrateWorkspace();

        const guard = createProject('didot', 'Didot Avant Quota')!;
        await flushWorkspaceWrites();
        replaceLearningCompletedRooms(['echelle']);

        // Force next IndexedDB transaction to fail with QuotaExceededError
        activeFakeIdb.failNextWriteWithQuota(true);

        const res = await executeAtelierRestore(sample.json, { mode: 'replace-all' });
        expect(res.ok).toBe(false);
        if (res.ok) throw new Error('Expected quota failure');
        expect(res.reason).toBe('quota');

        // Both in-memory snapshot and learning progress remain untouched!
        expect(getWorkspaceSnapshot().workspace.projects.map(p => p.id)).toEqual([guard.id]);
        expect(getWorkspaceSnapshot().workspace.projects[0].familyName).toBe('Didot Avant Quota');
        expect([...getLearningSnapshot().completed]).toEqual(['echelle']);
        expect(localStorage.getItem(RESTORE_JOURNAL_KEY)).toBeNull();
    });

    it('recovers cleanly from interruption after-prepare and after-workspace-commit (including via bootstrap)', async () => {
        const sample = await createSampleBackupJson();
        resetAllLocalState();
        const guard = createProject('didot', 'Didot Initial')!;
        replaceLearningCompletedRooms(['echelle']);

        // Case A: abrupt interruption after prepare (before workspace commit)
        const crashA = await executeAtelierRestore(sample.json, {
            mode: 'replace-all',
            onRestorePhase: phase => {
                if (phase === 'after-prepare') throw new Error('Simulated crash after prepare');
            },
        });
        expect(crashA.ok).toBe(false);
        expect(localStorage.getItem(RESTORE_JOURNAL_KEY)).not.toBeNull();
        expect(getWorkspaceSnapshot().workspace.projects.map(p => p.id)).toEqual([guard.id]);

        // Recovery discards the uncommitted journal with zero mutation
        expect(recoverInterruptedRestore()).toBe('discarded-preparing');
        expect(localStorage.getItem(RESTORE_JOURNAL_KEY)).toBeNull();
        expect(getWorkspaceSnapshot().workspace.projects.map(p => p.id)).toEqual([guard.id]);
        expect([...getLearningSnapshot().completed]).toEqual(['echelle']);

        // Case B: abrupt interruption AFTER workspace commit (before secondary stores applied)
        const crashB = await executeAtelierRestore(sample.json, {
            mode: 'replace-all',
            onRestorePhase: phase => {
                if (phase === 'after-workspace-commit') {
                    throw new Error('Simulated crash after workspace commit');
                }
            },
        });
        expect(crashB.ok).toBe(false);
        expect(localStorage.getItem(RESTORE_JOURNAL_KEY)).not.toBeNull();
        // Workspace already holds the new generation, while learning has not yet been updated
        expect(getWorkspaceSnapshot().workspace.projects[0].familyName).toBe('Garamond Restauré');
        expect([...getLearningSnapshot().completed]).toEqual(['echelle']);

        // Next app startup via bootstrap() automatically detects journal and completes secondary stores
        const root = document.createElement('div');
        const bootResult = await bootstrap({
            root,
            search: '',
            browserLanguages: ['fr'],
            storage: () => localStorage,
            previewEnabled: false,
            pseudoEnabled: false,
            initI18n: async () => {},
            hydrateWorkspace: async () => {},
            render: () => {},
        });
        expect(bootResult).toBe('app');
        expect(localStorage.getItem(RESTORE_JOURNAL_KEY)).toBeNull();
        expect([...getLearningSnapshot().completed].sort()).toEqual(['fonte', 'specimen']);
        expect(getThemeMode()).toBe('dark');
        expect(readSessionPlace()).toEqual({ room: 'fonte', faceId: 'garamond' });
    });

    it('drives restore preview, duplicate warning, and safety rollback inside BackupDialog', async () => {
        const sample = await createSampleBackupJson();
        resetAllLocalState();
        createProject('didot', 'Didot Local');

        const onClose = vi.fn();
        render(<BackupDialog onClose={onClose} />);
        await waitFor(() => {
            expect(
                screen.getByText(/Relecture sans écriture validée : conforme à l’état courant/i)
            ).toBeInTheDocument();
        });

        // 1. Upload backup -> preview shows 1 addition
        const input = screen.getByLabelText('Choisir un fichier (.json)') as HTMLInputElement;
        const file = new File([sample.json], 'atelier-sauvegarde-2026-12-26.json', {
            type: 'application/json',
        });
        fireEvent.change(input, { target: { files: [file] } });

        await waitFor(() => {
            expect(screen.getByText(/Ajouts : 1 · Doublons exacts : 0/i)).toBeInTheDocument();
        });

        // 2. Click restore -> workspace now has 2 projects + rollback button visible
        fireEvent.click(screen.getByRole('button', { name: 'Restaurer cette sauvegarde' }));
        await waitFor(() => {
            expect(
                screen.getByText(/Restauration terminée : 1 projet\(s\) restauré\(s\)/i)
            ).toBeInTheDocument();
        });
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(2);

        // 3. Re-compute preview shows duplicate warning automatically
        expect(screen.getByText(/Ajouts : 0 · Doublons exacts : 1/i)).toBeInTheDocument();
        expect(screen.getByText(/Certains projets existent déjà dans cet atelier/i)).toBeVisible();

        // 4. Click one-click rollback -> returns to the exact 1-project pre-restore state!
        fireEvent.click(screen.getByRole('button', { name: 'Revenir à l’état précédent' }));
        await waitFor(() => {
            expect(screen.getByText(/Retour arrière effectué/i)).toBeInTheDocument();
        });
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(1);
        expect(getWorkspaceSnapshot().workspace.projects[0].familyName).toBe('Didot Local');
    });
});
