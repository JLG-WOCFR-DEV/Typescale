import { describe, expect, it } from 'vitest';
import {
    EDITORIAL_DEFAULTS,
    editorialGeometry,
    editorialOptions,
    editorialPageCount,
    editorialParagraphs,
    editorialProof,
    editorialSpreads,
} from './editorial-workshop';

describe('editorial proof geometry and content', () => {
    it('keeps a positive text area and columns for extreme imported settings', () => {
        const options = editorialOptions({
            'editorial.inner': 999,
            'editorial.outer': -10,
            'editorial.top': 999,
            'editorial.bottom': 999,
            'editorial.columns': 2,
            'editorial.body': 18,
            'editorial.leading': 14,
            'editorial.format': 'removed',
            'editorial.grid': 'yes',
        });
        expect(options).toMatchObject({
            inner: 40,
            outer: 12,
            top: 40,
            bottom: 40,
            leading: 20,
            format: 'a5',
            grid: true,
        });
        expect(editorialGeometry(options)).toMatchObject({
            width: 148,
            height: 210,
            bodyWidth: 96,
            bodyHeight: 130,
            columnWidth: 44,
        });
    });
    it('counts browser columns without making rounding pixels into extra pages', () => {
        expect(editorialPageCount(100, 100, 8, 1)).toBe(1);
        expect(editorialPageCount(208, 100, 8, 2)).toBe(1);
        expect(editorialPageCount(209, 100, 8, 2)).toBe(1);
        expect(editorialPageCount(316, 100, 8, 2)).toBe(2);
        expect(editorialPageCount(532, 100, 8, 1)).toBe(5);
    });
    it('opens on a right page and retains every page exactly once', () => {
        for (const count of [1, 2, 3, 8, 9]) {
            const spreads = editorialSpreads(count);
            expect(spreads[0]).toEqual([null, 1]);
            expect(spreads.flat().filter(page => page !== null)).toEqual(
                Array.from({ length: count }, (_, i) => i + 1)
            );
            expect(
                spreads
                    .map(([left]) => left)
                    .filter(page => page !== null)
                    .every(page => page % 2 === 0)
            ).toBe(true);
            expect(
                spreads
                    .map(([, right]) => right)
                    .filter(page => page !== null)
                    .every(page => page % 2 === 1)
            ).toBe(true);
        }
    });
    it('retains full source text and provenance in exports, including content beyond the extract', () => {
        const text = 'Première partie.\n\nDeuxième partie.\n\nFin du chapitre 🧑🏽‍🏫.';
        expect(editorialParagraphs(text)).toHaveLength(3);
        const proof = editorialProof({
            room: 'edition',
            faceId: 'garamond',
            renderedFamily: 'EB Garamond',
            source: 'Substitut',
            projectId: 'abc',
            options: EDITORIAL_DEFAULTS,
            text,
            observation: 'À conserver',
            pages: null,
            language: 'fr',
            guide: { maquette: true, livre: false, edition: false },
            observations: {
                maquette: 'Choix de format',
                livre: 'Rupture observée',
                edition: 'Une légende',
            },
        });
        expect(proof.text).toBe(text);
        expect(proof).toMatchObject({
            format: 'atelier-editorial-proof-v1',
            observation: 'À conserver',
            fontBinariesIncluded: false,
            guide: { maquette: true, livre: false, edition: false },
            observations: {
                maquette: 'Choix de format',
                livre: 'Rupture observée',
                edition: 'Une légende',
            },
        });
        expect(JSON.stringify(proof)).toContain('Fin du chapitre 🧑🏽‍🏫.');
    });
});
