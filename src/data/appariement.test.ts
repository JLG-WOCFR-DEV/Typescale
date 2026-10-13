import { describe, expect, it } from 'vitest';
import {
    PAIRING_RECIPES,
    defaultPairingAdjustments,
    pairingChoiceCss,
    pairingCatalogueOptions,
    pairingRecipe,
    type PairingChoiceReport,
} from './appariement';
import { fontCatalogueEntry, type CatalogueReferenceFont } from './font-catalogue';
import { FACES } from './library';

describe('pairing recipes', () => {
    it('ships eight contextual candidates and the three role demonstrations', () => {
        expect(PAIRING_RECIPES.filter(recipe => recipe.kind === 'candidate')).toHaveLength(8);
        expect(PAIRING_RECIPES.filter(recipe => recipe.kind === 'single-family')).toHaveLength(2);
        expect(PAIRING_RECIPES.filter(recipe => recipe.kind === 'two-serif')).toHaveLength(1);
        expect(PAIRING_RECIPES.every(recipe => recipe.body.sizePx >= 16)).toBe(true);
    });

    it('falls back safely from an invalid stored recipe id', () => {
        const fallback = pairingRecipe('removed-recipe');
        expect(fallback).toBe(PAIRING_RECIPES[0]);
        expect(defaultPairingAdjustments(fallback)).toMatchObject({
            titleSize: fallback.title.sizePx,
            bodySize: fallback.body.sizePx,
            comparison: 'same-size',
        });
    });

    it('deduplicates a shared regular file while retaining a legacy selected id', () => {
        const entries = FACES.map(face => fontCatalogueEntry(face));
        const defaultOptions = pairingCatalogueOptions(entries, 'gill');
        expect(
            defaultOptions.filter(entry => entry.renderedFamily === 'Source Sans 3')
        ).toHaveLength(1);

        const legacyOptions = pairingCatalogueOptions(entries, 'frutiger');
        expect(
            legacyOptions.find(entry => entry.renderedFamily === 'Source Sans 3')?.courseFaceId
        ).toBe('frutiger');
    });

    it('keeps separately rendered local overrides as distinct options', () => {
        const references: CatalogueReferenceFont[] = [
            {
                faceId: 'frutiger',
                slot: 'regular',
                familyName: 'Frutiger Local',
                name: 'Frutiger-Local.woff2',
                storage: 'local',
                contentHash: 'different-file',
            },
        ];
        const entries = FACES.map(face => fontCatalogueEntry(face, references));
        const options = pairingCatalogueOptions(entries, 'gill', references);
        expect(options.some(entry => entry.renderedFamily === 'Source Sans 3')).toBe(true);
        expect(options.some(entry => entry.renderedFamily === 'Frutiger Local')).toBe(true);
    });

    it('exports readable CSS from the selected rendered families and settings', () => {
        const report: PairingChoiceReport = {
            format: 'atelier-pairing-choice-v1',
            recipeId: 'source-duo',
            title: {
                family: 'Source Sans 3',
                courseFaceId: 'gill',
                sizePx: 44,
                weight: 700,
                lineHeight: 1.08,
            },
            body: {
                family: 'Source Serif 4',
                courseFaceId: 'times',
                sizePx: 18,
                weight: 400,
                lineHeight: 1.6,
            },
            comparison: 'x-height',
            rationale: 'Two roles.',
            limits: 'Test the files.',
            alternative: 'Inter',
            source: PAIRING_RECIPES[0].source,
        };
        const css = pairingChoiceCss(report);
        expect(css).toContain('--pair-title-family: "Source Sans 3"');
        expect(css).toContain('font-size: 18px');
        expect(css).toContain('line-height: 1.6');
        expect(css).not.toMatch(/woff|ttf|data:/);
    });
});
