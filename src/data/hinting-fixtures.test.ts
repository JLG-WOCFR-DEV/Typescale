import { describe, expect, it } from 'vitest';
import {
    HINTING_FIXTURES,
    HINTING_CORPUS_FONT_IDS,
    HINTING_GLYPHS,
    HINTING_MODES,
    HINTING_PPEMS,
    decodeHintingBitmap,
    hintingFont,
    hintingSample,
} from './hinting-fixtures';

describe('FreeType hinting fixtures', () => {
    it('covers three source files, two glyphs, three ppem sizes and three load modes', () => {
        expect(HINTING_FIXTURES.samples).toHaveLength(54);
        for (const fontId of HINTING_CORPUS_FONT_IDS) {
            for (const glyph of HINTING_GLYPHS) {
                for (const ppem of HINTING_PPEMS) {
                    for (const mode of HINTING_MODES) {
                        const sample = hintingSample(fontId, ppem, mode, glyph);
                        expect(decodeHintingBitmap(sample)).toHaveLength(
                            sample.width * sample.height
                        );
                    }
                }
            }
        }
    });

    it('records source and decompressed hashes plus honest instruction applicability', () => {
        expect(HINTING_FIXTURES.engine).toMatchObject({ name: 'FreeType', version: '2.14.3' });
        for (const id of HINTING_CORPUS_FONT_IDS) {
            const font = hintingFont(id);
            expect(font.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
            expect(font.sfntSha256).toMatch(/^[a-f0-9]{64}$/);
            expect(font.licenseId).toBe('OFL-1.1');
            expect(font.licenseSha256).toMatch(/^[a-f0-9]{64}$/);
            expect(font.instructionTables).toContain('prep');
        }
        expect(hintingFont('eb-garamond').glyphHasInstructions).toBe(false);
        expect(hintingFont('inter').glyphHasInstructions).toBe(false);
        expect(hintingFont('ibm-plex-sans')).toMatchObject({
            glyphHasInstructions: true,
            nativeHintingApplicable: true,
        });
        for (const glyph of HINTING_GLYPHS) {
            expect(hintingFont('ibm-plex-sans').glyphs[glyph].hasInstructions).toBe(true);
            expect(hintingFont('ibm-plex-sans').glyphs[glyph].instructionBytes).toBeGreaterThan(0);
        }
    });

    it('contains native bytecode evidence whose rendering differs when hinting is disabled', () => {
        for (const glyph of HINTING_GLYPHS) {
            for (const ppem of HINTING_PPEMS) {
                const native = hintingSample('ibm-plex-sans', ppem, 'native', glyph);
                const disabled = hintingSample('ibm-plex-sans', ppem, 'unhinted', glyph);
                expect({
                    placement: [native.width, native.height, native.left, native.top],
                    bitmap: native.bitmapBase64,
                }).not.toEqual({
                    placement: [disabled.width, disabled.height, disabled.left, disabled.top],
                    bitmap: disabled.bitmapBase64,
                });
            }
        }
    });

    it('records the round glyph vertical relationship to n in source units', () => {
        const { n, o } = hintingFont('ibm-plex-sans').glyphs;
        expect(n.verticalDeltaFromN).toEqual({ topFontUnits: 0, bottomFontUnits: 0 });
        expect(o.verticalDeltaFromN.topFontUnits).toBe(0);
        expect(o.verticalDeltaFromN.bottomFontUnits).toBeGreaterThan(0);
    });
});
