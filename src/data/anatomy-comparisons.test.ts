import { describe, expect, it } from 'vitest';
import { ANATOMY_COMPARISON_STUDIES, resolveAnatomyComparisonStudy } from './anatomy-comparisons';
import { FACES } from './library';

describe('anatomy comparison studies', () => {
    it('provides twenty-two studies across the eleven bundled reference families', () => {
        expect(ANATOMY_COMPARISON_STUDIES).toHaveLength(22);
        const faceIds = new Set(
            ANATOMY_COMPARISON_STUDIES.flatMap(study => [study.leftFaceId, study.rightFaceId])
        );
        expect(faceIds).toEqual(
            new Set([
                'garamond',
                'times',
                'baskerville',
                'didot',
                'slab',
                'franklin',
                'helvetica',
                'futura',
                'gill',
                'courier',
                'fraunces',
            ])
        );
        const genres = new Set(
            [...faceIds].map(id => FACES.find(face => face.id === id)?.vox).filter(Boolean)
        );
        expect(genres.size).toBeGreaterThanOrEqual(5);
    });

    it('uses x-height matching for lowercase form and aperture studies', () => {
        for (const id of ['lowercaseA', 'lowercaseG', 'apertureE', 'apertureC']) {
            expect(resolveAnatomyComparisonStudy(id).scale).toBe('equalXHeight');
        }
        expect(resolveAnatomyComparisonStudy('unknown').id).toBe('serifJoin');
    });
});
