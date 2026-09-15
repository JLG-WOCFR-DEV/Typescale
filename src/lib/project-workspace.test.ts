import { describe, expect, it } from 'vitest';
import {
    MAX_PROJECTS,
    WORKSPACE_KEY,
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

    it('does not drop an existing face when ensuring another face at capacity', () => {
        fillProjects('garamond', MAX_PROJECTS);
        const firstId = getWorkspaceSnapshot().workspace.projects[0].id;
        ensureProject('jenson', 'Atelier TD');
        const workspace = getWorkspaceSnapshot().workspace;
        expect(workspace.projects).toHaveLength(MAX_PROJECTS);
        expect(workspace.projects.some(project => project.faceId === 'jenson')).toBe(true);
        expect(workspace.projects.some(project => project.id === firstId)).toBe(false);
    });
});

describe('project workspace tabs', () => {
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
