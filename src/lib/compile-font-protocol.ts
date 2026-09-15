import type { OutlineMetrics } from './font-outline';
import type { TdGlyph } from './td-outline';
import type { UfoStyle } from './ufo';

export type CompileFontRequest = {
    kind: 'compile';
    id: number;
    metrics: OutlineMetrics;
    style: UfoStyle;
    glyphs: TdGlyph[];
};

export type CompileFontResponse =
    | { kind: 'compile'; id: number; ok: true; buffer: ArrayBuffer }
    | { kind: 'compile'; id: number; ok: false; message: string };
