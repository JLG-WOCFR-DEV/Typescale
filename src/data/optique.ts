export type OptiqueLayerId = 'zoom' | 'paire' | 'approche';

export const OPTIQUE_LAYERS: {
    id: OptiqueLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'zoom', title: 'Zoom', termEn: 'Scale' },
    { id: 'paire', title: 'Paire', termEn: 'opsz' },
    { id: 'approche', title: 'nnnn', termEn: 'Spacing' },
];

export const FRAUNCES_VAR = '"Fraunces Variable", Fraunces, Georgia, serif';
