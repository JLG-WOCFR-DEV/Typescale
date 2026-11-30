import type { Face, VoxClass } from './library';

export type TdStep = {
    char: string;
    why: string;
};

export type TdOrdre = {
    /** Dans cet ordre. Les quatre premiers = onglet Référence. */
    start: TdStep[];
    /** Ce qu’on clone ensuite, sans redessiner. */
    derive: string;
    word: string;
    wordNote: string;
};

const N_O: TdStep[] = [
    { char: 'n', why: 'Aste, épaule, approches des minuscules.' },
    { char: 'o', why: 'Ronde, overshoot, axe et contraste.' },
];

function ordre(extra: TdStep[], derive: string, word: string, wordNote: string): TdOrdre {
    return { start: [...N_O, ...extra], derive, word, wordNote };
}

/** Par face. Si une face manque, on tombe sur la classe Vox. */
export const TD_ORDRE: Record<string, TdOrdre> = {
    garamond: {
        start: [
            { char: 'n', why: 'Aste et épaule : le rythme du romain.' },
            { char: 'o', why: 'Axe encore oblique, overshoot du contrepoinçon.' },
            { char: 'a', why: 'Le a garalde — pas un a de grotesque.' },
            { char: 'e', why: 'Barre, œil : c’est là que Garamond se reconnaît.' },
        ],
        derive: 'h u m depuis n. b d p q depuis o. Puis g binoculaire, Q à queue.',
        word: 'œil-de-bœuf',
        wordNote: 'œ, e, f, b : l’œil garalde et les fusions de fût.',
    },
    jenson: {
        start: [
            { char: 'e', why: 'Barre oblique — la signature de l’humane.' },
            { char: 'n', why: 'Aste encore proche de la plume.' },
            { char: 'o', why: 'Axe incliné, peu de contraste.' },
            { char: 'a', why: 'Le a vénitien, pas encore garalde.' },
        ],
        derive: 'h u depuis n. b d depuis o. Le g vient après l’e.',
        word: 'Venise',
        wordNote: 'V, e, n, i : Jenson à Venise en 1470, distinct de l’italique aldine de Griffo.',
    },
    baskerville: {
        start: [
            { char: 'n', why: 'Aste plus verticale qu’une garalde.' },
            { char: 'o', why: 'Contraste qui monte, overshoot net.' },
            { char: 'H', why: 'Capitale : empattements encore un peu irrationnels.' },
            { char: 'Q', why: 'La queue — Baskerville s’y montre.' },
        ],
        derive: 'O depuis o. I depuis H. Puis g, J.',
        word: 'Virgile',
        wordNote: 'Il a imprimé Virgile. V, g, e : contraste et queue.',
    },
    times: {
        start: [
            { char: 'n', why: 'Aste étroite : économie de papier.' },
            { char: 'o', why: 'Ronde comprimée, pas un cercle.' },
            { char: 'a', why: 'Le a compact, conçu pour le texte courant.' },
            { char: 't', why: 'Traverse courte, chasse serrée.' },
        ],
        derive: 'h u m depuis n. Puis f, r — les étroits.',
        word: 'titraille',
        wordNote: 't, a, i, l : une réale de journal, pas un Garamond.',
    },
    didot: {
        start: [
            { char: 'o', why: 'Contraste extrême : gras vertical, filet horizontal.' },
            { char: 'H', why: 'Serifs filiformes. Si ça casse au Bold, on a trop aminci.' },
            { char: 'n', why: 'Aste et épaule au régime didone.' },
            { char: 'Q', why: 'Queue du Q, à observer dans les grands corps.' },
        ],
        derive: 'O depuis o. I depuis H. Éviter le corps 9.',
        word: 'Odalisque',
        wordNote: 'O, d, a, q : filets et queues. Détails à observer dans les grands corps.',
    },
    slab: {
        start: [
            { char: 'H', why: 'Tablettes d’abord : l’égyptienne est une capitale d’affiche.' },
            { char: 'n', why: 'Même tablette en minuscule, aste industrielle.' },
            { char: 'E', why: 'Trois tablettes, chasse d’affiche.' },
            { char: 'o', why: 'Ronde à empattements — pas un o de livre.' },
        ],
        derive: 'I L T depuis H. m depuis n. Puis les chiffres d’enseigne.',
        word: 'WRESTLING',
        wordNote: 'W, E, S, T : tablettes en collision. C’est de l’affiche.',
    },
    franklin: {
        start: [
            { char: 'g', why: 'Encore maladroit — c’est ça, une grotesque.' },
            { char: 'n', why: 'Aste irrégulière, pas le tube d’Helvetica.' },
            { char: 'R', why: 'Jambe plus droite que Haas. XIXe, pas 1957.' },
            { char: 'a', why: 'Deux étages, plus ouvert qu’un a néo.' },
        ],
        derive: 'h u m depuis n. G ensuite. On n’égalise pas : l’irrégularité est le style.',
        word: 'FRANKLIN',
        wordNote: 'F, R, N, K : Benton 1902, pas Miedinger 1957.',
    },
    futura: {
        start: [
            { char: 'o', why: 'Le cercle. Tout le reste s’y mesure.' },
            { char: 'n', why: 'Aste + arche : géométrie, pas plume.' },
            { char: 'a', why: 'Renner a corrigé le a trop conceptuel. On le tient.' },
            { char: 'A', why: 'Triangle. Futura se juge en capitales.' },
        ],
        derive: 'b d p q = o + aste. O = o. M W depuis A.',
        word: 'SELENE',
        wordNote: 'S, E, L, N : Lune, NASA, capitales. Pas de ductus.',
    },
    helvetica: {
        start: [
            { char: 'n', why: 'Terminaisons horizontales, rythme régulier.' },
            { char: 'o', why: 'Ronde fermée, presque un tube.' },
            { char: 'a', why: 'a fermé — c’est Helvetica, pas Frutiger.' },
            { char: 'R', why: 'Jambe courbe. Le R trahit une néo-grotesque.' },
        ],
        derive: 'h u m depuis n. G, s ensuite (ouvertures étroites).',
        word: 'GROTESK',
        wordNote: 'G, R, S, K : Haas, pas Akzidenz. Neutralité contestable.',
    },
    gill: {
        start: [
            { char: 'n', why: 'Aste humaniste, pas un tube.' },
            { char: 'R', why: 'Jambe calligraphiée — Gill avant Frutiger.' },
            { char: 'g', why: 'Binoculaire. Si on le rate, ce n’est plus Gill.' },
            { char: 'a', why: 'a ouvert, cousin de la plume.' },
        ],
        derive: 'o après n. Q depuis O. Puis le J.',
        word: 'HUMANISTE',
        wordNote: 'H, U, M, A, n : Gill Sans, proche de Johnston sans être le caractère du métro.',
    },
    frutiger: {
        start: [
            { char: 'a', why: 'Ouverture large — anti-Helvetica.' },
            { char: 'n', why: 'Aste claire, lisible en mouvement.' },
            { char: 'l', why: 'Doit se distinguer du I et du 1.' },
            { char: 'I', why: 'Capitale bâton. Si l = I, Roissy est illisible.' },
        ],
        derive: 'o, e (ouvertures). Puis 1 et l ensemble.',
        word: 'Roissy',
        wordNote: 'R, o, i, s, y : un aéroport, pas une affiche suisse.',
    },
    courier: {
        start: [
            { char: 'i', why: 'La plus étroite. La chasse fixe se voit ici.' },
            { char: 'n', why: 'Aste + empattements de machine.' },
            { char: 'm', why: 'La plus large forcée dans le même cran.' },
            { char: 'M', why: 'Capitale : même chasse que i. Collision assumée.' },
        ],
        derive: 'Rien à crénier. Tous les glyphes = chasse de n.',
        word: 'TELETYPE',
        wordNote: 'T, E, L, Y : même chasse pour chaque caractère.',
    },
    inter: {
        start: [
            { char: 'n', why: 'Aste, épaule et rythme des minuscules.' },
            { char: 'o', why: 'Ronde et dépassement optique.' },
            { char: 'a', why: 'Hauteur d’x et proportions pour l’écran.' },
            { char: 'e', why: 'Barre et ouverture du contrepoinçon.' },
        ],
        derive: 'Comparer h u m avec n, puis b d p q avec o.',
        word: 'Interface',
        wordNote: 'Interface : observer le rythme, les ouvertures et la hauteur d’x.',
    },
    fraunces: {
        start: [
            { char: 'a', why: 'Wonky oldstyle : le a mène l’axe optique.' },
            { char: 'g', why: 'g à deux étages, aux formes accentuées pour le titrage.' },
            { char: 'n', why: 'Aste encore réelle, pour caler les approches.' },
            { char: 'Q', why: 'Queue. Fraunces se juge au titrage.' },
        ],
        derive: 'o pour l’overshoot. Puis opsz : le même n, plus gras en petit.',
        word: 'FLOUNCE',
        wordNote: 'F, L, O, U, C, E : volant, pas Hamburgevons.',
    },
};

const VOX_FALLBACK: Partial<Record<VoxClass, TdOrdre>> = {
    humane: TD_ORDRE.jenson,
    garalde: TD_ORDRE.garamond,
    reale: TD_ORDRE.baskerville,
    didone: TD_ORDRE.didot,
    mecane: TD_ORDRE.slab,
    'lineale-grotesque': TD_ORDRE.franklin,
    'lineale-geometric': TD_ORDRE.futura,
    'lineale-neo': TD_ORDRE.helvetica,
    'lineale-humanist': TD_ORDRE.frutiger,
    mono: TD_ORDRE.courier,
};

const DEFAULT: TdOrdre = ordre(
    [
        { char: 'H', why: 'Capitale : aste et empattements.' },
        { char: 'a', why: 'Le caractère qui porte la famille.' },
    ],
    'h u m depuis n. b d p q depuis o.',
    'Hamburgevons',
    'Mot de contrôle, faute de famille.'
);

export function ordreFor(face: Face): TdOrdre {
    return TD_ORDRE[face.id] ?? VOX_FALLBACK[face.vox] ?? DEFAULT;
}

export function startChars(face: Face): string[] {
    return ordreFor(face).start.map(s => s.char);
}

/** A longer fallback would not fit on one line of the proof. */
const PROOF_FALLBACK_LENGTH = 14;

/** Mot de preuve si les lettres y sont ; sinon les lettres déjà dessinées, références d’abord. */
export function proofWord(ordre: TdOrdre, available: Iterable<string>): string {
    const have = new Set(available);
    const ok =
        have.size > 0 && [...ordre.word].every(c => /[\s\-\u2013\u2014’'·]/.test(c) || have.has(c));
    if (ok) return ordre.word;
    const hit = ordre.start.flatMap(s => (have.has(s.char) ? [s.char] : []));
    // Letters drawn outside the reference set still deserve to be seen in the proof.
    const others = [...have].filter(c => c.trim() && c !== '.notdef' && !hit.includes(c));
    return (
        [...hit, ...others].slice(0, PROOF_FALLBACK_LENGTH).join('') ||
        ordre.start.map(s => s.char).join('')
    );
}
