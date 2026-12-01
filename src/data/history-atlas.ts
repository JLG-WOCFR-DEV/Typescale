import type { FaceId } from './library';
import {
    ATLAS_EXTENSION_DOSSIERS,
    ATLAS_EXTENSION_FAMILIES,
    ATLAS_EXTENSION_SOURCES,
} from './history-atlas-extension';

export const ATLAS_FAMILIES = [
    'garamond',
    'helvetica',
    'futura',
    ...ATLAS_EXTENSION_FAMILIES,
    'fraunces',
    'bodoni',
    'univers',
    'kare',
    'twombly',
    'noto',
] as const;
export type AtlasFamilyId = (typeof ATLAS_FAMILIES)[number];
export type AtlasSectionId = 'context' | 'people' | 'production' | 'uses' | 'versions' | 'myth';
export type AtlasEventKind =
    | 'context'
    | 'creation'
    | 'development'
    | 'diffusion'
    | 'research'
    | 'digital';

export const ATLAS_SOURCES = {
    ...ATLAS_EXTENSION_SOURCES,
    frauncesSpecimen: {
        title: 'Undercase Type · Fraunces, spécimen et présentation du projet',
        url: 'https://fraunces.undercase.xyz/',
        lang: 'en',
    },
    frauncesGoogle: {
        title: 'Google Design · A new take on Old Style',
        url: 'https://design.google/library/a-new-take-on-old-style-typeface',
        lang: 'en',
    },
    cicero1530: {
        title: 'BnF · Oratoriae partitiones, Paris, 1530',
        url: 'https://bp16.bnf.fr/ark:/12148/cb41879241r/',
        lang: 'fr',
    },
    origins: {
        title: 'Ministère de la Culture · Qui est l’inventeur du Garamond ?',
        url: 'https://garamond.culture.gouv.fr/fr/qui-est-linventeur-du-garamond',
        lang: 'fr',
    },
    sabon: {
        title: 'Ministère de la Culture · Jacques Sabon',
        url: 'https://garamond.culture.gouv.fr/fr/jacques-sabon',
        lang: 'fr',
    },
    warde: {
        title: 'Ministère de la Culture · L’article de Béatrice Warde',
        url: 'https://garamond.culture.gouv.fr/fr/larticle-de-beatrice-warde',
        lang: 'fr',
    },
    eb: {
        title: 'Georg Duffner · EB Garamond, README du projet',
        url: 'https://github.com/georgd/EB-Garamond',
        lang: 'en',
    },
    haas: {
        title: 'Allan Haley · Helvetica: the Prequel (2011)',
        url: 'https://www.myfonts.com/pages/fontscom-2011-06-06-helvetica-the-prequel',
        lang: 'en',
    },
    legacy: {
        title: 'Monotype · The complicated legacy of Helvetica (2019, actualisé en 2025)',
        url: 'https://www.monotype.com/resources/articles/complicated-legacy-helvetica',
        lang: 'en',
    },
    now: {
        title: 'Monotype · Helvetica Now',
        url: 'https://www.monotype.com/fonts/helvetica-now',
        lang: 'en',
    },
    inter: { title: 'Rasmus Andersson · Inter', url: 'https://rsms.me/inter/', lang: 'en' },
    bauer: {
        title: 'Bauer Types · Futura',
        url: 'https://bauertypes.com/fonts/futura',
        lang: 'en',
    },
    futuraSpecimen: {
        title: 'Bauer Types · Futura ND, spécimen numérique (PDF)',
        url: 'https://bauertypes.com/wp-content/uploads/2024/05/FuturaND-specimen-1.pdf',
        lang: 'en',
    },
    jost: {
        title: 'indestructible type* · Jost*',
        url: 'https://indestructibletype.com/Jost.html',
        lang: 'en',
    },
    bodoniMuseum: {
        title: 'Museo Bodoniano · Biography of Giambattista Bodoni',
        url: 'https://museobodoniano.com/biography/',
        lang: 'en',
    },
    bodoniManuale: {
        title: 'Museo Bodoniano · Manuale tipografico, reprint of 1818',
        url: 'https://museobodoniano.it/bodoniinuse/manuale-tipografico-ristampa/',
        lang: 'it',
    },
    bodoniLoc: {
        title: 'Library of Congress · Manuale tipografico (1818)',
        url: 'https://www.loc.gov/item/02018918/',
        lang: 'en',
    },
    universLinotype: {
        title: 'Linotype · Univers family, MyFonts catalogue',
        url: 'https://www.myfonts.com/collections/univers-font-linotype',
        lang: 'en',
    },
    universSystem: {
        title: 'Ferdinand Ulrich · From compressed light to extended ultra (FontShop, 2014)',
        url: 'https://www.myfonts.com/pages/fontshop-from-compressed-light-to-extended-ultra',
        lang: 'en',
    },
    kareMoMA: {
        title: 'MoMA · Kare, Graphic icon sketch',
        url: 'https://www.moma.org/collection/works/188390',
        lang: 'en',
    },
    kareSmithsonian: {
        title: 'Smithsonian Mag · Susan Kare',
        url: 'https://www.smithsonianmag.com/innovation/how-susan-kare-designed-user-friendly-icons-for-first-macintosh-180973286/',
        lang: 'en',
    },
    twomblyTrajan: {
        title: 'Adobe Fonts · Trajan',
        url: 'https://fonts.adobe.com/fonts/trajan',
        lang: 'en',
    },
    twomblyAdobe: {
        title: 'Adobe Fonts · Carol Twombly',
        url: 'https://fonts.adobe.com/designers/carol-twombly',
        lang: 'en',
    },
    notoUse: {
        title: 'Google Fonts · Use Noto',
        url: 'https://fonts.google.com/noto/use',
        lang: 'en',
    },
    notoHistory: {
        title: 'Google · Noto and endangered languages (2020)',
        url: 'https://blog.google/outreach-initiatives/accessibility/preserving-endangered-languages-noto-fonts/',
        lang: 'en',
    },
} as const;
export type AtlasSourceId = keyof typeof ATLAS_SOURCES;
export const ATLAS_CONSULTED_ON = '2026-09-19';

export type AtlasSpecimen =
    | { kind: 'course-face'; faceId: FaceId }
    | { kind: 'bundled-file'; fileId: string; renderedFamily: string }
    | { kind: 'unavailable' };

export type AtlasDossier = {
    id: AtlasFamilyId;
    specimen: AtlasSpecimen;
    timeline: readonly {
        id: 'first' | 'second' | 'third';
        date: string;
        kind: AtlasEventKind;
        sources: readonly AtlasSourceId[];
    }[];
    sections: readonly { id: AtlasSectionId; sources: readonly AtlasSourceId[] }[];
};

export const ATLAS_DOSSIERS: readonly AtlasDossier[] = [
    ...ATLAS_EXTENSION_DOSSIERS,
    {
        id: 'fraunces',
        specimen: { kind: 'course-face', faceId: 'fraunces' },
        timeline: [
            { id: 'first', date: '2018', kind: 'context', sources: ['frauncesGoogle'] },
            { id: 'second', date: '2019', kind: 'development', sources: ['frauncesGoogle'] },
            { id: 'third', date: '2020', kind: 'digital', sources: ['frauncesSpecimen'] },
        ],
        sections: [
            { id: 'context', sources: ['frauncesGoogle'] },
            { id: 'people', sources: ['frauncesSpecimen'] },
            { id: 'production', sources: ['frauncesSpecimen'] },
            { id: 'uses', sources: ['frauncesSpecimen'] },
            { id: 'versions', sources: ['frauncesSpecimen'] },
            { id: 'myth', sources: ['frauncesGoogle'] },
        ],
    },
    {
        id: 'garamond',
        specimen: { kind: 'course-face', faceId: 'garamond' },
        timeline: [
            { id: 'first', date: '1530', kind: 'context', sources: ['origins'] },
            { id: 'second', date: '1592', kind: 'diffusion', sources: ['sabon'] },
            { id: 'third', date: '1926', kind: 'research', sources: ['warde'] },
        ],
        sections: [
            { id: 'context', sources: ['origins'] },
            { id: 'people', sources: ['sabon', 'warde'] },
            { id: 'production', sources: ['sabon'] },
            { id: 'uses', sources: ['origins', 'cicero1530'] },
            { id: 'versions', sources: ['eb'] },
            { id: 'myth', sources: ['warde'] },
        ],
    },
    {
        id: 'helvetica',
        specimen: { kind: 'course-face', faceId: 'helvetica' },
        timeline: [
            { id: 'first', date: '1956', kind: 'context', sources: ['haas'] },
            { id: 'second', date: '1957', kind: 'creation', sources: ['haas'] },
            { id: 'third', date: '2014', kind: 'digital', sources: ['now'] },
        ],
        sections: [
            { id: 'context', sources: ['haas'] },
            { id: 'people', sources: ['haas'] },
            { id: 'production', sources: ['haas'] },
            { id: 'uses', sources: ['legacy'] },
            { id: 'versions', sources: ['now', 'inter'] },
            { id: 'myth', sources: ['legacy'] },
        ],
    },
    {
        id: 'futura',
        specimen: { kind: 'course-face', faceId: 'futura' },
        timeline: [
            { id: 'first', date: '1924', kind: 'context', sources: ['futuraSpecimen'] },
            { id: 'second', date: '1927', kind: 'creation', sources: ['bauer'] },
            { id: 'third', date: '1998', kind: 'digital', sources: ['bauer'] },
        ],
        sections: [
            { id: 'context', sources: ['bauer'] },
            { id: 'people', sources: ['bauer', 'jost'] },
            { id: 'production', sources: ['bauer'] },
            { id: 'uses', sources: ['futuraSpecimen'] },
            { id: 'versions', sources: ['jost'] },
            { id: 'myth', sources: ['jost'] },
        ],
    },
    {
        id: 'bodoni',
        specimen: {
            kind: 'bundled-file',
            fileId: 'atlas-bodoni',
            renderedFamily: 'Bodoni Moda',
        },
        timeline: [
            { id: 'first', date: '1768', kind: 'context', sources: ['bodoniMuseum'] },
            { id: 'second', date: '1788', kind: 'creation', sources: ['bodoniMuseum'] },
            {
                id: 'third',
                date: '1818',
                kind: 'diffusion',
                sources: ['bodoniMuseum', 'bodoniManuale', 'bodoniLoc'],
            },
        ],
        sections: [
            { id: 'context', sources: ['bodoniMuseum'] },
            { id: 'people', sources: ['bodoniMuseum'] },
            { id: 'production', sources: ['bodoniMuseum'] },
            { id: 'uses', sources: ['bodoniMuseum', 'bodoniManuale'] },
            { id: 'versions', sources: ['bodoniProject'] },
            { id: 'myth', sources: ['bodoniMuseum', 'didotBnf'] },
        ],
    },
    {
        id: 'univers',
        specimen: { kind: 'unavailable' },
        timeline: [
            {
                id: 'first',
                date: '1954',
                kind: 'context',
                sources: ['universLinotype', 'universSystem'],
            },
            {
                id: 'second',
                date: '1957',
                kind: 'creation',
                sources: ['universLinotype', 'universSystem'],
            },
            { id: 'third', date: '1997', kind: 'digital', sources: ['universLinotype'] },
        ],
        sections: [
            { id: 'context', sources: ['universLinotype', 'universSystem'] },
            { id: 'people', sources: ['universLinotype', 'universSystem'] },
            { id: 'production', sources: ['universSystem'] },
            { id: 'uses', sources: ['universSystem'] },
            { id: 'versions', sources: ['universLinotype'] },
            { id: 'myth', sources: ['universLinotype', 'frutigerLinotype'] },
        ],
    },
    {
        id: 'kare',
        specimen: { kind: 'unavailable' },
        timeline: [
            {
                id: 'first',
                date: '1983',
                kind: 'context',
                sources: ['kareSmithsonian'],
            },
            { id: 'second', date: '1984', kind: 'creation', sources: ['kareSmithsonian'] },
            { id: 'third', date: '2015', kind: 'research', sources: ['kareMoMA'] },
        ],
        sections: [
            { id: 'context', sources: ['kareMoMA', 'kareSmithsonian'] },
            { id: 'people', sources: ['kareSmithsonian'] },
            { id: 'production', sources: ['kareSmithsonian', 'kareMoMA'] },
            { id: 'uses', sources: ['kareSmithsonian'] },
            { id: 'versions', sources: ['kareSmithsonian'] },
            { id: 'myth', sources: ['kareMoMA', 'kareSmithsonian'] },
        ],
    },
    {
        id: 'twombly',
        specimen: { kind: 'unavailable' },
        timeline: [
            { id: 'first', date: '1988', kind: 'context', sources: ['twomblyAdobe'] },
            { id: 'second', date: '1989', kind: 'creation', sources: ['twomblyTrajan'] },
            { id: 'third', date: '1994', kind: 'research', sources: ['twomblyAdobe'] },
        ],
        sections: [
            { id: 'context', sources: ['twomblyTrajan', 'twomblyAdobe'] },
            { id: 'people', sources: ['twomblyAdobe'] },
            { id: 'production', sources: ['twomblyTrajan'] },
            { id: 'uses', sources: ['twomblyTrajan'] },
            { id: 'versions', sources: ['twomblyTrajan', 'twomblyAdobe'] },
            { id: 'myth', sources: ['twomblyTrajan'] },
        ],
    },
    {
        id: 'noto',
        specimen: { kind: 'unavailable' },
        timeline: [
            { id: 'first', date: '2012', kind: 'context', sources: ['notoHistory'] },
            { id: 'second', date: '2017', kind: 'research', sources: ['notoHistory'] },
            {
                id: 'third',
                date: '2020-11-23',
                kind: 'digital',
                sources: ['notoHistory', 'notoUse'],
            },
        ],
        sections: [
            { id: 'context', sources: ['notoHistory'] },
            { id: 'people', sources: ['notoUse'] },
            { id: 'production', sources: ['notoUse'] },
            { id: 'uses', sources: ['notoHistory'] },
            { id: 'versions', sources: ['notoUse'] },
            { id: 'myth', sources: ['notoUse'] },
        ],
    },
];

export function atlasDossier(id: unknown): AtlasDossier {
    return (
        ATLAS_DOSSIERS.find(item => item.id === id) ??
        ATLAS_DOSSIERS.find(item => item.id === 'garamond')!
    );
}

export function atlasSources(dossier: AtlasDossier): AtlasSourceId[] {
    return [...new Set([...dossier.timeline, ...dossier.sections].flatMap(item => item.sources))];
}

export function atlasOutlineFileId(dossier: AtlasDossier): string | null {
    if (dossier.specimen.kind === 'course-face') return dossier.specimen.faceId;
    if (dossier.specimen.kind === 'bundled-file') return dossier.specimen.fileId;
    return null;
}
