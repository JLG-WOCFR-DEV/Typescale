import type { CharSpec } from '../data/charset-fr';
import type { GlyphOutline, LoadedFace, OutlineMetrics } from './font-outline';

export type FigmaGrid = {
    unit: number;
    overshoot: number;
    body: number;
    advanceHint: number;
};

/** Pas de grille : 20 sur 1000, 32 sur 2048, 16 sur 1024. */
export function gridUnit(upm: number): number {
    if (upm % 16 === 0) return upm / 64;
    if (upm % 10 === 0) return upm / 50;
    return Math.max(8, Math.round(upm / 64));
}

/** Dépassement optique, ~1,2 % de l’UPM — o, O, et chiffres ronds. */
export function overshootOf(upm: number): number {
    return Math.round(upm * 0.012);
}

export function figmaGrid(metrics: OutlineMetrics): FigmaGrid {
    return {
        unit: gridUnit(metrics.unitsPerEm),
        overshoot: overshootOf(metrics.unitsPerEm),
        body: metrics.ascent - metrics.descent,
        advanceHint: Math.round(metrics.unitsPerEm * 0.5),
    };
}

export function emptyOutline(char: string, advance: number): GlyphOutline {
    return {
        char,
        d: '',
        commands: [],
        contours: [],
        advanceWidth: advance,
        bbox: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
        leftBearing: 0,
        rightBearing: advance,
    };
}

/** Cadran même si le substitut n’a pas le glyphe (espace, Ÿ…). */
export function resolveTemplateGlyph(face: LoadedFace, spec: CharSpec): GlyphOutline {
    if (face.hasGlyph(spec.char)) {
        const hit = face.glyph(spec.char);
        if (hit) return hit;
        const fromHmtx = face.advance(spec.char);
        if (fromHmtx > 0) return emptyOutline(spec.char, fromHmtx);
    }
    if (spec.base) {
        const base = face.glyph(spec.base);
        if (base) return emptyOutline(spec.char, base.advanceWidth);
        const baseAdv = face.advance(spec.base);
        if (baseAdv > 0) return emptyOutline(spec.char, baseAdv);
    }
    const em = spec.advanceEm ?? 0.5;
    return emptyOutline(spec.char, Math.round(face.metrics.unitsPerEm * em));
}
