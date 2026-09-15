import { FACES, type Face, type VoxClass } from './library';
import { FACE_FILES } from './font-files';
import { referenceBuffer, referenceFace } from '../lib/reference-fonts';

export type PairLayerId = 'voix' | 'xheight' | 'pieges';

export const PAIR_LAYERS: { id: PairLayerId; title: string; termEn: string }[] = [
    { id: 'voix', title: 'Voix', termEn: 'Voices' },
    { id: 'xheight', title: 'Hauteur d’x', termEn: 'x-height' },
    { id: 'pieges', title: 'Pièges', termEn: 'Traps' },
];

const SERIF: VoxClass[] = ['humane', 'garalde', 'reale', 'didone', 'mecane'];

export function defaultPartnerId(face: Face): string {
    if (SERIF.includes(face.vox) || face.vox === 'mono') return 'helvetica';
    return 'garamond';
}

export function sameFontFile(a: string, b: string): boolean {
    return (referenceBuffer(a) ?? FACE_FILES[a]) === (referenceBuffer(b) ?? FACE_FILES[b]);
}

export const PAIR_SUGGEST = [
    'helvetica',
    'franklin',
    'futura',
    'didot',
    'courier',
    'garamond',
    'gill',
] as const;

export type PairTrap = {
    id: string;
    title: string;
    titreId: string;
    labeurId: string;
    labeurPx?: number;
    verdict: string;
};

export const PAIR_TRAPS: PairTrap[] = [
    {
        id: 'fichier',
        title: 'Même fichier',
        titreId: 'gill',
        labeurId: 'frutiger',
        verdict:
            'Gill Sans et Frutiger du cours chargent le même Source Sans 3. Deux noms, une fonte. Ce n’est pas un font pairing.',
    },
    {
        id: 'cousins',
        title: 'Même couleur',
        titreId: 'garamond',
        labeurId: 'baskerville',
        verdict:
            'Garalde et réale, deux romains de labeur. Ils se marchent sur les serifs. Il manque un contraste de structure.',
    },
    {
        id: 'corps',
        title: 'Didot de labeur',
        titreId: 'helvetica',
        labeurId: 'didot',
        labeurPx: 11,
        verdict:
            'Didot au corps 11. Les serifs filiformes disparaissent. Un titrage n’est pas un labeur — salle 09, et la notice de la face.',
    },
];

export function faceById(id: string): Face {
    return referenceFace(FACES.find(f => f.id === id) ?? FACES[0]);
}
