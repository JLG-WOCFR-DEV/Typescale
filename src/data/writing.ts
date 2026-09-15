export type EraId = 'pierre' | 'onciale' | 'caroline' | 'gothique' | 'humaniste' | 'romain';

export type EraKind = 'cinzel' | 'uncial' | 'caroline' | 'textura' | 'jenson' | 'course';

export type Era = {
    id: EraId;
    year: string;
    title: string;
    termEn: string;
    kind: EraKind;
    /** Capitalis vs minuscule : le basculement est le cours. */
    glyph: string;
    field: string;
    ink: string;
    honesty: string;
    body: string;
    source?: { label: string; href: string };
};

export const ERAS: Era[] = [
    {
        id: 'pierre',
        year: 'Ier s.',
        title: 'Capitalis',
        termEn: 'Square capitals',
        kind: 'cinzel',
        glyph: 'A',
        field: '#2a2722',
        ink: '#e6e3db',
        honesty:
            'Cinzel, OFL, d’après l’inscription. Ce n’est pas le Trajan de la colonne, ni Adobe Trajan.',
        body: 'La capitale monumentale est ici notre repère gravé. Les capitales carrées ont aussi circulé dans le livre manuscrit. Pas de bas-de-casse, pas de j ni de u distincts, peu d’espace entre les mots.',
    },
    {
        id: 'onciale',
        year: 'IVe s.',
        title: 'Onciale',
        termEn: 'Uncial',
        kind: 'uncial',
        glyph: 'A',
        field: '#cbb79a',
        ink: '#1c140c',
        honesty: 'Schéma pédagogique. Pas une onciale historique, pas une fonte d’époque.',
        body: 'Le calame accélère. Les angles s’arrondissent, le calame pose des pleins plus souples. On n’est plus dans le ciseau : on est dans la page.',
    },
    {
        id: 'caroline',
        year: 'IXe s.',
        title: 'Caroline',
        termEn: 'Carolingian minuscule',
        kind: 'caroline',
        glyph: 'a',
        field: '#efe6d4',
        ink: '#1a120c',
        honesty:
            'Repères documentaires, sans fac-similé reconstruit. La caroline est une écriture livresque issue de plusieurs traditions et centres.',
        body: 'Premiers exemples à Corbie sous Maurdramne, puis réforme et fixation de la graphie à Tours sous Alcuin. Cette minuscule lisible et régulière servira plus tard de modèle à l’écriture humanistique.',
        source: {
            label: 'BnF · La Renaissance culturelle carolingienne',
            href: 'https://classes.bnf.fr/classes/pages/pdf/carolingiens2.pdf',
        },
    },
    {
        id: 'gothique',
        year: 'XIIIe s.',
        title: 'Textura',
        termEn: 'Blackletter',
        kind: 'textura',
        glyph: 'a',
        field: '#141312',
        ink: '#e6e3db',
        honesty: 'Schéma de compression, pas une Fraktur ni une Textura de missel.',
        body: 'Plus de livres, moins de peau. L’écriture se tasse, se brise, devient un textile. Ce n’est pas une régression : c’est une économie de la page.',
    },
    {
        id: 'humaniste',
        year: '1465',
        title: 'Littera antiqua',
        termEn: 'Humanist roman',
        kind: 'jenson',
        glyph: 'a',
        field: '#f3eee4',
        ink: '#12110e',
        honesty:
            'Cormorant tient lieu de Jenson. Ce n’est pas le poinçon vénitien. Les humanistes croyaient retrouver l’Antique : ils copiaient la caroline.',
        body: 'Sweynheym et Pannartz impriment un romain à Subiaco en 1465 ; Jenson en propose un autre à Venise en 1470. Les humanistes croient retrouver l’Antique en prenant la caroline pour modèle : une méprise féconde.',
    },
    {
        id: 'romain',
        year: '1530',
        title: 'Poinçon',
        termEn: 'Punchcut roman',
        kind: 'course',
        glyph: 'a',
        field: '#e6e3db',
        ink: '#12110e',
        honesty:
            'Le romain du cours, ou son substitut. L’italique n’est pas ce romain penché : c’est une autre écriture, chancellerie, que Griffo grave pour Alde.',
        body: 'Garamond, puis tout le labeur occidental. Capitales de pierre et minuscules de la main cohabitent dans le même casier, puis dans le même fichier. Quinze siècles, un glyphe.',
    },
];
