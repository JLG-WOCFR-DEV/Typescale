import type { PathCommand } from 'fontkit';
import { MAX_TEXT_IMPORT_BYTES } from './import-limits';
import {
    cloneProjectKerning,
    hasAnyKerningPairs,
    isProjectKerning,
    normalizeProjectKerning,
    type ProjectKerning,
} from './kerning';
import type { TdGlyph } from './td-outline';
import {
    createIndexedDbWorkspaceAdapter,
    createLegacyLocalStorageAdapter,
    isLegacyStorageOverrideActive,
    type LegacyWorkspaceReader,
    type WorkspaceConflict,
    type WorkspaceLoadError,
    type WorkspaceLoadResult,
    type WorkspaceStorageAdapter,
    type WorkspaceStorageDelta,
} from './workspace-storage';

export const WORKSPACE_KEY = 'atelier-workspace-v1';
export const WORKSPACE_RECOVERY_KEY = 'atelier-workspace-recovery-v1';
const LEGACY_KEY_PREFIX = 'atelier-td-font-v3:';
export const MAX_PROJECTS = 100;
const MAX_REVISIONS = 20;
const MAX_GLYPHS_PER_MASTER = 2_048;
const MAX_COMMANDS_PER_GLYPH = 20_000;
const MAX_SETTINGS = 512;
export const MAX_TEXT_SETTING_LENGTH = 20_000;
const MAX_COORDINATE = 10_000_000;
const MAX_UNDO_STEPS = 30;
const MERGE_WINDOW_MS = 1_500;

const COMMAND_ARG_COUNTS = {
    moveTo: 2,
    lineTo: 2,
    quadraticCurveTo: 4,
    bezierCurveTo: 6,
    closePath: 0,
} as const satisfies Record<PathCommand['command'], number>;

export type WorkspaceStorageStatus = 'saved' | 'saving' | 'memory' | 'recovered';
export type ProjectSetting = string | number | boolean | null;
export type ProjectSettings = Record<string, ProjectSetting>;

export type ProjectRevision = {
    id: string;
    label: string;
    createdAt: number;
    familyName: string;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    settings: ProjectSettings;
    kerning?: ProjectKerning;
};

export type AtelierProject = {
    id: string;
    faceId: string;
    familyName: string;
    createdAt: number;
    updatedAt: number;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    settings: ProjectSettings;
    kerning?: ProjectKerning;
    revisions: ProjectRevision[];
};

export type ProjectWorkspace = {
    version: 1;
    activeByFace: Record<string, string>;
    projects: AtelierProject[];
};

export type PortableProjectRevision = Omit<ProjectRevision, 'id'>;

export type PortableAtelierProject = {
    format: 'atelier-project-v1';
    sourceFaceId: string;
    familyName: string;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    settings: ProjectSettings;
    kerning?: ProjectKerning;
    revisions: PortableProjectRevision[];
};

export type WorkspaceSnapshot = {
    workspace: ProjectWorkspace;
    storageStatus: WorkspaceStorageStatus;
    recovery: { raw: string; backupSaved: boolean } | null;
    mutationError: 'invalid' | 'capacity' | null;
    loadError?: WorkspaceLoadError;
    conflicts?: WorkspaceConflict[];
};

type UndoableProjectState = Pick<
    AtelierProject,
    'familyName' | 'glyphs' | 'bold' | 'settings' | 'kerning'
>;

type ProjectHistory = {
    past: UndoableProjectState[];
    future: UndoableProjectState[];
    open: boolean;
    openToken: number;
    lastMergeKey: string | null;
    lastMutationAt: number;
};

type HistoryPolicy = 'ignore' | { mergeKey?: string };

const EMPTY_WORKSPACE: ProjectWorkspace = {
    version: 1,
    activeByFace: {},
    projects: [],
};

const DRAG_COALESCE_MS = 120;

let snapshot: WorkspaceSnapshot | null = null;
let hydrated = false;
let hydrationPromise: Promise<WorkspaceSnapshot> | null = null;
let persistenceBlocked = false;
let writeRevision = 0;
let writeSequence = 0;
let committedProjectVersions: Record<string, number> = {};
let adapter: WorkspaceStorageAdapter | null = null;
let unsubscribeExternal: (() => void) | null = null;

// Coalescing ordered async write queue (per-project delta batching + optimistic concurrency, 0.3/0.4).
let inFlightWrite: Promise<void> | null = null;
let inFlightProjectIds = new Set<string>();
let coalesceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingWorkspace: ProjectWorkspace | null = null;
const pendingUpserts = new Map<string, AtelierProject>();
const pendingDeletes = new Set<string>();
const pendingBaseVersions = new Map<string, number>();
const pendingChangedFaces = new Set<string>();
let pendingActiveByFace: Record<string, string> | null = null;
let pendingRecovery: { raw: string; backupSaved: boolean } | null | undefined;
let pendingPreserveStatus: Exclude<WorkspaceStorageStatus, 'saving'> | undefined;
let activeConflicts: WorkspaceConflict[] = [];

const listeners = new Set<() => void>();
const projectHistories = new Map<string, ProjectHistory>();

function id(prefix: 'project' | 'revision'): string {
    const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
    return `${prefix}-${random}`;
}

function isPathCommand(value: unknown): value is PathCommand {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const command = value as Partial<PathCommand>;
    if (
        typeof command.command !== 'string' ||
        !(command.command in COMMAND_ARG_COUNTS) ||
        !Array.isArray(command.args)
    ) {
        return false;
    }
    const name = command.command as PathCommand['command'];
    return (
        command.args.length === COMMAND_ARG_COUNTS[name] &&
        command.args.every(
            item =>
                typeof item === 'number' &&
                Number.isFinite(item) &&
                Math.abs(item) <= MAX_COORDINATE
        )
    );
}

function isGlyphList(value: unknown): value is TdGlyph[] {
    return Array.isArray(value) && value.length <= MAX_GLYPHS_PER_MASTER && value.every(isGlyph);
}

function isGlyph(value: unknown): value is TdGlyph {
    if (!value || typeof value !== 'object') return false;
    const glyph = value as Partial<TdGlyph>;
    return (
        typeof glyph.char === 'string' &&
        [...glyph.char].length === 1 &&
        typeof glyph.advance === 'number' &&
        Number.isFinite(glyph.advance) &&
        glyph.advance > 0 &&
        Array.isArray(glyph.commands) &&
        glyph.commands.length <= MAX_COMMANDS_PER_GLYPH &&
        glyph.commands.every(isPathCommand) &&
        (glyph.source === 'figma' || glyph.source === 'construction')
    );
}

function isSettings(value: unknown): value is ProjectSettings {
    return (
        !!value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        Object.entries(value).length <= MAX_SETTINGS &&
        Object.entries(value).every(
            ([key, item]) =>
                key.length <= 200 &&
                (item === null ||
                    (typeof item === 'string' && item.length <= MAX_TEXT_SETTING_LENGTH) ||
                    (typeof item === 'number' && Number.isFinite(item)) ||
                    typeof item === 'boolean')
        )
    );
}

function isRevision(value: unknown): value is ProjectRevision {
    if (!value || typeof value !== 'object') return false;
    const revision = value as Partial<ProjectRevision>;
    return (
        typeof revision.id === 'string' &&
        revision.id.length <= 200 &&
        typeof revision.label === 'string' &&
        revision.label.length <= 200 &&
        typeof revision.createdAt === 'number' &&
        Number.isFinite(revision.createdAt) &&
        typeof revision.familyName === 'string' &&
        revision.familyName.length <= 200 &&
        isGlyphList(revision.glyphs) &&
        isGlyphList(revision.bold) &&
        isSettings(revision.settings) &&
        (revision.kerning === undefined || isProjectKerning(revision.kerning))
    );
}

function isPortableRevision(value: unknown): value is PortableProjectRevision {
    if (!value || typeof value !== 'object') return false;
    const revision = value as Partial<PortableProjectRevision>;
    return (
        typeof revision.label === 'string' &&
        revision.label.length <= 200 &&
        typeof revision.createdAt === 'number' &&
        Number.isFinite(revision.createdAt) &&
        typeof revision.familyName === 'string' &&
        revision.familyName.length <= 200 &&
        isGlyphList(revision.glyphs) &&
        isGlyphList(revision.bold) &&
        isSettings(revision.settings) &&
        (revision.kerning === undefined || isProjectKerning(revision.kerning))
    );
}

function isProject(value: unknown): value is AtelierProject {
    if (!value || typeof value !== 'object') return false;
    const project = value as Partial<AtelierProject>;
    return (
        typeof project.id === 'string' &&
        project.id.length <= 200 &&
        typeof project.faceId === 'string' &&
        project.faceId.length <= 100 &&
        typeof project.familyName === 'string' &&
        project.familyName.length <= 200 &&
        typeof project.createdAt === 'number' &&
        Number.isFinite(project.createdAt) &&
        typeof project.updatedAt === 'number' &&
        Number.isFinite(project.updatedAt) &&
        isGlyphList(project.glyphs) &&
        isGlyphList(project.bold) &&
        isSettings(project.settings) &&
        (project.kerning === undefined || isProjectKerning(project.kerning)) &&
        Array.isArray(project.revisions) &&
        project.revisions.length <= MAX_REVISIONS &&
        project.revisions.every(isRevision)
    );
}

function isWorkspace(value: unknown): value is ProjectWorkspace {
    if (!value || typeof value !== 'object') return false;
    const workspace = value as Partial<ProjectWorkspace>;
    if (
        workspace.version !== 1 ||
        !workspace.activeByFace ||
        typeof workspace.activeByFace !== 'object' ||
        Array.isArray(workspace.activeByFace) ||
        !Array.isArray(workspace.projects) ||
        workspace.projects.length > MAX_PROJECTS ||
        !workspace.projects.every(isProject)
    )
        return false;
    const projects = workspace.projects;
    if (new Set(projects.map(project => project.id)).size !== projects.length) return false;
    return (
        Object.entries(workspace.activeByFace).every(([faceId, projectId]) =>
            projects.some(project => project.id === projectId && project.faceId === faceId)
        ) &&
        projects.every(project =>
            projects.some(
                candidate =>
                    candidate.id === workspace.activeByFace?.[project.faceId] &&
                    candidate.faceId === project.faceId
            )
        )
    );
}

function workspaceJSON(workspace: ProjectWorkspace): string | null {
    if (!isWorkspace(workspace)) return null;
    try {
        const raw = JSON.stringify(workspace);
        return raw.length <= MAX_TEXT_IMPORT_BYTES ? raw : null;
    } catch {
        return null;
    }
}

function parseWorkspace(raw: string): ProjectWorkspace | null {
    if (raw.length > MAX_TEXT_IMPORT_BYTES) return null;
    try {
        const value: unknown = JSON.parse(raw);
        return isWorkspace(value) ? value : null;
    } catch {
        return null;
    }
}

function recoverSettings(value: unknown): ProjectSettings {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
        Object.entries(value)
            .flatMap(([key, item]) => {
                if (key.length > 200) return [];
                if (typeof item === 'string') {
                    let text = item.slice(0, MAX_TEXT_SETTING_LENGTH);
                    // Do not leave half a surrogate pair at the recovery boundary.
                    if (text.length < item.length && /[\uD800-\uDBFF]$/.test(text))
                        text = text.slice(0, -1);
                    return [[key, text]];
                }
                return item === null ||
                    typeof item === 'boolean' ||
                    (typeof item === 'number' && Number.isFinite(item))
                    ? [[key, item]]
                    : [];
            })
            .slice(0, MAX_SETTINGS)
    );
}

function recoverWorkspace(raw: string): ProjectWorkspace {
    try {
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== 'object') return EMPTY_WORKSPACE;
        const workspace = value as Partial<ProjectWorkspace>;
        if (workspace.version !== 1 || !Array.isArray(workspace.projects)) return EMPTY_WORKSPACE;
        const seen = new Set<string>();
        const projects = workspace.projects
            .flatMap(value => {
                if (!value || typeof value !== 'object') return [];
                const project = value as AtelierProject;
                const recovered = {
                    ...project,
                    settings: recoverSettings(project.settings),
                    revisions: Array.isArray(project.revisions)
                        ? project.revisions
                              .flatMap(revision => {
                                  if (!revision || typeof revision !== 'object') return [];
                                  const repaired = {
                                      ...revision,
                                      settings: recoverSettings(revision.settings),
                                  };
                                  return isRevision(repaired) ? [repaired] : [];
                              })
                              .slice(0, MAX_REVISIONS)
                        : [],
                };
                if (!isProject(recovered) || seen.has(recovered.id)) return [];
                seen.add(recovered.id);
                return [recovered];
            })
            .slice(0, MAX_PROJECTS);
        const activeByFace: Record<string, string> = {};
        for (const project of [...projects]
            .reverse()
            .sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt)) {
            if (!Object.hasOwn(activeByFace, project.faceId)) {
                Object.defineProperty(activeByFace, project.faceId, {
                    value: project.id,
                    enumerable: true,
                    writable: true,
                    configurable: true,
                });
            }
        }
        if (workspace.activeByFace && typeof workspace.activeByFace === 'object') {
            for (const [faceId, projectId] of Object.entries(workspace.activeByFace)) {
                if (
                    projects.some(project => project.id === projectId && project.faceId === faceId)
                ) {
                    Object.defineProperty(activeByFace, faceId, {
                        value: projectId,
                        enumerable: true,
                        writable: true,
                        configurable: true,
                    });
                }
            }
        }
        return { version: 1, projects, activeByFace };
    } catch {
        return EMPTY_WORKSPACE;
    }
}

function savedRecovery(): WorkspaceSnapshot['recovery'] {
    try {
        const raw = localStorage.getItem(WORKSPACE_RECOVERY_KEY);
        return raw ? { raw, backupSaved: true } : null;
    } catch {
        return null;
    }
}

function backupRecovery(raw: string): boolean {
    try {
        if (localStorage.getItem(WORKSPACE_RECOVERY_KEY) !== raw) {
            localStorage.setItem(WORKSPACE_RECOVERY_KEY, raw);
        }
        return true;
    } catch {
        return false;
    }
}

function readAllLegacyFaces(): { projects: AtelierProject[]; recovered: boolean } {
    const projects: AtelierProject[] = [];
    let recovered = false;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith(LEGACY_KEY_PREFIX)) continue;
            const faceId = decodeURIComponent(key.slice(LEGACY_KEY_PREFIX.length));
            const res = readLegacy(faceId);
            if (res.recovered) recovered = true;
            if (res.project) projects.push(res.project);
        }
    } catch {
        /* ignore storage enumeration failures */
    }
    return { projects, recovered };
}

function legacyReader(): LegacyWorkspaceReader {
    return {
        readLegacyWorkspaceRaw: () => localStorage.getItem(WORKSPACE_KEY),
        parseWorkspace,
        recoverWorkspace,
        readSavedRecovery: savedRecovery,
        backupRecovery,
        readAllLegacyFaces,
        readLegacyFace: readLegacy,
        serializeLegacyWorkspace: workspaceJSON,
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

export function defaultProductionWorkspaceAdapter(): WorkspaceStorageAdapter {
    const legacy = legacyReader();
    const useLegacy =
        Boolean(import.meta.env.VITEST) ||
        typeof indexedDB === 'undefined' ||
        isLegacyStorageOverrideActive();
    return useLegacy
        ? createLegacyLocalStorageAdapter(legacy, WORKSPACE_KEY)
        : createIndexedDbWorkspaceAdapter(legacy);
}

function activeAdapter(): WorkspaceStorageAdapter {
    if (!adapter) {
        adapter = defaultProductionWorkspaceAdapter();
        bindExternalListener(adapter);
    }
    return adapter;
}

function projectsDiffer(a: AtelierProject, b: AtelierProject): boolean {
    return (
        a.familyName !== b.familyName ||
        JSON.stringify(a.glyphs) !== JSON.stringify(b.glyphs) ||
        JSON.stringify(a.bold) !== JSON.stringify(b.bold) ||
        JSON.stringify(a.settings) !== JSON.stringify(b.settings) ||
        JSON.stringify(cloneProjectKerning(a.kerning)) !==
            JSON.stringify(cloneProjectKerning(b.kerning)) ||
        JSON.stringify(a.revisions) !== JSON.stringify(b.revisions)
    );
}

function mergeConflicts(incoming: readonly WorkspaceConflict[]) {
    if (!incoming.length) return;
    const byProject = new Map(activeConflicts.map(c => [c.projectId, c]));
    for (const conflict of incoming) {
        byProject.set(conflict.projectId, conflict);
    }
    activeConflicts = [...byProject.values()];
}

function withConflicts(base: WorkspaceSnapshot): WorkspaceSnapshot {
    if (activeConflicts.length) return { ...base, conflicts: [...activeConflicts] };
    if (!('conflicts' in base)) return base;
    const next = { ...base };
    delete next.conflicts;
    return next;
}

function applyLoadedResult(result: WorkspaceLoadResult): WorkspaceSnapshot {
    writeRevision = Math.max(writeRevision, result.revision);
    committedProjectVersions = { ...result.projectVersions };
    persistenceBlocked = Boolean(result.loadError);
    const next: WorkspaceSnapshot = withConflicts({
        workspace: result.workspace,
        storageStatus: result.storageStatus,
        recovery: result.recovery,
        mutationError: null,
        ...(result.loadError ? { loadError: result.loadError } : {}),
    });
    snapshot = next;
    return next;
}

function handleExternalUpdate(result: WorkspaceLoadResult) {
    // An older tab wrote directly to legacy localStorage while this tab runs on IndexedDB.
    if (result.externalSource === 'legacy-storage' && snapshot) {
        const localById = new Map(snapshot.workspace.projects.map(p => [p.id, p]));
        const localByFace = new Map(snapshot.workspace.projects.map(p => [p.faceId, p]));
        const legacyConflicts: WorkspaceConflict[] = [];
        for (const remote of result.workspace.projects) {
            const match = localById.get(remote.id) ?? localByFace.get(remote.faceId);
            if (match && projectsDiffer(match, remote)) {
                legacyConflicts.push({
                    id: `conflict:legacy-storage:${match.id}:${Date.now()}`,
                    projectId: match.id,
                    faceId: match.faceId,
                    source: 'legacy-storage',
                    localProject: structuredClone(match),
                    remoteProject: structuredClone(remote),
                    baseVersion: committedProjectVersions[match.id] ?? 1,
                    remoteVersion: committedProjectVersions[match.id] ?? 1,
                    detectedAt: Date.now(),
                });
            }
        }
        if (legacyConflicts.length > 0) {
            mergeConflicts(legacyConflicts);
            snapshot = withConflicts(snapshot);
            emit();
        }
        return;
    }

    // Standard sync-adapter replacement when there are no local dirty writes.
    if (!activeAdapter().isAsync && !inFlightWrite && !pendingWorkspace) {
        applyLoadedResult(result);
        projectHistories.clear();
        emit();
        return;
    }

    // Async IndexedDB cross-tab update: merge untouched projects cleanly, flag conflicts on dirty ones!
    if (!snapshot) {
        applyLoadedResult(result);
        emit();
        return;
    }

    const dirtyIds = new Set<string>([
        ...pendingUpserts.keys(),
        ...pendingDeletes,
        ...inFlightProjectIds,
    ]);
    const localById = new Map(snapshot.workspace.projects.map(p => [p.id, p]));
    const remoteById = new Map(result.workspace.projects.map(p => [p.id, p]));
    const mergedProjects: AtelierProject[] = [];
    const seen = new Set<string>();
    const detectedConflicts: WorkspaceConflict[] = [];

    for (const remote of result.workspace.projects) {
        seen.add(remote.id);
        const local = localById.get(remote.id);
        const remoteVer = result.projectVersions[remote.id] ?? 1;
        const knownVer = committedProjectVersions[remote.id] ?? 0;

        if (
            dirtyIds.has(remote.id) &&
            local &&
            remoteVer !== knownVer &&
            projectsDiffer(local, remote)
        ) {
            // Preserve local draft in memory and raise a conflict for explicit user resolution.
            mergedProjects.push(local);
            detectedConflicts.push({
                id: `conflict:indexeddb:${remote.id}:${remoteVer}:${Date.now()}`,
                projectId: remote.id,
                faceId: remote.faceId,
                source: 'indexeddb',
                localProject: structuredClone(local),
                remoteProject: structuredClone(remote),
                baseVersion: pendingBaseVersions.get(remote.id) ?? knownVer,
                remoteVersion: remoteVer,
                detectedAt: Date.now(),
            });
        } else if (dirtyIds.has(remote.id) && local) {
            mergedProjects.push(local);
        } else {
            mergedProjects.push(remote);
            committedProjectVersions[remote.id] = remoteVer;
            if (local && projectsDiffer(local, remote)) {
                projectHistories.delete(remote.id);
            }
        }
    }

    // Preserve local newly created (not yet committed) projects.
    for (const local of snapshot.workspace.projects) {
        if (!seen.has(local.id) && dirtyIds.has(local.id)) {
            mergedProjects.push(local);
        } else if (!seen.has(local.id) && !remoteById.has(local.id)) {
            delete committedProjectVersions[local.id];
            projectHistories.delete(local.id);
        }
    }

    const mergedActive: Record<string, string> = { ...result.workspace.activeByFace };
    for (const face of pendingChangedFaces) {
        const localActive = snapshot.workspace.activeByFace[face];
        if (localActive) mergedActive[face] = localActive;
    }

    writeRevision = Math.max(writeRevision, result.revision);
    if (detectedConflicts.length > 0) mergeConflicts(detectedConflicts);

    snapshot = withConflicts({
        ...snapshot,
        workspace: { version: 1, activeByFace: mergedActive, projects: mergedProjects },
    });
    emit();
}

function bindExternalListener(target: WorkspaceStorageAdapter) {
    unsubscribeExternal?.();
    unsubscribeExternal = target.subscribeExternal(handleExternalUpdate);
}

function clearCoalesceTimer() {
    if (coalesceTimer !== null) {
        clearTimeout(coalesceTimer);
        coalesceTimer = null;
    }
}

export function setWorkspaceStorageAdapter(next: WorkspaceStorageAdapter | null) {
    unsubscribeExternal?.();
    unsubscribeExternal = null;
    clearCoalesceTimer();
    adapter = next;
    snapshot = null;
    hydrated = false;
    hydrationPromise = null;
    persistenceBlocked = false;
    writeRevision = 0;
    writeSequence = 0;
    committedProjectVersions = {};
    inFlightWrite = null;
    inFlightProjectIds.clear();
    pendingWorkspace = null;
    pendingUpserts.clear();
    pendingDeletes.clear();
    pendingBaseVersions.clear();
    pendingChangedFaces.clear();
    pendingActiveByFace = null;
    pendingRecovery = undefined;
    pendingPreserveStatus = undefined;
    activeConflicts = [];
    projectHistories.clear();
    if (adapter) bindExternalListener(adapter);
}

export function getWorkspaceStorageAdapter(): WorkspaceStorageAdapter {
    return activeAdapter();
}

export async function hydrateWorkspace(): Promise<WorkspaceSnapshot> {
    if (hydrated && snapshot) return snapshot;
    if (hydrationPromise) return hydrationPromise;
    const currentAdapter = activeAdapter();
    hydrationPromise = currentAdapter
        .load()
        .then(result => {
            hydrated = true;
            const next = applyLoadedResult(result);
            emit();
            return next;
        })
        .catch(() => {
            hydrated = true;
            const next = applyLoadedResult({
                workspace: EMPTY_WORKSPACE,
                storageStatus: 'memory',
                recovery: null,
                revision: 0,
                projectVersions: {},
                loadError: 'failed',
            });
            emit();
            return next;
        })
        .finally(() => {
            hydrationPromise = null;
        });
    return hydrationPromise;
}

export async function retryWorkspaceHydration(): Promise<WorkspaceSnapshot> {
    hydrated = false;
    hydrationPromise = null;
    persistenceBlocked = false;
    return hydrateWorkspace();
}

/**
 * Synchronously kick off any coalesced drag write immediately (called on room change,
 * visibilitychange, and pagehide so the last value is never dropped).
 */
export function flushPendingWorkspaceWrite(): void {
    clearCoalesceTimer();
    if (pendingWorkspace && !inFlightWrite) {
        drainWriteQueue();
    }
}

export async function flushWorkspaceWrites(): Promise<void> {
    clearCoalesceTimer();
    while (inFlightWrite || pendingWorkspace) {
        if (inFlightWrite) await inFlightWrite;
        if (pendingWorkspace) drainWriteQueue();
    }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('pagehide', () => flushPendingWorkspaceWrite());
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flushPendingWorkspaceWrite();
    });
}

function loadSyncInitial(): WorkspaceSnapshot {
    const currentAdapter = activeAdapter();
    if (currentAdapter.loadSync) {
        return applyLoadedResult(currentAdapter.loadSync());
    }
    // Async adapter accessed before hydrateWorkspace() finished: stay memory-only without
    // creating or overwriting durable records until hydration completes.
    return {
        workspace: EMPTY_WORKSPACE,
        storageStatus: 'memory',
        recovery: null,
        mutationError: null,
    };
}

function current(): WorkspaceSnapshot {
    snapshot ??= loadSyncInitial();
    return snapshot;
}

function emit() {
    for (const listener of listeners) listener();
}

function rejectMutation(reason: WorkspaceSnapshot['mutationError']): false {
    const state = current();
    if (state.mutationError !== reason) {
        snapshot = { ...state, mutationError: reason };
        emit();
    }
    return false;
}

function computeDelta(
    prev: ProjectWorkspace,
    next: ProjectWorkspace,
    revision: number,
    sequence: number
): WorkspaceStorageDelta {
    const prevById = new Map(prev.projects.map(p => [p.id, p]));
    const nextIds = new Set(next.projects.map(p => p.id));
    const upsertProjects: AtelierProject[] = [];
    const baseVersions: Record<string, number> = {};
    for (const project of next.projects) {
        if (prevById.get(project.id) !== project) {
            upsertProjects.push(project);
            baseVersions[project.id] = committedProjectVersions[project.id] ?? 0;
        }
    }
    const deleteProjectIds: string[] = [];
    for (const project of prev.projects) {
        if (!nextIds.has(project.id)) {
            deleteProjectIds.push(project.id);
            baseVersions[project.id] = committedProjectVersions[project.id] ?? 0;
        }
    }
    const changedFaces: string[] = [];
    const allFaces = new Set([
        ...Object.keys(prev.activeByFace),
        ...Object.keys(next.activeByFace),
    ]);
    for (const face of allFaces) {
        if (prev.activeByFace[face] !== next.activeByFace[face]) changedFaces.push(face);
    }
    return {
        upsertProjects,
        deleteProjectIds,
        activeByFace: { ...next.activeByFace },
        changedFaces,
        baseVersions,
        sequence,
        revision,
    };
}

function drainWriteQueue() {
    if (inFlightWrite || !pendingWorkspace) return;
    clearCoalesceTimer();
    const targetAdapter = activeAdapter();
    const workspaceToWrite = pendingWorkspace;
    const upsertProjects = [...pendingUpserts.values()];
    const deleteProjectIds = [...pendingDeletes];
    const baseVersions: Record<string, number> = {};
    for (const [id, ver] of pendingBaseVersions.entries()) baseVersions[id] = ver;
    const changedFaces = [...pendingChangedFaces];
    const activeByFace = pendingActiveByFace ?? { ...workspaceToWrite.activeByFace };
    const recovery = pendingRecovery;
    const preserveStatus = pendingPreserveStatus;

    pendingWorkspace = null;
    pendingUpserts.clear();
    pendingDeletes.clear();
    pendingBaseVersions.clear();
    pendingChangedFaces.clear();
    pendingActiveByFace = null;
    pendingRecovery = undefined;
    pendingPreserveStatus = undefined;

    const batchRevision = ++writeRevision;
    const batchSequence = ++writeSequence;
    inFlightProjectIds = new Set([...upsertProjects.map(p => p.id), ...deleteProjectIds]);
    const delta: WorkspaceStorageDelta = {
        upsertProjects,
        deleteProjectIds,
        activeByFace,
        changedFaces,
        baseVersions,
        sequence: batchSequence,
        revision: batchRevision,
    };

    const run = targetAdapter
        .writeBatch(workspaceToWrite, delta, { recovery })
        .then(result => {
            if (result.ok) {
                writeRevision = Math.max(writeRevision, result.revision);
                if (result.projectVersions) {
                    for (const [pid, ver] of Object.entries(result.projectVersions)) {
                        committedProjectVersions[pid] = ver;
                        // Advance queued edits that were chained on top of THIS tab's just-committed batch.
                        if (
                            pendingBaseVersions.has(pid) &&
                            pendingBaseVersions.get(pid) === baseVersions[pid]
                        ) {
                            pendingBaseVersions.set(pid, ver);
                        }
                    }
                }
                for (const deletedId of deleteProjectIds) {
                    delete committedProjectVersions[deletedId];
                }
            } else if (result.reason === 'conflict' && result.conflicts?.length) {
                mergeConflicts(result.conflicts);
            }

            if (!pendingWorkspace && snapshot) {
                const nextStatus: WorkspaceStorageStatus = result.ok
                    ? (preserveStatus ?? result.storageStatus)
                    : 'memory';
                snapshot = withConflicts({
                    ...snapshot,
                    storageStatus: nextStatus,
                    ...(result.recovery !== undefined ? { recovery: result.recovery } : {}),
                });
                emit();
            }
        })
        .catch(() => {
            if (!pendingWorkspace && snapshot) {
                snapshot = withConflicts({ ...snapshot, storageStatus: 'memory' });
                emit();
            }
        })
        .finally(() => {
            if (inFlightWrite === run) {
                inFlightWrite = null;
                inFlightProjectIds.clear();
            }
            if (pendingWorkspace) drainWriteQueue();
        });

    inFlightWrite = run;
}

function isWorkspaceValidForAdapter(workspace: ProjectWorkspace): boolean {
    const currentAdapter = activeAdapter();
    if (currentAdapter.kind === 'legacy-local') {
        return workspaceJSON(workspace) !== null;
    }
    return isWorkspace(workspace);
}

function save(
    workspace: ProjectWorkspace,
    preserveStatus?: WorkspaceStorageStatus,
    serialized?: string,
    coalesceDrag = false
): boolean {
    const currentAdapter = activeAdapter();
    if (currentAdapter.kind === 'legacy-local') {
        const raw = serialized ?? workspaceJSON(workspace);
        if (raw === null) return rejectMutation('invalid');
    } else if (!isWorkspace(workspace)) {
        return rejectMutation('invalid');
    }

    const state = current();
    const durablePreserve: Exclude<WorkspaceStorageStatus, 'saving'> | undefined =
        preserveStatus === 'saving' ? undefined : preserveStatus;

    if (persistenceBlocked) {
        snapshot = withConflicts({
            ...state,
            workspace,
            storageStatus: 'memory',
            mutationError: null,
        });
        emit();
        return true;
    }

    const delta = computeDelta(state.workspace, workspace, writeRevision + 1, writeSequence + 1);

    if (!currentAdapter.isAsync && currentAdapter.writeSync) {
        writeSequence = delta.sequence;
        const result = currentAdapter.writeSync(workspace, delta, {
            recovery: state.recovery,
        });
        if (result.ok) {
            writeRevision = result.revision;
            if (result.projectVersions) {
                for (const [pid, ver] of Object.entries(result.projectVersions)) {
                    committedProjectVersions[pid] = ver;
                }
            }
            for (const deletedId of delta.deleteProjectIds) {
                delete committedProjectVersions[deletedId];
            }
        } else if (result.reason === 'conflict' && result.conflicts?.length) {
            mergeConflicts(result.conflicts);
        }
        const nextStatus: WorkspaceStorageStatus = result.ok
            ? (durablePreserve ?? result.storageStatus)
            : 'memory';
        snapshot = withConflicts({
            workspace,
            storageStatus: nextStatus,
            recovery: result.recovery !== undefined ? result.recovery : state.recovery,
            mutationError: null,
        });
        emit();
        return true;
    }

    // Async adapter (IndexedDB): update memory immediately with 'saving' and coalesce queued writes.
    for (const p of delta.upsertProjects) {
        pendingDeletes.delete(p.id);
        pendingUpserts.set(p.id, p);
        if (!pendingBaseVersions.has(p.id)) {
            pendingBaseVersions.set(p.id, committedProjectVersions[p.id] ?? 0);
        }
    }
    for (const deletedId of delta.deleteProjectIds) {
        pendingUpserts.delete(deletedId);
        pendingDeletes.add(deletedId);
        if (!pendingBaseVersions.has(deletedId)) {
            pendingBaseVersions.set(deletedId, committedProjectVersions[deletedId] ?? 0);
        }
    }
    for (const face of delta.changedFaces ?? []) pendingChangedFaces.add(face);
    pendingWorkspace = workspace;
    pendingActiveByFace = delta.activeByFace;
    pendingRecovery = state.recovery;
    pendingPreserveStatus = durablePreserve;

    snapshot = withConflicts({
        ...state,
        workspace,
        storageStatus: 'saving',
        mutationError: null,
    });
    emit();

    if (coalesceDrag && !inFlightWrite) {
        clearCoalesceTimer();
        coalesceTimer = setTimeout(() => {
            coalesceTimer = null;
            drainWriteQueue();
        }, DRAG_COALESCE_MS);
    } else if (!coalesceDrag) {
        clearCoalesceTimer();
        drainWriteQueue();
    }
    return true;
}

/**
 * Resolve a write conflict by keeping the remote durable project intact AND saving the
 * diverging local attempt as a new copy so zero work is lost from either tab.
 */
export function resolveConflictKeepCopy(conflictId: string): AtelierProject | null {
    const conflict = activeConflicts.find(c => c.id === conflictId);
    if (!conflict) return null;
    const state = current();
    if (state.workspace.projects.length >= MAX_PROJECTS) {
        rejectMutation('capacity');
        return null;
    }

    const baseName = conflict.localProject.familyName.replace(/\s*\(copie locale\)$/i, '').trim();
    const copyName = `${baseName || 'Atelier TD'} (copie locale)`.slice(0, 200);
    const localCopy: AtelierProject = {
        ...structuredClone(conflict.localProject),
        id: id('project'),
        familyName: copyName,
        updatedAt: Date.now(),
    };
    const remoteRestored = structuredClone(conflict.remoteProject);

    // Update known committed version for the original project to match remote, and clear its conflict.
    committedProjectVersions[conflict.projectId] = conflict.remoteVersion;
    activeConflicts = activeConflicts.filter(c => c.id !== conflictId);
    pendingUpserts.delete(conflict.projectId);
    pendingBaseVersions.delete(conflict.projectId);

    const hasOriginal = state.workspace.projects.some(p => p.id === conflict.projectId);
    const projects = hasOriginal
        ? [
              ...state.workspace.projects.map(p =>
                  p.id === conflict.projectId ? remoteRestored : p
              ),
              localCopy,
          ]
        : [...state.workspace.projects, remoteRestored, localCopy];

    // Update snapshot so only the brand-new copy is written as an upsert (remote is already on disk).
    snapshot = withConflicts({
        ...state,
        workspace: {
            ...state.workspace,
            projects: hasOriginal
                ? state.workspace.projects.map(p =>
                      p.id === conflict.projectId ? remoteRestored : p
                  )
                : [...state.workspace.projects, remoteRestored],
        },
    });
    const accepted = save({
        ...snapshot.workspace,
        activeByFace: { ...snapshot.workspace.activeByFace, [localCopy.faceId]: localCopy.id },
        projects,
    });
    return accepted ? localCopy : null;
}

/**
 * Resolve a write conflict by discarding the diverging local attempt and reloading the
 * remote durable version for that project.
 */
export function resolveConflictReload(conflictId: string): boolean {
    const conflict = activeConflicts.find(c => c.id === conflictId);
    if (!conflict) return false;
    const state = current();
    const remoteRestored = structuredClone(conflict.remoteProject);

    committedProjectVersions[conflict.projectId] = conflict.remoteVersion;
    activeConflicts = activeConflicts.filter(c => c.id !== conflictId);
    pendingUpserts.delete(conflict.projectId);
    pendingBaseVersions.delete(conflict.projectId);
    projectHistories.delete(conflict.projectId);

    const hasOriginal = state.workspace.projects.some(p => p.id === conflict.projectId);
    const nextProjects = hasOriginal
        ? state.workspace.projects.map(p => (p.id === conflict.projectId ? remoteRestored : p))
        : [...state.workspace.projects, remoteRestored];

    const nextWorkspace: ProjectWorkspace = {
        ...state.workspace,
        projects: nextProjects,
    };

    if (conflict.source === 'legacy-storage') {
        // Persist the chosen legacy copy into IndexedDB so both storages agree on the reloaded version.
        return save(nextWorkspace);
    }

    snapshot = withConflicts({
        ...state,
        workspace: nextWorkspace,
        storageStatus: state.recovery ? 'recovered' : 'saved',
        mutationError: null,
    });
    emit();
    return true;
}

/**
 * Atomically persist a fully staged workspace generation (used by 0.5 restore & rollback).
 * If the durable write fails (e.g. quota or aborted transaction), restores the exact previous
 * in-memory state so no partial mutation ever leaks.
 */
export async function applyWorkspaceGeneration(
    nextWorkspace: ProjectWorkspace
): Promise<{ ok: true } | { ok: false; reason: 'invalid' | 'capacity' | 'quota' | 'aborted' }> {
    if (nextWorkspace.projects.length > MAX_PROJECTS) {
        return { ok: false, reason: 'capacity' };
    }
    if (!isWorkspaceValidForAdapter(nextWorkspace)) {
        return { ok: false, reason: 'invalid' };
    }

    await flushWorkspaceWrites();
    const previousSnapshot = current();
    const previousVersions = { ...committedProjectVersions };
    const previousConflicts = [...activeConflicts];
    const currentAdapter = activeAdapter();
    const delta = computeDelta(
        previousSnapshot.workspace,
        nextWorkspace,
        writeRevision + 1,
        writeSequence + 1
    );

    if (!currentAdapter.isAsync && currentAdapter.writeSync) {
        writeSequence = delta.sequence;
        const result = currentAdapter.writeSync(nextWorkspace, delta, {
            recovery: null,
        });
        if (!result.ok) {
            return { ok: false, reason: result.reason === 'quota' ? 'quota' : 'aborted' };
        }
        writeRevision = result.revision;
        committedProjectVersions = result.projectVersions
            ? { ...committedProjectVersions, ...result.projectVersions }
            : committedProjectVersions;
        for (const deletedId of delta.deleteProjectIds) {
            delete committedProjectVersions[deletedId];
        }
        activeConflicts = [];
        projectHistories.clear();
        snapshot = withConflicts({
            workspace: nextWorkspace,
            storageStatus: result.storageStatus,
            recovery: null,
            mutationError: null,
        });
        emit();
        return { ok: true };
    }

    const result = await currentAdapter.writeBatch(nextWorkspace, delta, { recovery: null });
    if (!result.ok) {
        // Restore exact prior versions/conflicts; previous snapshot was never replaced.
        committedProjectVersions = previousVersions;
        activeConflicts = previousConflicts;
        return {
            ok: false,
            reason: result.reason === 'quota' ? 'quota' : 'aborted',
        };
    }

    writeRevision = Math.max(writeRevision, result.revision);
    writeSequence = delta.sequence;
    if (result.projectVersions) {
        for (const [pid, ver] of Object.entries(result.projectVersions)) {
            committedProjectVersions[pid] = ver;
        }
    }
    for (const deletedId of delta.deleteProjectIds) {
        delete committedProjectVersions[deletedId];
    }
    activeConflicts = [];
    projectHistories.clear();
    snapshot = withConflicts({
        workspace: nextWorkspace,
        storageStatus: result.storageStatus,
        recovery: null,
        mutationError: null,
    });
    emit();
    return { ok: true };
}

export function canCreateProject(): boolean {
    return current().workspace.projects.length < MAX_PROJECTS;
}

function addProject(project: AtelierProject): AtelierProject | null {
    const state = current();
    if (state.workspace.projects.length >= MAX_PROJECTS) {
        rejectMutation('capacity');
        return null;
    }
    if (!isProject(project)) {
        rejectMutation('invalid');
        return null;
    }
    const accepted = save({
        ...state.workspace,
        activeByFace: { ...state.workspace.activeByFace, [project.faceId]: project.id },
        projects: [...state.workspace.projects, project],
    });
    return accepted ? project : null;
}

export function stripProjectSettingPrefix(prefix: string) {
    const state = current();
    let changed = false;
    const projects = state.workspace.projects.map(project => {
        const entries = Object.entries(project.settings).filter(([key]) => !key.startsWith(prefix));
        if (entries.length === Object.keys(project.settings).length) return project;
        changed = true;
        return { ...project, settings: Object.fromEntries(entries) };
    });
    if (!changed) return true;
    return save({ ...state.workspace, projects });
}

function cloneSettings(settings: ProjectSettings): ProjectSettings {
    return { ...settings };
}

function cloneGlyphs(glyphs: TdGlyph[]): TdGlyph[] {
    return glyphs.map(glyph => ({
        ...glyph,
        commands:
            glyph.char === ' '
                ? []
                : glyph.commands.map(command => ({ ...command, args: [...command.args] })),
    }));
}

const VIEW_SETTING_KEYS = new Set(['anatomy.mode', 'anatomy.term', 'writing.era']);

const CONTINUOUS_SETTING_KEYS = new Set([
    'ductus.angle',
    'ductus.pressure',
    'editorial.body',
    'editorial.bottom',
    'editorial.gutter',
    'editorial.inner',
    'editorial.leading',
    'editorial.outer',
    'editorial.text',
    'editorial.top',
    'file.opsz',
    'file.soft',
    'file.variableSize',
    'file.variableText',
    'file.wght',
    'machine.text',
    'pairing.bodyLeading',
    'pairing.bodySize',
    'pairing.titleSize',
    'printmaking.observation',
    'printmaking.pitch',
    'printmaking.reprintText',
    'printmaking.shift',
    'printmaking.tone',
    'scale.measure',
    'space.customText',
    'space.leading',
    'space.tracking',
    'spacing.kerning.AV',
    'spacing.kerning.To',
    'spacing.kerning.VA',
    'specimen.google.size',
    'specimen.text',
    'variable.weight',
]);

function isUndoableSettingKey(key: string): boolean {
    return !(
        key.startsWith('learning.completed.') ||
        key.startsWith('classification.') ||
        key.endsWith('.layer') ||
        key.endsWith('.char') ||
        key.endsWith('.group') ||
        key.endsWith('.slot') ||
        VIEW_SETTING_KEYS.has(key)
    );
}

function undoableSettings(settings: ProjectSettings): ProjectSettings {
    return Object.fromEntries(
        Object.entries(settings).filter(([key]) => isUndoableSettingKey(key))
    );
}

function undoableState(project: AtelierProject): UndoableProjectState {
    return {
        familyName: project.familyName,
        glyphs: cloneGlyphs(project.glyphs),
        bold: cloneGlyphs(project.bold),
        settings: cloneSettings(undoableSettings(project.settings)),
        ...(hasAnyKerningPairs(project.kerning)
            ? { kerning: cloneProjectKerning(project.kerning) }
            : {}),
    };
}

function restoreUndoableState(
    project: AtelierProject,
    state: UndoableProjectState
): AtelierProject {
    const viewSettings = Object.fromEntries(
        Object.entries(project.settings).filter(([key]) => !isUndoableSettingKey(key))
    );
    const next: AtelierProject = {
        ...project,
        familyName: state.familyName,
        glyphs: cloneGlyphs(state.glyphs),
        bold: cloneGlyphs(state.bold),
        settings: { ...viewSettings, ...cloneSettings(state.settings) },
        updatedAt: Date.now(),
    };
    if (hasAnyKerningPairs(state.kerning)) {
        next.kerning = cloneProjectKerning(state.kerning);
    } else {
        delete next.kerning;
    }
    return next;
}

function historyFor(projectId: string): ProjectHistory {
    const existing = projectHistories.get(projectId);
    if (existing) return existing;
    const history: ProjectHistory = {
        past: [],
        future: [],
        open: false,
        openToken: 0,
        lastMergeKey: null,
        lastMutationAt: 0,
    };
    projectHistories.set(projectId, history);
    return history;
}

function recordProjectChange(project: AtelierProject, mergeKey?: string) {
    const history = historyFor(project.id);
    const now = Date.now();
    const mergesContinuousChange =
        mergeKey !== undefined &&
        history.lastMergeKey === mergeKey &&
        now - history.lastMutationAt <= MERGE_WINDOW_MS;
    if (!history.open && !mergesContinuousChange) {
        history.past = [...history.past, undoableState(project)].slice(-MAX_UNDO_STEPS);
    }
    history.future = [];
    history.lastMergeKey = mergeKey ?? null;
    history.lastMutationAt = now;
    history.open = true;
    const token = ++history.openToken;
    queueMicrotask(() => {
        if (history.openToken === token) history.open = false;
    });
}

function closeProjectTransaction(projectId: string) {
    const history = projectHistories.get(projectId);
    if (!history) return;
    history.open = false;
    history.openToken += 1;
    history.lastMergeKey = null;
}

function newProject(
    faceId: string,
    familyName: string,
    source?: Partial<Pick<AtelierProject, 'glyphs' | 'bold' | 'settings' | 'kerning'>>
): AtelierProject {
    const now = Date.now();
    const kerning = hasAnyKerningPairs(source?.kerning)
        ? normalizeProjectKerning(source?.kerning)
        : undefined;
    return {
        id: id('project'),
        faceId,
        familyName,
        createdAt: now,
        updatedAt: now,
        glyphs: cloneGlyphs(source?.glyphs ?? []),
        bold: cloneGlyphs(source?.bold ?? []),
        settings: cloneSettings(source?.settings ?? {}),
        ...(kerning ? { kerning } : {}),
        revisions: [],
    } satisfies AtelierProject;
}

function readLegacy(faceId: string): { project: AtelierProject | null; recovered: boolean } {
    let raw: string | null;
    try {
        raw = localStorage.getItem(`${LEGACY_KEY_PREFIX}${encodeURIComponent(faceId)}`);
    } catch {
        return { project: null, recovered: false };
    }
    if (!raw) return { project: null, recovered: false };
    try {
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== 'object') return { project: null, recovered: true };
        const legacy = value as {
            faceId?: unknown;
            familyName?: unknown;
            glyphs?: unknown;
            bold?: unknown;
        };
        if (
            legacy.faceId !== faceId ||
            typeof legacy.familyName !== 'string' ||
            !Array.isArray(legacy.glyphs) ||
            !legacy.glyphs.every(isGlyph) ||
            (legacy.bold !== undefined &&
                (!Array.isArray(legacy.bold) || !legacy.bold.every(isGlyph)))
        ) {
            return { project: null, recovered: true };
        }
        return {
            project: newProject(faceId, legacy.familyName.slice(0, 200), {
                glyphs: legacy.glyphs,
                bold: legacy.bold ?? [],
            }),
            recovered: false,
        };
    } catch {
        return { project: null, recovered: true };
    }
}

export function ensureProject(faceId: string, defaultFamilyName: string): AtelierProject | null {
    const state = current();
    const active = getActiveProject(faceId);
    if (active) return active;
    const existing = projectsForFace(faceId)[0];
    if (existing) {
        setActiveProject(faceId, existing.id);
        return existing;
    }
    if (!canCreateProject()) return null;
    const legacy = activeAdapter().readLegacyFace?.(faceId) ?? { project: null, recovered: false };
    const project = legacy.project ?? newProject(faceId, defaultFamilyName);
    const accepted = save(
        {
            ...state.workspace,
            activeByFace: { ...state.workspace.activeByFace, [faceId]: project.id },
            projects: [...state.workspace.projects, project],
        },
        legacy.recovered ? 'recovered' : state.storageStatus
    );
    return accepted ? project : null;
}

export function getActiveProject(faceId: string): AtelierProject | null {
    const state = current();
    const activeId = state.workspace.activeByFace[faceId];
    return (
        state.workspace.projects.find(
            project => project.id === activeId && project.faceId === faceId
        ) ?? null
    );
}

export function getWorkspaceSnapshot(): WorkspaceSnapshot {
    return current();
}

export function subscribeWorkspace(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function projectsForFace(faceId: string): AtelierProject[] {
    return current()
        .workspace.projects.filter(project => project.faceId === faceId)
        .reverse()
        .sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt);
}

function updateProject(
    projectId: string,
    update: (project: AtelierProject) => AtelierProject,
    historyPolicy: HistoryPolicy = {}
): boolean {
    const state = current();
    const project = state.workspace.projects.find(item => item.id === projectId);
    if (!project) return rejectMutation('capacity');
    const updated = update(project);
    const workspace = {
        ...state.workspace,
        projects: state.workspace.projects.map(item => (item.id === projectId ? updated : item)),
    };
    if (!isWorkspaceValidForAdapter(workspace)) return rejectMutation('invalid');
    if (historyPolicy === 'ignore') closeProjectTransaction(project.id);
    else recordProjectChange(project, historyPolicy.mergeKey);
    const isContinuousDrag = historyPolicy !== 'ignore' && Boolean(historyPolicy.mergeKey);
    return save(workspace, undefined, undefined, isContinuousDrag);
}

export function setActiveProject(faceId: string, projectId: string): boolean {
    const state = current();
    if (!state.workspace.projects.some(p => p.id === projectId && p.faceId === faceId))
        return false;
    return save({
        ...state.workspace,
        activeByFace: { ...state.workspace.activeByFace, [faceId]: projectId },
    });
}

export function createProject(faceId: string, familyName: string): AtelierProject | null {
    return addProject(newProject(faceId, familyName));
}

export function portableProject(projectId: string): PortableAtelierProject | null {
    const project = current().workspace.projects.find(item => item.id === projectId);
    if (!project) return null;
    return {
        format: 'atelier-project-v1',
        sourceFaceId: project.faceId,
        familyName: project.familyName,
        glyphs: cloneGlyphs(project.glyphs),
        bold: cloneGlyphs(project.bold),
        settings: cloneSettings(project.settings),
        ...(hasAnyKerningPairs(project.kerning)
            ? { kerning: cloneProjectKerning(project.kerning) }
            : {}),
        revisions: project.revisions.map(({ id: _id, ...revision }) => ({
            ...revision,
            glyphs: cloneGlyphs(revision.glyphs),
            bold: cloneGlyphs(revision.bold),
            settings: cloneSettings(revision.settings),
            ...(hasAnyKerningPairs(revision.kerning)
                ? { kerning: cloneProjectKerning(revision.kerning) }
                : {}),
        })),
    };
}

export function parsePortableProject(text: string): PortableAtelierProject | null {
    if (text.length > MAX_TEXT_IMPORT_BYTES) return null;
    try {
        const value: unknown = JSON.parse(text);
        if (!value || typeof value !== 'object') return null;
        const project = value as Partial<PortableAtelierProject>;
        if (
            project.format !== 'atelier-project-v1' ||
            typeof project.sourceFaceId !== 'string' ||
            project.sourceFaceId.length > 100 ||
            typeof project.familyName !== 'string' ||
            project.familyName.length > 200 ||
            !isGlyphList(project.glyphs) ||
            !isGlyphList(project.bold) ||
            !isSettings(project.settings) ||
            (project.kerning !== undefined && !isProjectKerning(project.kerning)) ||
            !Array.isArray(project.revisions) ||
            project.revisions.length > MAX_REVISIONS ||
            !project.revisions.every(isPortableRevision)
        ) {
            return null;
        }
        return project as PortableAtelierProject;
    } catch {
        return null;
    }
}

export function importPortableProject(
    faceId: string,
    portable: PortableAtelierProject
): AtelierProject | null {
    try {
        if (!parsePortableProject(JSON.stringify(portable))) {
            rejectMutation('invalid');
            return null;
        }
    } catch {
        rejectMutation('invalid');
        return null;
    }
    const project = newProject(faceId, portable.familyName, portable);
    project.revisions = portable.revisions.slice(0, MAX_REVISIONS).map(revision => ({
        ...revision,
        id: id('revision'),
        glyphs: cloneGlyphs(revision.glyphs),
        bold: cloneGlyphs(revision.bold),
        settings: cloneSettings(revision.settings),
        ...(hasAnyKerningPairs(revision.kerning)
            ? { kerning: cloneProjectKerning(revision.kerning) }
            : {}),
    }));
    return addProject(project);
}

export function duplicateProject(projectId: string, familyName: string): AtelierProject | null {
    const state = current();
    const source = state.workspace.projects.find(project => project.id === projectId);
    if (!source) return null;
    return addProject(newProject(source.faceId, familyName, source));
}

export function deleteProject(projectId: string, fallbackFamilyName: string): string | null {
    const state = current();
    const removed = state.workspace.projects.find(project => project.id === projectId);
    if (!removed) return null;
    let projects = state.workspace.projects.filter(project => project.id !== projectId);
    let replacement = projects
        .filter(project => project.faceId === removed.faceId)
        .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (!replacement) {
        replacement = newProject(removed.faceId, fallbackFamilyName);
        projects = [...projects, replacement];
    }
    const accepted = save({
        ...state.workspace,
        activeByFace: { ...state.workspace.activeByFace, [removed.faceId]: replacement.id },
        projects,
    });
    if (!accepted) return null;
    projectHistories.delete(projectId);
    return replacement.id;
}

export function patchActiveProject(
    faceId: string,
    patch: Partial<Pick<AtelierProject, 'familyName' | 'glyphs' | 'bold' | 'kerning'>>,
    historyPolicy: Exclude<HistoryPolicy, 'ignore'> = {}
) {
    if (
        (patch.familyName !== undefined &&
            (typeof patch.familyName !== 'string' || patch.familyName.length > 200)) ||
        (patch.glyphs !== undefined && !isGlyphList(patch.glyphs)) ||
        (patch.bold !== undefined && !isGlyphList(patch.bold)) ||
        (patch.kerning !== undefined && !isProjectKerning(patch.kerning))
    ) {
        return rejectMutation('invalid');
    }
    const project = ensureProject(faceId, 'Atelier TD');
    if (!project) return rejectMutation('capacity');
    return updateProject(
        project.id,
        currentProject => {
            const next: AtelierProject = {
                ...currentProject,
                ...patch,
                familyName: patch.familyName ?? currentProject.familyName,
                updatedAt: Date.now(),
            };
            if (patch.kerning !== undefined) {
                const normalized = normalizeProjectKerning(patch.kerning);
                if (hasAnyKerningPairs(normalized)) next.kerning = normalized;
                else delete next.kerning;
            }
            return next;
        },
        historyPolicy
    );
}

export function setProjectSetting(faceId: string, key: string, value: ProjectSetting) {
    return setProjectSettings(faceId, { [key]: value });
}

export function setProjectSettings(faceId: string, values: ProjectSettings) {
    if (!isSettings(values)) return rejectMutation('invalid');
    const project = ensureProject(faceId, 'Atelier TD');
    if (!project) return rejectMutation('capacity');
    const changed = Object.entries(values).some(([key, value]) => project.settings[key] !== value);
    if (!changed) return true;
    const undoableKeys = Object.keys(values).filter(isUndoableSettingKey);
    const mergeKey =
        undoableKeys.length === 1 && CONTINUOUS_SETTING_KEYS.has(undoableKeys[0])
            ? `setting:${undoableKeys[0]}`
            : undefined;
    return updateProject(
        project.id,
        currentProject => ({
            ...currentProject,
            updatedAt: Date.now(),
            settings: { ...currentProject.settings, ...values },
        }),
        undoableKeys.length ? { mergeKey } : 'ignore'
    );
}

function snapshotProject(project: AtelierProject, label: string): ProjectRevision {
    return {
        id: id('revision'),
        label: label.trim().slice(0, 120),
        createdAt: Date.now(),
        familyName: project.familyName,
        glyphs: cloneGlyphs(project.glyphs),
        bold: cloneGlyphs(project.bold),
        settings: cloneSettings(project.settings),
        ...(hasAnyKerningPairs(project.kerning)
            ? { kerning: cloneProjectKerning(project.kerning) }
            : {}),
    };
}

export function createProjectRevision(projectId: string, label: string): ProjectRevision | null {
    const state = current();
    const project = state.workspace.projects.find(item => item.id === projectId);
    if (!project) return null;
    const revision = snapshotProject(project, label);
    const accepted = updateProject(
        projectId,
        currentProject => ({
            ...currentProject,
            revisions: [revision, ...currentProject.revisions].slice(0, MAX_REVISIONS),
        }),
        'ignore'
    );
    return accepted ? revision : null;
}

export function restoreProjectRevision(
    projectId: string,
    revisionId: string,
    safetyLabel?: string
): boolean {
    const state = current();
    const project = state.workspace.projects.find(item => item.id === projectId);
    const revision = project?.revisions.find(item => item.id === revisionId);
    if (!project || !revision) return false;
    // Capture the target before limiting history; otherwise the safety snapshot
    // would evict the oldest milestone before it can be restored.
    const safety = safetyLabel === undefined ? null : snapshotProject(project, safetyLabel);
    return updateProject(projectId, currentProject => {
        const next: AtelierProject = {
            ...currentProject,
            familyName: revision.familyName,
            glyphs: cloneGlyphs(revision.glyphs),
            bold: cloneGlyphs(revision.bold),
            settings: cloneSettings(revision.settings),
            revisions: safety
                ? [safety, ...currentProject.revisions].slice(0, MAX_REVISIONS)
                : currentProject.revisions,
            updatedAt: Date.now(),
        };
        if (hasAnyKerningPairs(revision.kerning)) {
            next.kerning = cloneProjectKerning(revision.kerning);
        } else {
            delete next.kerning;
        }
        return next;
    });
}

export function projectHistoryStatus(projectId: string): {
    canUndo: boolean;
    canRedo: boolean;
} {
    const history = projectHistories.get(projectId);
    return {
        canUndo: Boolean(history?.past.length),
        canRedo: Boolean(history?.future.length),
    };
}

export function undoProjectChange(projectId: string): boolean {
    const state = current();
    const project = state.workspace.projects.find(item => item.id === projectId);
    const history = projectHistories.get(projectId);
    const previous = history?.past.at(-1);
    if (!project || !history || !previous) return false;
    const workspace = {
        ...state.workspace,
        projects: state.workspace.projects.map(item =>
            item.id === projectId ? restoreUndoableState(item, previous) : item
        ),
    };
    if (!isWorkspaceValidForAdapter(workspace)) return rejectMutation('invalid');
    history.past = history.past.slice(0, -1);
    history.future = [...history.future, undoableState(project)].slice(-MAX_UNDO_STEPS);
    history.open = false;
    history.lastMergeKey = null;
    return save(workspace);
}

export function redoProjectChange(projectId: string): boolean {
    const state = current();
    const project = state.workspace.projects.find(item => item.id === projectId);
    const history = projectHistories.get(projectId);
    const next = history?.future.at(-1);
    if (!project || !history || !next) return false;
    const workspace = {
        ...state.workspace,
        projects: state.workspace.projects.map(item =>
            item.id === projectId ? restoreUndoableState(item, next) : item
        ),
    };
    if (!isWorkspaceValidForAdapter(workspace)) return rejectMutation('invalid');
    history.future = history.future.slice(0, -1);
    history.past = [...history.past, undoableState(project)].slice(-MAX_UNDO_STEPS);
    history.open = false;
    history.lastMergeKey = null;
    return save(workspace);
}

export function resetWorkspaceStoreForTests() {
    unsubscribeExternal?.();
    unsubscribeExternal = null;
    clearCoalesceTimer();
    adapter = null;
    snapshot = null;
    hydrated = false;
    hydrationPromise = null;
    persistenceBlocked = false;
    writeRevision = 0;
    writeSequence = 0;
    committedProjectVersions = {};
    inFlightWrite = null;
    inFlightProjectIds.clear();
    pendingWorkspace = null;
    pendingUpserts.clear();
    pendingDeletes.clear();
    pendingBaseVersions.clear();
    pendingChangedFaces.clear();
    pendingActiveByFace = null;
    pendingRecovery = undefined;
    pendingPreserveStatus = undefined;
    activeConflicts = [];
    listeners.clear();
    projectHistories.clear();
}
