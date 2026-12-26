import type {
    AtelierProject,
    ProjectRevision,
    ProjectWorkspace,
    WorkspaceStorageStatus,
} from './project-workspace';

export type WorkspaceDurableStatus = Exclude<WorkspaceStorageStatus, 'saving'>;

export type WorkspaceLoadError = 'unavailable' | 'blocked' | 'timeout' | 'failed';

export type WorkspaceConflictSource = 'indexeddb' | 'legacy-storage';

export type WorkspaceConflict = {
    id: string;
    projectId: string;
    faceId: string;
    source: WorkspaceConflictSource;
    localProject: AtelierProject;
    remoteProject: AtelierProject;
    baseVersion: number;
    remoteVersion: number;
    detectedAt: number;
};

export type WorkspaceStorageDelta = {
    upsertProjects: AtelierProject[];
    deleteProjectIds: string[];
    activeByFace: Record<string, string>;
    changedFaces?: string[];
    baseVersions: Record<string, number>;
    sequence: number;
    revision: number;
};

export type WorkspaceLoadResult = {
    workspace: ProjectWorkspace;
    storageStatus: WorkspaceDurableStatus;
    recovery: { raw: string; backupSaved: boolean } | null;
    revision: number;
    projectVersions: Record<string, number>;
    loadError?: WorkspaceLoadError;
    externalSource?: WorkspaceConflictSource;
    touchedProjectIds?: string[];
};

export type WorkspaceWriteResult = {
    ok: boolean;
    storageStatus: WorkspaceDurableStatus;
    recovery?: { raw: string; backupSaved: boolean } | null;
    revision: number;
    projectVersions?: Record<string, number>;
    conflicts?: WorkspaceConflict[];
    reason?: 'quota' | 'unavailable' | 'blocked' | 'aborted' | 'invalid' | 'conflict';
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
    storageVersion?: number;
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

function makeConflictId(projectId: string, remoteVersion: number, source: WorkspaceConflictSource) {
    return `conflict:${source}:${projectId}:${remoteVersion}:${Date.now()}`;
}

/**
 * Pure in-memory storage adapter (0.3a + 0.4 per-project revision checks).
 * Tracks per-project writes and enforces optimistic concurrency control identically to IndexedDB.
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
        sequences: number[];
    };
    setFailWritesWithQuota: (fail: boolean) => void;
    emitExternal: (workspace: ProjectWorkspace, revision: number) => void;
    commitExternalProject: (project: AtelierProject, notify?: boolean) => number;
} {
    const projects = new Map<string, AtelierProject>();
    const versions = new Map<string, number>();
    let activeByFace: Record<string, string> = {};
    let revision = initial?.revision ?? 0;
    let recovery = initial?.recovery ?? null;
    let failWritesWithQuota = initial?.failWritesWithQuota ?? false;
    const listeners = new Set<(result: WorkspaceLoadResult) => void>();
    const writtenProjectIds: string[] = [];
    const deletedProjectIds: string[] = [];
    const sequences: number[] = [];
    let batches = 0;

    if (initial?.workspace) {
        for (const p of initial.workspace.projects) {
            projects.set(p.id, cloneProject(p));
            versions.set(p.id, 1);
        }
        activeByFace = { ...initial.workspace.activeByFace };
    }

    function snapshot(extra?: {
        externalSource?: WorkspaceConflictSource;
        touchedProjectIds?: string[];
    }): WorkspaceLoadResult {
        const list = [...projects.values()].map(cloneProject);
        const projectVersions: Record<string, number> = {};
        for (const [id, ver] of versions.entries()) projectVersions[id] = ver;
        return {
            workspace: {
                version: 1,
                activeByFace: { ...activeByFace },
                projects: list,
            },
            storageStatus: recovery ? 'recovered' : 'saved',
            recovery,
            revision,
            projectVersions,
            ...extra,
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

        // Transactional per-project revision check before mutating any state.
        const conflicts: WorkspaceConflict[] = [];
        for (const p of delta.upsertProjects) {
            const stored = projects.get(p.id);
            const storedVer = versions.get(p.id) ?? 0;
            const expectedBase = delta.baseVersions[p.id] ?? 0;
            if (stored && storedVer !== expectedBase) {
                conflicts.push({
                    id: makeConflictId(p.id, storedVer, 'indexeddb'),
                    projectId: p.id,
                    faceId: p.faceId,
                    source: 'indexeddb',
                    localProject: cloneProject(p),
                    remoteProject: cloneProject(stored),
                    baseVersion: expectedBase,
                    remoteVersion: storedVer,
                    detectedAt: Date.now(),
                });
            }
        }
        if (conflicts.length > 0) {
            return {
                ok: false,
                storageStatus: 'memory',
                revision,
                reason: 'conflict',
                conflicts,
            };
        }

        batches += 1;
        sequences.push(delta.sequence);
        const updatedVersions: Record<string, number> = {};
        for (const p of delta.upsertProjects) {
            const nextVer = (versions.get(p.id) ?? 0) + 1;
            projects.set(p.id, cloneProject(p));
            versions.set(p.id, nextVer);
            updatedVersions[p.id] = nextVer;
            writtenProjectIds.push(p.id);
        }
        for (const deletedId of delta.deleteProjectIds) {
            projects.delete(deletedId);
            versions.delete(deletedId);
            deletedProjectIds.push(deletedId);
        }
        if (delta.changedFaces?.length) {
            for (const face of delta.changedFaces) {
                if (delta.activeByFace[face]) activeByFace[face] = delta.activeByFace[face];
                else delete activeByFace[face];
            }
        } else {
            activeByFace = { ...delta.activeByFace };
        }
        revision = Math.max(revision + 1, delta.revision);
        if (options?.recovery !== undefined) recovery = options.recovery;
        return {
            ok: true,
            storageStatus: recovery ? 'recovered' : 'saved',
            recovery,
            revision,
            projectVersions: updatedVersions,
        };
    }

    return {
        kind: 'memory',
        isAsync: false,
        loadSync: () => snapshot(),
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
                sequences: [...sequences],
            };
        },
        setFailWritesWithQuota(fail) {
            failWritesWithQuota = fail;
        },
        emitExternal(workspace, nextRevision) {
            projects.clear();
            versions.clear();
            for (const p of workspace.projects) {
                projects.set(p.id, cloneProject(p));
                versions.set(p.id, nextRevision);
            }
            activeByFace = { ...workspace.activeByFace };
            revision = nextRevision;
            const result = snapshot({
                externalSource: 'indexeddb',
                touchedProjectIds: workspace.projects.map(p => p.id),
            });
            for (const listener of listeners) listener(result);
        },
        commitExternalProject(project, notify = true) {
            const nextVer = (versions.get(project.id) ?? 0) + 1;
            projects.set(project.id, cloneProject(project));
            versions.set(project.id, nextVer);
            if (!activeByFace[project.faceId]) activeByFace[project.faceId] = project.id;
            revision += 1;
            if (notify) {
                const result = snapshot({
                    externalSource: 'indexeddb',
                    touchedProjectIds: [project.id],
                });
                for (const listener of listeners) listener(result);
            }
            return nextVer;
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

    function versionsFor(workspace: ProjectWorkspace): Record<string, number> {
        const map: Record<string, number> = {};
        for (const p of workspace.projects) map[p.id] = 1;
        return map;
    }

    function loadFromRaw(raw: string | null): WorkspaceLoadResult {
        const valid = raw ? legacy.parseWorkspace(raw) : emptyWorkspace();
        if (valid) {
            const recovery = legacy.readSavedRecovery();
            return {
                workspace: valid,
                storageStatus: recovery ? 'recovered' : 'saved',
                recovery,
                revision,
                projectVersions: versionsFor(valid),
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
            projectVersions: versionsFor(workspace),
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
                projectVersions: {},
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
                    projectVersions: versionsFor(workspace),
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

function splitProject(
    project: AtelierProject,
    storageVersion: number
): {
    record: StoredProjectRecord;
    revisions: StoredRevisionRecord[];
} {
    const { revisions, ...rest } = project;
    return {
        record: {
            ...rest,
            revisionOrder: revisions.map(r => r.id),
            storageVersion,
        },
        revisions: revisions.map(rev => ({ ...rev, projectId: project.id })),
    };
}

function assembleWorkspace(
    meta: StoredWorkspaceMeta | undefined,
    projectRecords: StoredProjectRecord[],
    revisionRecords: StoredRevisionRecord[]
): { workspace: ProjectWorkspace; revision: number; projectVersions: Record<string, number> } {
    const revsById = new Map<string, ProjectRevision>();
    const revsByProject = new Map<string, ProjectRevision[]>();
    for (const raw of revisionRecords) {
        const { projectId, ...rev } = raw;
        revsById.set(rev.id, rev);
        const list = revsByProject.get(projectId) ?? [];
        list.push(rev);
        revsByProject.set(projectId, list);
    }

    const projectVersions: Record<string, number> = {};
    const projects: AtelierProject[] = projectRecords.map(rec => {
        const { revisionOrder, storageVersion, ...rest } = rec;
        projectVersions[rec.id] = storageVersion ?? 1;
        const ordered: ProjectRevision[] = [];
        const seen = new Set<string>();
        for (const revId of revisionOrder ?? []) {
            const found = revsById.get(revId);
            if (found && !seen.has(revId)) {
                seen.add(revId);
                ordered.push(found);
            }
        }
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
        projectVersions,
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
 * Production IndexedDB adapter (0.3c + 0.4 transactional concurrency & legacy-tab detection).
 */
export function createIndexedDbWorkspaceAdapter(
    legacy: LegacyWorkspaceReader,
    options: {
        dbName?: string;
        workspaceKey?: string;
        openTimeoutMs?: number;
        onMigrationPhase?: (
            phase: 'before-copy' | 'after-copy-before-verify' | 'after-verify'
        ) => void;
    } = {}
): WorkspaceStorageAdapter {
    const dbName = options.dbName ?? WORKSPACE_IDB_NAME;
    const workspaceKey = options.workspaceKey ?? 'atelier-workspace-v1';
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
        if (existing.migrationMeta?.state === 'completed') {
            const { workspace, revision, projectVersions } = assembleWorkspace(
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
                projectVersions,
            };
        }

        const source = readLegacyMigrationSource();
        options.onMigrationPhase?.('before-copy');

        const targetRevision = Math.max(1, existing.workspaceMeta?.revision ?? 0);
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction([STORE_META, STORE_PROJECTS, STORE_REVISIONS], 'readwrite');
            const metaStore = tx.objectStore(STORE_META);
            const projStore = tx.objectStore(STORE_PROJECTS);
            const revStore = tx.objectStore(STORE_REVISIONS);

            projStore.clear();
            revStore.clear();

            for (const project of source.workspace.projects) {
                const { record, revisions } = splitProject(project, 1);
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

        options.onMigrationPhase?.('after-copy-before-verify');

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
            projectVersions: assembled.projectVersions,
        };
    }

    async function load(): Promise<WorkspaceLoadResult> {
        const opened = await openWorkspaceDb(dbName, openTimeoutMs);
        if (!opened.ok) {
            const fallback = readLegacyMigrationSource();
            const versions: Record<string, number> = {};
            for (const p of fallback.workspace.projects) versions[p.id] = 1;
            return {
                workspace: fallback.workspace,
                storageStatus: 'memory',
                recovery: fallback.recovery,
                revision: 0,
                projectVersions: versions,
                loadError: opened.error,
            };
        }
        const db = opened.db;
        try {
            const existing = await readAllFromDb(db);
            return await migrateFromLegacyIfNeeded(db, existing);
        } catch {
            const fallback = readLegacyMigrationSource();
            const versions: Record<string, number> = {};
            for (const p of fallback.workspace.projects) versions[p.id] = 1;
            return {
                workspace: fallback.workspace,
                storageStatus: 'memory',
                recovery: fallback.recovery,
                revision: 0,
                projectVersions: versions,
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
            const conflictingProjects: Array<{
                project: AtelierProject;
                baseVersion: number;
                remoteVersion: number;
            }> = [];
            const committedVersions: Record<string, number> = {};
            let committedRevision = delta.revision;

            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction(
                    [STORE_META, STORE_PROJECTS, STORE_REVISIONS],
                    'readwrite'
                );
                const metaStore = tx.objectStore(STORE_META);
                const projStore = tx.objectStore(STORE_PROJECTS);
                const revStore = tx.objectStore(STORE_REVISIONS);

                let abortedForConflict = false;
                const deleteSet = new Set(delta.deleteProjectIds);
                for (const projectId of deleteSet) {
                    const prevReq = projStore.get(projectId);
                    prevReq.onsuccess = () => {
                        if (abortedForConflict) return;
                        const prev = prevReq.result as StoredProjectRecord | undefined;
                        for (const revId of prev?.revisionOrder ?? []) {
                            revStore.delete(revId);
                        }
                        projStore.delete(projectId);
                    };
                }

                for (const project of delta.upsertProjects) {
                    const prevReq = projStore.get(project.id);
                    prevReq.onsuccess = () => {
                        if (abortedForConflict) return;
                        const prev = prevReq.result as StoredProjectRecord | undefined;
                        const storedVer = prev ? (prev.storageVersion ?? 1) : 0;
                        const expectedBase = delta.baseVersions[project.id] ?? 0;

                        // Optimistic concurrency check inside the readwrite transaction.
                        if (prev && storedVer !== expectedBase) {
                            abortedForConflict = true;
                            conflictingProjects.push({
                                project: cloneProject(project),
                                baseVersion: expectedBase,
                                remoteVersion: storedVer,
                            });
                            tx.abort();
                            return;
                        }

                        const nextVer = storedVer + 1;
                        committedVersions[project.id] = nextVer;
                        const { record, revisions } = splitProject(project, nextVer);
                        const nextRevIds = new Set(record.revisionOrder);
                        const prevRevIds = new Set(prev?.revisionOrder ?? []);
                        for (const oldId of prevRevIds) {
                            if (!nextRevIds.has(oldId)) revStore.delete(oldId);
                        }
                        for (const rev of revisions) {
                            if (!prevRevIds.has(rev.id)) {
                                revStore.put(rev);
                            }
                        }
                        projStore.put(record);
                    };
                }

                const metaReq = metaStore.get('workspace');
                metaReq.onsuccess = () => {
                    if (abortedForConflict) return;
                    const existingMeta = metaReq.result as StoredWorkspaceMeta | undefined;
                    const mergedActive: Record<string, string> = {
                        ...existingMeta?.activeByFace,
                    };
                    if (delta.changedFaces?.length) {
                        for (const face of delta.changedFaces) {
                            if (delta.activeByFace[face]) {
                                mergedActive[face] = delta.activeByFace[face];
                            } else {
                                delete mergedActive[face];
                            }
                        }
                    } else {
                        for (const [face, pid] of Object.entries(delta.activeByFace)) {
                            mergedActive[face] = pid;
                        }
                    }
                    // Strip deleted project IDs from activeByFace if not replaced
                    for (const [face, pid] of Object.entries(mergedActive)) {
                        if (deleteSet.has(pid) && delta.activeByFace[face] !== pid) {
                            delete mergedActive[face];
                        }
                    }
                    committedRevision = Math.max((existingMeta?.revision ?? 0) + 1, delta.revision);
                    metaStore.put({
                        key: 'workspace',
                        version: 1,
                        activeByFace: mergedActive,
                        revision: committedRevision,
                        updatedAt: Date.now(),
                    } satisfies StoredWorkspaceMeta);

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
                };

                tx.oncomplete = () => resolve();
                tx.onabort = () => {
                    if (abortedForConflict) resolve();
                    else reject(tx.error ?? new Error('Write transaction aborted'));
                };
                tx.onerror = () => {
                    if (abortedForConflict) resolve();
                    else reject(tx.error ?? new Error('Write transaction failed'));
                };
            });

            if (conflictingProjects.length > 0) {
                const currentDb = await readAllFromDb(db);
                const assembled = assembleWorkspace(
                    currentDb.workspaceMeta,
                    currentDb.projects,
                    currentDb.revisions
                );
                const remoteById = new Map(assembled.workspace.projects.map(p => [p.id, p]));
                const conflicts: WorkspaceConflict[] = [];
                for (const item of conflictingProjects) {
                    const remote = remoteById.get(item.project.id);
                    if (!remote) continue;
                    conflicts.push({
                        id: makeConflictId(item.project.id, item.remoteVersion, 'indexeddb'),
                        projectId: item.project.id,
                        faceId: item.project.faceId,
                        source: 'indexeddb',
                        localProject: item.project,
                        remoteProject: remote,
                        baseVersion: item.baseVersion,
                        remoteVersion: item.remoteVersion,
                        detectedAt: Date.now(),
                    });
                }
                return {
                    ok: false,
                    storageStatus: 'memory',
                    revision: assembled.revision,
                    reason: 'conflict',
                    conflicts,
                };
            }

            const touchedProjectIds = [
                ...delta.upsertProjects.map(p => p.id),
                ...delta.deleteProjectIds,
            ];
            channel?.postMessage({
                type: 'workspace-updated',
                sender: instanceId,
                revision: committedRevision,
                touchedProjectIds,
            });
            return {
                ok: true,
                storageStatus: options?.recovery ? 'recovered' : 'saved',
                recovery: options?.recovery,
                revision: committedRevision,
                projectVersions: committedVersions,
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
            const onMessage = (event: MessageEvent) => {
                const data = event.data as {
                    type?: string;
                    sender?: string;
                    touchedProjectIds?: string[];
                } | null;
                if (data?.type !== 'workspace-updated' || data.sender === instanceId) return;
                void load().then(
                    loaded =>
                        listener({
                            ...loaded,
                            externalSource: 'indexeddb',
                            touchedProjectIds: data.touchedProjectIds,
                        }),
                    () => undefined
                );
            };
            channel?.addEventListener('message', onMessage);

            // Detect an older tab still writing to legacy localStorage (`atelier-workspace-v1`).
            const onStorage = (event: StorageEvent) => {
                if (event.key !== workspaceKey || !event.newValue) return;
                const parsed = legacy.parseWorkspace(event.newValue);
                if (!parsed) return;
                const versions: Record<string, number> = {};
                for (const p of parsed.projects) versions[p.id] = 1;
                listener({
                    workspace: parsed,
                    storageStatus: 'saved',
                    recovery: null,
                    revision: 0,
                    projectVersions: versions,
                    externalSource: 'legacy-storage',
                    touchedProjectIds: parsed.projects.map(p => p.id),
                });
            };
            if (typeof window !== 'undefined') {
                window.addEventListener('storage', onStorage);
            }

            return () => {
                channel?.removeEventListener('message', onMessage);
                if (typeof window !== 'undefined') {
                    window.removeEventListener('storage', onStorage);
                }
            };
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
