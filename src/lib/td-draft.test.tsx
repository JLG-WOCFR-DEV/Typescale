import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TdGlyph } from './td-outline';
import { useProjectSetting, useTdDraft } from './td-draft';
import {
    WORKSPACE_KEY,
    MAX_PROJECTS,
    createProject,
    getWorkspaceSnapshot,
    parsePortableProject,
    setProjectSetting,
    type ProjectWorkspace,
} from './project-workspace';

const glyph: TdGlyph = {
    char: 'é',
    advance: 600,
    commands: [{ command: 'moveTo', args: [0, 0] }],
    source: 'figma',
};

describe('useTdDraft', () => {
    it('reports capacity separately and never claims a pending project is saved', () => {
        for (let index = 0; index < MAX_PROJECTS; index++)
            createProject('garamond', `Projet ${index}`);
        const ids = getWorkspaceSnapshot().workspace.projects.map(project => project.id);
        const { result } = renderHook(() => useTdDraft('jenson'));
        expect(result.current.unavailableReason).toBe('capacity');
        expect(result.current.storageStatus).not.toBe('saved');
        let accepted = true;
        act(() => {
            accepted = result.current.upsert(glyph);
        });
        expect(accepted).toBe(false);
        expect(getWorkspaceSnapshot().workspace.projects.map(project => project.id)).toEqual(ids);
    });
    it('persiste les brouillons séparément pour chaque face', () => {
        const first = renderHook(() => useTdDraft('face-a'));
        act(() => first.result.current.upsert(glyph));
        first.unmount();

        const other = renderHook(() => useTdDraft('face-b'));
        expect(other.result.current.glyphs).toEqual([]);
        other.unmount();

        const restored = renderHook(() => useTdDraft('face-a'));
        expect(restored.result.current.glyphs).toEqual([glyph]);
    });

    it('ignore un brouillon corrompu', () => {
        localStorage.setItem('atelier-td-font-v3:face-c', '{not-json');
        const result = renderHook(() => useTdDraft('face-c'));
        expect(result.result.current.glyphs).toEqual([]);
        expect(result.result.current.storageStatus).toBe('recovered');
    });

    it('signale dès l’ouverture quand le stockage local est inaccessible', () => {
        const getItem = vi.spyOn(localStorage, 'getItem').mockImplementationOnce(() => {
            throw new DOMException('Access denied', 'SecurityError');
        });

        const result = renderHook(() => useTdDraft('face-read-error'));

        expect(result.result.current.storageStatus).toBe('memory');
        getItem.mockRestore();
    });

    it('expose et persiste le nom de famille du projet', () => {
        const result = renderHook(() => useTdDraft('face-name'));

        expect(result.result.current.familyName).toBe('Atelier TD');
        act(() => result.result.current.setFamilyName('Caroline Sans'));

        expect(result.result.current.familyName).toBe('Caroline Sans');
        const workspace = JSON.parse(
            localStorage.getItem(WORKSPACE_KEY) ?? '{}'
        ) as ProjectWorkspace;
        expect(workspace.projects[0]).toMatchObject({ familyName: 'Caroline Sans' });
        expect(result.result.current.storageStatus).toBe('saved');
    });

    it('signale quand le stockage local est indisponible', () => {
        const result = renderHook(() => useTdDraft('face-quota'));
        const setItem = vi.spyOn(localStorage, 'setItem').mockImplementationOnce(() => {
            throw new DOMException('Quota exceeded', 'QuotaExceededError');
        });

        act(() => result.result.current.setFamilyName('Mémoire seulement'));

        expect(result.result.current.familyName).toBe('Mémoire seulement');
        expect(result.result.current.storageStatus).toBe('memory');
        setItem.mockRestore();
    });

    it('isole plusieurs projets et permet de revenir au premier', () => {
        const result = renderHook(() => useTdDraft('face-multi'));
        const firstId = result.result.current.projectId;
        act(() => {
            result.result.current.setFamilyName('Premier');
            result.result.current.upsert(glyph);
        });

        act(() => {
            result.result.current.createProject('Second');
        });
        expect(result.result.current.familyName).toBe('Second');
        expect(result.result.current.glyphs).toEqual([]);

        act(() => result.result.current.selectProject(firstId));
        expect(result.result.current.familyName).toBe('Premier');
        expect(result.result.current.glyphs).toEqual([glyph]);
    });

    it('duplique puis supprime un projet sans supprimer le dernier espace de travail', () => {
        const result = renderHook(() => useTdDraft('face-lifecycle'));
        act(() => {
            result.result.current.setFamilyName('Original');
            result.result.current.upsert(glyph);
        });

        act(() => {
            result.result.current.duplicateProject('Original — copie');
        });
        expect(result.result.current.projects).toHaveLength(2);
        expect(result.result.current.familyName).toBe('Original — copie');
        expect(result.result.current.glyphs).toEqual([glyph]);

        act(() => {
            result.result.current.deleteProject('Projet neuf');
        });
        expect(result.result.current.projects).toHaveLength(1);
        expect(result.result.current.familyName).toBe('Original');

        act(() => {
            result.result.current.deleteProject('Projet neuf');
        });
        expect(result.result.current.projects).toHaveLength(1);
        expect(result.result.current.familyName).toBe('Projet neuf');
        expect(result.result.current.glyphs).toEqual([]);
    });

    it('restaure un jalon avec les contours et réglages du projet', () => {
        const result = renderHook(() => ({
            draft: useTdDraft('face-history'),
            setting: useProjectSetting('face-history', 'specimen.text', ''),
        }));
        act(() => {
            result.result.current.draft.setFamilyName('Version A');
            result.result.current.draft.upsert(glyph);
            result.result.current.setting[1]('Texte A');
        });
        act(() => {
            result.result.current.draft.createRevision('Jalon A');
        });
        const revisionId = result.result.current.draft.revisions[0].id;

        act(() => {
            result.result.current.draft.setFamilyName('Version B');
            result.result.current.draft.clear();
            result.result.current.setting[1]('Texte B');
        });
        act(() => {
            result.result.current.draft.restoreRevision(revisionId);
        });

        expect(result.result.current.draft.familyName).toBe('Version A');
        expect(result.result.current.draft.glyphs).toEqual([glyph]);
        expect(result.result.current.setting[0]).toBe('Texte A');

        const portable = parsePortableProject(
            JSON.stringify(result.result.current.draft.projectBackup)
        );
        expect(portable?.format).toBe('atelier-project-v1');
        act(() => {
            result.result.current.draft.importProject(portable!);
        });
        expect(result.result.current.draft.projects).toHaveLength(2);
        expect(result.result.current.draft.familyName).toBe('Version A');
        expect(result.result.current.draft.revisions[0].label).toBe('Jalon A');
        expect(result.result.current.setting[0]).toBe('Texte A');
    });

    it('refuse un projet dont les commandes de contour sont mal formées', () => {
        const malformed = {
            format: 'atelier-project-v1',
            sourceFaceId: 'garamond',
            familyName: 'Import hostile',
            glyphs: [
                {
                    char: 'n',
                    advance: 600,
                    commands: [{ command: 'moveTo', args: [0, 'pas-un-nombre'] }],
                    source: 'figma',
                },
            ],
            bold: [],
            settings: {},
            revisions: [],
        };

        expect(parsePortableProject(JSON.stringify(malformed))).toBeNull();
    });

    it('annule et rétablit les contours dans le projet actif', async () => {
        const result = renderHook(() => useTdDraft('face-undo'));
        act(() => result.result.current.upsert(glyph));
        await act(async () => Promise.resolve());

        act(() => result.result.current.upsert({ ...glyph, advance: 720 }));
        expect(result.result.current.canUndo).toBe(true);

        act(() => expect(result.result.current.undo()).toBe(true));
        expect(result.result.current.glyphs[0].advance).toBe(600);
        expect(result.result.current.canRedo).toBe(true);

        act(() => expect(result.result.current.redo()).toBe(true));
        expect(result.result.current.glyphs[0].advance).toBe(720);
    });

    it('isole les historiques et conserve les réglages de navigation', async () => {
        const result = renderHook(() => useTdDraft('face-history-scope'));
        const firstId = result.result.current.projectId;
        act(() => result.result.current.upsert(glyph));
        await act(async () => Promise.resolve());
        act(() => result.result.current.upsert({ ...glyph, advance: 700 }));
        act(() => setProjectSetting('face-history-scope', 'font.layer', 'compile'));

        act(() => result.result.current.createProject('Second'));
        expect(result.result.current.canUndo).toBe(false);

        act(() => result.result.current.selectProject(firstId));
        expect(result.result.current.canUndo).toBe(true);
        act(() => result.result.current.undo());
        expect(result.result.current.glyphs[0].advance).toBe(600);
        expect(
            getWorkspaceSnapshot().workspace.projects.find(project => project.id === firstId)
                ?.settings['font.layer']
        ).toBe('compile');
    });

    it('fusionne les changements continus rapprochés en une seule étape', async () => {
        let now = 1_000;
        const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
        const result = renderHook(() => ({
            text: useProjectSetting('face-merge', 'specimen.text', ''),
            draft: useTdDraft('face-merge'),
        }));

        act(() => result.result.current.text[1]('V'));
        await act(async () => Promise.resolve());
        now += 500;
        act(() => result.result.current.text[1]('Version'));
        act(() => result.result.current.draft.undo());

        expect(result.result.current.text[0]).toBe('');
        clock.mockRestore();
    });

    it('permet d’annuler la restauration d’un jalon', async () => {
        const result = renderHook(() => useTdDraft('face-restore-undo'));
        act(() => result.result.current.upsert(glyph));
        act(() => result.result.current.createRevision('Version 600'));
        await act(async () => Promise.resolve());
        act(() => result.result.current.upsert({ ...glyph, advance: 730 }));
        await act(async () => Promise.resolve());

        const revisionId = result.result.current.revisions[0].id;
        act(() => result.result.current.restoreRevision(revisionId, 'Avant restauration'));
        expect(result.result.current.glyphs[0].advance).toBe(600);

        act(() => result.result.current.undo());
        expect(result.result.current.glyphs[0].advance).toBe(730);
    });

    it('conserve les références kerning et projectBackup entre re-renders sans mutation', () => {
        const result = renderHook(() => useTdDraft('face-stable-refs'));
        const firstKerning = result.result.current.kerning;
        const firstRegular = firstKerning.regular;
        const firstBackup = result.result.current.projectBackup;

        result.rerender();

        expect(result.result.current.kerning).toBe(firstKerning);
        expect(result.result.current.kerning.regular).toBe(firstRegular);
        expect(result.result.current.projectBackup).toBe(firstBackup);
    });
});
