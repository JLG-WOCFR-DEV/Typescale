import type { OutlineMetrics } from './font-outline';
import type { KerningPairEntry } from './kerning';
import type { TdGlyph } from './td-outline';
import type { UfoStyle } from './ufo';

export type CompileFontRequest = {
    kind: 'compile';
    id: number;
    metrics: OutlineMetrics;
    style: UfoStyle;
    glyphs: TdGlyph[];
    kerning?: readonly KerningPairEntry[];
};

export type CompileFontResponse =
    | { kind: 'compile'; id: number; ok: true; buffer: ArrayBuffer }
    | { kind: 'compile'; id: number; ok: false; message: string };
