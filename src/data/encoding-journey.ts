import type { ShapingTraceCase } from './shaping-traces.types';

export const ENCODING_CASE_IDS = [
    'normalization',
    'ligature',
    'kerning',
    'missingGlyph',
    'naming',
] as const;

export type EncodingCaseId = (typeof ENCODING_CASE_IDS)[number];

export type EncodingJourneyCase = {
    id: EncodingCaseId;
    text: string;
    tablesToInspect: readonly string[];
    declaredFeatures: readonly string[];
    traceCaseId?: ShapingTraceCase['id'];
    observation: 'normalization' | 'substitution' | 'positioning' | 'coverage' | 'metadata';
};

export const ENCODING_JOURNEY_CASES: readonly EncodingJourneyCase[] = [
    {
        id: 'normalization',
        text: 'café cafe\u0301',
        tablesToInspect: ['cmap', 'GDEF', 'GPOS'],
        declaredFeatures: ['mark', 'mkmk'],
        traceCaseId: 'latin-normalization',
        observation: 'normalization',
    },
    {
        id: 'ligature',
        text: 'office',
        tablesToInspect: ['cmap', 'GSUB', 'hmtx'],
        declaredFeatures: ['liga'],
        traceCaseId: 'latin-ligature',
        observation: 'substitution',
    },
    {
        id: 'kerning',
        text: 'AV',
        tablesToInspect: ['cmap', 'GPOS', 'hmtx'],
        declaredFeatures: ['kern'],
        observation: 'positioning',
    },
    {
        id: 'missingGlyph',
        text: 'A🧪',
        tablesToInspect: ['cmap', 'OS/2'],
        declaredFeatures: [],
        observation: 'coverage',
    },
    {
        id: 'naming',
        text: 'Aa',
        tablesToInspect: ['name', 'OS/2', 'head', 'maxp'],
        declaredFeatures: [],
        observation: 'metadata',
    },
] as const;

export const ENCODING_STANDARDS = [
    {
        id: 'cmap',
        label: 'OpenType 1.9.1 · cmap',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/cmap',
    },
    {
        id: 'normalization',
        label: 'UAX #15 rev. 58 · Unicode 18.0.0 · 2026-08-12',
        url: 'https://www.unicode.org/reports/tr15/tr15-58.html',
    },
    {
        id: 'woff2',
        label: 'WOFF File Format 2.0 · W3C Recommendation · 2024-08-08',
        url: 'https://www.w3.org/TR/2024/REC-WOFF2-20240808/',
    },
    {
        id: 'harfbuzz',
        label: 'HarfBuzz Manual · What is HarfBuzz?',
        url: 'https://harfbuzz.github.io/what-is-harfbuzz.html',
    },
] as const;

export function encodingJourneyCase(id: unknown) {
    return ENCODING_JOURNEY_CASES.find(item => item.id === id) ?? ENCODING_JOURNEY_CASES[0];
}
