import { create, type Font } from 'fontkit';
import { parse } from 'opentype.js';
import { describe, expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import { bboxOf, sampleCommands } from './path-geom';
import { constructionN, constructionO, interpolatePair, type TdGlyph } from './td-outline';
import {
    compatibleQuadratics,
    compileVariableFont,
    packDeltas,
    quadraticsForCubic,
} from './variable-ttf';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Test',
    capFromOs2: false,
    xFromOs2: false,
};

function glyph(char: 'n' | 'o', stem: number, advance: number): TdGlyph {
    const opts = { stem, advance, xHeight: 500 };
    return {
        char,
        advance,
        commands: char === 'n' ? constructionN(opts) : constructionO(opts),
        source: 'construction',
    };
}

const regular = [glyph('n', 80, 560), glyph('o', 80, 580)];
const bold = [glyph('n', 150, 620), glyph('o', 150, 640)];
const timestamp = new Date('2026-01-01T00:00:00Z');

function open(buffer: ArrayBuffer): Font {
    const font = create(new Uint8Array(buffer) as never);
    if ('fonts' in font) throw new Error('Expected a single font');
    return font;
}

function bounds(font: Font, char: string) {
    const run = font.layout(char);
    const box = run.glyphs[0].bbox;
    return {
        advance: run.glyphs[0].advanceWidth,
        minX: box.minX,
        maxX: box.maxX,
        minY: box.minY,
        maxY: box.maxY,
    };
}

function expected(source: TdGlyph) {
    return { advance: source.advance, ...bboxOf(sampleCommands(source.commands, 48)) };
}

describe('compileVariableFont', () => {
    const compiled = compileVariableFont({
        metrics,
        familyName: 'Épreuve',
        regular,
        bold,
        timestamp,
    });

    it('exports a legacy drawn space without ink and retains its two advance widths', () => {
        const space = { ...regular[0], char: ' ', advance: 250 };
        const file = compileVariableFont({
            metrics,
            familyName: 'Test',
            regular: [...regular, space],
            bold: [...bold, { ...space, advance: 350 }],
            timestamp,
        });
        const font = open(file.buffer);
        for (const [wght, width] of [
            [400, 250],
            [550, 300],
            [700, 350],
        ]) {
            const glyph = font.getVariation({ wght }).glyphForCodePoint(32);
            expect(glyph.path.commands).toHaveLength(0);
            expect(glyph.advanceWidth).toBeCloseTo(width, 6);
        }
    });

    it('writes a TrueType file whose checksums a sanitizer accepts', () => {
        const bytes = new Uint8Array(compiled.buffer);
        const view = new DataView(compiled.buffer);
        expect(view.getUint32(0)).toBe(0x00010000);
        expect(bytes.length % 4).toBe(0);

        let whole = 0;
        for (let offset = 0; offset < bytes.length; offset += 4) {
            whole = (whole + view.getUint32(offset)) >>> 0;
        }
        expect(whole).toBe(0xb1b0afba);

        const count = view.getUint16(4);
        const tags: string[] = [];
        for (let index = 0; index < count; index++) {
            const record = 12 + index * 16;
            const tag = new TextDecoder('ascii').decode(bytes.subarray(record, record + 4));
            tags.push(tag);
            const offset = view.getUint32(record + 8);
            const length = view.getUint32(record + 12);
            expect(offset % 4).toBe(0);
            expect(offset + length).toBeLessThanOrEqual(bytes.length);
            if (tag === 'head') continue; // its checksum excludes the adjustment field
            let sum = 0;
            for (let cursor = offset; cursor < offset + length; cursor += 4) {
                sum = (sum + view.getUint32(cursor)) >>> 0;
            }
            expect(sum, tag).toBe(view.getUint32(record + 4));
        }
        expect(tags).toEqual([...tags].sort());
        expect(tags).toEqual(expect.arrayContaining(['fvar', 'gvar', 'HVAR', 'STAT', 'glyf']));
        expect(compiled.tables.map(table => table.tag)).toEqual(tags);
    });

    it('is reproducible for a given timestamp', () => {
        const again = compileVariableFont({
            metrics,
            familyName: 'Épreuve',
            regular,
            bold,
            timestamp,
        });
        expect(new Uint8Array(again.buffer)).toEqual(new Uint8Array(compiled.buffer));
    });

    it('declares one weight axis and its named instances', () => {
        const font = open(compiled.buffer);
        expect(font.familyName).toBe('Épreuve');
        expect(font.postscriptName).toBe('Epreuve-Regular');
        expect(font.unitsPerEm).toBe(1000);
        expect(font.variationAxes).toEqual({
            wght: { name: 'Weight', min: 400, default: 400, max: 700 },
        });
        expect((font as Font & { namedVariations: unknown }).namedVariations).toEqual({
            Regular: { wght: 400 },
            Medium: { wght: 500 },
            SemiBold: { wght: 600 },
            Bold: { wght: 700 },
        });
    });

    it.each(['n', 'o'] as const)('reproduces both masters of %s through fontkit', char => {
        const font = open(compiled.buffer);
        const atRegular = bounds(font, char);
        const wantRegular = expected(regular.find(g => g.char === char)!);
        const atBold = bounds(font.getVariation({ wght: 700 }), char);
        const wantBold = expected(bold.find(g => g.char === char)!);

        for (const [got, want] of [
            [atRegular, wantRegular],
            [atBold, wantBold],
        ] as const) {
            expect(got.advance).toBe(want.advance);
            expect(Math.abs(got.minX - want.minX)).toBeLessThanOrEqual(1.5);
            expect(Math.abs(got.maxX - want.maxX)).toBeLessThanOrEqual(1.5);
            expect(Math.abs(got.minY - want.minY)).toBeLessThanOrEqual(1.5);
            expect(Math.abs(got.maxY - want.maxY)).toBeLessThanOrEqual(1.5);
        }
    });

    it('interpolates outlines and advances like the reference lerp at wght 550', () => {
        const font = open(compiled.buffer);
        const middle = font.getVariation({ wght: 550 });
        for (const want of interpolatePair(regular, bold, 0.5)) {
            const got = bounds(middle, want.char);
            const box = expected(want);
            expect(got.advance).toBe(box.advance);
            expect(Math.abs(got.minX - box.minX)).toBeLessThanOrEqual(2);
            expect(Math.abs(got.maxX - box.maxX)).toBeLessThanOrEqual(2);
            expect(Math.abs(got.maxY - box.maxY)).toBeLessThanOrEqual(2);
        }
    });

    it('is read the same way by opentype.js', () => {
        const font = parse(compiled.buffer);
        expect(font.outlinesFormat).toBe('truetype');
        expect(font.tables.fvar.axes).toHaveLength(1);
        expect(font.tables.fvar.axes[0]).toMatchObject({
            tag: 'wght',
            minValue: 400,
            defaultValue: 400,
            maxValue: 700,
        });
        expect(font.charToGlyph('n').advanceWidth).toBe(560);
        expect(font.charToGlyph('o').advanceWidth).toBe(580);
        expect(font.charToGlyph(' ').advanceWidth).toBe(250);
        expect(font.charToGlyphIndex('?')).toBe(0);
    });

    it('keeps outer contours clockwise and holes counter-clockwise', () => {
        const [contours] = compatibleQuadratics([regular[1].commands], 1000)!;
        const area = (points: { x: number; y: number }[]) =>
            points.reduce((sum, point, index) => {
                const next = points[(index + 1) % points.length];
                return sum + point.x * next.y - next.x * point.y;
            }, 0);
        expect(area(contours[0])).toBeLessThan(0);
        expect(area(contours[1])).toBeGreaterThan(0);
    });

    it('freezes a glyph that cannot interpolate instead of breaking the font', () => {
        const brokenBold: TdGlyph = {
            ...bold[0],
            commands: [...bold[0].commands.slice(0, 2), ...bold[0].commands.slice(3)],
        };
        const result = compileVariableFont({
            metrics,
            familyName: 'Test',
            regular: [...regular, { ...glyph('n', 80, 500), char: 'h' }],
            bold: [brokenBold, bold[1]],
            timestamp,
        });
        const report = Object.fromEntries(result.glyphs.map(g => [g.char, g]));
        expect(report.n).toMatchObject({ issue: 'incompatible', varies: false });
        expect(report.h).toMatchObject({ issue: 'missing-bold', varies: false });
        expect(report.o).toMatchObject({ varies: true });
        expect(report.o.issue).toBeUndefined();

        const font = open(result.buffer).getVariation({ wght: 700 });
        expect(bounds(font, 'n').advance).toBe(560);
        expect(bounds(font, 'o').advance).toBe(640);
    });

    it('maps astral code points through a format 12 subtable', () => {
        const result = compileVariableFont({
            metrics,
            familyName: 'Test',
            regular: [{ ...regular[0], char: '𝑛' }],
            bold: [{ ...bold[0], char: '𝑛' }],
            timestamp,
        });
        const font = open(result.buffer);
        expect(font.hasGlyphForCodePoint(0x1d45b)).toBe(true);
        expect(font.hasGlyphForCodePoint(0x20)).toBe(true);
        expect(bounds(font.getVariation({ wght: 700 }), '𝑛').advance).toBe(620);
    });
});

describe('variable font encoding helpers', () => {
    it('needs more quadratics as the cubic bends harder, and one for a straight line', () => {
        expect(quadraticsForCubic([0, 0], [100, 0, 200, 0, 300, 0], 1)).toBe(1);
        const quarter = quadraticsForCubic([250, 0], [250, 138, 138, 250, 0, 250], 1);
        expect(quarter).toBe(2);
        expect(quadraticsForCubic([250, 0], [250, 138, 138, 250, 0, 250], 0.1)).toBeGreaterThan(
            quarter
        );
    });

    it('gives every master the same point structure', () => {
        const pair = compatibleQuadratics([regular[0].commands, bold[0].commands], 1000)!;
        expect(pair[0].map(contour => contour.map(point => point.on))).toEqual(
            pair[1].map(contour => contour.map(point => point.on))
        );
    });

    it('refuses masters that do not share a structure', () => {
        expect(compatibleQuadratics([regular[0].commands, regular[1].commands], 1000)).toBeNull();
    });

    it('packs deltas as zero, byte and word runs', () => {
        expect(packDeltas([0, 0, 0])).toEqual([0x82]);
        expect(packDeltas([5, -3])).toEqual([0x01, 0x05, 0xfd]);
        expect(packDeltas([300, -300])).toEqual([0x41, 0x01, 0x2c, 0xfe, 0xd4]);
        expect(packDeltas([0, 7, 1000])).toEqual([0x80, 0x00, 0x07, 0x40, 0x03, 0xe8]);
        expect(packDeltas(Array.from({ length: 70 }, () => 0))).toEqual([0x80 | 63, 0x80 | 5]);
    });
});
