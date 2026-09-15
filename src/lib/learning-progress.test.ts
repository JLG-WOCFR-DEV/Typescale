import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
    LEARNING_KEY,
    createLearningProgressReport,
    learningProgressCsv,
    resetLearningProgressForTests,
    useLearningProgress,
    type LearningProgressRow,
} from './learning-progress';
import {
    WORKSPACE_KEY,
    getWorkspaceSnapshot,
    resetWorkspaceStoreForTests,
    type ProjectWorkspace,
} from './project-workspace';

const rows: LearningProgressRow[] = [
    {
        roomId: 'specimen',
        number: '00',
        title: 'Spécimen',
        group: 'Observer',
        level: 'Socle',
        completed: true,
    },
    {
        roomId: 'ductus',
        number: '01',
        title: 'Ductus ; geste',
        group: 'Observer',
        level: 'Socle',
        completed: false,
    },
];

describe('learning progress exports', () => {
    it('creates a versioned, deterministic JSON report', () => {
        const report = createLearningProgressReport({
            projectId: 'project-1',
            faceId: 'garamond',
            familyName: 'Atelier école',
            rows,
            exportedAt: new Date('2026-09-04T12:00:00.000Z'),
        });

        expect(report).toMatchObject({
            format: 'atelier-learning-progress-v1',
            exportedAt: '2026-09-04T12:00:00.000Z',
            completed: 1,
            total: 2,
            project: {
                id: 'project-1',
                faceId: 'garamond',
                familyName: 'Atelier école',
            },
        });
        expect(report.rooms).toEqual(rows);
    });

    it('quotes CSV cells without losing accents or semicolons', () => {
        const report = createLearningProgressReport({
            projectId: 'project-1',
            faceId: 'garamond',
            familyName: 'Atelier école',
            rows,
        });
        const csv = learningProgressCsv(report);

        expect(csv.split('\n')[0]).toBe('number;roomId;title;group;level;completed');
        expect(csv).toContain('00;specimen;Spécimen;Observer;Socle;true');
        expect(csv).toContain('01;ductus;"Ductus ; geste";Observer;Socle;false');
    });
});

describe('learning progress store', () => {
    it('keeps completion when the course face changes', () => {
        const first = renderHook(() => useLearningProgress('garamond'));
        act(() => first.result.current.setCompleted('specimen', true));
        first.unmount();

        const second = renderHook(() => useLearningProgress('jenson'));
        expect(second.result.current.completed.has('specimen')).toBe(true);
        expect(JSON.parse(localStorage.getItem(LEARNING_KEY) ?? '{}')).toMatchObject({
            version: 1,
            completed: ['specimen'],
        });
    });

    it('migrates former project settings into the dedicated store', async () => {
        const workspace: ProjectWorkspace = {
            version: 1,
            activeByFace: { garamond: 'project-1' },
            projects: [
                {
                    id: 'project-1',
                    faceId: 'garamond',
                    familyName: 'Atelier TD',
                    createdAt: 1,
                    updatedAt: 1,
                    glyphs: [],
                    bold: [],
                    settings: { 'learning.completed.specimen': true },
                    revisions: [],
                },
            ],
        };
        localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
        resetWorkspaceStoreForTests();
        resetLearningProgressForTests();

        const result = renderHook(() => useLearningProgress('garamond'));
        expect(result.result.current.completed.has('specimen')).toBe(true);
        await act(async () => Promise.resolve());
        expect(
            getWorkspaceSnapshot().workspace.projects[0].settings['learning.completed.specimen']
        ).toBeUndefined();
    });
});
