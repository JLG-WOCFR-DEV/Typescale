import type { PathCommand } from 'fontkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    ATELIER_BACKUP_FORMAT,
    ATELIER_BACKUP_PURPOSE,
    ATELIER_BACKUP_SCHEMA_VERSION,
    BackupAbortedError,
    compareBackupWithCurrent,
    createAtelierBackup,
    parseAndVerifyAtelierBackup,
    prepareVerifiedAtelierBackup,
    sanitizeAssetFileName,
    serializeAtelierBackup,
    type AtelierBackup,
} from './atelier-backup';
import { BACKUP_LIMITS, MAX_TEXT_IMPORT_BYTES } from './import-limits';
import { LEARNING_KEY, resetLearningProgressForTests } from './learning-progress';
import { saveProjectFont } from './project-assets';
import {
    createProject,
    createProjectRevision,
    getWorkspaceSnapshot,
    patchActiveProject,
    setActiveProject,
    setProjectSetting,
    WORKSPACE_KEY,
} from './project-workspace';
import { setReadingPreference } from './reading-preference';
import { saveSessionPlace } from './session-place';
import type { TdGlyph } from './td-outline';
import { setThemeMode } from './theme-preference';

function syntheticGlyph(char: string, curves = 3): TdGlyph {
    const commands: PathCommand[] = [{ command: 'moveTo', args: [40, 0] }];
    for (let i = 0; i < curves; i++) {
        commands.push({
            command: 'bezierCurveTo',
            args: [80 + i * 20, 100, 120 + i * 20, 500, 160 + i * 20, 620],
        });
    }
    commands.push({ command: 'closePath', args: [] });
    return { char, advance: 520, commands, source: 'figma' };
}

afterEach(() => {
    vi.restoreAllMocks();
    setThemeMode('system');
});

describe('atelier pedagogical full backup (0.2)', () => {
    it('keeps homonymous projects, revisions, accented observations, progress, preferences, and session distinct', async () => {
        const first = createProject('garamond', 'Garamond TD')!;
        patchActiveProject('garamond', { glyphs: [syntheticGlyph('n', 3)] });
        setProjectSetting('garamond', 'specimen.note', 'Ébauche n°1 — cœur et çà et là');
        const rev1 = createProjectRevision(first.id, 'Jalon 1 — é')!;
        patchActiveProject('garamond', {
            glyphs: [syntheticGlyph('n', 4), syntheticGlyph('o', 3)],
        });
        const rev2 = createProjectRevision(first.id, 'Jalon 2 — œ')!;

        const second = createProject('garamond', 'Garamond TD')!;
        setActiveProject('garamond', second.id);
        patchActiveProject('garamond', {
            glyphs: [syntheticGlyph('a', 5)],
            bold: [syntheticGlyph('a', 5)],
        });
        setProjectSetting('garamond', 'fonte.evidence', 'Seconde piste — œil plus ouvert');

        localStorage.setItem(
            LEARNING_KEY,
            JSON.stringify({ version: 1, completed: ['specimen', 'fonte'] })
        );
        resetLearningProgressForTests();
        setReadingPreference('comfort');
        setThemeMode('dark');
        saveSessionPlace({ room: 'fonte', faceId: 'garamond' });

        const prepared = await prepareVerifiedAtelierBackup({
            now: new Date('2026-12-26T02:30:00.000Z'),
        });

        expect(prepared.fileName).toBe('atelier-sauvegarde-2026-12-26.json');
        expect(prepared.backup.format).toBe(ATELIER_BACKUP_FORMAT);
        expect(prepared.backup.schemaVersion).toBe(ATELIER_BACKUP_SCHEMA_VERSION);
        expect(prepared.backup.purpose).toBe(ATELIER_BACKUP_PURPOSE);
        expect(prepared.backup.manifest.distinctFromSubmissionDossier).toBe(true);
        expect(prepared.comparison.matches).toBe(true);
        expect(prepared.verification.ok).toBe(true);

        const parsed = prepared.verification.backup;
        expect(parsed.workspace.projects).toHaveLength(2);
        expect(parsed.workspace.activeByFace.garamond).toBe(second.id);

        const gotFirst = parsed.workspace.projects.find(p => p.id === first.id)!;
        const gotSecond = parsed.workspace.projects.find(p => p.id === second.id)!;
        expect(gotFirst.familyName).toBe('Garamond TD');
        expect(gotSecond.familyName).toBe('Garamond TD');
        expect(gotFirst.settings['specimen.note']).toBe('Ébauche n°1 — cœur et çà et là');
        expect(gotSecond.settings['fonte.evidence']).toBe('Seconde piste — œil plus ouvert');
        expect(gotFirst.revisions.map(r => r.id)).toEqual([rev2.id, rev1.id]);
        expect(gotFirst.revisions.map(r => r.label)).toEqual(['Jalon 2 — œ', 'Jalon 1 — é']);
        expect(gotSecond.bold).toHaveLength(1);

        expect(parsed.learning.completed.sort()).toEqual(['fonte', 'specimen']);
        expect(parsed.preferences).toEqual({
            readingMode: 'comfort',
            themeMode: 'dark',
            locale: null,
        });
        expect(parsed.session.place).toEqual({ room: 'fonte', faceId: 'garamond' });
        expect(prepared.verification.metrics.counts.observations).toBe(2);
    });

    it('captures unsaved in-memory edits when localStorage throws QuotaExceededError', async () => {
        const project = createProject('garamond', 'Projet durable')!;
        patchActiveProject('garamond', { glyphs: [syntheticGlyph('n', 2)] });

        vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
            throw new DOMException('QuotaExceededError', 'QuotaExceededError');
        });

        patchActiveProject('garamond', { familyName: 'Projet en mémoire avec accents éàü' });
        setProjectSetting('garamond', 'fonte.note', 'Note mémoire non écrite sur disque');
        expect(getWorkspaceSnapshot().storageStatus).toBe('memory');

        const prepared = await prepareVerifiedAtelierBackup();
        expect(prepared.backup.manifest.storageModeAtExport).toBe('memory');
        expect(prepared.backup.manifest.includesInMemoryChanges).toBe(true);
        expect(prepared.verification.warnings).toContain('includes-in-memory-changes');
        expect(prepared.comparison.matches).toBe(true);

        const got = prepared.verification.backup.workspace.projects.find(p => p.id === project.id)!;
        expect(got.familyName).toBe('Projet en mémoire avec accents éàü');
        expect(got.settings['fonte.note']).toBe('Note mémoire non écrite sur disque');
    });

    it('excludes binary proof fonts, sanitizes private paths, and rejects leaked paths or binaries', async () => {
        const project = createProject('garamond', 'Avec épreuve')!;
        const fakeFile = new File([new Uint8Array([0, 1, 2, 3])], 'MonEpreuve.otf', {
            type: 'font/otf',
        });
        await saveProjectFont(project.id, fakeFile, new Uint8Array([0, 1, 2, 3]).buffer);

        expect(sanitizeAssetFileName('/Users/alice/Private/Fonts/Garamond.otf')).toBe(
            'Garamond.otf'
        );
        expect(sanitizeAssetFileName('C:\\Users\\bob\\Secret\\Proof.ttf')).toBe('Proof.ttf');

        const prepared = await prepareVerifiedAtelierBackup();
        const proofAsset = prepared.backup.excludedAssets.find(a => a.kind === 'proof-font');
        expect(proofAsset).toMatchObject({
            kind: 'proof-font',
            reason: 'binary-excluded',
            reattachHint: 'proof-room-upload',
            projectId: project.id,
            fileName: 'MonEpreuve.otf',
        });
        expect(prepared.json).not.toContain('ArrayBuffer');

        // Tamper: inject private path and binary payload -> verifier must reject.
        const withPath: AtelierBackup = structuredClone(prepared.backup);
        withPath.excludedAssets.push({
            kind: 'reference-font',
            reason: 'binary-excluded',
            reattachHint: 'reference-fonts-dialog',
            fileName: '/Users/alice/secret.otf',
        });
        const pathCheck = parseAndVerifyAtelierBackup(JSON.stringify(withPath));
        expect(pathCheck).toMatchObject({ ok: false, error: { code: 'invalid-structure' } });

        const withBinary = structuredClone(prepared.backup) as Record<string, unknown>;
        (withBinary.excludedAssets as Array<Record<string, unknown>>)[0].base64 = 'AAAA';
        const binaryCheck = parseAndVerifyAtelierBackup(JSON.stringify(withBinary));
        expect(binaryCheck).toMatchObject({ ok: false, error: { code: 'invalid-structure' } });
    });

    it('verifies a global backup exceeding the legacy 8 MiB single-project threshold without mutating storage', async () => {
        createProject('garamond', 'Base locale');
        const beforeRaw = localStorage.getItem(WORKSPACE_KEY);
        const base = await createAtelierBackup({ includeProofFontMetadata: false });

        // Build a valid 2-project backup > 8 MiB UTF-8 (~9.1 MiB) using valid settings & glyphs.
        const bigText = 'é'.repeat(28_000); // 56,000 UTF-8 bytes (< 60,000 maxTextSettingBytes)
        const bigSettings: Record<string, string> = {};
        for (let i = 0; i < 82; i++) {
            bigSettings[`note.${i}`] = bigText;
        }
        const makeBigProject = (id: string, faceId: string, name: string) => ({
            id,
            faceId,
            familyName: name,
            createdAt: 1_700_000_000_000,
            updatedAt: 1_700_000_000_100,
            glyphs: [syntheticGlyph('n', 5)],
            bold: [syntheticGlyph('n', 5)],
            settings: { ...bigSettings },
            revisions: [],
        });

        const largeBackup: AtelierBackup = {
            ...base,
            workspace: {
                version: 1,
                activeByFace: {
                    garamond: 'project-big-1',
                    didot: 'project-big-2',
                },
                projects: [
                    makeBigProject('project-big-1', 'garamond', 'Grand Projet 1'),
                    makeBigProject('project-big-2', 'didot', 'Grand Projet 2'),
                ],
            },
        };

        const { json, utf8Bytes } = serializeAtelierBackup(largeBackup);
        expect(utf8Bytes).toBeGreaterThan(MAX_TEXT_IMPORT_BYTES);
        expect(utf8Bytes).toBeLessThan(BACKUP_LIMITS.maxBackupBytes);

        const result = parseAndVerifyAtelierBackup(json);
        expect(result.ok).toBe(true);
        if (!result.ok) throw new Error('Expected valid large backup');
        expect(result.metrics.utf8Bytes).toBe(utf8Bytes);
        expect(result.metrics.exceedsLegacyProjectLimit).toBe(true);
        expect(result.warnings).toContain('exceeds-legacy-project-limit');
        expect(result.backup.workspace.projects).toHaveLength(2);
        expect(compareBackupWithCurrent(result.backup, largeBackup).matches).toBe(true);

        // Read-only verifier never writes to localStorage.
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(beforeRaw);
    });

    it('rejects truncated archives, wrong formats, future versions, oversized payloads, and honours cancellation', async () => {
        createProject('garamond', 'Test erreurs');
        const beforeRaw = localStorage.getItem(WORKSPACE_KEY);
        const prepared = await prepareVerifiedAtelierBackup();

        // 1. Truncated archive
        const truncated = prepared.json.slice(0, Math.floor(prepared.json.length / 2));
        expect(parseAndVerifyAtelierBackup(truncated)).toMatchObject({
            ok: false,
            error: { code: 'truncated-json' },
        });

        // 2. Wrong formats (single project & 5.8 production dossier)
        expect(
            parseAndVerifyAtelierBackup(
                JSON.stringify({ format: 'atelier-project-v1', sourceFaceId: 'garamond' })
            )
        ).toMatchObject({
            ok: false,
            error: { code: 'wrong-format', foundFormat: 'atelier-project-v1' },
        });

        expect(
            parseAndVerifyAtelierBackup(
                JSON.stringify({ format: 'atelier-production-dossier-v1', family: 'Test' })
            )
        ).toMatchObject({
            ok: false,
            error: { code: 'wrong-format', foundFormat: 'atelier-production-dossier-v1' },
        });

        // 3. Future schema version
        const futureBackup = { ...prepared.backup, schemaVersion: 99 };
        expect(parseAndVerifyAtelierBackup(JSON.stringify(futureBackup))).toMatchObject({
            ok: false,
            error: { code: 'unsupported-version', foundVersion: 99 },
        });

        // 4. Broken activeByFace relation
        const brokenRelation = structuredClone(prepared.backup);
        brokenRelation.workspace.activeByFace.garamond = 'project-inexistant';
        expect(parseAndVerifyAtelierBackup(JSON.stringify(brokenRelation))).toMatchObject({
            ok: false,
            error: { code: 'invalid-structure' },
        });

        // 5. Oversized payload (byte check before JSON.parse)
        const tooBig = new Uint8Array(BACKUP_LIMITS.maxBackupBytes + 1);
        expect(parseAndVerifyAtelierBackup(tooBig)).toMatchObject({
            ok: false,
            error: { code: 'too-large' },
        });

        // 6. Cancellation via AbortSignal
        const controller = new AbortController();
        controller.abort();
        await expect(
            prepareVerifiedAtelierBackup({ signal: controller.signal })
        ).rejects.toBeInstanceOf(BackupAbortedError);
        expect(
            parseAndVerifyAtelierBackup(prepared.json, {
                signal: controller.signal,
            })
        ).toMatchObject({
            ok: false,
            error: { code: 'aborted' },
        });

        // Storage stayed untouched throughout all checks.
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(beforeRaw);
    });
});
