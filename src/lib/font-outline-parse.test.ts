import { describe, expect, it, vi } from 'vitest';
import type { Font } from 'fontkit';
import { MAX_OUTLINE_CODEPOINTS } from './font-outline-protocol';

const create = vi.hoisted(() => vi.fn());
vi.mock('fontkit', () => ({
    create: (buffer: Uint8Array) => create(buffer),
}));

import { parseOutlineSnapshot } from './font-outline-parse';

function fakeFont(overrides: Partial<Font> = {}): Font {
    const glyph = {
        bbox: { minX: 0, minY: 0, maxX: 100, maxY: 700 },
        advanceWidth: 500,
        path: { commands: [], toSVG: () => '' },
        codePoints: [97],
    };
    return {
        type: 'TTF',
        familyName: 'Limit Sans',
        postscriptName: 'LimitSans-Regular',
        unitsPerEm: 1000,
        numGlyphs: 1,
        characterSet: [97],
        availableFeatures: [],
        variationAxes: {},
        capHeight: 700,
        xHeight: 500,
        ascent: 800,
        descent: -200,
        lineGap: 0,
        glyphForCodePoint: () => glyph,
        hasGlyphForCodePoint: () => true,
        layout: () => ({ glyphs: [], positions: [] }),
        ...overrides,
    } as unknown as Font;
}

describe('parse de contours', () => {
    it('refuse un jeu de caractères trop large après ouverture', () => {
        create.mockReturnValue(
            fakeFont({
                characterSet: Array.from({ length: MAX_OUTLINE_CODEPOINTS + 1 }, (_, i) => i),
                numGlyphs: MAX_OUTLINE_CODEPOINTS + 1,
            })
        );
        expect(() => parseOutlineSnapshot(new ArrayBuffer(8))).toThrow(/parse limit/);
    });
});
