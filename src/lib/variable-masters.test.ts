import { describe, expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import { compatibility, outlineFromCommands } from './td-outline';
import { stemFromCourse } from './fonte-construction';
import {
    axisMix,
    boldStemFromRegular,
    compatibilityHint,
    constructionMasterSet,
    demoVariableMasters,
    mastersPairLayout,
    replaceSlotGlyph,
    resolveMasters,
} from './variable-masters';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Course',
    capFromOs2: true,
    xFromOs2: true,
};

const courseN = outlineFromCommands(
    'n',
    [
        { command: 'moveTo', args: [80, 0] },
        { command: 'lineTo', args: [80, 500] },
        { command: 'lineTo', args: [160, 500] },
        { command: 'lineTo', args: [160, 0] },
        { command: 'closePath', args: [] },
    ],
    520
);

describe('axisMix', () => {
    it('mappe 400–700 sur 0–1', () => {
        expect(axisMix(400)).toBe(0);
        expect(axisMix(700)).toBe(1);
        expect(axisMix(550)).toBe(0.5);
    });
});

describe('demoVariableMasters', () => {
    it('construit Regular et Bold à partir de l’aste du cours', () => {
        const stem0 = stemFromCourse(courseN, metrics, 520);
        const demo = demoVariableMasters(metrics, courseN);
        expect(demo.regular.map(g => g.char)).toEqual(['n', 'o']);
        expect(demo.bold.map(g => g.char)).toEqual(['n', 'o']);
        expect(demo.regular[0]?.source).toBe('construction');
        expect(demo.regular[0]?.advance).toBe(520);
        expect(demo.regular[1]?.advance).toBe(Math.round(520 * 1.05));
        expect(demo.bold[0]?.advance).toBe(520);
        expect(boldStemFromRegular(stem0, 520)).toBe(
            Math.min(stem0 * 1.7, (520 - 520 * 0.16) * 0.38)
        );
    });

    it('plafonne l’aste Bold', () => {
        expect(boldStemFromRegular(200, 400)).toBe(Math.min(340, (400 - 64) * 0.38));
        expect(boldStemFromRegular(10, 520)).toBe(17);
    });
});

describe('resolveMasters', () => {
    const demo = demoVariableMasters(metrics, courseN);
    const figma = {
        regular: [{ ...demo.regular[0]!, source: 'figma' as const }],
        bold: [{ ...demo.bold[0]!, source: 'figma' as const }],
    };

    it('privilégie le dépôt custom, puis Figma, puis la démo', () => {
        expect(
            resolveMasters({
                custom: figma,
                draftRegular: demo.regular,
                draftBold: demo.bold,
                forceDemo: false,
                demo,
            })
        ).toBe(figma);
        expect(
            resolveMasters({
                custom: null,
                draftRegular: figma.regular,
                draftBold: figma.bold,
                forceDemo: false,
                demo,
            })
        ).toEqual(figma);
        expect(
            resolveMasters({
                custom: null,
                draftRegular: figma.regular,
                draftBold: figma.bold,
                forceDemo: true,
                demo,
            })
        ).toBe(demo);
        expect(
            resolveMasters({
                custom: null,
                draftRegular: figma.regular,
                draftBold: [],
                forceDemo: false,
                demo,
            })
        ).toBe(demo);
    });
});

describe('replaceSlotGlyph', () => {
    it('remplace le n du slot sans toucher l’autre master', () => {
        const demo = demoVariableMasters(metrics, courseN);
        const next = replaceSlotGlyph(demo, 'bold', {
            char: 'n',
            advance: 520,
            commands: [{ command: 'moveTo', args: [1, 1] }],
            source: 'figma',
        });
        expect(next.bold.find(g => g.char === 'n')?.source).toBe('figma');
        expect(next.regular.find(g => g.char === 'n')?.source).toBe('construction');
        expect(demo.bold.find(g => g.char === 'n')?.source).toBe('construction');
    });
});

describe('mastersPairLayout', () => {
    it('aligne o à droite de n avec le gouttière 0,12 em', () => {
        const o = {
            ...courseN,
            char: 'o',
            advanceWidth: 546,
            bbox: { ...courseN.bbox, maxX: 500 },
        };
        const layout = mastersPairLayout(courseN, o, 1000);
        expect(layout.gap).toBeCloseTo(62.4);
        expect(layout.oOffset).toBeCloseTo(582.4);
        expect(layout.span.advanceWidth).toBeCloseTo(1128.4);
        expect(layout.strokeWidth).toBe(8);
    });
});

describe('compatibilityHint', () => {
    it('lit le compteur de commandes ou retombe sur les types', () => {
        expect(compatibilityHint('n (12 / 14)')).toEqual({
            kind: 'count',
            regular: 12,
            bold: 14,
        });
        expect(compatibilityHint('cubic vs quadratic')).toEqual({ kind: 'types' });
    });
});

describe('constructionMasterSet', () => {
    it('construit n et o dans les deux masters, compatibles et plus gras en Bold', () => {
        const set = constructionMasterSet(courseN, null, metrics);
        expect(set.regular.map(glyph => glyph.char)).toEqual(['n', 'o']);
        expect(set.bold.map(glyph => glyph.char)).toEqual(['n', 'o']);
        set.regular.forEach((glyph, index) => {
            const bold = set.bold[index];
            expect(bold.advance).toBe(glyph.advance);
            expect(compatibility(glyph.commands, bold.commands).ok).toBe(true);
            expect(bold.commands).not.toEqual(glyph.commands);
        });
        // The inner edge of the left stem of the n moves right as the stem thickens.
        expect(set.bold[0].commands[7].args[0]).toBeGreaterThan(set.regular[0].commands[7].args[0]);
    });
});
