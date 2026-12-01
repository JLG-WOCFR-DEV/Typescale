import { describe, expect, it } from 'vitest';
import {
    CREATION_GUIDE_ALL_COMPLETE_MASK,
    CREATION_GUIDE_STAGE_IDS,
    CREATION_GUIDE_STAGES,
    buildCreationGuideExport,
    isCreationGuideStageComplete,
    resolveCreationGuideCompletionMask,
    resolveCreationGuideMode,
    resolveCreationGuideStage,
    setCreationGuideStageComplete,
    type CreationGuideStageId,
} from './creation-guide';

const emptyObservations = Object.fromEntries(
    CREATION_GUIDE_STAGE_IDS.map(id => [id, ''])
) as Record<CreationGuideStageId, string>;

describe('creation guide data', () => {
    it('keeps the eight stable stages in production order', () => {
        expect(CREATION_GUIDE_STAGES.map(stage => stage.id)).toEqual([
            'brief',
            'charset',
            'proportions',
            'controlGlyphs',
            'spacing',
            'remainingGlyphs',
            'proof',
            'exportInstall',
        ]);
        expect(CREATION_GUIDE_STAGES.map(stage => stage.room)).toEqual([
            'specimen',
            'fonte',
            'anatomie',
            'fonte',
            'approche',
            'fonte',
            'epreuve',
            'fonte',
        ]);
    });

    it('clamps malformed persisted values to safe defaults', () => {
        expect(resolveCreationGuideMode('unknown')).toBe('discovery');
        expect(resolveCreationGuideStage('unknown')).toBe('brief');
        expect(resolveCreationGuideCompletionMask(-2)).toBe(0);
        expect(resolveCreationGuideCompletionMask(2.5)).toBe(0);
        expect(resolveCreationGuideCompletionMask(999)).toBe(CREATION_GUIDE_ALL_COMPLETE_MASK);
    });

    it('sets and clears one completion declaration without affecting another', () => {
        const withBrief = setCreationGuideStageComplete(0, 'brief', true);
        const withTwo = setCreationGuideStageComplete(withBrief, 'spacing', true);
        const withoutBrief = setCreationGuideStageComplete(withTwo, 'brief', false);

        expect(isCreationGuideStageComplete(withoutBrief, 'brief')).toBe(false);
        expect(isCreationGuideStageComplete(withoutBrief, 'spacing')).toBe(true);
    });

    it('exports declarations and observations without font files', () => {
        const completionMask = setCreationGuideStageComplete(0, 'charset', true);
        const artifact = buildCreationGuideExport({
            faceId: 'garamond',
            mode: 'editorial',
            currentStage: 'charset',
            completionMask,
            observations: { ...emptyObservations, charset: 'Latin étendu à vérifier.' },
            createdAt: '2026-09-19T10:00:00.000Z',
        });

        expect(artifact).toMatchObject({
            format: 'atelier-creation-guide-v1',
            faceId: 'garamond',
            completionIsSelfDeclared: true,
            includesFontFiles: false,
        });
        expect(artifact.stages).toHaveLength(8);
        expect(artifact.stages[1]).toMatchObject({
            id: 'charset',
            completed: true,
            observation: 'Latin étendu à vérifier.',
            room: 'fonte',
        });
    });
});
