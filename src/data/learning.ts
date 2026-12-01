import { PRINT_SOURCES } from './printmaking';

export type LearningGroupId =
    | 'observe'
    | 'understand'
    | 'compose'
    | 'produce'
    | 'horizon'
    | 'editorial';

export type LearningLevel = 'foundation' | 'production' | 'advanced' | 'horizon';

export type LearningSource = {
    label: string;
    url: string;
    lang: 'fr' | 'en';
};

export type LearningContractDefinition = {
    group: LearningGroupId;
    level: LearningLevel;
    prerequisites: readonly string[];
    estimatedMinutes: number;
    sources: readonly LearningSource[];
};

export const LEARNING_GROUPS: readonly LearningGroupId[] = [
    'observe',
    'understand',
    'compose',
    'produce',
    'horizon',
    'editorial',
];

const SOURCES = {
    pages: {
        label: 'W3C · CSS Paged Media Level 3 (Working Draft)',
        url: 'https://www.w3.org/TR/css-page-3/',
        lang: 'en',
    },
    breaks: {
        label: 'W3C · CSS Fragmentation Level 3',
        url: 'https://www.w3.org/TR/css-break-3/',
        lang: 'en',
    },
    lupton: {
        label: 'Ellen Lupton · Thinking with Type, 3e éd.',
        url: 'https://papress.com/products/thinking-with-type-3-edition',
        lang: 'en',
    },
    hochuli: {
        label: 'Jost Hochuli · Detail in Typography',
        url: 'https://editions-b42.com/en/produit/detail-in-typography/',
        lang: 'en',
    },
    bnfCaroline: {
        label: 'BnF · La Renaissance culturelle carolingienne',
        url: 'https://classes.bnf.fr/classes/pages/pdf/carolingiens2.pdf',
        lang: 'fr',
    },
    cultureAnatomy: {
        label: 'Ministère de la Culture · Anatomie de la lettre',
        url: 'https://garamond.culture.gouv.fr/fr/anatomie-de-la-lettre',
        lang: 'fr',
    },
    monotypeTerms: {
        label: 'Monotype · Typographic terms',
        url: 'https://www.monotype.com/resources/typographic-terms',
        lang: 'en',
    },
    monotypeStyles: {
        label: 'Monotype · A typography style guide',
        url: 'https://www.monotype.com/resources/guide-type-styles',
        lang: 'en',
    },
    openType: {
        label: 'Microsoft · OpenType specification',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/',
        lang: 'en',
    },
    openTypeVariations: {
        label: 'Microsoft · OpenType Font Variations overview',
        url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/otvaroverview',
        lang: 'en',
    },
    freeTypeGlyphs: {
        label: 'FreeType · Glyph conventions',
        url: 'https://freetype.org/freetype2/docs/glyphs/index.html',
        lang: 'en',
    },
    aigaPairing: {
        label: 'AIGA · Font pairing and hierarchy',
        url: 'https://www.aiga.org/sites/default/files/2021-03/4D_Typography_FontPairingAndHierarchy.pdf',
        lang: 'en',
    },
    figmaPlugin: {
        label: 'Figma · Plugin API documentation',
        url: 'https://www.figma.com/plugin-docs/',
        lang: 'en',
    },
    fontTools: {
        label: 'fontTools documentation',
        url: 'https://fonttools.readthedocs.io/',
        lang: 'en',
    },
    fontBakery: {
        label: 'FontBakery documentation',
        url: 'https://fontbakery.readthedocs.io/',
        lang: 'en',
    },
    cssFonts: {
        label: 'W3C · CSS Fonts Module Level 4',
        url: 'https://www.w3.org/TR/css-fonts-4/',
        lang: 'en',
    },
    unicode: {
        label: 'Unicode · Text segmentation (UAX #29)',
        url: 'https://www.unicode.org/reports/tr29/',
        lang: 'en',
    },
    unicodeNormalization: {
        label: 'Unicode · Normalization forms (UAX #15)',
        url: 'https://www.unicode.org/reports/tr15/',
        lang: 'en',
    },
    unicodeBidi: {
        label: 'Unicode · Bidirectional algorithm (UAX #9)',
        url: 'https://www.unicode.org/reports/tr9/',
        lang: 'en',
    },
    wcag: {
        label: 'W3C · WCAG 2.2',
        url: 'https://www.w3.org/TR/WCAG22/',
        lang: 'en',
    },
    appleTypography: {
        label: 'Apple · Human Interface Guidelines — Typography',
        url: 'https://developer.apple.com/design/human-interface-guidelines/typography',
        lang: 'en',
    },
    materialTypography: {
        label: 'Material Design 3 · Typography',
        url: 'https://m3.material.io/styles/typography/overview',
        lang: 'en',
    },
    harfBuzz: {
        label: 'HarfBuzz · Shaping concepts',
        url: 'https://harfbuzz.github.io/shaping-concepts.html',
        lang: 'en',
    },
    niv: {
        label: 'Benedek, Shamir, Fried · Neural Glyph Variation',
        url: 'https://arxiv.org/abs/2606.05261',
        lang: 'en',
    },
} as const satisfies Record<string, LearningSource>;

export const LEARNING_CONTRACTS = {
    impression: {
        group: 'editorial',
        level: 'production',
        prerequisites: ['edition'],
        estimatedMinutes: 40,
        sources: [
            { ...PRINT_SOURCES.overprint, lang: 'fr' },
            { ...PRINT_SOURCES.reprint, lang: 'fr' },
            { ...PRINT_SOURCES.riso, lang: 'en' },
            { ...PRINT_SOURCES.fold, lang: 'en' },
        ],
    },
    maquette: {
        group: 'editorial',
        level: 'production',
        prerequisites: ['echelle', 'composition'],
        estimatedMinutes: 40,
        sources: [SOURCES.pages, SOURCES.lupton],
    },
    livre: {
        group: 'editorial',
        level: 'production',
        prerequisites: ['maquette'],
        estimatedMinutes: 45,
        sources: [SOURCES.pages, SOURCES.breaks],
    },
    edition: {
        group: 'editorial',
        level: 'production',
        prerequisites: ['livre', 'composition'],
        estimatedMinutes: 40,
        sources: [SOURCES.lupton, SOURCES.wcag],
    },
    specimen: {
        group: 'observe',
        level: 'foundation',
        prerequisites: [],
        estimatedMinutes: 20,
        sources: [SOURCES.lupton],
    },
    ductus: {
        group: 'observe',
        level: 'foundation',
        prerequisites: ['specimen'],
        estimatedMinutes: 25,
        sources: [SOURCES.lupton],
    },
    histoire: {
        group: 'observe',
        level: 'foundation',
        prerequisites: ['ductus'],
        estimatedMinutes: 25,
        sources: [SOURCES.bnfCaroline],
    },
    anatomie: {
        group: 'observe',
        level: 'foundation',
        prerequisites: ['specimen'],
        estimatedMinutes: 35,
        sources: [SOURCES.cultureAnatomy, SOURCES.monotypeTerms],
    },
    classification: {
        group: 'observe',
        level: 'foundation',
        prerequisites: ['anatomie', 'histoire'],
        estimatedMinutes: 30,
        sources: [
            SOURCES.monotypeStyles,
            {
                label: 'Commercial Type · Original Sans',
                url: 'https://news.commercialtype.com/about/collections/original_sans',
                lang: 'en',
            },
        ],
    },
    machine: {
        group: 'understand',
        level: 'foundation',
        prerequisites: ['classification'],
        estimatedMinutes: 20,
        sources: [
            SOURCES.lupton,
            { label: 'IBM · Selectric', url: 'https://www.ibm.com/history/selectric', lang: 'en' },
        ],
    },
    fichier: {
        group: 'understand',
        level: 'production',
        prerequisites: ['anatomie', 'machine'],
        estimatedMinutes: 35,
        sources: [SOURCES.openType],
    },
    raster: {
        group: 'understand',
        level: 'production',
        prerequisites: ['fichier'],
        estimatedMinutes: 30,
        sources: [SOURCES.freeTypeGlyphs],
    },
    espace: {
        group: 'compose',
        level: 'foundation',
        prerequisites: ['anatomie'],
        estimatedMinutes: 35,
        sources: [SOURCES.hochuli],
    },
    echelle: {
        group: 'compose',
        level: 'foundation',
        prerequisites: ['specimen'],
        estimatedMinutes: 30,
        sources: [SOURCES.lupton, SOURCES.wcag],
    },
    appariement: {
        group: 'compose',
        level: 'foundation',
        prerequisites: ['classification', 'echelle'],
        estimatedMinutes: 30,
        sources: [SOURCES.aigaPairing],
    },
    figma: {
        group: 'produce',
        level: 'production',
        prerequisites: ['fichier', 'espace'],
        estimatedMinutes: 45,
        sources: [SOURCES.figmaPlugin],
    },
    fonte: {
        group: 'produce',
        level: 'production',
        prerequisites: ['anatomie', 'fichier'],
        estimatedMinutes: 50,
        sources: [
            SOURCES.fontTools,
            SOURCES.openType,
            {
                label: 'Glyphs · Diacritics',
                url: 'https://glyphsapp.com/learn/diacritics',
                lang: 'en',
            },
            {
                label: 'Glyphs · Drawing good paths',
                url: 'https://glyphsapp.com/learn/drawing-good-paths',
                lang: 'en',
            },
            {
                label: 'Microsoft · OpenType recommendations',
                url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/recom',
                lang: 'en',
            },
        ],
    },
    variable: {
        group: 'produce',
        level: 'advanced',
        prerequisites: ['fonte'],
        estimatedMinutes: 45,
        sources: [SOURCES.openTypeVariations],
    },
    italique: {
        group: 'produce',
        level: 'production',
        prerequisites: ['ductus', 'fonte'],
        estimatedMinutes: 35,
        sources: [
            SOURCES.lupton,
            {
                label: 'Quote-Unquote Apps · Courier Prime',
                url: 'https://quoteunquoteapps.com/courierprime/',
                lang: 'en',
            },
            {
                label: 'Linotype · Helvetica',
                url: 'https://www.myfonts.com/collections/helvetica-font-linotype',
                lang: 'en',
            },
        ],
    },
    epreuve: {
        group: 'produce',
        level: 'production',
        prerequisites: ['fonte', 'echelle'],
        estimatedMinutes: 45,
        sources: [SOURCES.fontBakery, SOURCES.wcag],
    },
    composition: {
        group: 'produce',
        level: 'production',
        prerequisites: ['espace', 'epreuve'],
        estimatedMinutes: 40,
        sources: [
            SOURCES.unicode,
            SOURCES.harfBuzz,
            {
                label: 'OQLF · Abréviation de numéro',
                url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/25450/les-abreviations-et-les-symboles/les-abreviations/cas-particuliers-dabreviations/abreviation-de-numero',
                lang: 'fr',
            },
            {
                label: 'OQLF · Citation double',
                url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/23247/la-redaction-et-la-communication/bibliographie-et-citations/citations/citation-double',
                lang: 'fr',
            },
        ],
    },
    approche: {
        group: 'produce',
        level: 'production',
        prerequisites: ['espace', 'fonte'],
        estimatedMinutes: 40,
        sources: [SOURCES.hochuli],
    },
    optique: {
        group: 'produce',
        level: 'advanced',
        prerequisites: ['raster', 'variable', 'epreuve'],
        estimatedMinutes: 35,
        sources: [SOURCES.cssFonts, SOURCES.openTypeVariations],
    },
    neural: {
        group: 'horizon',
        level: 'horizon',
        prerequisites: ['fichier', 'variable'],
        estimatedMinutes: 30,
        sources: [SOURCES.niv],
    },
    shaping: {
        group: 'horizon',
        level: 'advanced',
        prerequisites: ['fichier', 'composition'],
        estimatedMinutes: 40,
        sources: [
            SOURCES.unicode,
            SOURCES.unicodeNormalization,
            SOURCES.unicodeBidi,
            SOURCES.harfBuzz,
        ],
    },
    interface: {
        group: 'horizon',
        level: 'advanced',
        prerequisites: ['echelle', 'appariement', 'shaping'],
        estimatedMinutes: 45,
        sources: [SOURCES.wcag, SOURCES.appleTypography, SOURCES.materialTypography],
    },
} as const satisfies Record<string, LearningContractDefinition>;
