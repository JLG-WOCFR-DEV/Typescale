export type ApprocheLayerId = 'n' | 'preuve' | 'capitale';

export const APPROCHE_LAYERS: {
    id: ApprocheLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'n', title: 'n', termEn: 'Control' },
    { id: 'preuve', title: 'nonon', termEn: 'Proof' },
    { id: 'capitale', title: 'H', termEn: 'Caps' },
];

export const APPROCHE_WORDS: Record<ApprocheLayerId, readonly string[]> = {
    n: ['nnnn', 'oooo'],
    preuve: ['nonon', 'ono'],
    capitale: ['HHHH', 'HOHO', 'OOOO'],
};

/** Lettre qui porte l’unité : aste d’abord, sinon la première. */
export function controlChar(word: string): string {
    if (word.includes('n')) return 'n';
    if (word.includes('H')) return 'H';
    return word[0] ?? 'n';
}
