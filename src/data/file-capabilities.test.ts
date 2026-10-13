import { describe, expect, it } from 'vitest';
import { codePointRanges, formatCodePointRange, nominalCoverage } from './file-capabilities';

describe('file capabilities', () => {
    it('normalizes nominal cmap coverage into factual ranges', () => {
        const ranges = codePointRanges([67, 65, 66, 66, 0x1f642]);
        expect(ranges).toEqual([
            { first: 65, last: 67 },
            { first: 0x1f642, last: 0x1f642 },
        ]);
        expect(ranges.map(formatCodePointRange)).toEqual(['U+0041–U+0043', 'U+1F642']);
    });

    it('reports nominal mappings without inferring language support', () => {
        expect(nominalCoverage('Aé🙂A', [65, 0xe9])).toEqual({
            mapped: [65, 0xe9],
            missing: [0x1f642],
        });
    });
});
