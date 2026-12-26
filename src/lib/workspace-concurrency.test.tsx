import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PathCommand } from 'fontkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceNotice } from '../components/WorkspaceNotice';
import { installFakeIndexedDb, type FakeIndexedDbController } from '../test/indexeddb-mock';
import { prepareVerifiedAtelierBackup } from './atelier-backup';
import {
    WORKSPACE_KEY,
    createProject,
    flushPendingWorkspaceWrite,
    flushWorkspaceWrites,
    getActiveProject,
    getWorkspaceSnapshot,
    hydrateWorkspace,
    patchActiveProject,
    resetWorkspaceStoreForTests,
    resolveConflictKeepCopy,
    resolveConflictReload,
    setActiveProject,
    setProjectSetting,
    setWorkspaceStorageAdapter,
    type AtelierProject,
    type ProjectWorkspace,
} from './project-workspace';
import {
    inspectBrowserStoragePersistence,
    requestBrowserStoragePersistence,
} from './storage-persistence';
import type { TdGlyph } from './td-outline';
import {
    createIndexedDbWorkspaceAdapter,
    createMemoryWorkspaceAdapter,
    type LegacyWorkspaceReader,
} from './workspace-storage';

function glyph(char: string, x = 120): TdGlyph {
    const commands: PathCommand[] = [
        { command: 'moveTo', args: [40, 0] },
        { command: 'lineTo', args: [x, 500] },
        { command: 'closePath', args: [] },
    ];
    return { char, advance: 520, commands, source: 'figma' };
}

function makeLegacyReader(): LegacyWorkspaceReader {
    return {
        readLegacyWorkspaceRaw: () => localStorage.getItem(WORKSPACE_KEY),
        parseWorkspace: raw => {
            try {
                const v = JSON.parse(raw) as ProjectWorkspace;
                return v && v.version === 1 && Array.isArray(v.projects) ? v : null;
            } catch {
                return null;
            }
        },
        recoverWorkspace: () => ({ version: 1, projects: [], activeByFace: {} }),
        readSavedRecovery: () => null,
        backupRecovery: () => true,
        readAllLegacyFaces: () => ({ projects: [], recovered: false }),
        readLegacyFace: () => ({ project: null, recovered: false }),
        serializeLegacyWorkspace: w => JSON.stringify(w),
        writeLegacyWorkspaceRaw: () => true,
    };
}

let activeFakeIdb: FakeIndexedDbController | null = null;

afterEach(() => {
    activeFakeIdb?.uninstall();
    activeFakeIdb = null;
    resetWorkspaceStoreForTests();
    vi.restoreAllMocks();
});

describe('concurrent writes, drag coalescing, conflict resolution, and browser persistence (0.4)', () => {
    it('coalesces continuous drag events and flushes the final value immediately on room change', async () => {
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        const dbName = 'drag-coalesce-0-4';
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        await hydrateWorkspace();

        createProject('garamond', 'Drag Test');
        await flushWorkspaceWrites();
        idb.resetStats();

        // Simulate 20 rapid drag frames with a mergeKey
        for (let step = 1; step <= 20; step++) {
            patchActiveProject(
                'garamond',
                { glyphs: [glyph('n', 100 + step * 5)] },
                { mergeKey: 'glyph:n:drag' }
            );
        }
        // Still coalescing inside the drag window: 0 IndexedDB writes started yet
        expect(getWorkspaceSnapshot().storageStatus).toBe('saving');
        expect(idb.stats.readwriteTransactions).toBe(0);

        // User switches rooms immediately -> flushPendingWorkspaceWrite commits the 20th value!
        flushPendingWorkspaceWrite();
        await flushWorkspaceWrites();

        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');
        expect(idb.stats.putsByStore.projects).toBe(1);

        // Reload confirms the exact 20th drag coordinate survived
        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        await hydrateWorkspace();
        const reloaded = getActiveProject('garamond')!;
        expect(reloaded.glyphs[0].commands[1].args[0]).toBe(200);
    });

    it('preserves independent edits from two tabs on two different projects without conflict', async () => {
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        const dbName = 'two-projects-0-4';
        const adapterA = createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName });
        const adapterB = createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName });

        setWorkspaceStorageAdapter(adapterA);
        await hydrateWorkspace();
        const projA = createProject('garamond', 'Projet Garamond')!;
        const projB = createProject('didot', 'Projet Didot')!;
        await flushWorkspaceWrites();

        // Tab B independently updates Project B in IndexedDB
        const loadedB = await adapterB.load();
        const updatedB: AtelierProject = {
            ...loadedB.workspace.projects.find(p => p.id === projB.id)!,
            familyName: 'Projet Didot (Onglet B)',
            updatedAt: Date.now(),
        };
        const writeB = await adapterB.writeBatch(
            {
                ...loadedB.workspace,
                projects: loadedB.workspace.projects.map(p => (p.id === projB.id ? updatedB : p)),
            },
            {
                upsertProjects: [updatedB],
                deleteProjectIds: [],
                activeByFace: loadedB.workspace.activeByFace,
                changedFaces: [],
                baseVersions: { [projB.id]: loadedB.projectVersions[projB.id] },
                sequence: 1,
                revision: loadedB.revision + 1,
            }
        );
        expect(writeB.ok).toBe(true);

        // Tab A concurrently updates Project A -> commits cleanly with ZERO conflict!
        patchActiveProject('garamond', { familyName: 'Projet Garamond (Onglet A)' });
        await flushWorkspaceWrites();
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');
        expect(getWorkspaceSnapshot().conflicts).toBeUndefined();

        // Fresh reload verifies BOTH tabs' independent edits persisted
        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        await hydrateWorkspace();
        const projects = getWorkspaceSnapshot().workspace.projects;
        expect(projects.find(p => p.id === projA.id)?.familyName).toBe(
            'Projet Garamond (Onglet A)'
        );
        expect(projects.find(p => p.id === projB.id)?.familyName).toBe('Projet Didot (Onglet B)');
    });

    it('blocks stale overwrites on the same project, protects local copy for backup, and supports compare / keep copy / reload', async () => {
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        const dbName = 'same-project-conflict-0-4';
        const adapterA = createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName });
        const adapterB = createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName });

        setWorkspaceStorageAdapter(adapterA);
        await hydrateWorkspace();
        const proj = createProject('garamond', 'Garamond Commun')!;
        patchActiveProject('garamond', { glyphs: [glyph('n', 120)] });
        await flushWorkspaceWrites();

        // Tab B commits a newer revision (v3) of the SAME project in IndexedDB
        const loadedB = await adapterB.load();
        const remoteProject: AtelierProject = {
            ...loadedB.workspace.projects.find(p => p.id === proj.id)!,
            familyName: 'Garamond Onglet B',
            glyphs: [glyph('n', 180), glyph('o', 150)],
            settings: { 'fonte.note': 'Travail de l’onglet B' },
            updatedAt: Date.now(),
        };
        const writeB = await adapterB.writeBatch(
            { ...loadedB.workspace, projects: [remoteProject] },
            {
                upsertProjects: [remoteProject],
                deleteProjectIds: [],
                activeByFace: loadedB.workspace.activeByFace,
                changedFaces: [],
                baseVersions: { [proj.id]: loadedB.projectVersions[proj.id] },
                sequence: 1,
                revision: loadedB.revision + 1,
            }
        );
        expect(writeB.ok).toBe(true);

        // Tab A (still on older baseVersion) edits the SAME project -> conflict detected atomically!
        patchActiveProject('garamond', {
            familyName: 'Garamond Onglet A',
            glyphs: [glyph('n', 220)],
        });
        setProjectSetting('garamond', 'fonte.note', 'Travail local onglet A');
        await flushWorkspaceWrites();

        const snap = getWorkspaceSnapshot();
        expect(snap.storageStatus).toBe('memory');
        expect(snap.conflicts).toHaveLength(1);
        expect(snap.conflicts![0].localProject.familyName).toBe('Garamond Onglet A');
        expect(snap.conflicts![0].remoteProject.familyName).toBe('Garamond Onglet B');

        // Verify IndexedDB STILL holds Tab B's newer version (no silent overwrite!)
        const onDisk = await adapterB.load();
        expect(onDisk.workspace.projects.find(p => p.id === proj.id)?.familyName).toBe(
            'Garamond Onglet B'
        );

        // During conflict / outage, the learner can extract their local in-memory copy via 0.2 backup!
        const backup = await prepareVerifiedAtelierBackup({ includeProofFontMetadata: false });
        expect(backup.backup.workspace.projects.find(p => p.id === proj.id)?.familyName).toBe(
            'Garamond Onglet A'
        );

        // Visible UI: WorkspaceNotice alerts + opens ConflictDialog -> click "Conserver mon essai en copie"
        render(<WorkspaceNotice />);
        expect(screen.getByText('Modifications concurrentes détectées')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Comparer' }));
        await waitFor(() => {
            expect(screen.getByText('Comparer deux versions divergentes')).toBeInTheDocument();
        });
        fireEvent.click(screen.getByRole('button', { name: 'Conserver mon essai en copie' }));
        await flushWorkspaceWrites();

        expect(getWorkspaceSnapshot().conflicts).toBeUndefined();
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');

        // Reload confirms BOTH Tab B's original AND Tab A's local copy exist durably!
        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        await hydrateWorkspace();
        const names = getWorkspaceSnapshot()
            .workspace.projects.map(p => p.familyName)
            .sort();
        expect(names).toEqual(['Garamond Onglet A (copie locale)', 'Garamond Onglet B']);
    });

    it('detects an older tab writing to legacy localStorage and supports reload resolution', async () => {
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        const dbName = 'legacy-tab-conflict-0-4';
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        await hydrateWorkspace();

        const proj = createProject('garamond', 'Version IDB')!;
        await flushWorkspaceWrites();

        // Simulate an older tab writing a diverging version to `atelier-workspace-v1`
        const legacyPayload: ProjectWorkspace = {
            version: 1,
            activeByFace: { garamond: proj.id },
            projects: [{ ...proj, familyName: 'Version Ancien Onglet', updatedAt: Date.now() }],
        };
        window.dispatchEvent(
            new StorageEvent('storage', {
                key: WORKSPACE_KEY,
                newValue: JSON.stringify(legacyPayload),
            })
        );

        const snap = getWorkspaceSnapshot();
        expect(snap.conflicts).toHaveLength(1);
        expect(snap.conflicts![0].source).toBe('legacy-storage');
        expect(snap.conflicts![0].remoteProject.familyName).toBe('Version Ancien Onglet');

        // Resolve via reload -> adopts the older tab's version cleanly and persists to IDB
        expect(resolveConflictReload(snap.conflicts![0].id)).toBe(true);
        await flushWorkspaceWrites();
        expect(getWorkspaceSnapshot().conflicts).toBeUndefined();
        expect(getActiveProject('garamond')?.familyName).toBe('Version Ancien Onglet');
    });

    it('enforces optimistic revision conflicts identically on the memory contract adapter', async () => {
        const mem = createMemoryWorkspaceAdapter();
        setWorkspaceStorageAdapter(mem);
        await hydrateWorkspace();

        const proj = createProject('garamond', 'Base Mémoire')!;
        setActiveProject('garamond', proj.id);

        // External write bumps project version silently (without notifying)
        mem.commitExternalProject({ ...proj, familyName: 'Externe v2' }, false);

        // Local stale write detects conflict instead of silently overwriting
        patchActiveProject('garamond', { familyName: 'Local Stale' });
        const snap = getWorkspaceSnapshot();
        expect(snap.storageStatus).toBe('memory');
        expect(snap.conflicts).toHaveLength(1);
        expect(snap.conflicts![0].remoteProject.familyName).toBe('Externe v2');

        const copy = resolveConflictKeepCopy(snap.conflicts![0].id);
        expect(copy?.familyName).toBe('Local Stale (copie locale)');
        expect(getWorkspaceSnapshot().conflicts).toBeUndefined();
    });

    it('requests browser persistence only on voluntary action and reports denial and low space honestly', async () => {
        const persisted = vi.fn(async () => false);
        const persist = vi.fn(async () => false);
        const estimate = vi.fn(async () => ({
            usage: 90 * 1024 * 1024,
            quota: 100 * 1024 * 1024,
        }));
        vi.stubGlobal('navigator', {
            ...navigator,
            storage: { persisted, persist, estimate },
        });

        // Inspection NEVER triggers navigator.storage.persist()
        const before = await inspectBrowserStoragePersistence();
        expect(before.state).toBe('not-granted');
        expect(before.estimate.lowSpace).toBe(true);
        expect(persist).not.toHaveBeenCalled();

        // Voluntary action calls persist() and reports denial cleanly
        const denied = await requestBrowserStoragePersistence();
        expect(persist).toHaveBeenCalledOnce();
        expect(denied.state).toBe('denied');
        expect(denied.estimate.lowSpace).toBe(true);

        // Granted case
        persist.mockResolvedValueOnce(true);
        estimate.mockResolvedValueOnce({ usage: 1024 * 1024, quota: 1024 * 1024 * 1024 });
        const granted = await requestBrowserStoragePersistence();
        expect(granted.state).toBe('granted');
        expect(granted.estimate.lowSpace).toBe(false);

        // Unavailable case
        vi.stubGlobal('navigator', { ...navigator, storage: undefined });
        const unavail = await requestBrowserStoragePersistence();
        expect(unavail.state).toBe('unavailable');
    });
});
