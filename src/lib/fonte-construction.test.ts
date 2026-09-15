import { describe, expect, it } from 'vitest';
import type { OutlineMetrics } from './font-outline';
import { constructionMasters, stemFromCourse } from './fonte-construction';
import { outlineFromCommands, stemGuess } from './td-outline';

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

describe('stemFromCourse', () => {
    it('revient à stemGuess sans contour', () => {
        expect(stemFromCourse(null, metrics, 520)).toBe(stemGuess(metrics, 520));
    });

    it('mesure l’aste d’un rectangle vertical', () => {
        const glyph = outlineFromCommands(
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
        expect(stemFromCourse(glyph, metrics, 520)).toBe(80);
    });
});

describe('constructionMasters', () => {
    it('produit n et o interpolables depuis les avances du cours', () => {
        const n = outlineFromCommands(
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
        const [regularN, regularO] = constructionMasters(n, null, metrics);
        expect(regularN.char).toBe('n');
        expect(regularO.char).toBe('o');
        expect(regularN.source).toBe('construction');
        expect(regularN.advance).toBe(520);
        expect(regularO.advance).toBe(Math.round(520 * 1.05));
        expect(regularN.commands[0]?.command).toBe('moveTo');
        expect(regularO.commands[0]?.command).toBe('moveTo');
    });
});
