import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    MAX_PROJECTS,
    WORKSPACE_KEY,
    WORKSPACE_RECOVERY_KEY,
    MAX_TEXT_SETTING_LENGTH,
    setProjectSettings,
    setProjectSetting,
    resetWorkspaceStoreForTests,
    patchActiveProject,
    createProjectRevision,
    parsePortableProject,
    portableProject,
    canCreateProject,
    createProject,
    duplicateProject,
    ensureProject,
    getWorkspaceSnapshot,
    subscribeWorkspace,
    type AtelierProject,
    type ProjectWorkspace,
} from './project-workspace';

function fillProjects(faceId: string, count: number) {
    const created: AtelierProject[] = [];
    for (let index = 0; index < count; index += 1) {
        const project = createProject(faceId, `Projet ${index + 1}`);
        if (!project) throw new Error(`createProject a échoué à l’index ${index}`);
        created.push(project);
    }
    return created;
}

describe('project workspace capacity', () => {
    it('refuses to create or duplicate past the project limit', () => {
        fillProjects('garamond', MAX_PROJECTS);
        expect(canCreateProject()).toBe(false);
        expect(createProject('garamond', 'Encore un')).toBeNull();
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(MAX_PROJECTS);
        const activeId = getWorkspaceSnapshot().workspace.activeByFace.garamond;
        expect(duplicateProject(activeId, 'Copie')).toBeNull();
        expect(getWorkspaceSnapshot().workspace.projects).toHaveLength(MAX_PROJECTS);
    });

    it('preserves every project when another face is opened at capacity', () => {
        fillProjects('garamond', MAX_PROJECTS);
        const ids = getWorkspaceSnapshot().workspace.projects.map(project => project.id);
        const raw = localStorage.getItem(WORKSPACE_KEY);
        expect(ensureProject('jenson', 'Atelier TD')).toBeNull();
        const workspace = getWorkspaceSnapshot().workspace;
        expect(workspace.projects).toHaveLength(MAX_PROJECTS);
        expect(workspace.projects.map(project => project.id)).toEqual(ids);
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(raw);
        expect(setProjectSetting('jenson', 'note', 'new')).toBe(false);
        expect(patchActiveProject('jenson', { familyName: 'new' })).toBe(false);
    });
});

describe('project workspace tabs', () => {
    it('recovers a missing association using the most recently updated existing project', () => {
        const projects = fillProjects('garamond', MAX_PROJECTS);
        const workspace = getWorkspaceSnapshot().workspace;
        const latest = projects[10];
        const raw = JSON.stringify({
            ...workspace,
            activeByFace: {},
            projects: workspace.projects.map(project => ({
                ...project,
                updatedAt: project.id === latest.id ? 9000 : 1000,
            })),
        });
        localStorage.setItem(WORKSPACE_KEY, raw);
        resetWorkspaceStoreForTests();
        expect(ensureProject('garamond', 'Atelier TD')?.id).toBe(latest.id);
        expect(getWorkspaceSnapshot().workspace.projects.map(project => project.id)).toEqual(
            projects.map(project => project.id)
        );
    });

    it('replaces the in-memory snapshot when another tab writes the workspace', () => {
        createProject('garamond', 'Onglet A');
        const names: string[] = [];
        const stop = subscribeWorkspace(() => {
            names.push(getWorkspaceSnapshot().workspace.projects[0]?.familyName ?? '');
        });
        const foreign: ProjectWorkspace = {
            version: 1,
            activeByFace: { garamond: 'project-other' },
            projects: [
                {
                    id: 'project-other',
                    faceId: 'garamond',
                    familyName: 'Onglet B',
                    createdAt: 1,
                    updatedAt: 1,
                    glyphs: [],
                    bold: [],
                    settings: {},
                    revisions: [],
                },
            ],
        };
        const raw = JSON.stringify(foreign);
        localStorage.setItem(WORKSPACE_KEY, raw);
        window.dispatchEvent(new StorageEvent('storage', { key: WORKSPACE_KEY, newValue: raw }));
        stop();
        expect(getWorkspaceSnapshot().workspace.projects[0].familyName).toBe('Onglet B');
        expect(names).toContain('Onglet B');
    });
});

afterEach(() => vi.restoreAllMocks());

function damagedWorkspace() {
    const first = createProject('garamond', 'Premier')!;
    const second = createProject('jenson', 'Deuxième')!;
    setProjectSetting('garamond', 'composition.exercise.microtype.observation', 'Note valide');
    createProjectRevision(first.id, 'Jalon à conserver');
    const workspace = JSON.parse(localStorage.getItem(WORKSPACE_KEY)!) as ProjectWorkspace;
    workspace.projects[0].settings['composition.exercise.microtype.observation'] = 'a'.repeat(
        MAX_TEXT_SETTING_LENGTH + 1
    );
    return { raw: JSON.stringify(workspace), first, second };
}

describe('workspace validation and recovery', () => {
    it('rejects an invalid patch before implicitly creating a project', () => {
        const writes = vi.spyOn(localStorage, 'setItem');
        expect(patchActiveProject('jenson', { familyName: 'a'.repeat(201) })).toBe(false);
        expect(patchActiveProject('jenson', { glyphs: [{ char: 'invalid' }] as never })).toBe(
            false
        );
        expect(getWorkspaceSnapshot().workspace.projects).toEqual([]);
        expect(getWorkspaceSnapshot().mutationError).toBe('invalid');
        expect(writes).not.toHaveBeenCalled();
    });

    it('round trips the maximum note and rejects an invalid mutation without changing storage or history', () => {
        const project = createProject('garamond', 'Texte')!;
        const text = 'a'.repeat(MAX_TEXT_SETTING_LENGTH);
        expect(setProjectSetting('garamond', 'note', text)).toBe(true);
        const original = localStorage.getItem(WORKSPACE_KEY);
        expect(setProjectSettings('garamond', { note: text + 'a', another: 'lost' })).toBe(false);
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(original);
        expect(getWorkspaceSnapshot().mutationError).toBe('invalid');
        resetWorkspaceStoreForTests();
        expect(getWorkspaceSnapshot().workspace.projects[0].settings.note).toBe(text);
        expect(parsePortableProject(JSON.stringify(portableProject(project.id)))).not.toBeNull();
    });

    it('keeps both projects and valid milestones, repairs the note and backs up before writing', () => {
        const { raw, first, second } = damagedWorkspace();
        localStorage.setItem(WORKSPACE_KEY, raw);
        resetWorkspaceStoreForTests();
        const writes: string[] = [];
        const originalSet = localStorage.setItem.bind(localStorage);
        vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
            writes.push(key);
            originalSet(key, value);
        });
        const state = getWorkspaceSnapshot();
        expect(state.workspace.projects.map(project => project.id)).toEqual([first.id, second.id]);
        expect(
            state.workspace.projects[0].settings['composition.exercise.microtype.observation']
        ).toHaveLength(MAX_TEXT_SETTING_LENGTH);
        expect(state.workspace.projects[0].revisions[0].label).toBe('Jalon à conserver');
        expect(state.workspace.activeByFace).toEqual({ garamond: first.id, jenson: second.id });
        expect(state.storageStatus).toBe('recovered');
        expect(state.recovery).toEqual({ raw, backupSaved: true });
        expect(writes).toEqual([WORKSPACE_RECOVERY_KEY, WORKSPACE_KEY]);
        resetWorkspaceStoreForTests();
        expect(getWorkspaceSnapshot().recovery?.raw).toBe(raw);
    });

    it('never overwrites the original when its recovery backup cannot be stored, including subsequent edits', () => {
        const { raw } = damagedWorkspace();
        localStorage.setItem(WORKSPACE_KEY, raw);
        resetWorkspaceStoreForTests();
        const originalSet = localStorage.setItem.bind(localStorage);
        vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
            if (key === WORKSPACE_RECOVERY_KEY) throw new Error('quota');
            originalSet(key, value);
        });
        expect(getWorkspaceSnapshot().storageStatus).toBe('memory');
        expect(setProjectSetting('garamond', 'note', 'Travail en mémoire')).toBe(true);
        expect(getWorkspaceSnapshot().recovery).toEqual({ raw, backupSaved: false });
        expect(localStorage.getItem(WORKSPACE_KEY)).toBe(raw);
        expect(getWorkspaceSnapshot().workspace.projects[0].settings.note).toBe(
            'Travail en mémoire'
        );
    });

    it('retains valid siblings and rebuilds only invalid face associations', () => {
        const { raw, first, second } = damagedWorkspace();
        const workspace = JSON.parse(raw) as ProjectWorkspace;
        workspace.projects.push({
            ...first,
            id: 'broken',
            glyphs: [{ char: 'invalid' }],
        } as unknown as AtelierProject);
        workspace.projects[0].revisions.push({ id: 'invalid' } as never);
        workspace.activeByFace.garamond = 'missing';
        localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
        resetWorkspaceStoreForTests();
        const recovered = getWorkspaceSnapshot().workspace;
        expect(recovered.projects.map(project => project.id)).toEqual([first.id, second.id]);
        expect(recovered.projects[0].revisions).toHaveLength(1);
        expect(recovered.activeByFace).toEqual({ garamond: first.id, jenson: second.id });
    });

    it('keeps malformed imports strict rather than repairing them silently', () => {
        const project = createProject('garamond', 'Import')!;
        const portable = portableProject(project.id)!;
        portable.settings.note = 'a'.repeat(MAX_TEXT_SETTING_LENGTH + 1);
        expect(parsePortableProject(JSON.stringify(portable))).toBeNull();
    });
    it('recovers an old observation larger than the JSON import limit without losing siblings', () => {
        const { raw } = damagedWorkspace();
        const workspace = JSON.parse(raw);
        workspace.projects[0].settings.note = 'a'.repeat(8 * 1024 * 1024 + 1);
        const original = JSON.stringify(workspace);
        localStorage.setItem(WORKSPACE_KEY, original);
        resetWorkspaceStoreForTests();
        const recovered = getWorkspaceSnapshot();
        expect(recovered.workspace.projects.map(project => project.id)).toEqual(
            workspace.projects.map((project: AtelierProject) => project.id)
        );
        expect(recovered.workspace.projects[0].settings.note).toHaveLength(MAX_TEXT_SETTING_LENGTH);
        expect(recovered.recovery?.raw).toBe(original);
        expect(localStorage.getItem(WORKSPACE_RECOVERY_KEY)).toBe(original);
    });
});
