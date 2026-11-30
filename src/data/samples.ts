export type SampleId =
    | 'hamburge'
    | 'hamburgevons'
    | 'handgloves'
    | 'whisky'
    | 'voix'
    | 'noel'
    | 'bachez'
    | 'jack'
    | 'fox'
    | 'sphinx'
    | 'box'
    | 'diacritics'
    | 'guillemets'
    | 'figures'
    | 'body-fr';

export interface Sample {
    id: SampleId;
    lang: 'fr' | 'en' | 'la' | 'zxx';
    kind: 'pangram' | 'judgment' | 'accents' | 'body';
    label: string;
    text: string;
}

export const SAMPLES: Sample[] = [
    {
        id: 'hamburge',
        lang: 'fr',
        kind: 'judgment',
        label: 'Pangramme français',
        text: 'Portez ce vieux whisky au juge blond qui fume.',
    },
    {
        id: 'hamburgevons',
        lang: 'en',
        kind: 'judgment',
        label: 'Fox pangram',
        text: 'The quick brown fox jumps over the lazy dog.',
    },
    {
        id: 'handgloves',
        lang: 'fr',
        kind: 'judgment',
        label: 'Pangramme accentué',
        text: 'Voix ambiguë d’un cœur qui au zéphyr préfère les jattes de kiwi.',
    },
    {
        id: 'whisky',
        lang: 'fr',
        kind: 'pangram',
        label: 'Pangramme',
        text: 'Portez ce vieux whisky au juge blond qui fume.',
    },
    {
        id: 'voix',
        lang: 'fr',
        kind: 'pangram',
        label: 'Accents',
        text: 'Voix ambiguë d’un cœur qui au zéphyr préfère les jattes de kiwi.',
    },
    {
        id: 'noel',
        lang: 'fr',
        kind: 'pangram',
        label: 'Pangramme accentué',
        text: 'Dès Noël où un zéphyr haï me vêt de glaçons würmiens, je dîne d’exquis rôtis de bœuf au kir à l’aÿ d’âge mûr & cætera.',
    },
    {
        id: 'bachez',
        lang: 'fr',
        kind: 'pangram',
        label: 'Pangramme',
        text: 'Bâchez la queue du wagon-taxi avec les pyjamas du fakir.',
    },
    {
        id: 'jack',
        lang: 'fr',
        kind: 'pangram',
        label: 'Pangramme',
        text: 'Monsieur Jack, vous dactylographiez bien mieux que Wolf.',
    },
    {
        id: 'fox',
        lang: 'en',
        kind: 'pangram',
        label: 'Pangram',
        text: 'The quick brown fox jumps over the lazy dog.',
    },
    {
        id: 'sphinx',
        lang: 'en',
        kind: 'pangram',
        label: 'Pangram',
        text: 'Sphinx of black quartz, judge my vow.',
    },
    {
        id: 'box',
        lang: 'en',
        kind: 'pangram',
        label: 'Pangram',
        text: 'Pack my box with five dozen liquor jugs.',
    },
    {
        id: 'diacritics',
        lang: 'fr',
        kind: 'accents',
        label: 'Diacritiques',
        text: 'à â ä é è ê ë ï î ô ù û ü ÿ ç œ æ  À Â Ä É È Ê Ë Ï Î Ô Ù Û Ü Ÿ Ç Œ Æ',
    },
    {
        id: 'guillemets',
        lang: 'fr',
        kind: 'accents',
        label: 'Ponctuation française',
        text: '« À livre ouvert — l’édition illustrée. »  ‹  ›  ’  –  —  …  ¿  ¡',
    },
    {
        id: 'figures',
        lang: 'la',
        kind: 'accents',
        label: 'Chiffres',
        text: '0123456789  ¼ ½ ¾  1 234,56 €  1972–2026',
    },
    {
        id: 'body-fr',
        lang: 'fr',
        kind: 'body',
        label: 'Labeur',
        text: 'On ne compose pas un livre comme on compose un écran. L’œil français attend les capitales accentuées, l’espace fine devant le deux-points, les guillemets typographiques. Un Garamond de labeur n’est pas un Garamond de titrage : la graisse change, l’approche aussi, et l’italique porte encore la plume.',
    },
];

export const WATERFALL = [12, 14, 16, 18, 21, 24, 36, 48, 72, 120];
