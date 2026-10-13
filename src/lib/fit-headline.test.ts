import { describe, expect, it } from 'vitest';
import { HEADLINE_MEASURE_PX, HEADLINE_MIN_PX, fitHeadlinePx, headlineMaxPx } from './fit-headline';

describe('fitHeadlinePx', () => {
    it('fills the measure so a short name paints larger than a long one', () => {
        const availableWidth = 720;
        const maxPx = headlineMaxPx(availableWidth, 800);
        const didot = fitHeadlinePx({
            measureWidth: 280,
            measurePx: HEADLINE_MEASURE_PX,
            availableWidth,
            minPx: HEADLINE_MIN_PX,
            maxPx,
        });
        const egyptienne = fitHeadlinePx({
            measureWidth: 620,
            measurePx: HEADLINE_MEASURE_PX,
            availableWidth,
            minPx: HEADLINE_MIN_PX,
            maxPx,
        });

        expect(didot).toBeGreaterThan(egyptienne);
        expect(egyptienne).toBeGreaterThanOrEqual(HEADLINE_MIN_PX);
        expect(didot).toBeLessThanOrEqual(maxPx);
    });

    it('returns the floor when the probe has not measured yet', () => {
        expect(
            fitHeadlinePx({
                measureWidth: 0,
                measurePx: HEADLINE_MEASURE_PX,
                availableWidth: 400,
                minPx: HEADLINE_MIN_PX,
                maxPx: 120,
            })
        ).toBe(HEADLINE_MIN_PX);
    });
});
