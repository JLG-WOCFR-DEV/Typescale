import type { FaceId } from './library';

export type AnatomyTermId =
    | 'stem'
    | 'bowl'
    | 'counter'
    | 'serif'
    | 'shoulder'
    | 'aperture'
    | 'terminal'
    | 'crossbar'
    | 'ear'
    | 'loop'
    | 'tail'
    | 'ascender'
    | 'descender'
    | 'baseline'
    | 'xheight'
    | 'capheight'
    | 'sidebearing';

export type AnatomyModeId = 'learn' | 'explore';
export type AnatomyChapterId = 'visibleForms' | 'spacesOpenings' | 'linesMetrics';
export type AnatomyExampleRole = 'canonical' | 'variant' | 'counterexample';
export type AnatomyExampleId = 'canonical' | 'variantA' | 'variantB' | 'counterexample';

// Sources checked on 2026-09-03. They establish the vocabulary and measurement
// rules. The face-specific examples are observations of the bundled font files.
export const ANATOMY_SOURCES = {
    jost: {
        label: 'indestructible type · Jost',
        url: 'https://indestructibletype.com/Jost.html',
        lang: 'en',
    },
    monotype: {
        label: 'Monotype · Fontsmith',
        url: 'https://www.monotype.com/resources/typographic-terms',
        lang: 'en',
    },
    culture: {
        label: 'Garamond · Ministère de la Culture',
        url: 'https://garamond.culture.gouv.fr/fr/anatomie-de-la-lettre',
        lang: 'fr',
    },
    nbr: {
        label: 'NBR Type',
        url: 'https://noirblancrouge.com/fr/anatomie-de-la-typographie/',
        lang: 'fr',
    },
    os2: {
        label: 'Microsoft · OpenType OS/2',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/os2',
        lang: 'en',
    },
    hhea: {
        label: 'Microsoft · OpenType hhea',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/hhea',
        lang: 'en',
    },
    hmtx: {
        label: 'Microsoft · OpenType hmtx',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/hmtx',
        lang: 'en',
    },
} as const;

export type AnatomySourceId = keyof typeof ANATOMY_SOURCES;

export type AnatomyExample = {
    id: AnatomyExampleId;
    role: AnatomyExampleRole;
    char: string;
    faceId: FaceId;
    explanationKey: AnatomyExampleId;
    source: AnatomySourceId;
};

export type AnatomyTerm = {
    id: AnatomyTermId;
    chapterId: AnatomyChapterId;
    examples: readonly AnatomyExample[];
    /** Compatibility for the current picker; derived from non-counterexamples. */
    glyphs: string;
    /** Compatibility for the current reference list; derived from examples. */
    sources: AnatomySourceId[];
};

export type AnatomyMode = {
    id: AnatomyModeId;
    navigation: 'guided' | 'free';
    defaultTermId: AnatomyTermId;
    chapterIds: readonly AnatomyChapterId[];
    exampleRoles: readonly AnatomyExampleRole[];
};

export type AnatomyChapter = {
    id: AnatomyChapterId;
    termIds: readonly AnatomyTermId[];
};

// Real bundled families used by the current comparison control.
export const ANATOMY_REFERENCE_FACES = [
    { id: 'garamond', family: 'EB Garamond' },
    { id: 'baskerville', family: 'Libre Baskerville' },
    { id: 'didot', family: 'Bodoni Moda' },
    { id: 'slab', family: 'Roboto Slab' },
    { id: 'franklin', family: 'Libre Franklin' },
    { id: 'helvetica', family: 'Inter' },
    { id: 'futura', family: 'Jost' },
    { id: 'gill', family: 'Source Sans 3' },
    { id: 'courier', family: 'Courier Prime' },
    { id: 'fraunces', family: 'Fraunces' },
] as const;

const CHAPTER_IDS = ['visibleForms', 'spacesOpenings', 'linesMetrics'] as const;
const EXAMPLE_ROLES = ['canonical', 'variant', 'counterexample'] as const;

export const ANATOMY_MODES: readonly AnatomyMode[] = [
    {
        id: 'learn',
        navigation: 'guided',
        defaultTermId: 'stem',
        chapterIds: CHAPTER_IDS,
        exampleRoles: EXAMPLE_ROLES,
    },
    {
        id: 'explore',
        navigation: 'free',
        defaultTermId: 'stem',
        chapterIds: CHAPTER_IDS,
        exampleRoles: EXAMPLE_ROLES,
    },
];

export const ANATOMY_CHAPTERS: readonly AnatomyChapter[] = [
    {
        id: 'visibleForms',
        termIds: [
            'stem',
            'bowl',
            'serif',
            'shoulder',
            'terminal',
            'crossbar',
            'ear',
            'loop',
            'tail',
        ],
    },
    {
        id: 'spacesOpenings',
        termIds: ['counter', 'aperture', 'sidebearing'],
    },
    {
        id: 'linesMetrics',
        termIds: ['ascender', 'descender', 'baseline', 'xheight', 'capheight'],
    },
];

/** Ordre d’enseignement : chapitres, pas l’ordre de `ANATOMY_TERMS`. */
export const ANATOMY_TERM_SEQUENCE: readonly AnatomyTermId[] = ANATOMY_CHAPTERS.flatMap(
    chapter => chapter.termIds
);

type AnatomyTermDefinition = Pick<AnatomyTerm, 'id' | 'chapterId' | 'examples'>;

function anatomyExample(
    id: AnatomyExampleId,
    role: AnatomyExampleRole,
    char: string,
    faceId: FaceId,
    source: AnatomySourceId
): AnatomyExample {
    return { id, role, char, faceId, explanationKey: id, source };
}

function anatomyTerm(definition: AnatomyTermDefinition): AnatomyTerm {
    const glyphs = [
        ...new Set(
            definition.examples
                .filter(example => example.role !== 'counterexample')
                .map(example => example.char)
        ),
    ].join(' ');
    const sources = [...new Set(definition.examples.map(example => example.source))];
    return { ...definition, glyphs, sources };
}

const TERM_DEFINITIONS: readonly AnatomyTermDefinition[] = [
    {
        id: 'stem',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'H', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'n', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'l', 'didot', 'monotype'),
            anatomyExample('counterexample', 'counterexample', 'o', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'bowl',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'o', 'garamond', 'nbr'),
            anatomyExample('variantA', 'variant', 'd', 'baskerville', 'culture'),
            anatomyExample('variantB', 'variant', 'B', 'times', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'c', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'serif',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'I', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'n', 'didot', 'monotype'),
            anatomyExample('variantB', 'variant', 'E', 'slab', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'n', 'helvetica', 'monotype'),
        ],
    },
    {
        id: 'shoulder',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'n', 'garamond', 'nbr'),
            anatomyExample('variantA', 'variant', 'h', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'm', 'times', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'u', 'garamond', 'nbr'),
        ],
    },
    {
        id: 'terminal',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'c', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 's', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'f', 'times', 'culture'),
            anatomyExample('counterexample', 'counterexample', 'I', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'crossbar',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'H', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'A', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'e', 'times', 'monotype'),
            anatomyExample('counterexample', 'counterexample', 't', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'ear',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'g', 'garamond', 'nbr'),
            anatomyExample('variantA', 'variant', 'g', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'g', 'times', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'g', 'futura', 'monotype'),
        ],
    },
    {
        id: 'loop',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'g', 'garamond', 'nbr'),
            anatomyExample('variantA', 'variant', 'g', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'g', 'times', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'g', 'futura', 'monotype'),
        ],
    },
    {
        id: 'tail',
        chapterId: 'visibleForms',
        examples: [
            anatomyExample('canonical', 'canonical', 'Q', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'Q', 'didot', 'nbr'),
            anatomyExample('variantB', 'variant', 'y', 'baskerville', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'j', 'garamond', 'nbr'),
        ],
    },
    {
        id: 'counter',
        chapterId: 'spacesOpenings',
        examples: [
            anatomyExample('canonical', 'canonical', 'o', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'c', 'frutiger', 'monotype'),
            anatomyExample('variantB', 'variant', 'e', 'baskerville', 'monotype'),
            anatomyExample('counterexample', 'counterexample', 'I', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'aperture',
        chapterId: 'spacesOpenings',
        examples: [
            anatomyExample('canonical', 'canonical', 'c', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'e', 'frutiger', 'monotype'),
            anatomyExample('variantB', 'variant', 's', 'helvetica', 'monotype'),
            anatomyExample('counterexample', 'counterexample', 'o', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'sidebearing',
        chapterId: 'spacesOpenings',
        examples: [
            anatomyExample('canonical', 'canonical', 'A', 'garamond', 'hmtx'),
            anatomyExample('variantA', 'variant', 'H', 'baskerville', 'hmtx'),
            anatomyExample('variantB', 'variant', 'T', 'didot', 'hmtx'),
            anatomyExample('counterexample', 'counterexample', 'V', 'times', 'monotype'),
        ],
    },
    {
        id: 'ascender',
        chapterId: 'linesMetrics',
        examples: [
            anatomyExample('canonical', 'canonical', 'd', 'garamond', 'nbr'),
            anatomyExample('variantA', 'variant', 'h', 'baskerville', 'nbr'),
            anatomyExample('variantB', 'variant', 'l', 'times', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'Á', 'garamond', 'hhea'),
        ],
    },
    {
        id: 'descender',
        chapterId: 'linesMetrics',
        examples: [
            anatomyExample('canonical', 'canonical', 'p', 'garamond', 'nbr'),
            anatomyExample('variantA', 'variant', 'y', 'baskerville', 'nbr'),
            anatomyExample('variantB', 'variant', 'g', 'times', 'nbr'),
            anatomyExample('counterexample', 'counterexample', 'Q', 'didot', 'hhea'),
        ],
    },
    {
        id: 'baseline',
        chapterId: 'linesMetrics',
        examples: [
            anatomyExample('canonical', 'canonical', 'n', 'garamond', 'monotype'),
            anatomyExample('variantA', 'variant', 'H', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'p', 'times', 'monotype'),
            anatomyExample('counterexample', 'counterexample', 'o', 'garamond', 'monotype'),
        ],
    },
    {
        id: 'xheight',
        chapterId: 'linesMetrics',
        examples: [
            anatomyExample('canonical', 'canonical', 'x', 'garamond', 'os2'),
            anatomyExample('variantA', 'variant', 'n', 'baskerville', 'culture'),
            anatomyExample('variantB', 'variant', 'e', 'times', 'os2'),
            anatomyExample('counterexample', 'counterexample', 'o', 'garamond', 'os2'),
        ],
    },
    {
        id: 'capheight',
        chapterId: 'linesMetrics',
        examples: [
            anatomyExample('canonical', 'canonical', 'H', 'garamond', 'os2'),
            anatomyExample('variantA', 'variant', 'E', 'baskerville', 'monotype'),
            anatomyExample('variantB', 'variant', 'T', 'times', 'os2'),
            anatomyExample('counterexample', 'counterexample', 'O', 'didot', 'monotype'),
        ],
    },
];

export const ANATOMY_TERMS: readonly AnatomyTerm[] = TERM_DEFINITIONS.map(anatomyTerm);

export const ANATOMY_CURRICULUM = {
    modes: ANATOMY_MODES,
    chapters: ANATOMY_CHAPTERS,
    terms: ANATOMY_TERMS,
} as const;

export function preferredGlyph(term: AnatomyTerm, current: string): string {
    const glyphs = term.glyphs.split(/\s+/);
    if (glyphs.includes(current)) return current;
    return glyphs[0] ?? '';
}
