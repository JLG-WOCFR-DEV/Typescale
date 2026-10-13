export const ATLAS_EXTENSION_FAMILIES = [
    'baskerville',
    'times',
    'didot',
    'jenson',
    'franklin',
    'courier',
    'slab',
    'gill',
    'frutiger',
] as const;
export type AtlasExtensionFamilyId = (typeof ATLAS_EXTENSION_FAMILIES)[number];

export const ATLAS_EXTENSION_SOURCES = {
    baskervilleResearch: {
        title: 'Cambridge University Library · Baskerville digital collection (2026)',
        url: 'https://www.lib.cam.ac.uk/stories/baskerville-digital-collection',
        lang: 'en',
    },
    baskervilleScholarship: {
        title: 'Cambridge University Press · John Baskerville: Art and Industry',
        url: 'https://www.cambridge.org/core/books/john-baskerville/4707EDEBEC81C2A62F4BBA6C9E389546',
        lang: 'en',
    },
    baskervilleCatalogue: {
        title: 'Cambridge University Library · Monotype material catalogue',
        url: 'https://www.lib.cam.ac.uk/files/monotype_catalogue.pdf',
        lang: 'en',
    },
    libreBaskerville: {
        title: 'Pablo Impallari et Rodrigo Fuenzalida · Libre Baskerville',
        url: 'https://github.com/impallari/Libre-Baskerville',
        lang: 'en',
    },
    timesModern: {
        title: 'Monotype · Times Modern and the modern Times',
        url: 'https://www.monotype.com/resources/case-studies/times-modern-and-the-modern-times',
        lang: 'en',
    },
    timesMicrosoft: {
        title: 'Microsoft Typography · Times New Roman font family',
        url: 'https://learn.microsoft.com/en-us/typography/font-list/times-new-roman',
        lang: 'en',
    },
    sourceSerif: {
        title: 'Adobe · Source Serif gets optical sizes (2021)',
        url: 'https://blog.adobe.com/en/publish/2021/03/04/source-serif-gets-optical-sizes',
        lang: 'en',
    },
    didotBnf: {
        title: 'Bibliothèque nationale de France · Typographie monumentale des Didot',
        url: 'https://cdn.essentiels.bnf.fr/uploads/media/attachment/20221121143425000000_emblematik.pdf',
        lang: 'fr',
    },
    didotStereotypes: {
        title: 'BnF Catalogue général · Éditions stéréotypes de Pierre et Firmin Didot (1801)',
        url: 'https://catalogue.bnf.fr/ark:/12148/cb359481072',
        lang: 'fr',
    },
    didotSpecimen: {
        title: 'BnF Catalogue général · Spécimen des caractères de Firmin-Didot (1951)',
        url: 'https://catalogue.bnf.fr/ark:/12148/cb42415582d',
        lang: 'fr',
    },
    bodoniProject: {
        title: 'Owen Earl · Bodoni project repository',
        url: 'https://github.com/indestructible-type/Bodoni',
        lang: 'en',
    },
    jensonRhetorica: {
        title: 'Library of Congress · Rhetorica ad Herennium, Venise, Jenson (1470)',
        url: 'https://www.loc.gov/item/48033848/',
        lang: 'en',
    },
    jensonBible: {
        title: 'Library of Congress · Bible imprimée par Nicolas Jenson (1479)',
        url: 'https://www.loc.gov/exhibits/bibles/interactives/more/other8.html',
        lang: 'en',
    },
    jensonCentaur: {
        title: 'Library of Congress · Bruce Rogers Special Collections',
        url: 'https://guides.loc.gov/bruce-rogers-collections',
        lang: 'en',
    },
    cormorantProject: {
        title: 'Christian Thalmann · Cormorant, README et FONTLOG',
        url: 'https://github.com/CatharsisFonts/Cormorant',
        lang: 'en',
    },
    franklinDrawings: {
        title: 'Smithsonian · Dessins de Franklin Gothic (1902)',
        url: 'https://americanhistory.si.edu/collections/search/object/nmah_813384',
        lang: 'en',
    },
    franklinProcess: {
        title: 'Smithsonian · Typeface design in pencil and paper',
        url: 'https://americanhistory.si.edu/explore/stories/typeface-design',
        lang: 'en',
    },
    libreFranklinProject: {
        title: 'Impallari Type · Libre Franklin',
        url: 'https://github.com/impallari/Libre-Franklin',
        lang: 'en',
    },
    courierMicrosoft: {
        title: 'Microsoft Typography · Courier New font family',
        url: 'https://learn.microsoft.com/en-us/typography/font-list/courier-new',
        lang: 'en',
    },
    courierPrimeIntro: {
        title: 'John August · Introducing Courier Prime (2013)',
        url: 'https://johnaugust.com/2013/introducing-courier-prime',
        lang: 'en',
    },
    courierPrimeProject: {
        title: 'Quote-Unquote Apps · Courier Prime',
        url: 'https://quoteunquoteapps.com/courierprime/',
        lang: 'en',
    },
    figginsSpecimen: {
        title: 'Grolier Club · Specimen of printing types by V. & J. Figgins',
        url: 'https://grolierclub.omeka.net/items/show/82',
        lang: 'en',
    },
    slabHistory: {
        title: 'ABYME · James Mosley, The first sanserif type',
        url: 'https://www.abyme.net/revue/thefirstsanseriftype/',
        lang: 'en',
    },
    robotoSlabProject: {
        title: 'Google Fonts · Roboto Slab project and catalogue metadata',
        url: 'https://github.com/google/fonts/blob/main/apache/robotoslab/METADATA.pb',
        lang: 'en',
    },
    gillMonotype: {
        title: 'Monotype · Gill Sans Nova and the 1928 release',
        url: 'https://www.monotype.com/fonts/gill-sans-nova',
        lang: 'en',
    },
    gillCatalogue: {
        title: 'Cambridge University Library · Monotype material catalogue',
        url: 'https://www.lib.cam.ac.uk/files/monotype_catalogue.pdf',
        lang: 'en',
    },
    gillArchive: {
        title: 'Science Museum Group · Monotype Corporation archive',
        url: 'https://collection.sciencemuseumgroup.org.uk/search/documents/archive/monotype-corporation-archive',
        lang: 'en',
    },
    sourceSansRelease: {
        title: 'Adobe Typekit · Source Sans Pro, first open-source Adobe family (2012)',
        url: 'https://blog.typekit.com/2012/08/02/source-sans-pro/',
        lang: 'en',
    },
    sourceSansProject: {
        title: 'Adobe Fonts · Source Sans 3 project',
        url: 'https://github.com/adobe-fonts/source-sans',
        lang: 'en',
    },
    frutigerLinotype: {
        title: 'Linotype archive · Frutiger family history',
        url: 'https://www.myfonts.com/collections/frutiger-tr-font-linotype',
        lang: 'en',
    },
    frutigerMonotype: {
        title: 'Monotype · Neue Frutiger World and the Charles-de-Gaulle project',
        url: 'https://www.monotype.com/resources/font-stories/introducing-neue-frutiger-world',
        lang: 'en',
    },
} as const;

export type AtlasExtensionSourceId = keyof typeof ATLAS_EXTENSION_SOURCES;
type ExtensionSectionId = 'context' | 'people' | 'production' | 'uses' | 'versions' | 'myth';
type ExtensionEventKind = 'context' | 'creation' | 'diffusion' | 'research' | 'digital';

export type AtlasExtensionDossier = {
    id: AtlasExtensionFamilyId;
    specimen: { kind: 'course-face'; faceId: AtlasExtensionFamilyId };
    timeline: readonly {
        id: 'first' | 'second' | 'third';
        date: string;
        kind: ExtensionEventKind;
        sources: readonly AtlasExtensionSourceId[];
    }[];
    sections: readonly {
        id: ExtensionSectionId;
        sources: readonly AtlasExtensionSourceId[];
    }[];
};

export const ATLAS_EXTENSION_DOSSIERS: readonly AtlasExtensionDossier[] = [
    {
        id: 'baskerville',
        specimen: { kind: 'course-face', faceId: 'baskerville' },
        timeline: [
            {
                id: 'first',
                date: '1757',
                kind: 'creation',
                sources: ['baskervilleCatalogue'],
            },
            {
                id: 'second',
                date: '1763',
                kind: 'diffusion',
                sources: ['baskervilleResearch'],
            },
            {
                id: 'third',
                date: '2026',
                kind: 'research',
                sources: ['baskervilleResearch'],
            },
        ],
        sections: [
            { id: 'context', sources: ['baskervilleScholarship'] },
            { id: 'people', sources: ['baskervilleResearch'] },
            { id: 'production', sources: ['baskervilleResearch'] },
            { id: 'uses', sources: ['baskervilleResearch'] },
            { id: 'versions', sources: ['libreBaskerville'] },
            { id: 'myth', sources: ['baskervilleResearch', 'libreBaskerville'] },
        ],
    },
    {
        id: 'times',
        specimen: { kind: 'course-face', faceId: 'times' },
        timeline: [
            { id: 'first', date: '1930', kind: 'context', sources: ['timesModern'] },
            {
                id: 'second',
                date: '1932-10-03',
                kind: 'creation',
                sources: ['timesModern', 'timesMicrosoft'],
            },
            { id: 'third', date: '2021-03-04', kind: 'digital', sources: ['sourceSerif'] },
        ],
        sections: [
            { id: 'context', sources: ['timesModern'] },
            { id: 'people', sources: ['timesMicrosoft'] },
            { id: 'production', sources: ['timesMicrosoft'] },
            { id: 'uses', sources: ['timesModern', 'timesMicrosoft'] },
            { id: 'versions', sources: ['sourceSerif'] },
            { id: 'myth', sources: ['timesMicrosoft', 'sourceSerif'] },
        ],
    },
    {
        id: 'didot',
        specimen: { kind: 'course-face', faceId: 'didot' },
        timeline: [
            { id: 'first', date: 'XVIII', kind: 'creation', sources: ['didotBnf'] },
            {
                id: 'second',
                date: '1801-09',
                kind: 'diffusion',
                sources: ['didotStereotypes'],
            },
            { id: 'third', date: '1951', kind: 'diffusion', sources: ['didotSpecimen'] },
        ],
        sections: [
            { id: 'context', sources: ['didotBnf'] },
            { id: 'people', sources: ['didotBnf', 'didotStereotypes'] },
            { id: 'production', sources: ['didotBnf', 'didotStereotypes'] },
            { id: 'uses', sources: ['didotBnf', 'didotStereotypes'] },
            { id: 'versions', sources: ['didotSpecimen', 'bodoniProject'] },
            { id: 'myth', sources: ['didotBnf', 'bodoniProject'] },
        ],
    },
    {
        id: 'jenson',
        specimen: { kind: 'course-face', faceId: 'jenson' },
        timeline: [
            { id: 'first', date: '1470', kind: 'creation', sources: ['jensonRhetorica'] },
            { id: 'second', date: '1479', kind: 'diffusion', sources: ['jensonBible'] },
            { id: 'third', date: '2015-08-11', kind: 'digital', sources: ['cormorantProject'] },
        ],
        sections: [
            { id: 'context', sources: ['jensonRhetorica', 'jensonBible'] },
            { id: 'people', sources: ['jensonRhetorica'] },
            { id: 'production', sources: ['jensonRhetorica'] },
            { id: 'uses', sources: ['jensonRhetorica', 'jensonBible'] },
            { id: 'versions', sources: ['jensonCentaur', 'cormorantProject'] },
            { id: 'myth', sources: ['jensonCentaur', 'cormorantProject'] },
        ],
    },
    {
        id: 'franklin',
        specimen: { kind: 'course-face', faceId: 'franklin' },
        timeline: [
            { id: 'first', date: '1902', kind: 'creation', sources: ['franklinDrawings'] },
            { id: 'second', date: '1912', kind: 'diffusion', sources: ['franklinProcess'] },
            {
                id: 'third',
                date: '2018-03',
                kind: 'digital',
                sources: ['libreFranklinProject'],
            },
        ],
        sections: [
            { id: 'context', sources: ['franklinProcess'] },
            { id: 'people', sources: ['franklinDrawings', 'libreFranklinProject'] },
            { id: 'production', sources: ['franklinProcess'] },
            { id: 'uses', sources: ['franklinProcess'] },
            { id: 'versions', sources: ['libreFranklinProject'] },
            { id: 'myth', sources: ['franklinDrawings', 'libreFranklinProject'] },
        ],
    },
    {
        id: 'courier',
        specimen: { kind: 'course-face', faceId: 'courier' },
        timeline: [
            {
                id: 'first',
                date: '1955',
                kind: 'creation',
                sources: ['courierMicrosoft', 'courierPrimeIntro'],
            },
            {
                id: 'second',
                date: '2012-07',
                kind: 'context',
                sources: ['courierPrimeIntro'],
            },
            {
                id: 'third',
                date: '2013-01-28',
                kind: 'digital',
                sources: ['courierPrimeIntro', 'courierPrimeProject'],
            },
        ],
        sections: [
            { id: 'context', sources: ['courierMicrosoft', 'courierPrimeIntro'] },
            { id: 'people', sources: ['courierMicrosoft', 'courierPrimeProject'] },
            { id: 'production', sources: ['courierMicrosoft', 'courierPrimeIntro'] },
            { id: 'uses', sources: ['courierPrimeIntro', 'courierPrimeProject'] },
            { id: 'versions', sources: ['courierPrimeProject'] },
            { id: 'myth', sources: ['courierMicrosoft', 'courierPrimeIntro'] },
        ],
    },
    {
        id: 'slab',
        specimen: { kind: 'course-face', faceId: 'slab' },
        timeline: [
            {
                id: 'first',
                date: '1815',
                kind: 'creation',
                sources: ['figginsSpecimen', 'slabHistory'],
            },
            {
                id: 'second',
                date: '1821',
                kind: 'diffusion',
                sources: ['slabHistory'],
            },
            {
                id: 'third',
                date: '2013-04-10',
                kind: 'digital',
                sources: ['robotoSlabProject'],
            },
        ],
        sections: [
            { id: 'context', sources: ['figginsSpecimen', 'slabHistory'] },
            { id: 'people', sources: ['figginsSpecimen', 'slabHistory'] },
            { id: 'production', sources: ['figginsSpecimen', 'slabHistory'] },
            { id: 'uses', sources: ['figginsSpecimen', 'slabHistory'] },
            { id: 'versions', sources: ['robotoSlabProject'] },
            { id: 'myth', sources: ['slabHistory', 'robotoSlabProject'] },
        ],
    },
    {
        id: 'gill',
        specimen: { kind: 'course-face', faceId: 'gill' },
        timeline: [
            {
                id: 'first',
                date: '1928',
                kind: 'creation',
                sources: ['gillCatalogue', 'gillMonotype'],
            },
            { id: 'second', date: '1930', kind: 'diffusion', sources: ['gillCatalogue'] },
            {
                id: 'third',
                date: '2012-08-02',
                kind: 'digital',
                sources: ['sourceSansRelease'],
            },
        ],
        sections: [
            { id: 'context', sources: ['gillMonotype', 'gillArchive'] },
            { id: 'people', sources: ['gillMonotype', 'gillArchive'] },
            { id: 'production', sources: ['gillArchive', 'gillCatalogue'] },
            { id: 'uses', sources: ['gillMonotype', 'gillCatalogue'] },
            { id: 'versions', sources: ['gillMonotype', 'sourceSansProject'] },
            { id: 'myth', sources: ['gillMonotype', 'sourceSansProject'] },
        ],
    },
    {
        id: 'frutiger',
        specimen: { kind: 'course-face', faceId: 'frutiger' },
        timeline: [
            { id: 'first', date: '1968', kind: 'context', sources: ['frutigerLinotype'] },
            { id: 'second', date: '1976', kind: 'creation', sources: ['frutigerLinotype'] },
            {
                id: 'third',
                date: '2012-08-02',
                kind: 'digital',
                sources: ['sourceSansRelease'],
            },
        ],
        sections: [
            { id: 'context', sources: ['frutigerLinotype', 'frutigerMonotype'] },
            { id: 'people', sources: ['frutigerLinotype'] },
            { id: 'production', sources: ['frutigerLinotype', 'frutigerMonotype'] },
            { id: 'uses', sources: ['frutigerLinotype', 'frutigerMonotype'] },
            { id: 'versions', sources: ['frutigerMonotype', 'sourceSansProject'] },
            { id: 'myth', sources: ['frutigerLinotype', 'sourceSansProject'] },
        ],
    },
];

export function atlasExtensionSources(dossier: AtlasExtensionDossier): AtlasExtensionSourceId[] {
    return [...new Set([...dossier.timeline, ...dossier.sections].flatMap(item => item.sources))];
}
