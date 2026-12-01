import { describe, expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import type { TdGlyph } from './td-outline';
import { bundleFromGlyphs, glyphsFromBundle, parseAtelierBundle } from './atelier-bundle';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Course face',
    capFromOs2: true,
    xFromOs2: true,
};

const regular: TdGlyph = {
    char: 'n',
    advance: 620,
    commands: [
        { command: 'moveTo', args: [60, 0] },
        { command: 'lineTo', args: [60, 500] },
        { command: 'lineTo', args: [180, 500] },
        { command: 'closePath', args: [] },
    ],
    source: 'construction',
};

const bold: TdGlyph = {
    ...regular,
    commands: regular.commands.map(command => ({ ...command, args: [...command.args] })),
};

describe('parseAtelierBundle', () => {
    it('rejects malformed glyph slots', () => {
        expect(
            parseAtelierBundle(
                JSON.stringify({ format: 'atelier-td-v1', familyName: 'Test', glyphs: { n: null } })
            )
        ).toBeNull();
    });

    it('rejects keys that are not one Unicode character', () => {
        expect(
            parseAtelierBundle(
                JSON.stringify({
                    format: 'atelier-td-v1',
                    familyName: 'Test',
                    glyphs: { '../../escape': { regular: '<svg/>' } },
                })
            )
        ).toBeNull();
    });

    it('rejects bundles with an excessive glyph count', () => {
        const glyphs = Object.fromEntries(
            Array.from({ length: 4_097 }, (_, index) => [
                String.fromCodePoint(0x1000 + index),
                { regular: '<svg/>' },
            ])
        );

        expect(
            parseAtelierBundle(
                JSON.stringify({ format: 'atelier-td-v1', familyName: 'Test', glyphs })
            )
        ).toBeNull();
    });

    it('round-trips the space as two widths even when a legacy master has ink', () => {
        const bundle = bundleFromGlyphs(
            'Test',
            metrics,
            [{ ...regular, char: ' ', advance: 240 }],
            [{ ...bold, char: ' ', advance: 310 }]
        );
        const parsed = parseAtelierBundle(JSON.stringify(bundle))!;
        expect(glyphsFromBundle(parsed, metrics, 'regular')).toMatchObject({
            glyphs: [{ char: ' ', advance: 240, commands: [] }],
            warnings: [],
        });
        expect(glyphsFromBundle(parsed, metrics, 'bold')).toMatchObject({
            glyphs: [{ char: ' ', advance: 310, commands: [] }],
            warnings: [],
        });
    });

    it('round-trips a portable project with its family name and both masters', () => {
        const exported = bundleFromGlyphs('Caroline & Fils', metrics, [regular], [bold]);
        const parsed = parseAtelierBundle(JSON.stringify(exported));

        expect(parsed?.familyName).toBe('Caroline & Fils');
        expect(parsed?.glyphs.n).toMatchObject({ advance: 620 });

        const restoredRegular = glyphsFromBundle(parsed!, metrics, 'regular');
        const restoredBold = glyphsFromBundle(parsed!, metrics, 'bold');
        expect(restoredRegular.warnings).toEqual([]);
        expect(restoredBold.warnings).toEqual([]);
        expect(restoredRegular.glyphs[0]).toMatchObject({ char: 'n', advance: 620 });
        expect(restoredBold.glyphs[0]).toMatchObject({ char: 'n', advance: 620 });
        expect(restoredRegular.glyphs[0].commands).toEqual(regular.commands);
        expect(restoredBold.glyphs[0].commands).toEqual(bold.commands);
    });
});
