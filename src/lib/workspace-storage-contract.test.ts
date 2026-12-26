import type { PathCommand } from 'fontkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeIndexedDb, type FakeIndexedDbController } from '../test/indexeddb-mock';
import {
    LEARNING_KEY,
    getLearningSnapshot,
    resetLearningProgressForTests,
} from './learning-progress';
import {
    WORKSPACE_KEY,
    WORKSPACE_RECOVERY_KEY,
    createProject,
    createProjectRevision,
    deleteProject,
    flushWorkspaceWrites,
    getActiveProject,
    getWorkspaceSnapshot,
    hydrateWorkspace,
    patchActiveProject,
    resetWorkspaceStoreForTests,
    retryWorkspaceHydration,
    setActiveProject,
    setProjectSetting,
    setWorkspaceStorageAdapter,
    type AtelierProject,
    type ProjectWorkspace,
} from './project-workspace';
import type { TdGlyph } from './td-outline';
import {
    WORKSPACE_ENGINE_OVERRIDE_KEY,
    createIndexedDbWorkspaceAdapter,
    createMemoryWorkspaceAdapter,
    isLegacyStorageOverrideActive,
    type LegacyWorkspaceReader,
    type WorkspaceStorageAdapter,
} from './workspace-storage';

function glyph(char: string, curves = 3): TdGlyph {
    const commands: PathCommand[] = [{ command: 'moveTo', args: [40, 0] }];
    for (let i = 0; i < curves; i++) {
        commands.push({
            command: 'bezierCurveTo',
            args: [80 + i * 10, 120, 140 + i * 10, 480, 180 + i * 10, 620],
        });
    }
    commands.push({ command: 'closePath', args: [] });
    return { char, advance: 540, commands, source: 'figma' };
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
        recoverWorkspace: raw => {
            try {
                const v = JSON.parse(raw) as Partial<ProjectWorkspace>;
                if (v && v.version === 1 && Array.isArray(v.projects)) {
                    const valid = v.projects.filter((p): p is AtelierProject =>
                        Boolean(p && typeof p.id === 'string' && typeof p.faceId === 'string')
                    );
                    const activeByFace: Record<string, string> = {};
                    for (const p of valid) activeByFace[p.faceId] = p.id;
                    return { version: 1, projects: valid, activeByFace };
                }
            } catch {
                /* fall back to empty */
            }
            return { version: 1, projects: [], activeByFace: {} };
        },
        readSavedRecovery: () => {
            const raw = localStorage.getItem(WORKSPACE_RECOVERY_KEY);
            return raw ? { raw, backupSaved: true } : null;
        },
        backupRecovery: raw => {
            try {
                localStorage.setItem(WORKSPACE_RECOVERY_KEY, raw);
                return true;
            } catch {
                return false;
            }
        },
        readAllLegacyFaces: () => {
            const projects: AtelierProject[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || !key.startsWith('atelier-td-font-v3:')) continue;
                const faceId = decodeURIComponent(key.slice('atelier-td-font-v3:'.length));
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                try {
                    const parsed = JSON.parse(raw) as {
                        faceId?: string;
                        familyName?: string;
                        glyphs?: TdGlyph[];
                        bold?: TdGlyph[];
                    };
                    if (parsed.faceId === faceId && typeof parsed.familyName === 'string') {
                        projects.push({
                            id: `project-legacy-${faceId}`,
                            faceId,
                            familyName: parsed.familyName,
                            createdAt: 1_700_000_000_000,
                            updatedAt: 1_700_000_000_000,
                            glyphs: parsed.glyphs ?? [],
                            bold: parsed.bold ?? [],
                            settings: {},
                            revisions: [],
                        });
                    }
                } catch {
                    /* ignore invalid legacy entry */
                }
            }
            return { projects, recovered: false };
        },
        readLegacyFace: () => ({ project: null, recovered: false }),
        serializeLegacyWorkspace: w => JSON.stringify(w),
        writeLegacyWorkspaceRaw: raw => {
            try {
                localStorage.setItem(WORKSPACE_KEY, raw);
                return true;
            } catch {
                return false;
            }
        },
    };
}

let activeFakeIdb: FakeIndexedDbController | null = null;

afterEach(() => {
    activeFakeIdb?.uninstall();
    activeFakeIdb = null;
    resetWorkspaceStoreForTests();
    vi.restoreAllMocks();
});

describe.each(['memory', 'indexeddb'] as const)('workspace storage adapter contract (%s)', kind => {
    function buildHarness() {
        let mem: ReturnType<typeof createMemoryWorkspaceAdapter> | null = null;
        let idb: FakeIndexedDbController | null = null;
        const dbName = `contract-db-${Math.random().toString(36).slice(2)}`;

        function makeAdapter(): WorkspaceStorageAdapter {
            if (kind === 'memory') {
                mem ??= createMemoryWorkspaceAdapter();
                return mem;
            }
            idb ??= installFakeIndexedDb();
            activeFakeIdb = idb;
            return createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName });
        }

        let memBaselineWrites = 0;

        return {
            makeAdapter,
            resetWriteCounters() {
                if (kind === 'memory') {
                    memBaselineWrites = mem!.inspectWrites().writtenProjectIds.length;
                } else {
                    idb?.resetStats();
                }
            },
            writeDeltaSummary() {
                if (kind === 'memory') {
                    const recent = mem!.inspectWrites().writtenProjectIds.slice(memBaselineWrites);
                    return {
                        projectWrites: recent.length,
                        revisionWrites: 0,
                        onlyProjectA: (id: string) => recent.length === 1 && recent[0] === id,
                    };
                }
                return {
                    projectWrites: idb!.stats.putsByStore.projects ?? 0,
                    revisionWrites: idb!.stats.putsByStore.revisions ?? 0,
                    onlyProjectA: () => (idb!.stats.putsByStore.projects ?? 0) === 1,
                };
            },
            failNextWriteWithQuota() {
                if (kind === 'memory') mem!.setFailWritesWithQuota(true);
                else idb!.failNextWriteWithQuota(true);
            },
        };
    }

    it('persists two masters, 20 revisions, homonymous projects, and active selection across two restarts', async () => {
        const harness = buildHarness();
        setWorkspaceStorageAdapter(harness.makeAdapter());
        await hydrateWorkspace();

        const first = createProject('garamond', 'Garamond TD')!;
        patchActiveProject('garamond', {
            glyphs: [glyph('n', 3), glyph('o', 3)],
            bold: [glyph('n', 3), glyph('o', 3)],
        });
        setProjectSetting('garamond', 'fonte.note', 'Note accentuée : éàœ');
        for (let i = 1; i <= 20; i++) {
            createProjectRevision(first.id, `Jalon ${i}`);
        }

        const second = createProject('garamond', 'Garamond TD')!;
        setActiveProject('garamond', second.id);
        patchActiveProject('garamond', { glyphs: [glyph('a', 4)] });

        await flushWorkspaceWrites();
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');

        // Two consecutive restarts on fresh store instances
        for (let boot = 0; boot < 2; boot++) {
            resetWorkspaceStoreForTests();
            setWorkspaceStorageAdapter(harness.makeAdapter());
            await hydrateWorkspace();

            const snap = getWorkspaceSnapshot();
            expect(snap.storageStatus).toBe('saved');
            expect(snap.workspace.projects).toHaveLength(2);
            expect(snap.workspace.activeByFace.garamond).toBe(second.id);

            const loadedFirst = snap.workspace.projects.find(p => p.id === first.id)!;
            expect(loadedFirst.revisions).toHaveLength(20);
            expect(loadedFirst.revisions[0].label).toBe('Jalon 20');
            expect(loadedFirst.revisions[19].label).toBe('Jalon 1');
            expect(loadedFirst.bold).toHaveLength(2);
            expect(loadedFirst.settings['fonte.note']).toBe('Note accentuée : éàœ');
        }
    });

    it('updates only the modified project when editing a glyph without rewriting neighbors or existing revisions', async () => {
        const harness = buildHarness();
        setWorkspaceStorageAdapter(harness.makeAdapter());
        await hydrateWorkspace();

        const projectA = createProject('garamond', 'Projet A')!;
        patchActiveProject('garamond', { glyphs: [glyph('n', 3)] });
        createProjectRevision(projectA.id, 'Jalon A1');
        createProjectRevision(projectA.id, 'Jalon A2');

        const projectB = createProject('didot', 'Projet B')!;
        patchActiveProject('didot', { glyphs: [glyph('o', 3)] });
        createProjectRevision(projectB.id, 'Jalon B1');

        await flushWorkspaceWrites();
        harness.resetWriteCounters();

        // Edit a glyph in Project A ONLY
        patchActiveProject('garamond', { glyphs: [glyph('n', 5)] });
        await flushWorkspaceWrites();

        const summary = harness.writeDeltaSummary();
        expect(summary.projectWrites).toBe(1);
        expect(summary.revisionWrites).toBe(0);
        expect(summary.onlyProjectA(projectA.id)).toBe(true);

        // Delete Project B -> Project A remains completely intact
        deleteProject(projectB.id, 'Didot neuf');
        await flushWorkspaceWrites();

        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(harness.makeAdapter());
        await hydrateWorkspace();
        const loadedA = getWorkspaceSnapshot().workspace.projects.find(p => p.id === projectA.id)!;
        expect(loadedA.glyphs[0].commands).toHaveLength(7); // moveTo + 5 curves + closePath
        expect(loadedA.revisions).toHaveLength(2);
    });

    it('reports memory-only on quota failure without corrupting previously committed data', async () => {
        const harness = buildHarness();
        setWorkspaceStorageAdapter(harness.makeAdapter());
        await hydrateWorkspace();

        const project = createProject('garamond', 'Version durable')!;
        await flushWorkspaceWrites();
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');

        harness.failNextWriteWithQuota();
        patchActiveProject('garamond', { familyName: 'Version mémoire' });
        await flushWorkspaceWrites();

        expect(getWorkspaceSnapshot().storageStatus).toBe('memory');
        expect(getActiveProject('garamond')?.familyName).toBe('Version mémoire');

        // Reload recovers the last durable committed version
        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(harness.makeAdapter());
        await hydrateWorkspace();
        const reloaded = getWorkspaceSnapshot().workspace.projects.find(p => p.id === project.id)!;
        expect(reloaded.familyName).toBe('Version durable');
    });
});

describe('IndexedDB migration, 3-step crash recovery, saving status, and rollback (0.3)', () => {
    function seedLegacyStorage() {
        const legacyProject: AtelierProject = {
            id: 'project-legacy-main',
            faceId: 'garamond',
            familyName: 'Ancien Garamond',
            createdAt: 1_700_000_000_000,
            updatedAt: 1_700_000_001_000,
            glyphs: [glyph('n', 3), glyph('o', 3)],
            bold: [glyph('n', 3), glyph('o', 3)],
            settings: { 'fonte.note': 'Travail historique éàœ' },
            revisions: [
                {
                    id: 'rev-hist-2',
                    label: 'Jalon 2',
                    createdAt: 1_700_000_000_800,
                    familyName: 'Ancien Garamond',
                    glyphs: [glyph('n', 3)],
                    bold: [glyph('n', 3)],
                    settings: {},
                },
                {
                    id: 'rev-hist-1',
                    label: 'Jalon 1',
                    createdAt: 1_700_000_000_400,
                    familyName: 'Ancien Garamond',
                    glyphs: [glyph('n', 2)],
                    bold: [],
                    settings: {},
                },
            ],
        };
        const legacyWorkspace: ProjectWorkspace = {
            version: 1,
            activeByFace: { garamond: legacyProject.id },
            projects: [legacyProject],
        };
        const raw = JSON.stringify(legacyWorkspace);
        localStorage.setItem(WORKSPACE_KEY, raw);
        localStorage.setItem(
            'atelier-td-font-v3:didot',
            JSON.stringify({
                faceId: 'didot',
                familyName: 'Didot v3 historique',
                glyphs: [glyph('H', 2)],
            })
        );
        localStorage.setItem(
            LEARNING_KEY,
            JSON.stringify({ version: 1, completed: ['specimen', 'fonte'] })
        );
        resetLearningProgressForTests();
        return { legacyProject, raw };
    }

    it('survives killing migration at all 3 stages with one coherent copy, zero duplication, and preserves legacy originals', async () => {
        const { legacyProject, raw } = seedLegacyStorage();
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        const dbName = 'migration-crash-3-steps';

        // Step 1 crash: kill before writing anything to IndexedDB
        setWorkspaceStorageAdapter(
            createIndexedDbWorkspaceAdapter(makeLegacyReader(), {
                dbName,
                onMigrationPhase(phase) {
                    if (phase === 'before-copy') throw new Error('Crash step 1');
                },
            })
        );
        const crash1 = await hydrateWorkspace();
        expect(crash1.storageStatus).toBe('memory');
        expect(crash1.loadError).toBe('failed');
        // Legacy original stayed readable in memory and intact in localStorage
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(raw);
        expect(crash1.workspace.projects).toHaveLength(2);

        // Step 2 crash: abort atomic copy transaction mid-flight
        resetWorkspaceStoreForTests();
        idb.resetStats();
        idb.abortWriteTransactionNumber(1);
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        const crash2 = await hydrateWorkspace();
        expect(crash2.storageStatus).toBe('memory');
        expect(crash2.loadError).toBe('failed');
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(raw);

        // Step 3 crash: kill right after copy commit, BEFORE marking migration completed
        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(
            createIndexedDbWorkspaceAdapter(makeLegacyReader(), {
                dbName,
                onMigrationPhase(phase) {
                    if (phase === 'after-copy-before-verify') throw new Error('Crash step 3');
                },
            })
        );
        const crash3 = await hydrateWorkspace();
        expect(crash3.storageStatus).toBe('memory');
        expect(crash3.loadError).toBe('failed');

        // Recovery boot: completes idempotently -> exactly 2 projects, 0 duplicates, 0 empty default project!
        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        const recovered = await hydrateWorkspace();
        expect(recovered.storageStatus).toBe('saved');
        expect(recovered.loadError).toBeUndefined();
        expect(recovered.workspace.projects).toHaveLength(2);
        expect(recovered.workspace.activeByFace.garamond).toBe(legacyProject.id);
        expect(
            recovered.workspace.projects
                .find(p => p.id === legacyProject.id)
                ?.revisions.map(r => r.id)
        ).toEqual(['rev-hist-2', 'rev-hist-1']);
        expect(recovered.workspace.projects.some(p => p.faceId === 'didot')).toBe(true);
        expect(getLearningSnapshot().completed.has('fonte')).toBe(true);

        // Original keys in localStorage were preserved untouched
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(raw);

        // Next boot: does NOT re-import legacy projects after deletion in IndexedDB!
        const didotProject = recovered.workspace.projects.find(p => p.faceId === 'didot')!;
        deleteProject(didotProject.id, 'Nouveau Didot');
        await flushWorkspaceWrites();

        resetWorkspaceStoreForTests();
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        const boot2 = await hydrateWorkspace();
        expect(boot2.workspace.projects.some(p => p.familyName === 'Didot v3 historique')).toBe(
            false
        );
        expect(boot2.workspace.projects.some(p => p.familyName === 'Nouveau Didot')).toBe(true);
    });

    it('handles unavailable IndexedDB, blocked upgrade, timeout, and never overwrites existing DB before retry succeeds', async () => {
        const { raw } = seedLegacyStorage();
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        const dbName = 'blocked-timeout-db';

        // 1. Blocked upgrade
        idb.blockNextOpen(true);
        setWorkspaceStorageAdapter(
            createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName, openTimeoutMs: 50 })
        );
        const blocked = await hydrateWorkspace();
        expect(blocked.storageStatus).toBe('memory');
        expect(blocked.loadError).toBe('blocked');

        // Editing while persistenceBlocked must stay in memory and NEVER write to IndexedDB!
        idb.resetStats();
        patchActiveProject('garamond', { familyName: 'Édition pendant blocage' });
        await flushWorkspaceWrites();
        expect(idb.stats.readwriteTransactions).toBe(0);
        expect(getWorkspaceSnapshot().storageStatus).toBe('memory');

        // Retry hydration succeeds once block is gone!
        const retried = await retryWorkspaceHydration();
        expect(retried.storageStatus).toBe('saved');
        expect(retried.loadError).toBeUndefined();
        expect(retried.workspace.projects.some(p => p.familyName === 'Ancien Garamond')).toBe(true);

        // 2. Timeout when open hangs
        resetWorkspaceStoreForTests();
        idb.holdOpen(true);
        setWorkspaceStorageAdapter(
            createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName, openTimeoutMs: 25 })
        );
        const timedOut = await hydrateWorkspace();
        expect(timedOut.storageStatus).toBe('memory');
        expect(timedOut.loadError).toBe('timeout');
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(raw);
        idb.holdOpen(false);

        // 3. IndexedDB unavailable
        resetWorkspaceStoreForTests();
        idb.uninstall();
        vi.stubGlobal('indexedDB', undefined);
        setWorkspaceStorageAdapter(createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName }));
        const unavail = await hydrateWorkspace();
        expect(unavail.storageStatus).toBe('memory');
        expect(unavail.loadError).toBe('unavailable');
    });

    it('shows saving status during queued writes, coalesces rapid edits, and saves > 8 MiB projects in IndexedDB', async () => {
        const idb = installFakeIndexedDb();
        activeFakeIdb = idb;
        setWorkspaceStorageAdapter(
            createIndexedDbWorkspaceAdapter(makeLegacyReader(), { dbName: 'saving-coalesce-db' })
        );
        await hydrateWorkspace();

        createProject('garamond', 'Coalesce');
        await flushWorkspaceWrites();
        idb.resetStats();

        // Fire 10 synchronous edits -> immediate 'saving' status, coalesced into minimal DB writes
        for (let i = 1; i <= 10; i++) {
            patchActiveProject('garamond', { familyName: `Coalesce ${i}` });
        }
        expect(getWorkspaceSnapshot().storageStatus).toBe('saving');
        await flushWorkspaceWrites();
        expect(getWorkspaceSnapshot().storageStatus).toBe('saved');
        expect(getActiveProject('garamond')?.familyName).toBe('Coalesce 10');
        // First edit starts tx #1, edits 2..10 coalesce into tx #2 -> at most 2 project puts for 10 edits!
        expect(idb.stats.putsByStore.projects ?? 0).toBeLessThanOrEqual(2);

        // Exceed legacy 8 MiB localStorage threshold cleanly in IndexedDB (~9.2 Mio across projects)
        const chunk = 'a'.repeat(19_500);
        const bigSettings: Record<string, string> = {};
        for (let s = 0; s < 52; s++) {
            bigSettings[`note.${s}`] = chunk;
        }
        for (let p = 0; p < 9; p++) {
            const heavy = createProject('garamond', `Projet lourd ${p}`)!;
            setActiveProject('garamond', heavy.id);
            for (const [k, v] of Object.entries(bigSettings)) {
                setProjectSetting('garamond', k, v);
            }
        }
        await flushWorkspaceWrites();

        const snap = getWorkspaceSnapshot();
        expect(snap.storageStatus).toBe('saved');
        expect(snap.mutationError).toBeNull();
        expect(JSON.stringify(snap.workspace).length).toBeGreaterThan(8 * 1024 * 1024);
    });

    it('supports explicit legacy rollback override via localStorage flag or query parameter', () => {
        expect(isLegacyStorageOverrideActive()).toBe(false);
        localStorage.setItem(WORKSPACE_ENGINE_OVERRIDE_KEY, 'legacy');
        expect(isLegacyStorageOverrideActive()).toBe(true);
        localStorage.removeItem(WORKSPACE_ENGINE_OVERRIDE_KEY);
        expect(isLegacyStorageOverrideActive()).toBe(false);
    });
});
