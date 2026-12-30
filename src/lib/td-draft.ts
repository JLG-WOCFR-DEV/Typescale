import {
    useCallback,
    useLayoutEffect,
    useMemo,
    useSyncExternalStore,
    type Dispatch,
    type SetStateAction,
} from 'react';
import {
    canCreateProject as workspaceCanCreateProject,
    createProject,
    createProjectRevision,
    deleteProject,
    duplicateProject,
    ensureProject,
    getActiveProject,
    getWorkspaceSnapshot,
    importPortableProject,
    patchActiveProject,
    portableProject,
    projectHistoryStatus,
    projectsForFace,
    redoProjectChange,
    restoreProjectRevision,
    setActiveProject,
    setProjectSetting,
    subscribeWorkspace,
    undoProjectChange,
    type AtelierProject,
    type ProjectRevision,
    type ProjectSetting,
    type PortableAtelierProject,
    type WorkspaceStorageStatus,
} from './project-workspace';
import {
    cloneProjectKerning,
    removeKerningPair as removeKerningPairFromProject,
    upsertKerningPair as upsertKerningPairInProject,
    type KerningMaster,
    type KerningPairEntry,
    type ProjectKerning,
} from './kerning';
import type { TdGlyph } from './td-outline';

export const DEFAULT_FAMILY_NAME = 'Atelier TD';
export type DraftStorageStatus = WorkspaceStorageStatus;

export type TdDraft = {
    faceId: string;
    familyName: string;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
};

/** Consecutive writes sharing a merge key collapse into one undo step. */
export type DraftHistoryOptions = { mergeKey?: string };

export type ProjectSummary = Pick<AtelierProject, 'id' | 'familyName' | 'createdAt' | 'updatedAt'>;

export function effectiveFamilyName(value: string): string {
    return value.trim().replace(/\s+/g, ' ') || DEFAULT_FAMILY_NAME;
}

export function projectFileStem(value: string): string {
    return (
        effectiveFamilyName(value)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'Atelier-TD'
    );
}

function pendingProject(faceId: string): AtelierProject {
    return {
        id: `pending:${faceId}`,
        faceId,
        familyName: DEFAULT_FAMILY_NAME,
        createdAt: 0,
        updatedAt: 0,
        glyphs: [],
        bold: [],
        settings: {},
        revisions: [],
    };
}

function emptyPortable(faceId: string): PortableAtelierProject {
    return {
        format: 'atelier-project-v1',
        sourceFaceId: faceId,
        familyName: DEFAULT_FAMILY_NAME,
        glyphs: [],
        bold: [],
        settings: {},
        revisions: [],
    };
}

function useFaceProject(faceId: string, create = true): AtelierProject {
    useLayoutEffect(() => {
        if (create) ensureProject(faceId, DEFAULT_FAMILY_NAME);
    }, [faceId, create]);
    const state = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    return (
        state.workspace.projects.find(
            item => item.id === state.workspace.activeByFace[faceId] && item.faceId === faceId
        ) ??
        getActiveProject(faceId) ??
        pendingProject(faceId)
    );
}

function activeProject(faceId: string): AtelierProject | null {
    return getActiveProject(faceId) ?? ensureProject(faceId, DEFAULT_FAMILY_NAME);
}

export function useTdDraft(faceId: string): {
    projectId: string;
    projects: ProjectSummary[];
    revisions: ProjectRevision[];
    familyName: string;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    kerning: ProjectKerning;
    storageStatus: DraftStorageStatus;
    unavailableReason: 'capacity' | null;
    projectBackup: PortableAtelierProject;
    setFamilyName: (familyName: string) => boolean;
    selectProject: (projectId: string) => boolean;
    createProject: (familyName: string) => string | null;
    duplicateProject: (familyName: string) => string | null;
    deleteProject: (fallbackFamilyName: string) => string | null;
    createRevision: (label: string) => ProjectRevision | null;
    restoreRevision: (revisionId: string, safetyLabel?: string) => boolean;
    importProject: (project: PortableAtelierProject) => string | null;
    canCreateProject: boolean;
    upsert: (glyph: TdGlyph, history?: DraftHistoryOptions) => boolean;
    upsertMany: (list: TdGlyph[]) => boolean;
    setMasters: (
        regular: TdGlyph[],
        bold: TdGlyph[],
        familyName?: string,
        history?: DraftHistoryOptions
    ) => boolean;
    setKerningPair: (
        master: KerningMaster,
        entry: KerningPairEntry,
        history?: DraftHistoryOptions
    ) => boolean;
    removeKerningPair: (master: KerningMaster, left: string, right: string) => boolean;
    remove: (char: string) => boolean;
    clear: () => boolean;
    canUndo: boolean;
    canRedo: boolean;
    undo: () => boolean;
    redo: () => boolean;
} {
    const project = useFaceProject(faceId);
    const state = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    const projects = useMemo(
        () =>
            projectsForFace(faceId).map(({ id, familyName, createdAt, updatedAt }) => ({
                id,
                familyName,
                createdAt,
                updatedAt,
            })),
        // Recompute only when workspace projects or faceId change.
        // oxlint-disable-next-line react/exhaustive-deps
        [state.workspace.projects, faceId]
    );
    // Keep kerning referentially stable when unchanged so font-compile effects do not loop.
    const kerning = useMemo(() => cloneProjectKerning(project.kerning), [project.kerning]);
    const projectBackup = useMemo(
        () => portableProject(project.id) ?? emptyPortable(faceId),
        // oxlint-disable-next-line react/exhaustive-deps
        [project, faceId]
    );

    const setFamilyName = useCallback(
        (familyName: string) =>
            patchActiveProject(faceId, { familyName }, { mergeKey: 'familyName' }),
        [faceId]
    );
    const select = useCallback(
        (projectId: string) => setActiveProject(faceId, projectId),
        [faceId]
    );
    const create = useCallback(
        (familyName: string) => createProject(faceId, familyName)?.id ?? null,
        [faceId]
    );
    const duplicate = useCallback(
        (familyName: string) => duplicateProject(project.id, familyName)?.id ?? null,
        [project.id]
    );
    const removeProject = useCallback(
        (fallbackFamilyName: string) => deleteProject(project.id, fallbackFamilyName),
        [project.id]
    );
    const createRevision = useCallback(
        (label: string) => createProjectRevision(project.id, label),
        [project.id]
    );
    const restoreRevision = useCallback(
        (revisionId: string, safetyLabel?: string) =>
            restoreProjectRevision(project.id, revisionId, safetyLabel),
        [project.id]
    );
    const importProject = useCallback(
        (portable: PortableAtelierProject) => importPortableProject(faceId, portable)?.id ?? null,
        [faceId]
    );
    const persist = useCallback(
        (
            glyphs: TdGlyph[],
            bold: TdGlyph[],
            familyName?: string,
            history: DraftHistoryOptions = {}
        ) =>
            patchActiveProject(
                faceId,
                {
                    glyphs,
                    bold,
                    ...(familyName === undefined ? {} : { familyName }),
                },
                history
            ),
        [faceId]
    );
    const upsert = useCallback(
        (glyph: TdGlyph, history?: DraftHistoryOptions) => {
            return persist(
                [...project.glyphs.filter(item => item.char !== glyph.char), glyph],
                project.bold,
                undefined,
                history
            );
        },
        [persist, project.bold, project.glyphs]
    );
    const upsertMany = useCallback(
        (list: TdGlyph[]) => {
            const map = new Map(project.glyphs.map(glyph => [glyph.char, glyph]));
            for (const glyph of list) map.set(glyph.char, glyph);
            return persist([...map.values()], project.bold);
        },
        [persist, project.bold, project.glyphs]
    );
    const setMasters = useCallback(
        (regular: TdGlyph[], bold: TdGlyph[], familyName?: string, history?: DraftHistoryOptions) =>
            persist(regular, bold, familyName, history),
        [persist]
    );
    const remove = useCallback(
        (char: string) =>
            persist(
                project.glyphs.filter(glyph => glyph.char !== char),
                project.bold.filter(glyph => glyph.char !== char)
            ),
        [persist, project.bold, project.glyphs]
    );
    const clear = useCallback(() => persist([], []), [persist]);
    const setKerningPair = useCallback(
        (master: KerningMaster, entry: KerningPairEntry, history?: DraftHistoryOptions) => {
            const currentProject = activeProject(faceId);
            if (!currentProject) return false;
            const nextKerning = upsertKerningPairInProject(currentProject.kerning, master, entry);
            return patchActiveProject(faceId, { kerning: nextKerning }, history);
        },
        [faceId]
    );
    const removeKerningPair = useCallback(
        (master: KerningMaster, left: string, right: string) => {
            const currentProject = activeProject(faceId);
            if (!currentProject) return false;
            const nextKerning = removeKerningPairFromProject(
                currentProject.kerning,
                master,
                left,
                right
            );
            return patchActiveProject(faceId, { kerning: nextKerning });
        },
        [faceId]
    );
    const historyStatus = projectHistoryStatus(project.id);
    const undo = useCallback(() => undoProjectChange(project.id), [project.id]);
    const redo = useCallback(() => redoProjectChange(project.id), [project.id]);

    return {
        projectId: project.id,
        projects,
        revisions: project.revisions,
        familyName: project.familyName,
        glyphs: project.glyphs,
        bold: project.bold,
        kerning,
        storageStatus: project.id.startsWith('pending:') ? 'memory' : state.storageStatus,
        unavailableReason:
            project.id.startsWith('pending:') && !workspaceCanCreateProject() ? 'capacity' : null,
        projectBackup,
        setFamilyName,
        selectProject: select,
        createProject: create,
        duplicateProject: duplicate,
        deleteProject: removeProject,
        createRevision,
        restoreRevision,
        importProject,
        canCreateProject: workspaceCanCreateProject(),
        upsert,
        upsertMany,
        setMasters,
        setKerningPair,
        removeKerningPair,
        remove,
        clear,
        ...historyStatus,
        undo,
        redo,
    };
}

export function useProjectHistory(
    faceId: string,
    create = true
): {
    canUndo: boolean;
    canRedo: boolean;
    undo: () => boolean;
    redo: () => boolean;
    unavailableReason: 'capacity' | null;
} {
    const project = useFaceProject(faceId, create);
    const status = projectHistoryStatus(project.id);
    return {
        ...status,
        unavailableReason:
            project.id.startsWith('pending:') && !workspaceCanCreateProject() ? 'capacity' : null,
        undo: useCallback(() => undoProjectChange(project.id), [project.id]),
        redo: useCallback(() => redoProjectChange(project.id), [project.id]),
    };
}

function isSamePrimitiveType(value: ProjectSetting | undefined, fallback: ProjectSetting): boolean {
    return value === null ? fallback === null : typeof value === typeof fallback;
}

export function useProjectSetting(
    faceId: string,
    key: string,
    fallback: string
): [string, Dispatch<SetStateAction<string>>];
export function useProjectSetting(
    faceId: string,
    key: string,
    fallback: number
): [number, Dispatch<SetStateAction<number>>];
export function useProjectSetting(
    faceId: string,
    key: string,
    fallback: boolean
): [boolean, Dispatch<SetStateAction<boolean>>];
export function useProjectSetting<T extends ProjectSetting>(
    faceId: string,
    key: string,
    fallback: T
): [T, Dispatch<SetStateAction<T>>];
export function useProjectSetting<T extends ProjectSetting>(
    faceId: string,
    key: string,
    fallback: T
): [T, Dispatch<SetStateAction<T>>] {
    const project = useFaceProject(faceId);
    const stored = project.settings[key];
    const value = (isSamePrimitiveType(stored, fallback) ? stored : fallback) as T;
    const setValue = useCallback<Dispatch<SetStateAction<T>>>(
        action => {
            const latest = activeProject(faceId)?.settings[key];
            const currentValue = (isSamePrimitiveType(latest, fallback) ? latest : fallback) as T;
            const next = typeof action === 'function' ? action(currentValue) : action;
            setProjectSetting(faceId, key, next);
        },
        [faceId, fallback, key]
    );
    return [value, setValue];
}
