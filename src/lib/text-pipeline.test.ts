import { describe, expect, it } from 'vitest';
import { analyzeText, codePointsOf } from './text-pipeline';

describe('text pipeline', () => {
    it('distinguishes NFC code points from an NFD grapheme', () => {
        const pipeline = analyzeText('é');

        expect(pipeline.codePoints.map(point => point.hex)).toEqual(['U+00E9']);
        expect(codePointsOf(pipeline.nfd).map(point => point.hex)).toEqual(['U+0065', 'U+0301']);
        expect(pipeline.graphemes).toHaveLength(1);
    });

    it('keeps a ZWJ emoji sequence in one grapheme cluster', () => {
        const pipeline = analyzeText('👩‍🔬');

        expect(pipeline.codePoints.map(point => point.hex)).toEqual([
            'U+1F469',
            'U+200D',
            'U+1F52C',
        ]);
        expect(pipeline.graphemes.map(grapheme => grapheme.segment)).toEqual(['👩‍🔬']);
    });

    it('exposes script and direction runs without claiming a bidi result', () => {
        const pipeline = analyzeText('abc العربية');

        expect(pipeline.runs).toEqual([
            { text: 'abc', script: 'latin', direction: 'ltr' },
            { text: ' ', script: 'common', direction: 'ltr' },
            { text: 'العربية', script: 'arabic', direction: 'rtl' },
        ]);
    });
});
