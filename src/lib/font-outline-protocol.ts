import type { FileSheet, GlyphOutline, OutlineMetrics } from './font-outline';

export const MAX_OUTLINE_CODEPOINTS = 4096;

export type OutlineSnapshot = {
    metrics: OutlineMetrics;
    sheet: FileSheet;
    glyphs: Record<string, GlyphOutline | null>;
    advances: Record<string, number>;
    present: Record<string, boolean>;
    kerning: Record<string, number>;
};

export type OutlineParseRequest = {
    kind: 'outline';
    id: number;
    buffer: ArrayBuffer;
};

export type OutlineParseResponse =
    | { kind: 'outline'; id: number; ok: true; snapshot: OutlineSnapshot }
    | { kind: 'outline'; id: number; ok: false; message: string };
