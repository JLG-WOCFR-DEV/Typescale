import type { Face } from './library';

export type ItaliqueLayerId = 'paire' | 'penche' | 'reference';

export const ITALIQUE_LAYERS: {
    id: ItaliqueLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'paire', title: 'Paire', termEn: 'Roman / italic' },
    { id: 'penche', title: 'Penché', termEn: 'Slanted roman' },
    { id: 'reference', title: 'Référence', termEn: 'Start' },
];

export type ItalicKind = 'chancery' | 'italic' | 'oblique' | 'none';

export type ItaliqueEntry = {
    kind: ItalicKind;
    /** Lettres où l’italique se juge — dans l’ordre. */
    start: { char: string; why: string }[];
    word: string;
    wordNote: string;
    honesty: string;
};

const CHANCERY_AEFG = {
    start: [
        { char: 'a', why: 'Souvent une autre construction (une histoire).' },
        { char: 'e', why: 'Œil et sortie de plume.' },
        { char: 'f', why: 'Descendante — le romain n’en a pas.' },
        { char: 'g', why: 'Binoculaire ou simple, mais autre dessin.' },
    ],
};

export const ITALIQUE: Record<string, ItaliqueEntry> = {
    garamond: {
        kind: 'chancery',
        ...CHANCERY_AEFG,
        word: 'féerie',
        wordNote: 'f, e, r : entrées et sorties de plume, pas un Garamond penché.',
        honesty: 'EB Garamond italic suit le spécimen. Ce n’est pas l’italique Adobe Garamond.',
    },
    jenson: {
        kind: 'chancery',
        start: [
            { char: 'e', why: 'Barre encore proche de la chancellerie.' },
            { char: 'a', why: 'Autre a que le romain vénitien.' },
            { char: 'f', why: 'La hampe qui descend.' },
            { char: 'n', why: 'Départ et arrivée, pas un n incliné.' },
        ],
        word: 'aldine',
        wordNote: 'Griffo grave pour Alde une italique destinée aux petits formats, 1501.',
        honesty:
            'Cormorant Italic est conçu pour le titrage et diffère de l’italique historique de Griffo.',
    },
    baskerville: {
        kind: 'chancery',
        ...CHANCERY_AEFG,
        word: 'Virgile',
        wordNote: 'V, g, e : l’italique de Baskerville, plus droite que Garamond.',
        honesty: 'Libre Baskerville italic est plus large que Monotype.',
    },
    times: {
        kind: 'chancery',
        start: [
            { char: 'a', why: 'Italique de texte courant, compacte.' },
            { char: 'f', why: 'Descendante courte, chasse de journal.' },
            { char: 'e', why: 'Œil étroit.' },
            { char: 'n', why: 'Rythme serré.' },
        ],
        word: 'titraille',
        wordNote: 'Même mot qu’en romain : on juge le changement de dessin.',
        honesty: 'Source Serif italic n’a pas la chasse de Times.',
    },
    didot: {
        kind: 'chancery',
        start: [
            { char: 'a', why: 'Plus cursive que le romain impérial.' },
            { char: 'f', why: 'Filet et descendante.' },
            { char: 'e', why: 'Contraste didone, autre construction.' },
            { char: 'Q', why: 'Queue : le titrage italique.' },
        ],
        word: 'Odalisque',
        wordNote: 'O, d, a : filets. Détails à observer dans les grands corps.',
        honesty: 'Bodoni Moda italic est un Bodoni d’écran, pas un Didot parisien.',
    },
    slab: {
        kind: 'none',
        start: [
            { char: 'H', why: 'L’égyptienne d’affiche n’avait pas d’italique.' },
            { char: 'n', why: 'On ne penche pas une tablette pour inventer une écriture.' },
            { char: 'E', why: 'Trois tablettes. Un oblique serait un mensonge.' },
            { char: 'o', why: 'Ronde d’enseigne.' },
        ],
        word: 'WRESTLING',
        wordNote: 'Pas d’italique dans le fichier. L’affiche crie en romain.',
        honesty: 'Roboto Slab n’embarque pas d’italique. On ne fabrique pas un faux penché.',
    },
    franklin: {
        kind: 'oblique',
        start: [
            { char: 'g', why: 'Le g grotesque, juste incliné.' },
            { char: 'a', why: 'Rarement une autre construction.' },
            { char: 'n', why: 'Aste cisaillée, pas une entrée de plume.' },
            { char: 'R', why: 'Jambe encore XIXe, penchée.' },
        ],
        word: 'FRANKLIN',
        wordNote:
            'Les premières grotesques livraient un oblique. Une italique vraie vient plus tard.',
        honesty: 'Libre Franklin italic n’est pas Franklin Gothic italic.',
    },
    futura: {
        kind: 'oblique',
        start: [
            { char: 'o', why: 'Le cercle reste un cercle — ou un ovale penché.' },
            { char: 'a', why: 'Géométrique. Rarement une chancellerie.' },
            { char: 'n', why: 'Arche inclinée, pas une entrée de plume.' },
            { char: 'A', why: 'Triangle. Un oblique, pas une italique Alde.' },
        ],
        word: 'SELENE',
        wordNote:
            'Jost « italic » est un oblique. Renner a fini par graver une vraie italique — ce n’est pas ce fichier.',
        honesty: 'Jost italic ≠ Futura italic (Neufville).',
    },
    helvetica: {
        kind: 'italic',
        start: [
            { char: 'a', why: 'Comparez le a droit et le a italique d’Inter.' },
            { char: 'n', why: 'Terminaisons encore horizontales, juste inclinées.' },
            { char: 'R', why: 'La jambe courbe, penchée — toujours une néo-grotesque.' },
            { char: 'o', why: 'Tube incliné.' },
        ],
        word: 'GROTESK',
        wordNote:
            'Linotype nomme sa coupe Helvetica Pro Oblique. La comparaison utilise par défaut Inter Italic.',
        honesty: 'Comparez le dessin des terminaisons avec celui du romain incliné.',
    },
    gill: {
        kind: 'chancery',
        start: [
            { char: 'a', why: 'Humaniste, entrée de plume.' },
            { char: 'g', why: 'Binoculaire italique — Gill s’y juge.' },
            { char: 'f', why: 'Descendante.' },
            { char: 'R', why: 'Jambe encore calligraphiée.' },
        ],
        word: 'HUMANISTE',
        wordNote:
            'Gill Sans est proche de Johnston, mais Johnston est le caractère du métro londonien.',
        honesty: 'Source Sans italic sert les deux humanistes du cours. Ce n’est pas Gill.',
    },
    frutiger: {
        kind: 'chancery',
        start: [
            { char: 'a', why: 'Ouverture : même programme qu’en romain.' },
            { char: 'e', why: 'Lisible en mouvement, même penchée.' },
            { char: 'n', why: 'Aste claire.' },
            { char: 'l', why: 'Doit encore se distinguer du I.' },
        ],
        word: 'Roissy',
        wordNote: 'Un aéroport a besoin d’une italique lisible, pas d’une chancellerie de luxe.',
        honesty: 'Source Sans italic n’est pas Frutiger italic.',
    },
    courier: {
        kind: 'italic',
        start: [
            { char: 'i', why: 'Comparez le pied du i dans les deux dessins.' },
            { char: 'n', why: 'Suivez la sortie du n italique.' },
            { char: 'm', why: 'Le m conserve la chasse du i.' },
            { char: 'f', why: 'Le f italique descend sous la ligne de base.' },
        ],
        word: 'film',
        wordNote: 'Sélectionnez le f et comparez son pied en romain et en italique.',
        honesty: 'Courier Prime possède une italique dessinée à chasse fixe.',
    },
    inter: {
        kind: 'italic',
        start: [
            { char: 'a', why: 'Comparer la construction du a romain et italique.' },
            { char: 'n', why: 'Observer l’épaule et les terminaisons.' },
            { char: 'R', why: 'Comparer la jambe de la capitale.' },
            { char: 'o', why: 'Observer la courbe et son inclinaison.' },
        ],
        word: 'Interface',
        wordNote: 'Comparer les coupes Inter avec le romain incliné simulé.',
        honesty: 'Le fichier Inter Italic est chargé directement.',
    },
    fraunces: {
        kind: 'chancery',
        start: [
            { char: 'a', why: 'Italique aux formes irrégulières, destinée aux grands corps.' },
            { char: 'g', why: 'Binoculaire exubérant.' },
            { char: 'f', why: 'Descendante.' },
            { char: 'n', why: 'Pour caler les approches.' },
        ],
        word: 'FLOUNCE',
        wordNote: 'Volant italique. Pas un romain cisaillé.',
        honesty: 'La coupe Fraunces Italic affichée ici est statique.',
    },
};

const FALLBACK: ItaliqueEntry = {
    kind: 'chancery',
    ...CHANCERY_AEFG,
    word: 'chancellerie',
    wordNote: 'L’italique naît à la chancellerie, pas d’un cisaillement.',
    honesty: 'Italique du substitut, pas de la face du cours.',
};

export function italiqueFor(face: Face): ItaliqueEntry {
    return ITALIQUE[face.id] ?? FALLBACK;
}

/** Cisaillement pédagogique, ~12°, axe Y. */
export const SLANT_TAN = Math.tan((-12 * Math.PI) / 180);
