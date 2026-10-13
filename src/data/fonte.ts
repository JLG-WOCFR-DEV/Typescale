export type FonteLayerId = 'importer' | 'ufo' | 'compile';

export const FONTE_LAYERS: {
    id: FonteLayerId;
    title: string;
    termEn: string;
}[] = [
    { id: 'importer', title: 'Importer', termEn: 'Import' },
    { id: 'ufo', title: 'UFO', termEn: 'Source' },
    { id: 'compile', title: 'Compile', termEn: 'OTF' },
];
