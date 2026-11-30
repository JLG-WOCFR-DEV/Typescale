export type EspaceLayerId = 'approche' | 'crenage' | 'interligne';

export const ESPACE_LAYERS: {
    id: EspaceLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'approche', title: 'Approche', termEn: 'Sidebearings' },
    { id: 'crenage', title: 'Crénage', termEn: 'Kerning' },
    { id: 'interligne', title: 'Interlignage', termEn: 'Leading' },
];

export const ESPACE_WORDS = ['Renard vif', 'Quick fox', 'nnnn', 'AV', 'To'] as const;

export const ESPACE_PAIRS = ['AV', 'To', 'We', 'VA', 'AT'] as const;
