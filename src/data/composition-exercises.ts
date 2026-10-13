import { LANGUES, toHtmlSource, type LangId } from './composition';

export type CompositionExerciseId = 'microtype' | 'features' | 'paragraph' | 'page' | 'reading';
export type CompositionFeatureId = 'tnum' | 'onum' | 'frac' | 'smcp';
export type ParagraphVariant = 'justify' | 'hyphenate';
export type PageColumns = 1 | 2;
export type ReadingSize = 16 | 20 | 24;

export type CompositionExercise = {
    id: CompositionExerciseId;
    sourceIds: readonly CompositionExerciseSourceId[];
};

export const COMPOSITION_EXERCISE_SOURCES = {
    hochuli: {
        label: 'Jost Hochuli · Detail in Typography · B42',
        url: 'https://editions-b42.com/en/produit/detail-in-typography/',
        lang: 'en',
    },
    lupton: {
        label: 'Ellen Lupton · Thinking with Type, 3rd edition · PAPress',
        url: 'https://papress.com/products/thinking-with-type-3-edition',
        lang: 'en',
    },
    middendorp: {
        label: 'Jan Middendorp · Shaping Text · Hachette',
        url: 'https://www.hachette.co.uk/titles/jan-middendorp/shaping-text/9789063692230/',
        lang: 'en',
    },
} as const;

export type CompositionExerciseSourceId = keyof typeof COMPOSITION_EXERCISE_SOURCES;

export const COMPOSITION_EXERCISES: readonly CompositionExercise[] = [
    { id: 'microtype', sourceIds: ['hochuli', 'lupton'] },
    { id: 'features', sourceIds: ['hochuli', 'lupton'] },
    { id: 'paragraph', sourceIds: ['hochuli', 'lupton', 'middendorp'] },
    { id: 'page', sourceIds: ['hochuli', 'lupton', 'middendorp'] },
    { id: 'reading', sourceIds: ['lupton', 'middendorp'] },
];

export const FEATURE_TAGS: Record<CompositionFeatureId, string> = {
    tnum: 'tnum',
    onum: 'onum',
    frac: 'frac',
    smcp: 'smcp',
};

const IDS = new Set(COMPOSITION_EXERCISES.map(item => item.id));
const FEATURES = new Set<CompositionFeatureId>(['tnum', 'onum', 'frac', 'smcp']);

export function resolveCompositionExerciseId(value: string): CompositionExerciseId {
    return IDS.has(value as CompositionExerciseId) ? (value as CompositionExerciseId) : 'microtype';
}

export function resolveCompositionFeature(value: string): CompositionFeatureId {
    return FEATURES.has(value as CompositionFeatureId) ? (value as CompositionFeatureId) : 'tnum';
}

export function resolveParagraphVariant(value: string): ParagraphVariant {
    return value === 'hyphenate' ? 'hyphenate' : 'justify';
}

export function resolvePageColumns(value: number): PageColumns {
    return value === 1 ? 1 : 2;
}

export function resolveReadingSize(value: number): ReadingSize {
    return value === 20 || value === 24 ? value : 16;
}

export function microtypePair(language: LangId): { before: string; after: string; html: string } {
    const resolved = language === 'en' ? 'en' : 'fr';
    const after = LANGUES.find(item => item.id === resolved)!.line;
    const before = resolved === 'fr' ? `"L'edition": 1 234 ?` : `"That's it": 1,234?`;
    return { before, after, html: toHtmlSource(after) };
}

export function featureAvailability(
    feature: CompositionFeatureId,
    announcedFeatures: readonly string[] | null
): 'loading' | 'announced' | 'unavailable' {
    if (!announcedFeatures) return 'loading';
    return announcedFeatures.includes(FEATURE_TAGS[feature]) ? 'announced' : 'unavailable';
}

export type CompositionExerciseExport = {
    format: 'atelier-composition-exercise-v1';
    exerciseId: CompositionExerciseId;
    createdAt: string;
    comparison: { a: string; b: string };
    parameters: Record<string, string | number | boolean>;
    observation: string;
    sources: Array<(typeof COMPOSITION_EXERCISE_SOURCES)[CompositionExerciseSourceId]>;
    includesFontFiles: false;
};

export function buildCompositionExerciseExport({
    exerciseId,
    a,
    b,
    parameters,
    observation,
    now = new Date(),
}: {
    exerciseId: CompositionExerciseId;
    a: string;
    b: string;
    parameters: Record<string, string | number | boolean>;
    observation: string;
    now?: Date;
}): CompositionExerciseExport {
    const exercise = COMPOSITION_EXERCISES.find(item => item.id === exerciseId)!;
    return {
        format: 'atelier-composition-exercise-v1',
        exerciseId,
        createdAt: now.toISOString(),
        comparison: { a, b },
        parameters,
        observation,
        sources: exercise.sourceIds.map(id => COMPOSITION_EXERCISE_SOURCES[id]),
        includesFontFiles: false,
    };
}
