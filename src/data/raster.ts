export type RasterLayerId = 'pixels' | 'hinting' | 'opsz';

export const RASTER_LAYERS: { id: RasterLayerId; title: string; termEn: string }[] = [
    { id: 'pixels', title: 'Pixels', termEn: 'Aliasing' },
    { id: 'hinting', title: 'Hinting', termEn: 'Hinting' },
    { id: 'opsz', title: 'opsz', termEn: 'Optical size' },
];

export const RASTER_PX = [11, 14, 21] as const;

export const RASTER_GLYPHS = ['n', 'o', 'a'] as const;

export const PAPER = '#e6e3db';
export const INK = '#12110e';
export const PAPER_RGB = [230, 227, 219] as [number, number, number];
export const INK_RGB = [18, 17, 14] as [number, number, number];
