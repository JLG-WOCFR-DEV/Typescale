import type { Face, VoxClass } from './library';
import { referenceFace } from '../lib/reference-fonts';
import { FACES } from './library';

export type VoxEntry = {
    id: VoxClass;
    period: string;
    cue: string;
    def: string;
    /** Face du cours qui l’illustre, si on en a une. */
    exampleId: string | null;
    missing?: string;
};

export const VOX_ENTRIES: VoxEntry[] = [
    {
        id: 'humane',
        period: 'Venise, 1470',
        cue: 'Axe de plume, e à barre oblique, peu de contraste.',
        def: 'Un des grands romains vénitiens des débuts. Jenson, 1470 : l’écriture encore visible dans le plomb.',
        exampleId: 'jenson',
    },
    {
        id: 'garalde',
        period: 'Paris / Venise, XVIe',
        cue: 'Axe oblique, contraste plus net, italique autonome.',
        def: 'Alde, Griffo, Garamond. L’outil de la langue française imprimée.',
        exampleId: 'garamond',
    },
    {
        id: 'reale',
        period: 'XVIIIe – XXe',
        cue: 'Axe qui se redresse, contraste accru, irrationnels encore vivants.',
        def: 'Baskerville et Times : deux exemples de réales utilisées pour le texte courant.',
        exampleId: 'baskerville',
    },
    {
        id: 'didone',
        period: 'Empire',
        cue: 'Axe vertical, empattements filiformes, fort contraste.',
        def: 'Didot et Bodoni sont souvent utilisés en titrage. Pour le texte courant, leur lisibilité dépend de la coupe et du corps optique.',
        exampleId: 'didot',
    },
    {
        id: 'mecane',
        period: '1815',
        cue: 'Empattements en tablette, construction industrielle.',
        def: 'L’égyptienne s’impose dans l’affiche. Figgins en montre une des premières fontes slab-serif de titrage connues.',
        exampleId: 'slab',
    },
    {
        id: 'lineale-grotesque',
        period: 'XIXe',
        cue: 'Sans empattement, g maladroit, irrégulière.',
        def: 'Akzidenz, Franklin. Les premières linéales, encore artisanales.',
        exampleId: 'franklin',
    },
    {
        id: 'lineale-neo',
        period: '1957',
        cue: 'Terminaisons horizontales, a fermé, rythme régulier.',
        def: 'Helvetica, Univers. La neutralité comme programme — contestable, et c’est le cours.',
        exampleId: 'helvetica',
    },
    {
        id: 'lineale-geometric',
        period: '1927',
        cue: 'Cercle, carré, triangle. Pas de ductus.',
        def: 'Futura. Un o qui n’hérite pas du calame.',
        exampleId: 'futura',
    },
    {
        id: 'lineale-humanist',
        period: '1928 – 1975',
        cue: 'Ouverture, g binoculaire ou R calligraphié, anti-grotesque.',
        def: 'Gill, puis Frutiger : lisible en mouvement, pas un Helvetica adouci.',
        exampleId: 'frutiger',
    },
    {
        id: 'incise',
        period: 'pierre → XXe',
        cue: 'Terminaisons évasées, comme taillées.',
        def: 'Trajan, Optima. L’incise n’est pas une linéale ni une garalde.',
        exampleId: null,
        missing:
            'Optima / Trajan : à fournir. Cinzel dans Écriture n’est pas une incise de texte courant.',
    },
    {
        id: 'scripte',
        period: 'chancellerie',
        cue: 'Lettres liées, pente d’écriture.',
        def: 'Les scriptes imitent la main liée. Ce n’est pas un romain penché.',
        exampleId: null,
        missing: 'Pas de scripte dans la bibliothèque du cours.',
    },
    {
        id: 'manuaire',
        period: 'main posée',
        cue: 'Dessin de lettrine, pas une cursive liée.',
        def: 'Manuaires : la main, mais lettre à lettre, comme une capitale ornée.',
        exampleId: null,
        missing: 'Pas de manuaire dans la bibliothèque du cours.',
    },
    {
        id: 'mono',
        period: '1855 / 1955',
        cue: 'Chasse unique, pas de crénage.',
        def: 'La machine impose la grille. Courier n’est pas une mécane à empattements libres.',
        exampleId: 'courier',
    },
];

export type DrillItem = {
    id: string;
    faceId: string;
    char: string;
    answer: VoxClass;
    choices: VoxClass[];
    trap?: string;
};

export const DRILL: DrillItem[] = [
    {
        id: 'garalde-a',
        faceId: 'garamond',
        char: 'a',
        answer: 'garalde',
        choices: ['humane', 'garalde', 'reale', 'didone'],
    },
    {
        id: 'didone-o',
        faceId: 'didot',
        char: 'o',
        answer: 'didone',
        choices: ['garalde', 'reale', 'didone', 'mecane'],
    },
    {
        id: 'geo-o',
        faceId: 'futura',
        char: 'o',
        answer: 'lineale-geometric',
        choices: ['lineale-geometric', 'lineale-neo', 'lineale-humanist', 'lineale-grotesque'],
        trap: 'On vise la classe, pas le nom commercial.',
    },
    {
        id: 'grot-g',
        faceId: 'franklin',
        char: 'g',
        answer: 'lineale-grotesque',
        choices: ['lineale-grotesque', 'lineale-neo', 'lineale-humanist', 'lineale-geometric'],
        trap: 'Le g encore maladroit : l’esprit du XIXe, pas Haas 1957.',
    },
    {
        id: 'neo-r',
        faceId: 'helvetica',
        char: 'R',
        answer: 'lineale-neo',
        choices: ['lineale-neo', 'lineale-humanist', 'lineale-geometric', 'incise'],
        trap: 'La jambe du R, déjà, trahit.',
    },
    {
        id: 'mono-m',
        faceId: 'courier',
        char: 'm',
        answer: 'mono',
        choices: ['mono', 'mecane', 'lineale-neo', 'garalde'],
    },
];

export function faceFor(id: string): Face | undefined {
    const face = FACES.find(f => f.id === id);
    return face ? referenceFace(face) : undefined;
}
