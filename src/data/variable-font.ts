export type VariableLayerId = 'masters' | 'axe' | 'fontmake';

export const VARIABLE_LAYERS: {
    id: VariableLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'masters', title: 'Masters', termEn: 'Masters' },
    { id: 'axe', title: 'Axe', termEn: 'Axis' },
    { id: 'fontmake', title: 'fontmake', termEn: 'Compile' },
];

export const VARIABLE_COPY = {
    title: 'Les fontes variables',
    masters:
        'On interpolera d’abord les lettres de référence de la famille. Le Bold est un second master compatible, pas un dessin indépendant : mêmes contours, ordre, types de points et composants correspondants.',
    axe: 'Le curseur parcourt une vraie fonte variable, compilée ici à partir de vos deux masters : un seul fichier, toutes les graisses de 400 à 700. Le mot de preuve change avec la famille. L’instance OTF, elle, fige une graisse.',
    fontmake:
        'Zip → Fontra Pak → vérifier que les lettres de référence interpolent → Export TTF. Windows et macOS installent le même fichier.',
    honesty:
        'Si Figma a ajouté des points sur le Bold, Fontra refusera l’axe. On corrige les calques, on réexporte atelier.json.',
    next: 'L’italique n’est pas ce romain penché. Salle 14.',
};

export const FONTMAKE_CMD =
    'fontmake -m Atelier.designspace -o variable --output-path Atelier-VF.ttf';
