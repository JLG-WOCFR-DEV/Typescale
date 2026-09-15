import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRAUNCES_LATIN, displayTimeline, layoutShiftRatio, recipeMetrics } from './webfont-load';

describe('webfont recipes', () => {
    it('reste aligné sur les fichiers latin OFL du dépôt', () => {
        for (const asset of Object.values(FRAUNCES_LATIN)) {
            expect(statSync(resolve('node_modules', asset.file)).size).toBe(asset.bytes);
        }
    });

    it('compte les octets et les requêtes de chaque recette', () => {
        expect(recipeMetrics('static-regular')).toEqual({
            id: 'static-regular',
            bytes: 17_968,
            requests: 1,
            kind: 'static',
        });
        expect(recipeMetrics('static-family')).toEqual({
            id: 'static-family',
            bytes: 17_968 + 18_212 + 22_852,
            requests: 3,
            kind: 'static',
        });
        expect(recipeMetrics('variable')).toEqual({
            id: 'variable',
            bytes: 121_016,
            requests: 1,
            kind: 'variable',
        });
        expect(recipeMetrics('variable').bytes).toBeGreaterThan(
            recipeMetrics('static-family').bytes
        );
    });
});

describe('displayTimeline', () => {
    it('distingue FOIT, FOUT et la période de swap', () => {
        expect(displayTimeline('block')).toMatchObject({
            blockMs: 3000,
            foit: true,
            fout: true,
        });
        expect(displayTimeline('swap')).toMatchObject({
            blockMs: 0,
            foit: false,
            fout: true,
            swapMs: null,
        });
        expect(displayTimeline('fallback')).toMatchObject({
            blockMs: 100,
            swapMs: 3000,
            foit: true,
            fout: true,
        });
        expect(displayTimeline('optional')).toMatchObject({
            blockMs: 100,
            swapMs: 0,
            fout: false,
        });
    });
});

describe('layoutShiftRatio', () => {
    it('mesure l’écart relatif de chasse', () => {
        expect(layoutShiftRatio(110, 100)).toBeCloseTo(0.1);
        expect(layoutShiftRatio(100, 100)).toBe(0);
        expect(layoutShiftRatio(0, 0)).toBe(0);
    });
});
