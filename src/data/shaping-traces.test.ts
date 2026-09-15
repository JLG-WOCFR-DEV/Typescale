import { describe, expect, it } from 'vitest';
import { SHAPING_TRACES } from './shaping-traces';

describe('versioned HarfBuzz shaping traces', () => {
    it('keeps source fonts identifiable and integrity-checked', () => {
        expect(SHAPING_TRACES.generator.command).toBe('hb-shape');
        expect(SHAPING_TRACES.generator.version).toMatch(/^\d+\.\d+\.\d+$/);
        expect(SHAPING_TRACES.fonts).toHaveLength(3);
        for (const font of SHAPING_TRACES.fonts) {
            expect(font.license).toBe('OFL-1.1');
            expect(font.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
        }
    });

    it('records substitution, RTL ordering and Indic clustering', () => {
        const ligature = trace('latin-ligature');
        expect(ligature.glyphs).toHaveLength(4);
        expect(Array.from(ligature.text)).toHaveLength(6);
        expect(ligature.glyphs.map(glyph => glyph.cluster)).toEqual([0, 1, 4, 5]);

        const arabic = trace('arabic');
        expect(arabic.direction).toBe('rtl');
        expect(arabic.glyphs[0].cluster).toBeGreaterThan(arabic.glyphs.at(-1)!.cluster);
        expect(arabic.glyphs.some(glyph => glyph.xOffset !== 0 || glyph.yOffset !== 0)).toBe(true);

        const devanagari = trace('devanagari');
        expect(devanagari.glyphs).toHaveLength(5);
        expect(new Set(devanagari.glyphs.map(glyph => glyph.cluster)).size).toBe(4);
    });
});

function trace(id: string) {
    const found = SHAPING_TRACES.cases.find(candidate => candidate.id === id);
    if (!found) throw new Error(`Missing shaping trace ${id}.`);
    return found;
}
