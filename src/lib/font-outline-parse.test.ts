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
        italicAngle: 0,
        getName: () => null,
        glyphForCodePoint: () => glyph,
        hasGlyphForCodePoint: () => true,
        layout: () => ({ glyphs: [], positions: [] }),
        ...overrides,
    } as unknown as Font;
}

describe('parse de contours', () => {
    it('exposes only factual public font metadata in the worker snapshot', () => {
        const names: Record<string, string> = {
            fontFamily: 'Evidence Sans',
            fontSubfamily: 'Book Italic',
            fullName: 'Evidence Sans Book Italic',
            postscriptName: 'EvidenceSans-BookItalic',
            version: 'Version 2.004',
            license: 'Licensed under the Example License.',
            licenseURL: 'https://example.test/license',
        };
        create.mockReturnValue(
            fakeFont({
                familyName: names.fontFamily,
                postscriptName: names.postscriptName,
                characterSet: [0xe9, 65, 65],
                availableFeatures: ['liga', 'kern'],
                variationAxes: {
                    wght: { name: 'Weight', min: 100, default: 400, max: 900 },
                },
                italicAngle: -12,
                getName: key => names[key] ?? null,
            })
        );

        const sheet = parseOutlineSnapshot(new ArrayBuffer(8)).sheet;
        expect(sheet.nameRecords).toMatchObject({
            family: 'Evidence Sans',
            subfamily: 'Book Italic',
            version: 'Version 2.004',
            license: 'Licensed under the Example License.',
            licenseUrl: 'https://example.test/license',
        });
        expect(sheet.italicAngle).toBe(-12);
        expect(sheet.codePoints).toEqual([65, 0xe9]);
        expect(sheet.features).toEqual(['liga', 'kern']);
        expect(sheet.axes).toEqual([
            { tag: 'wght', name: 'Weight', min: 100, default: 400, max: 900 },
        ]);
    });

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
