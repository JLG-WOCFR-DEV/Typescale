import type { PathCommand } from 'fontkit';
import { MAX_TEXT_IMPORT_BYTES } from './import-limits';
import type { TdGlyph } from './td-outline';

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

export type WorkspaceStorageStatus = 'saved' | 'memory' | 'recovered';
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
    revisions: PortableProjectRevision[];
};

export type WorkspaceSnapshot = {
    workspace: ProjectWorkspace;
    storageStatus: WorkspaceStorageStatus;
    recovery: { raw: string; backupSaved: boolean } | null;
    mutationError: 'invalid' | 'capacity' | null;
};

type UndoableProjectState = Pick<AtelierProject, 'familyName' | 'glyphs' | 'bold' | 'settings'>;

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

let snapshot: WorkspaceSnapshot | null = null;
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
        isSettings(revision.settings)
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
        isSettings(revision.settings)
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

function loadRaw(raw: string | null): WorkspaceSnapshot {
    const valid = raw ? parseWorkspace(raw) : EMPTY_WORKSPACE;
    if (valid) {
        const recovery = savedRecovery();
        return {
            workspace: valid,
            storageStatus: recovery ? 'recovered' : 'saved',
            recovery,
            mutationError: null,
        };
    }
    const original = raw ?? '';
    const workspace = recoverWorkspace(original);
    const backupSaved = backupRecovery(original);
    let storageStatus: WorkspaceStorageStatus = 'memory';
    const repairedRaw = workspaceJSON(workspace);
    if (backupSaved && repairedRaw !== null) {
        try {
            localStorage.setItem(WORKSPACE_KEY, repairedRaw);
            storageStatus = 'recovered';
        } catch {
            /* The original remains intact; the repaired state stays in memory. */
        }
    }
    return {
        workspace,
        storageStatus,
        recovery: { raw: original, backupSaved },
        mutationError: null,
    };
}

function load(): WorkspaceSnapshot {
    try {
        return loadRaw(localStorage.getItem(WORKSPACE_KEY));
    } catch {
        return {
            workspace: EMPTY_WORKSPACE,
            storageStatus: 'memory',
            recovery: null,
            mutationError: null,
        };
    }
}

function current(): WorkspaceSnapshot {
    snapshot ??= load();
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

function save(
    workspace: ProjectWorkspace,
    preserveStatus?: WorkspaceStorageStatus,
    serialized?: string
): boolean {
    const raw = serialized ?? workspaceJSON(workspace);
    if (raw === null) return rejectMutation('invalid');
    const state = current();
    let recovery = state.recovery;
    if (recovery && !recovery.backupSaved) {
        recovery = { ...recovery, backupSaved: backupRecovery(recovery.raw) };
    }
    let storageStatus: WorkspaceStorageStatus = 'memory';
    if (!recovery || recovery.backupSaved) {
        try {
            localStorage.setItem(WORKSPACE_KEY, raw);
            storageStatus = preserveStatus ?? (recovery ? 'recovered' : 'saved');
        } catch {
            /* Accepted in memory, never reported as a durable save. */
        }
    }
    snapshot = { workspace, storageStatus, recovery, mutationError: null };
    emit();
    return true;
}

function applyExternalWorkspace(raw: string | null) {
    snapshot = loadRaw(raw);
    projectHistories.clear();
    emit();
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
        if (event.key !== null && event.key !== WORKSPACE_KEY) return;
        if (event.key === null) {
            snapshot = load();
            projectHistories.clear();
            emit();
            return;
        }
        applyExternalWorkspace(event.newValue);
    });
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
    'file.opsz',
    'machine.text',
    'space.customText',
    'space.leading',
    'space.tracking',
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
    };
}

function restoreUndoableState(
    project: AtelierProject,
    state: UndoableProjectState
): AtelierProject {
    const viewSettings = Object.fromEntries(
        Object.entries(project.settings).filter(([key]) => !isUndoableSettingKey(key))
    );
    return {
        ...project,
        familyName: state.familyName,
        glyphs: cloneGlyphs(state.glyphs),
        bold: cloneGlyphs(state.bold),
        settings: { ...viewSettings, ...cloneSettings(state.settings) },
        updatedAt: Date.now(),
    };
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
    source?: Partial<Pick<AtelierProject, 'glyphs' | 'bold' | 'settings'>>
): AtelierProject {
    const now = Date.now();
    return {
        id: id('project'),
        faceId,
        familyName,
        createdAt: now,
        updatedAt: now,
        glyphs: cloneGlyphs(source?.glyphs ?? []),
        bold: cloneGlyphs(source?.bold ?? []),
        settings: cloneSettings(source?.settings ?? {}),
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
    const legacy = readLegacy(faceId);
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
    const raw = workspaceJSON(workspace);
    if (raw === null) return rejectMutation('invalid');
    if (historyPolicy === 'ignore') closeProjectTransaction(project.id);
    else recordProjectChange(project, historyPolicy.mergeKey);
    return save(workspace, undefined, raw);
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
        revisions: project.revisions.map(({ id: _id, ...revision }) => ({
            ...revision,
            glyphs: cloneGlyphs(revision.glyphs),
            bold: cloneGlyphs(revision.bold),
            settings: cloneSettings(revision.settings),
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
    patch: Partial<Pick<AtelierProject, 'familyName' | 'glyphs' | 'bold'>>,
    historyPolicy: Exclude<HistoryPolicy, 'ignore'> = {}
) {
    if (
        (patch.familyName !== undefined &&
            (typeof patch.familyName !== 'string' || patch.familyName.length > 200)) ||
        (patch.glyphs !== undefined && !isGlyphList(patch.glyphs)) ||
        (patch.bold !== undefined && !isGlyphList(patch.bold))
    ) {
        return rejectMutation('invalid');
    }
    const project = ensureProject(faceId, 'Atelier TD');
    if (!project) return rejectMutation('capacity');
    return updateProject(
        project.id,
        currentProject => ({
            ...currentProject,
            ...patch,
            familyName: patch.familyName ?? currentProject.familyName,
            updatedAt: Date.now(),
        }),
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
    return updateProject(projectId, currentProject => ({
        ...currentProject,
        familyName: revision.familyName,
        glyphs: cloneGlyphs(revision.glyphs),
        bold: cloneGlyphs(revision.bold),
        settings: cloneSettings(revision.settings),
        revisions: safety
            ? [safety, ...currentProject.revisions].slice(0, MAX_REVISIONS)
            : currentProject.revisions,
        updatedAt: Date.now(),
    }));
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
    const raw = workspaceJSON(workspace);
    if (raw === null) return rejectMutation('invalid');
    history.past = history.past.slice(0, -1);
    history.future = [...history.future, undoableState(project)].slice(-MAX_UNDO_STEPS);
    history.open = false;
    history.lastMergeKey = null;
    return save(workspace, undefined, raw);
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
    const raw = workspaceJSON(workspace);
    if (raw === null) return rejectMutation('invalid');
    history.future = history.future.slice(0, -1);
    history.past = [...history.past, undoableState(project)].slice(-MAX_UNDO_STEPS);
    history.open = false;
    history.lastMergeKey = null;
    return save(workspace, undefined, raw);
}

export function resetWorkspaceStoreForTests() {
    snapshot = null;
    listeners.clear();
    projectHistories.clear();
}
