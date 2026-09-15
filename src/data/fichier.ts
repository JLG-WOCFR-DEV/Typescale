export type FileLayerId = 'contours' | 'tables' | 'variable';

export const FILE_LAYERS: { id: FileLayerId; title: string; termEn: string }[] = [
    { id: 'contours', title: 'Contours', termEn: 'Outlines' },
    { id: 'tables', title: 'Tables', termEn: 'Tables' },
    { id: 'variable', title: 'Variable', termEn: 'Variable' },
];

export const FILE_GLYPHS = ['a', 'g', 'o', 'R', 'n'] as const;
