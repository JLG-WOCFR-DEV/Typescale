import { describe, expect, it } from 'vitest';
import { SHAPING_TRACES } from './shaping-traces';
import {
    ENCODING_JOURNEY_CASES,
    ENCODING_STANDARDS,
    encodingJourneyCase,
} from './encoding-journey';

describe('encoding journey data', () => {
    it('defines the five reproducible cases and only links existing frozen traces', () => {
        expect(ENCODING_JOURNEY_CASES.map(item => item.id)).toEqual([
            'normalization',
            'ligature',
            'kerning',
            'missingGlyph',
            'naming',
        ]);
        const traceIds = new Set<string>(SHAPING_TRACES.cases.map(trace => trace.id));
        expect(
            ENCODING_JOURNEY_CASES.filter(item => item.traceCaseId).every(item =>
                traceIds.has(item.traceCaseId!)
            )
        ).toBe(true);
    });

    it('falls back from a stale project setting and pins versioned normative links', () => {
        expect(encodingJourneyCase('removed-case').id).toBe('normalization');
        expect(ENCODING_STANDARDS.find(source => source.id === 'normalization')).toMatchObject({
            label: expect.stringContaining('rev. 58'),
            url: expect.stringContaining('tr15-58.html'),
        });
        expect(ENCODING_STANDARDS.find(source => source.id === 'woff2')?.url).toContain(
            'REC-WOFF2-20240808'
        );
    });
});
