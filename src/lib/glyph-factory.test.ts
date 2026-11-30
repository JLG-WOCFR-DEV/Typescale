import type { PathCommand } from 'fontkit';
import { describe, expect, it } from 'vitest';
import { sameStructure } from './bezier-studio';
import type { GlyphOutline, OutlineMetrics } from './font-outline';
import {
    bodyHeight,
    boldOffset,
    boldRecipesFor,
    buildGlyphPair,
    emboldenCommands,
    emboldenGlyph,
    masterFromOther,
    rectangleContour,
    transformCommands,
    withGlyphPair,
    withMasterGlyph,
    withoutGlyph,
} from './glyph-factory';
import { bboxOf, sampleCommands, shoelace, splitContours } from './path-geom';
import {
    compatibility,
    constructionN,
    constructionO,
    outlineFromCommands,
    type TdGlyph,
} from './td-outline';
import { compileVariableFont } from './variable-ttf';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Fixture',
    capFromOs2: true,
    xFromOs2: true,
};

const glyph = (char: string, commands: PathCommand[], advance: number): TdGlyph => ({
    char,
    advance,
    commands,
    source: 'construction',
});
const n = () => glyph('n', constructionN({ stem: 80, advance: 560, xHeight: 500 }), 560);
const o = () => glyph('o', constructionO({ stem: 80, advance: 580, xHeight: 500 }), 580);

const box = (commands: PathCommand[]) => bboxOf(sampleCommands(commands, 24));
/** Inked surface: outer contours minus counters, whichever way the glyph is wound. */
function ink(commands: PathCommand[]): number {
    return Math.abs(
        splitContours(commands).reduce(
            (sum, contour) => sum + shoelace(sampleCommands(contour, 24)),
            0
        )
    );
}
const outline = (source: TdGlyph): GlyphOutline =>
    outlineFromCommands(source.char, source.commands, source.advance);

describe('automatic Bold', () => {
    it('thickens a stem by the offset on each side and keeps its points', () => {
        const stem = rectangleContour(80, 0, 160, 500);
        const grown = emboldenCommands(stem, 30);
        expect(sameStructure(grown, stem)).toBe(true);
        expect(box(grown)).toEqual({ minX: 50, minY: -30, maxX: 190, maxY: 530 });
    });

    it('thickens the same way whichever direction the outline runs', () => {
        const clockwise: PathCommand[] = [
            { command: 'moveTo', args: [80, 0] },
            { command: 'lineTo', args: [80, 500] },
            { command: 'lineTo', args: [160, 500] },
            { command: 'lineTo', args: [160, 0] },
            { command: 'closePath', args: [] },
        ];
        expect(box(emboldenCommands(clockwise, 30))).toEqual({
            minX: 50,
            minY: -30,
            maxX: 190,
            maxY: 530,
        });
    });

    it('grows the outer contour and shrinks the counter of a round', () => {
        const round = o().commands;
        const [outer, counter] = splitContours(round).map(box);
        const [boldOuter, boldCounter] = splitContours(emboldenCommands(round, 25)).map(box);
        expect(boldOuter.maxX - boldOuter.minX).toBeCloseTo(outer.maxX - outer.minX + 50, 0);
        expect(boldCounter.maxX - boldCounter.minX).toBeCloseTo(
            counter.maxX - counter.minX - 50,
            0
        );
        expect(ink(emboldenCommands(round, 25))).toBeGreaterThan(ink(round) * 1.3);
    });

    it('moves a repeated start point as one node', () => {
        for (const contour of splitContours(emboldenCommands(o().commands, 25))) {
            const start = contour[0].args;
            const last = contour[contour.length - 2].args;
            expect(last.slice(-2)).toEqual(start);
        }
    });

    it('never closes a counter, however heavy the Bold', () => {
        const round = o().commands;
        const counterArea = shoelace(sampleCommands(splitContours(round)[1], 24));
        const heavy = splitContours(emboldenCommands(round, 400))[1];
        const heavyArea = shoelace(sampleCommands(heavy, 24));
        expect(heavyArea * counterArea).toBeGreaterThan(0);
        expect(Math.abs(heavyArea)).toBeLessThan(Math.abs(counterArea));
    });

    it('keeps the height and the left bearing of the letter, and widens its advance', () => {
        const regular = n();
        const bold = emboldenGlyph(regular, 28);
        const before = box(regular.commands);
        const after = box(bold.commands);
        expect(compatibility(regular.commands, bold.commands).ok).toBe(true);
        expect(after.minY).toBeCloseTo(before.minY, 0);
        expect(after.maxY).toBeCloseTo(before.maxY, 0);
        expect(after.minX).toBeCloseTo(before.minX, 0);
        expect(after.maxX - after.minX).toBeCloseTo(before.maxX - before.minX + 56, 0);
        expect(bold.advance).toBe(regular.advance + 56);
        expect(ink(bold.commands)).toBeGreaterThan(ink(regular.commands) * 1.3);
    });

    it('thins a Bold back by a negative offset', () => {
        const bold = emboldenGlyph(n(), 28);
        const light = emboldenGlyph(bold, -28);
        expect(ink(light.commands)).toBeLessThan(ink(bold.commands));
        expect(light.advance).toBe(n().advance);
    });

    it('sizes the offset on the stem', () => {
        expect(boldOffset(80)).toBe(28);
        expect(boldOffset(0)).toBe(1);
    });
});

describe('deriving a letter', () => {
    it('turns an n into a u without moving its box', () => {
        const source = n();
        const turned = transformCommands(source.commands, 'rotate', {
            advance: source.advance,
            height: 500,
        });
        expect(sameStructure(turned, source.commands)).toBe(true);
        const before = box(source.commands);
        const after = box(turned);
        expect(after.minX).toBeCloseTo(source.advance - before.maxX, 1);
        expect(after.maxX).toBeCloseTo(source.advance - before.minX, 1);
        // The arch of the n reached above the x-height; it now dips below the baseline.
        expect(after.minY).toBeCloseTo(500 - before.maxY, 1);
        expect(after.maxY).toBeCloseTo(500, 1);
    });

    it('mirrors across the advance and flips across the body', () => {
        const stem = rectangleContour(80, 0, 160, 700);
        expect(box(transformCommands(stem, 'mirror', { advance: 500, height: 500 }))).toEqual({
            minX: 340,
            minY: 0,
            maxX: 420,
            maxY: 700,
        });
        // A b flipped on the x-height becomes a p: the ascender turns into a descender.
        expect(box(transformCommands(stem, 'flip', { advance: 500, height: 500 }))).toEqual({
            minX: 80,
            minY: -200,
            maxX: 160,
            maxY: 500,
        });
    });

    it('stands tall letters on the capital height', () => {
        expect(bodyHeight('n', metrics)).toBe(500);
        expect(bodyHeight('h', metrics)).toBe(700);
        expect(bodyHeight('H', metrics)).toBe(700);
        expect(bodyHeight('7', metrics)).toBe(700);
        expect(bodyHeight('é', metrics)).toBe(500);
    });
});

describe('building a glyph in both masters', () => {
    it('traces the course typeface and thickens it into a compatible Bold', () => {
        const pair = buildGlyphPair({
            char: 'a',
            start: { kind: 'reference', outline: outline(o()) },
            recipe: 'auto',
            metrics,
            stem: 80,
        });
        expect(pair.regular).toMatchObject({ char: 'a', advance: 580, source: 'construction' });
        expect(pair.regular.commands).toEqual(o().commands);
        expect(pair.regular.commands).not.toBe(o().commands);
        expect(pair.bold.char).toBe('a');
        expect(compatibility(pair.regular.commands, pair.bold.commands).ok).toBe(true);
        expect(ink(pair.bold.commands)).toBeGreaterThan(ink(pair.regular.commands));
    });

    it('starts from a stem or a round sized on the body of the letter', () => {
        const stem = buildGlyphPair({
            char: 'l',
            start: { kind: 'shape', shape: 'stem' },
            recipe: 'auto',
            metrics,
            stem: 80,
        });
        expect(box(stem.regular.commands)).toEqual({ minX: 80, minY: 0, maxX: 160, maxY: 700 });
        expect(stem.regular.advance).toBe(240);
        expect(box(stem.bold.commands).maxX - box(stem.bold.commands).minX).toBe(136);

        const round = buildGlyphPair({
            char: 'c',
            start: { kind: 'shape', shape: 'round' },
            recipe: 'copy',
            metrics,
            stem: 80,
        });
        expect(splitContours(round.regular.commands)).toHaveLength(2);
        expect(box(round.regular.commands).maxY).toBeCloseTo(500, 0);
        expect(round.bold.commands).toEqual(round.regular.commands);
        expect(round.bold.commands).not.toBe(round.regular.commands);
    });

    it('derives the Bold from the Bold of the source when it has one', () => {
        const regular = n();
        const bold = glyph('n', constructionN({ stem: 140, advance: 600, xHeight: 500 }), 600);
        const start = { kind: 'derive', regular, bold, transform: 'rotate' } as const;
        expect(boldRecipesFor(start)).toEqual(['inherit', 'auto', 'copy']);
        const pair = buildGlyphPair({ char: 'u', start, recipe: 'inherit', metrics, stem: 80 });
        expect(pair.bold.advance).toBe(600);
        expect(pair.bold.commands).toEqual(
            transformCommands(bold.commands, 'rotate', { advance: 600, height: 500 })
        );
        expect(compatibility(pair.regular.commands, pair.bold.commands).ok).toBe(true);
    });

    it('does not offer a Bold it cannot inherit', () => {
        const regular = n();
        const stray = { ...o(), char: 'n' };
        expect(boldRecipesFor({ kind: 'derive', regular, bold: null, transform: 'none' })).toEqual([
            'auto',
            'copy',
        ]);
        const start = { kind: 'derive', regular, bold: stray, transform: 'none' } as const;
        expect(boldRecipesFor(start)).toEqual(['auto', 'copy']);
        // Asking for it anyway falls back on the automatic Bold.
        const pair = buildGlyphPair({ char: 'h', start, recipe: 'inherit', metrics, stem: 80 });
        expect(compatibility(pair.regular.commands, pair.bold.commands).ok).toBe(true);
    });

    it('produces glyphs the variable font compiler interpolates', () => {
        const base = {
            regular: [n(), o()],
            bold: [emboldenGlyph(n(), 28), emboldenGlyph(o(), 28)],
        };
        const masters = withGlyphPair(
            base,
            buildGlyphPair({
                char: 'u',
                start: { kind: 'derive', regular: n(), bold: base.bold[0], transform: 'rotate' },
                recipe: 'inherit',
                metrics,
                stem: 80,
            })
        );
        const font = compileVariableFont({
            metrics,
            familyName: 'Test',
            regular: masters.regular,
            bold: masters.bold,
            timestamp: new Date(0),
        });
        expect(font.glyphs.map(item => item.char)).toEqual(expect.arrayContaining(['n', 'o', 'u']));
        expect(font.glyphs.filter(item => item.issue)).toEqual([]);
    });
});

describe('master sets', () => {
    const base = () => ({ regular: [n(), o()], bold: [n(), o()] });

    it('appends a new pair and replaces an existing one in place', () => {
        const u = { regular: { ...n(), char: 'u' }, bold: { ...n(), char: 'u', advance: 600 } };
        const added = withGlyphPair(base(), u);
        expect(added.regular.map(item => item.char)).toEqual(['n', 'o', 'u']);
        expect(added.bold.map(item => item.char)).toEqual(['n', 'o', 'u']);

        const redrawn = withGlyphPair(added, {
            regular: { ...n(), advance: 700 },
            bold: { ...n(), advance: 720 },
        });
        expect(redrawn.regular.map(item => item.char)).toEqual(['n', 'o', 'u']);
        expect(redrawn.regular[0].advance).toBe(700);
        expect(redrawn.bold[0].advance).toBe(720);
    });

    it('writes one master and removes a glyph from both', () => {
        const next = withMasterGlyph(base(), 'bold', { ...o(), advance: 640 });
        expect(next.bold[1].advance).toBe(640);
        expect(next.regular[1].advance).toBe(580);
        expect(withoutGlyph(next, 'o')).toEqual({ regular: [n()], bold: [n()] });
    });

    it('rebuilds a master from the other one', () => {
        const regular = n();
        const copy = masterFromOther(regular, 'bold', 'copy', 80);
        expect(copy.commands).toEqual(regular.commands);
        const bold = masterFromOther(regular, 'bold', 'auto', 80);
        expect(ink(bold.commands)).toBeGreaterThan(ink(regular.commands));
        const light = masterFromOther(bold, 'regular', 'auto', 80);
        expect(ink(light.commands)).toBeLessThan(ink(bold.commands));
        expect(compatibility(light.commands, bold.commands).ok).toBe(true);
    });
});
