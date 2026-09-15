import { describe, expect, it } from 'vitest';
import { bundleFromGlyphs } from './atelier-bundle';
import type { OutlineMetrics } from './font-outline';
import { ingestVariableText } from './variable-ingest';
import { demoVariableMasters } from './variable-masters';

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

const demo = demoVariableMasters(metrics, null);

describe('ingestVariableText', () => {
    it('importe un bundle Regular + Bold', () => {
        const exported = bundleFromGlyphs('Caroline VF', metrics, demo.regular, demo.bold);
        const result = ingestVariableText({
            text: JSON.stringify(exported),
            metrics,
            slot: 'regular',
            base: demo,
        });
        expect(result.type).toBe('bundle');
        if (result.type !== 'bundle') return;
        expect(result.familyName).toBe('Caroline VF');
        expect(result.regular.map(g => g.char)).toEqual(['n', 'o']);
        expect(result.bold.map(g => g.char)).toEqual(['n', 'o']);
        expect(result.warnings).toEqual([]);
    });

    it('colle un SVG dans le n du slot Bold', () => {
        const result = ingestVariableText({
            text: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="black" d="M10 10 H90 V90 H10 Z"/></svg>',
            metrics,
            slot: 'bold',
            base: demo,
        });
        expect(result.type).toBe('svg');
        if (result.type !== 'svg') return;
        expect(result.next?.bold.find(g => g.char === 'n')?.source).toBe('figma');
        expect(result.next?.regular.find(g => g.char === 'n')?.source).toBe('construction');
    });

    it('annonce un SVG illisible sans muter les masters', () => {
        const result = ingestVariableText({
            text: '<svg><text>pas un contour</text></svg>',
            metrics,
            slot: 'regular',
            base: demo,
        });
        expect(result).toMatchObject({ type: 'svg', next: null });
        expect(result.warnings.length).toBeGreaterThan(0);
    });
});
