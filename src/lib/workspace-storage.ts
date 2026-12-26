import type {
    AtelierProject,
    ProjectRevision,
    ProjectWorkspace,
    WorkspaceStorageStatus,
} from './project-workspace';

export type WorkspaceDurableStatus = Exclude<WorkspaceStorageStatus, 'saving'>;

export type WorkspaceLoadError = 'unavailable' | 'blocked' | 'timeout' | 'failed';

export type WorkspaceStorageDelta = {
    upsertProjects: AtelierProject[];
    deleteProjectIds: string[];
    activeByFace: Record<string, string>;
    revision: number;
};

export type WorkspaceLoadResult = {
    workspace: ProjectWorkspace;
    storageStatus: WorkspaceDurableStatus;
    recovery: { raw: string; backupSaved: boolean } | null;
    revision: number;
    loadError?: WorkspaceLoadError;
};

export type WorkspaceWriteResult = {
    ok: boolean;
    storageStatus: WorkspaceDurableStatus;
    recovery?: { raw: string; backupSaved: boolean } | null;
    revision: number;
    reason?: 'quota' | 'unavailable' | 'blocked' | 'aborted' | 'invalid';
};

export type LegacyWorkspaceReader = {
    readLegacyWorkspaceRaw: () => string | null;
    parseWorkspace: (raw: string) => ProjectWorkspace | null;
    recoverWorkspace: (raw: string) => ProjectWorkspace;
    readSavedRecovery: () => { raw: string; backupSaved: boolean } | null;
    backupRecovery: (raw: string) => boolean;
    readAllLegacyFaces: () => { projects: AtelierProject[]; recovered: boolean };
    readLegacyFace: (faceId: string) => { project: AtelierProject | null; recovered: boolean };
    serializeLegacyWorkspace: (workspace: ProjectWorkspace) => string | null;
    writeLegacyWorkspaceRaw: (raw: string) => boolean;
};

export interface WorkspaceStorageAdapter {
    readonly kind: 'memory' | 'legacy-local' | 'indexeddb';
    readonly isAsync: boolean;
    load(): Promise<WorkspaceLoadResult>;
    loadSync?(): WorkspaceLoadResult;
    writeBatch(
        workspace: ProjectWorkspace,
        delta: WorkspaceStorageDelta,
        options?: { recovery?: { raw: string; backupSaved: boolean } | null }
    ): Promise<WorkspaceWriteResult>;
    writeSync?(
        workspace: ProjectWorkspace,
        delta: WorkspaceStorageDelta,
        options?: { recovery?: { raw: string; backupSaved: boolean } | null }
    ): WorkspaceWriteResult;
    subscribeExternal(listener: (result: WorkspaceLoadResult) => void): () => void;
    readLegacyFace?(faceId: string): { project: AtelierProject | null; recovered: boolean };
}

export const WORKSPACE_IDB_NAME = 'atelier-workspace-idb';
export const WORKSPACE_IDB_VERSION = 1;
export const WORKSPACE_ENGINE_OVERRIDE_KEY = 'atelier-storage-engine';
export const WORKSPACE_BROADCAST_CHANNEL = 'atelier-workspace-sync-v1';

const STORE_META = 'meta';
const STORE_PROJECTS = 'projects';
const STORE_REVISIONS = 'revisions';
const DEFAULT_OPEN_TIMEOUT_MS = 5_000;

type StoredProjectRecord = Omit<AtelierProject, 'revisions'> & {
    revisionOrder: string[];
};

type StoredRevisionRecord = ProjectRevision & {
    projectId: string;
};

type StoredWorkspaceMeta = {
    key: 'workspace';
    version: 1;
    activeByFace: Record<string, string>;
    revision: number;
    updatedAt: number;
};

type StoredMigrationMeta = {
    key: 'migration';
    version: 1;
    state: 'in-progress' | 'completed';
    sourceFingerprint: string;
    migratedAt: number;
    verifiedAt?: number;
    legacyKeysPreserved: true;
};

type StoredRecoveryMeta = {
    key: 'recovery';
    raw: string;
    backupSaved: boolean;
};

function cloneProject(project: AtelierProject): AtelierProject {
    return structuredClone(project);
}

function emptyWorkspace(): ProjectWorkspace {
    return { version: 1, activeByFace: {}, projects: [] };
}

/**
 * Pure in-memory storage adapter (0.3a).
 * Tracks per-project and per-revision writes for contract testing without touching DOM storage.
 */
export function createMemoryWorkspaceAdapter(
    initial?: Partial<{
        workspace: ProjectWorkspace;
        revision: number;
        recovery: { raw: string; backupSaved: boolean } | null;
        failWritesWithQuota: boolean;
    }>
): WorkspaceStorageAdapter & {
    inspectWrites: () => {
        batches: number;
        writtenProjectIds: string[];
        deletedProjectIds: string[];
    };
    setFailWritesWithQuota: (fail: boolean) => void;
    emitExternal: (workspace: ProjectWorkspace, revision: number) => void;
} {
    const projects = new Map<string, AtelierProject>();
    let activeByFace: Record<string, string> = {};
    let revision = initial?.revision ?? 0;
    let recovery = initial?.recovery ?? null;
    let failWritesWithQuota = initial?.failWritesWithQuota ?? false;
    const listeners = new Set<(result: WorkspaceLoadResult) => void>();
    const writtenProjectIds: string[] = [];
    const deletedProjectIds: string[] = [];
    let batches = 0;

    if (initial?.workspace) {
        for (const p of initial.workspace.projects) projects.set(p.id, cloneProject(p));
        activeByFace = { ...initial.workspace.activeByFace };
    }

    function snapshot(): WorkspaceLoadResult {
        const list = [...projects.values()].map(cloneProject);
        return {
            workspace: {
                version: 1,
                activeByFace: { ...activeByFace },
                projects: list,
            },
            storageStatus: recovery ? 'recovered' : 'saved',
            recovery,
            revision,
        };
    }

    function applyWrite(
        _workspace: ProjectWorkspace,
        delta: WorkspaceStorageDelta,
        options?: { recovery?: { raw: string; backupSaved: boolean } | null }
    ): WorkspaceWriteResult {
        if (failWritesWithQuota) {
            return {
                ok: false,
                storageStatus: 'memory',
                revision,
                reason: 'quota',
            };
        }
        batches += 1;
        for (const p of delta.upsertProjects) {
            projects.set(p.id, cloneProject(p));
            writtenProjectIds.push(p.id);
        }
        for (const deletedId of delta.deleteProjectIds) {
            projects.delete(deletedId);
            deletedProjectIds.push(deletedId);
        }
        activeByFace = { ...delta.activeByFace };
        revision = delta.revision;
        if (options?.recovery !== undefined) recovery = options.recovery;
        return {
            ok: true,
            storageStatus: recovery ? 'recovered' : 'saved',
            recovery,
            revision,
        };
    }

    return {
        kind: 'memory',
        isAsync: false,
        loadSync: snapshot,
        async load() {
            return snapshot();
        },
        writeSync: applyWrite,
        async writeBatch(workspace, delta, options) {
            return applyWrite(workspace, delta, options);
        },
        subscribeExternal(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        inspectWrites() {
            return {
                batches,
                writtenProjectIds: [...writtenProjectIds],
                deletedProjectIds: [...deletedProjectIds],
            };
        },
        setFailWritesWithQuota(fail) {
            failWritesWithQuota = fail;
        },
        emitExternal(workspace, nextRevision) {
            projects.clear();
            for (const p of workspace.projects) projects.set(p.id, cloneProject(p));
            activeByFace = { ...workspace.activeByFace };
            revision = nextRevision;
            const result = snapshot();
            for (const listener of listeners) listener(result);
        },
    };
}

/**
 * Legacy synchronous localStorage adapter (0.3b & rollback path).
 * Keeps full compatibility with `atelier-workspace-v1`, `atelier-workspace-recovery-v1`,
 * and `atelier-td-font-v3:<faceId>`.
 */
export function createLegacyLocalStorageAdapter(
    legacy: LegacyWorkspaceReader,
    workspaceKey: string
): WorkspaceStorageAdapter {
    let revision = 0;

    function loadFromRaw(raw: string | null): WorkspaceLoadResult {
        const valid = raw ? legacy.parseWorkspace(raw) : emptyWorkspace();
        if (valid) {
            const recovery = legacy.readSavedRecovery();
            return {
                workspace: valid,
                storageStatus: recovery ? 'recovered' : 'saved',
                recovery,
                revision,
            };
        }
        const original = raw ?? '';
        const workspace = legacy.recoverWorkspace(original);
        const backupSaved = legacy.backupRecovery(original);
        let storageStatus: WorkspaceDurableStatus = 'memory';
        const repairedRaw = legacy.serializeLegacyWorkspace(workspace);
        if (backupSaved && repairedRaw !== null && legacy.writeLegacyWorkspaceRaw(repairedRaw)) {
            storageStatus = 'recovered';
        }
        return {
            workspace,
            storageStatus,
            recovery: { raw: original, backupSaved },
            revision,
        };
    }

    function loadSync(): WorkspaceLoadResult {
        try {
            return loadFromRaw(legacy.readLegacyWorkspaceRaw());
        } catch {
            return {
                workspace: emptyWorkspace(),
                storageStatus: 'memory',
                recovery: null,
                revision,
            };
        }
    }

    function writeSync(
        workspace: ProjectWorkspace,
        delta: WorkspaceStorageDelta,
        options?: { recovery?: { raw: string; backupSaved: boolean } | null }
    ): WorkspaceWriteResult {
        const raw = legacy.serializeLegacyWorkspace(workspace);
        if (raw === null) {
            return {
                ok: false,
                storageStatus: 'memory',
                revision,
                reason: 'invalid',
            };
        }
        let recovery = options?.recovery ?? null;
        if (recovery && !recovery.backupSaved) {
            recovery = { ...recovery, backupSaved: legacy.backupRecovery(recovery.raw) };
        }
        if (!recovery || recovery.backupSaved) {
            if (legacy.writeLegacyWorkspaceRaw(raw)) {
                revision = delta.revision;
                return {
                    ok: true,
                    storageStatus: recovery ? 'recovered' : 'saved',
                    recovery,
                    revision,
                };
            }
        }
        return {
            ok: false,
            storageStatus: 'memory',
            recovery,
            revision,
            reason: 'quota',
        };
    }

    return {
        kind: 'legacy-local',
        isAsync: false,
        loadSync,
        async load() {
            return loadSync();
        },
        writeSync,
        async writeBatch(workspace, delta, options) {
            return writeSync(workspace, delta, options);
        },
        readLegacyFace: legacy.readLegacyFace,
        subscribeExternal(listener) {
            if (typeof window === 'undefined') return () => undefined;
            const onStorage = (event: StorageEvent) => {
                if (event.key !== null && event.key !== workspaceKey) return;
                if (event.key === null) {
                    listener(loadSync());
                    return;
                }
                listener(loadFromRaw(event.newValue));
            };
            window.addEventListener('storage', onStorage);
            return () => window.removeEventListener('storage', onStorage);
        },
    };
}

function idbRequest<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
    });
}

function openWorkspaceDb(
    dbName: string,
    timeoutMs: number
): Promise<{ ok: true; db: IDBDatabase } | { ok: false; error: WorkspaceLoadError }> {
    return new Promise(resolve => {
        if (!globalThis.indexedDB) {
            resolve({ ok: false, error: 'unavailable' });
            return;
        }
        let settled = false;
        const finish = (
            result: { ok: true; db: IDBDatabase } | { ok: false; error: WorkspaceLoadError }
        ) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(result);
        };
        const timer = setTimeout(() => finish({ ok: false, error: 'timeout' }), timeoutMs);
        let request: IDBOpenDBRequest;
        try {
            request = indexedDB.open(dbName, WORKSPACE_IDB_VERSION);
        } catch {
            finish({ ok: false, error: 'unavailable' });
            return;
        }
        request.onblocked = () => finish({ ok: false, error: 'blocked' });
        request.onerror = () => finish({ ok: false, error: 'failed' });
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_META)) {
                db.createObjectStore(STORE_META, { keyPath: 'key' });
            }
            if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
                db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(STORE_REVISIONS)) {
                const store = db.createObjectStore(STORE_REVISIONS, { keyPath: 'id' });
                store.createIndex('byProject', 'projectId');
            }
        };
        request.onsuccess = () => {
            if (settled) {
                request.result.close();
                return;
            }
            finish({ ok: true, db: request.result });
        };
    });
}

function splitProject(project: AtelierProject): {
    record: StoredProjectRecord;
    revisions: StoredRevisionRecord[];
} {
    const { revisions, ...rest } = project;
    return {
        record: {
            ...rest,
            revisionOrder: revisions.map(r => r.id),
        },
        revisions: revisions.map(rev => ({ ...rev, projectId: project.id })),
    };
}

function assembleWorkspace(
    meta: StoredWorkspaceMeta | undefined,
    projectRecords: StoredProjectRecord[],
    revisionRecords: StoredRevisionRecord[]
): { workspace: ProjectWorkspace; revision: number } {
    const revsById = new Map<string, ProjectRevision>();
    const revsByProject = new Map<string, ProjectRevision[]>();
    for (const raw of revisionRecords) {
        const { projectId, ...rev } = raw;
        revsById.set(rev.id, rev);
        const list = revsByProject.get(projectId) ?? [];
        list.push(rev);
        revsByProject.set(projectId, list);
    }

    const projects: AtelierProject[] = projectRecords.map(rec => {
        const { revisionOrder, ...rest } = rec;
        const ordered: ProjectRevision[] = [];
        const seen = new Set<string>();
        for (const revId of revisionOrder ?? []) {
            const found = revsById.get(revId);
            if (found && !seen.has(revId)) {
                seen.add(revId);
                ordered.push(found);
            }
        }
        // Include any orphan revisions belonging to this project deterministically
        for (const rev of revsByProject.get(rec.id) ?? []) {
            if (!seen.has(rev.id)) {
                seen.add(rev.id);
                ordered.push(rev);
            }
        }
        return { ...rest, revisions: ordered };
    });

    const projectById = new Map(projects.map(p => [p.id, p]));
    const activeByFace: Record<string, string> = {};
    for (const [faceId, projectId] of Object.entries(meta?.activeByFace ?? {})) {
        const target = projectById.get(projectId);
        if (target && target.faceId === faceId) {
            activeByFace[faceId] = projectId;
        }
    }
    // Ensure every face that has projects has an active project
    for (const project of [...projects]
        .reverse()
        .sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt)) {
        if (!Object.hasOwn(activeByFace, project.faceId)) {
            activeByFace[project.faceId] = project.id;
        }
    }

    return {
        workspace: { version: 1, activeByFace, projects },
        revision: meta?.revision ?? 0,
    };
}

function readAllFromDb(db: IDBDatabase): Promise<{
    workspaceMeta: StoredWorkspaceMeta | undefined;
    migrationMeta: StoredMigrationMeta | undefined;
    recoveryMeta: StoredRecoveryMeta | undefined;
    projects: StoredProjectRecord[];
    revisions: StoredRevisionRecord[];
}> {
    return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_META, STORE_PROJECTS, STORE_REVISIONS], 'readonly');
        const metaStore = tx.objectStore(STORE_META);
        const projStore = tx.objectStore(STORE_PROJECTS);
        const revStore = tx.objectStore(STORE_REVISIONS);

        const rWorkspace = metaStore.get('workspace');
        const rMigration = metaStore.get('migration');
        const rRecovery = metaStore.get('recovery');
        const rProjects = projStore.getAll();
        const rRevisions = revStore.getAll();

        let workspaceMeta: StoredWorkspaceMeta | undefined;
        let migrationMeta: StoredMigrationMeta | undefined;
        let recoveryMeta: StoredRecoveryMeta | undefined;
        let projects: StoredProjectRecord[] = [];
        let revisions: StoredRevisionRecord[] = [];

        rWorkspace.onsuccess = () => {
            workspaceMeta = rWorkspace.result as StoredWorkspaceMeta | undefined;
        };
        rMigration.onsuccess = () => {
            migrationMeta = rMigration.result as StoredMigrationMeta | undefined;
        };
        rRecovery.onsuccess = () => {
            recoveryMeta = rRecovery.result as StoredRecoveryMeta | undefined;
        };
        rProjects.onsuccess = () => {
            projects = (rProjects.result as StoredProjectRecord[] | undefined) ?? [];
        };
        rRevisions.onsuccess = () => {
            revisions = (rRevisions.result as StoredRevisionRecord[] | undefined) ?? [];
        };

        tx.oncomplete = () =>
            resolve({ workspaceMeta, migrationMeta, recoveryMeta, projects, revisions });
        tx.onabort = () => reject(tx.error ?? new Error('Read transaction aborted'));
        tx.onerror = () => reject(tx.error ?? new Error('Read transaction failed'));
    });
}

function workspacesStructurallyMatch(a: ProjectWorkspace, b: ProjectWorkspace): boolean {
    if (a.projects.length !== b.projects.length) return false;
    if (JSON.stringify(a.activeByFace) !== JSON.stringify(b.activeByFace)) return false;
    const bById = new Map(b.projects.map(p => [p.id, p]));
    for (const p of a.projects) {
        const other = bById.get(p.id);
        if (!other) return false;
        if (
            p.faceId !== other.faceId ||
            p.familyName !== other.familyName ||
            p.glyphs.length !== other.glyphs.length ||
            p.bold.length !== other.bold.length ||
            p.revisions.length !== other.revisions.length
        ) {
            return false;
        }
        const aRevIds = p.revisions.map(r => r.id);
        const bRevIds = other.revisions.map(r => r.id);
        if (JSON.stringify(aRevIds) !== JSON.stringify(bRevIds)) return false;
    }
    return true;
}

function legacyFingerprint(raw: string | null, legacyFacesCount: number): string {
    return `v1:${raw ? raw.length : 0}:faces:${legacyFacesCount}`;
}

/**
 * Production IndexedDB adapter (0.3c).
 * - Stores projects (`projects`) and revisions (`revisions`) separately so editing a glyph
 *   updates ONLY that project without rewriting neighbor projects or untouched revisions.
 * - Runs an idempotent, crash-safe, readback-verified migration from `atelier-workspace-v1`
 *   and `atelier-td-font-v3:*`, preserving original keys and never re-importing once completed.
 */
export function createIndexedDbWorkspaceAdapter(
    legacy: LegacyWorkspaceReader,
    options: {
        dbName?: string;
        openTimeoutMs?: number;
        /** Test hook invoked between migration phases to simulate abrupt interruption. */
        onMigrationPhase?: (
            phase: 'before-copy' | 'after-copy-before-verify' | 'after-verify'
        ) => void;
    } = {}
): WorkspaceStorageAdapter {
    const dbName = options.dbName ?? WORKSPACE_IDB_NAME;
    const openTimeoutMs = options.openTimeoutMs ?? DEFAULT_OPEN_TIMEOUT_MS;
    const instanceId =
        globalThis.crypto?.randomUUID?.() ?? `tab-${Math.random().toString(36).slice(2)}`;

    let channel: BroadcastChannel | null = null;
    try {
        if (typeof BroadcastChannel !== 'undefined') {
            channel = new BroadcastChannel(WORKSPACE_BROADCAST_CHANNEL);
        }
    } catch {
        channel = null;
    }

    function readLegacyMigrationSource(): {
        workspace: ProjectWorkspace;
        recovery: { raw: string; backupSaved: boolean } | null;
        hadLegacyData: boolean;
        fingerprint: string;
    } {
        let raw: string | null = null;
        try {
            raw = legacy.readLegacyWorkspaceRaw();
        } catch {
            raw = null;
        }
        let recovery: { raw: string; backupSaved: boolean } | null = null;
        let workspace: ProjectWorkspace = emptyWorkspace();

        if (raw) {
            const parsed = legacy.parseWorkspace(raw);
            if (parsed) {
                workspace = parsed;
                recovery = legacy.readSavedRecovery();
            } else {
                workspace = legacy.recoverWorkspace(raw);
                const backupSaved = legacy.backupRecovery(raw);
                recovery = { raw, backupSaved };
            }
        } else {
            recovery = legacy.readSavedRecovery();
        }

        const legacyFaces = legacy.readAllLegacyFaces();
        const projects = [...workspace.projects];
        const activeByFace = { ...workspace.activeByFace };
        for (const faceProject of legacyFaces.projects) {
            if (!projects.some(p => p.faceId === faceProject.faceId)) {
                projects.push(faceProject);
                activeByFace[faceProject.faceId] = faceProject.id;
            }
        }
        if (legacyFaces.recovered && !recovery) {
            recovery = { raw: raw ?? '', backupSaved: true };
        }

        const hadLegacyData = Boolean(raw) || legacyFaces.projects.length > 0 || Boolean(recovery);
        return {
            workspace: { version: 1, activeByFace, projects },
            recovery,
            hadLegacyData,
            fingerprint: legacyFingerprint(raw, legacyFaces.projects.length),
        };
    }

    async function migrateFromLegacyIfNeeded(
        db: IDBDatabase,
        existing: Awaited<ReturnType<typeof readAllFromDb>>
    ): Promise<WorkspaceLoadResult> {
        // Already completed and verified on an earlier boot -> never re-import legacy keys!
        if (existing.migrationMeta?.state === 'completed') {
            const { workspace, revision } = assembleWorkspace(
                existing.workspaceMeta,
                existing.projects,
                existing.revisions
            );
            const recovery = existing.recoveryMeta
                ? { raw: existing.recoveryMeta.raw, backupSaved: existing.recoveryMeta.backupSaved }
                : null;
            return {
                workspace,
                storageStatus: recovery ? 'recovered' : 'saved',
                recovery,
                revision,
            };
        }

        const source = readLegacyMigrationSource();

        // Phase 1: before writing anything to IndexedDB
        options.onMigrationPhase?.('before-copy');

        // Phase 2: atomic copy transaction (clears any half-migrated state from a previous crash)
        const targetRevision = Math.max(1, existing.workspaceMeta?.revision ?? 0);
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction([STORE_META, STORE_PROJECTS, STORE_REVISIONS], 'readwrite');
            const metaStore = tx.objectStore(STORE_META);
            const projStore = tx.objectStore(STORE_PROJECTS);
            const revStore = tx.objectStore(STORE_REVISIONS);

            projStore.clear();
            revStore.clear();

            for (const project of source.workspace.projects) {
                const { record, revisions } = splitProject(project);
                projStore.put(record);
                for (const rev of revisions) revStore.put(rev);
            }

            const workspaceMeta: StoredWorkspaceMeta = {
                key: 'workspace',
                version: 1,
                activeByFace: { ...source.workspace.activeByFace },
                revision: targetRevision,
                updatedAt: Date.now(),
            };
            metaStore.put(workspaceMeta);

            if (source.recovery) {
                const recMeta: StoredRecoveryMeta = {
                    key: 'recovery',
                    raw: source.recovery.raw,
                    backupSaved: source.recovery.backupSaved,
                };
                metaStore.put(recMeta);
            }

            const inProgress: StoredMigrationMeta = {
                key: 'migration',
                version: 1,
                state: 'in-progress',
                sourceFingerprint: source.fingerprint,
                migratedAt: Date.now(),
                legacyKeysPreserved: true,
            };
            metaStore.put(inProgress);

            tx.oncomplete = () => resolve();
            tx.onabort = () => reject(tx.error ?? new Error('Migration copy aborted'));
            tx.onerror = () => reject(tx.error ?? new Error('Migration copy failed'));
        });

        // Phase 2 -> 3 boundary hook
        options.onMigrationPhase?.('after-copy-before-verify');

        // Phase 3: read back in a fresh transaction and verify structure before marking completed
        const readback = await readAllFromDb(db);
        const assembled = assembleWorkspace(
            readback.workspaceMeta,
            readback.projects,
            readback.revisions
        );
        if (!workspacesStructurallyMatch(assembled.workspace, source.workspace)) {
            throw new Error('Migration readback verification mismatch');
        }

        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction([STORE_META], 'readwrite');
            const completedMeta: StoredMigrationMeta = {
                key: 'migration',
                version: 1,
                state: 'completed',
                sourceFingerprint: source.fingerprint,
                migratedAt: readback.migrationMeta?.migratedAt ?? Date.now(),
                verifiedAt: Date.now(),
                legacyKeysPreserved: true,
            };
            tx.objectStore(STORE_META).put(completedMeta);
            tx.oncomplete = () => resolve();
            tx.onabort = () => reject(tx.error ?? new Error('Migration completion aborted'));
            tx.onerror = () => reject(tx.error ?? new Error('Migration completion failed'));
        });

        options.onMigrationPhase?.('after-verify');

        return {
            workspace: assembled.workspace,
            storageStatus: source.recovery ? 'recovered' : 'saved',
            recovery: source.recovery,
            revision: assembled.revision,
        };
    }

    async function load(): Promise<WorkspaceLoadResult> {
        const opened = await openWorkspaceDb(dbName, openTimeoutMs);
        if (!opened.ok) {
            // Fall back to memory-only read of any still-present legacy data WITHOUT overwriting anything.
            const fallback = readLegacyMigrationSource();
            return {
                workspace: fallback.workspace,
                storageStatus: 'memory',
                recovery: fallback.recovery,
                revision: 0,
                loadError: opened.error,
            };
        }
        const db = opened.db;
        try {
            const existing = await readAllFromDb(db);
            return await migrateFromLegacyIfNeeded(db, existing);
        } catch {
            // Migration failed or aborted: keep legacy data readable in memory-only mode for export/retry.
            const fallback = readLegacyMigrationSource();
            return {
                workspace: fallback.workspace,
                storageStatus: 'memory',
                recovery: fallback.recovery,
                revision: 0,
                loadError: 'failed',
            };
        } finally {
            db.close();
        }
    }

    async function writeBatch(
        _workspace: ProjectWorkspace,
        delta: WorkspaceStorageDelta,
        options?: { recovery?: { raw: string; backupSaved: boolean } | null }
    ): Promise<WorkspaceWriteResult> {
        const opened = await openWorkspaceDb(dbName, openTimeoutMs);
        if (!opened.ok) {
            return {
                ok: false,
                storageStatus: 'memory',
                revision: delta.revision,
                reason: opened.error === 'blocked' ? 'blocked' : 'unavailable',
            };
        }
        const db = opened.db;
        try {
            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction(
                    [STORE_META, STORE_PROJECTS, STORE_REVISIONS],
                    'readwrite'
                );
                const metaStore = tx.objectStore(STORE_META);
                const projStore = tx.objectStore(STORE_PROJECTS);
                const revStore = tx.objectStore(STORE_REVISIONS);

                // Read existing revision list ONLY for affected projects so untouched projects/revisions
                // are NEVER touched or rewritten.
                const deleteSet = new Set(delta.deleteProjectIds);
                for (const projectId of deleteSet) {
                    const prevReq = projStore.get(projectId);
                    prevReq.onsuccess = () => {
                        const prev = prevReq.result as StoredProjectRecord | undefined;
                        for (const revId of prev?.revisionOrder ?? []) {
                            revStore.delete(revId);
                        }
                        projStore.delete(projectId);
                    };
                }

                for (const project of delta.upsertProjects) {
                    const { record, revisions } = splitProject(project);
                    const nextRevIds = new Set(record.revisionOrder);
                    const prevReq = projStore.get(project.id);
                    prevReq.onsuccess = () => {
                        const prev = prevReq.result as StoredProjectRecord | undefined;
                        const prevRevIds = new Set(prev?.revisionOrder ?? []);
                        // Delete removed revisions of this project
                        for (const oldId of prevRevIds) {
                            if (!nextRevIds.has(oldId)) revStore.delete(oldId);
                        }
                        // Write ONLY new revisions (existing revisions are immutable snapshots!)
                        for (const rev of revisions) {
                            if (!prevRevIds.has(rev.id)) {
                                revStore.put(rev);
                            }
                        }
                        projStore.put(record);
                    };
                }

                const workspaceMeta: StoredWorkspaceMeta = {
                    key: 'workspace',
                    version: 1,
                    activeByFace: { ...delta.activeByFace },
                    revision: delta.revision,
                    updatedAt: Date.now(),
                };
                metaStore.put(workspaceMeta);

                if (options?.recovery !== undefined) {
                    if (options.recovery === null) {
                        metaStore.delete('recovery');
                    } else {
                        metaStore.put({
                            key: 'recovery',
                            raw: options.recovery.raw,
                            backupSaved: options.recovery.backupSaved,
                        } satisfies StoredRecoveryMeta);
                    }
                }

                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(tx.error ?? new Error('Write transaction aborted'));
                tx.onerror = () => reject(tx.error ?? new Error('Write transaction failed'));
            });

            channel?.postMessage({
                type: 'workspace-updated',
                sender: instanceId,
                revision: delta.revision,
            });
            return {
                ok: true,
                storageStatus: options?.recovery ? 'recovered' : 'saved',
                recovery: options?.recovery,
                revision: delta.revision,
            };
        } catch (error) {
            const isQuota =
                error instanceof DOMException &&
                (error.name === 'QuotaExceededError' ||
                    error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
            return {
                ok: false,
                storageStatus: 'memory',
                revision: delta.revision,
                reason: isQuota ? 'quota' : 'aborted',
            };
        } finally {
            db.close();
        }
    }

    return {
        kind: 'indexeddb',
        isAsync: true,
        load,
        writeBatch,
        subscribeExternal(listener) {
            if (!channel) return () => undefined;
            const onMessage = (event: MessageEvent) => {
                const data = event.data as { type?: string; sender?: string } | null;
                if (data?.type !== 'workspace-updated' || data.sender === instanceId) return;
                void load().then(listener, () => undefined);
            };
            channel.addEventListener('message', onMessage);
            return () => channel.removeEventListener('message', onMessage);
        },
    };
}

/**
 * Determine whether the user/operator explicitly requested the legacy localStorage rollback reader.
 * Supports `?storage=legacy` in URL or `localStorage.getItem('atelier-storage-engine') === 'legacy'`.
 */
export function isLegacyStorageOverrideActive(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        if (new URLSearchParams(window.location.search).get('storage') === 'legacy') {
            return true;
        }
    } catch {
        /* ignore URL parsing issues */
    }
    try {
        return window.localStorage.getItem(WORKSPACE_ENGINE_OVERRIDE_KEY) === 'legacy';
    } catch {
        return false;
    }
}

export { idbRequest };
