import { describe, expect, it } from 'vitest';
import {
    buildCompositionExerciseExport,
    featureAvailability,
    microtypePair,
    resolveCompositionExerciseId,
    resolveCompositionFeature,
    resolvePageColumns,
    resolveParagraphVariant,
    resolveReadingSize,
} from './composition-exercises';

describe('composition exercises', () => {
    it('normalizes invalid persisted settings to safe defaults', () => {
        expect(resolveCompositionExerciseId('unknown')).toBe('microtype');
        expect(resolveCompositionFeature('fake')).toBe('tnum');
        expect(resolveParagraphVariant('fake')).toBe('justify');
        expect(resolvePageColumns(17)).toBe(2);
        expect(resolveReadingSize(13)).toBe(16);
    });

    it('reuses the existing language and HTML conversion for microtypography', () => {
        const french = microtypePair('fr');
        expect(french.before).toContain('"');
        expect(french.after).toContain('«');
        expect(french.after).toContain('\u202f');
        expect(french.html).toContain('&laquo;');
        expect(french.html).toContain('&#8239;');
    });

    it('distinguishes an announced feature from loading and unavailability', () => {
        expect(featureAvailability('smcp', null)).toBe('loading');
        expect(featureAvailability('smcp', ['kern', 'smcp'])).toBe('announced');
        expect(featureAvailability('smcp', ['kern'])).toBe('unavailable');
    });

    it('exports text, parameters, observation and sources without font files', () => {
        const artifact = buildCompositionExerciseExport({
            exerciseId: 'reading',
            a: 'Texte à 16 px',
            b: 'Texte à 24 px',
            parameters: { referenceSizePx: 16, comparisonSizePx: 24 },
            observation: 'Le panneau B occupe davantage de lignes.',
            now: new Date('2026-09-19T12:00:00.000Z'),
        });

        expect(artifact).toMatchObject({
            format: 'atelier-composition-exercise-v1',
            exerciseId: 'reading',
            createdAt: '2026-09-19T12:00:00.000Z',
            parameters: { referenceSizePx: 16, comparisonSizePx: 24 },
            observation: 'Le panneau B occupe davantage de lignes.',
            includesFontFiles: false,
        });
        expect(artifact.sources.length).toBeGreaterThan(0);
    });
});
