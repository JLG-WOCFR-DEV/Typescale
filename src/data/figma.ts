export type FigmaLayerId = 'cadran' | 'calques' | 'exporter';

export const FIGMA_LAYERS: {
    id: FigmaLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'cadran', title: 'Cadratin', termEn: 'Em square' },
    { id: 'calques', title: 'Calques', termEn: 'Regular / Bold' },
    { id: 'exporter', title: 'Kit TD', termEn: 'Workshop pack' },
];
