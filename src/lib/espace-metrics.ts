import { inkGap, type OutlineMetrics, type ShapedGlyph, type ShapedRun } from './font-outline';

const LEADING_COLLISION_EPS = 0.001;
const PRESET_EPS = 0.008;
const EM_PLUS_EPS = 0.0005;

export function formatEm(n: number): string {
    const sign = n > EM_PLUS_EPS ? '+' : '';
    return `${sign}${n.toFixed(3).replace(/^-0\.000$/, '0.000')} em`;
}

export function formatUnits(n: number, upm: number): string {
    const sign = n > 0 ? '+' : '';
    return `${sign}${Math.round(n)} / ${upm} · ${formatEm(n / upm)}`;
}

export function almostEqual(a: number, b: number): boolean {
    return Math.abs(a - b) < PRESET_EPS;
}

export function bodyToEm(
    metrics: Pick<OutlineMetrics, 'ascent' | 'descent' | 'unitsPerEm'>
): number {
    return (metrics.ascent - metrics.descent) / metrics.unitsPerEm;
}

/** Collision d’interligne : le corps dépasse l’interligne choisi. */
export function leadingCollides(
    lineEm: number,
    metrics: Pick<OutlineMetrics, 'ascent' | 'descent' | 'unitsPerEm'>
): boolean {
    return lineEm + LEADING_COLLISION_EPS < bodyToEm(metrics);
}

export function effectiveLeading(lineEm: number, metric: number): number {
    return lineEm || metric;
}

export function pairSpacing(
    raw: ShapedRun,
    kerned: ShapedRun
): { pairDelta: number; gapRaw: number | null; gapKern: number | null } {
    return {
        pairDelta: kerned.width - raw.width,
        gapRaw: raw.glyphs.length >= 2 ? inkGap(raw.glyphs[0], raw.glyphs[1]) : null,
        gapKern: kerned.glyphs.length >= 2 ? inkGap(kerned.glyphs[0], kerned.glyphs[1]) : null,
    };
}

export type GlyphSidebands = {
    height: number;
    leftW: number;
    rightW: number;
    overL: number;
    overR: number;
    hitX: number;
    hitWidth: number;
};

export function glyphSidebands(
    outline: { bbox: { minX: number; maxX: number }; rightBearing: number } | null,
    advance: number,
    metrics: Pick<OutlineMetrics, 'ascent' | 'descent'>
): GlyphSidebands {
    const height = metrics.ascent - metrics.descent;
    const leftW = outline ? Math.max(0, outline.bbox.minX) : 0;
    const rightW = outline ? Math.max(0, outline.rightBearing) : 0;
    const overL = outline ? Math.max(0, -outline.bbox.minX) : 0;
    const overR = outline ? Math.max(0, -outline.rightBearing) : 0;
    const hitX = Math.min(0, outline?.bbox.minX ?? 0);
    const hitWidth = Math.max(advance, (outline?.bbox.maxX ?? 0) - hitX, 1);
    return { height, leftW, rightW, overL, overR, hitX, hitWidth };
}

export function runViewBox(
    runWidth: number,
    metrics: Pick<OutlineMetrics, 'ascent' | 'descent'>
): string {
    const pad = 80;
    const top = metrics.ascent + pad * 0.4;
    const bottom = metrics.descent - pad * 0.35;
    const left = -pad * 0.3;
    const right = runWidth + pad * 0.4;
    return `${left} ${-top} ${right - left} ${top - bottom}`;
}

export function kernViewBox(
    rawWidth: number,
    kernedWidth: number,
    metrics: Pick<OutlineMetrics, 'ascent' | 'descent'>
): string {
    const width = Math.max(rawWidth, kernedWidth);
    const pad = 80;
    const top = metrics.ascent + pad * 0.35;
    const bottom = metrics.descent - pad * 0.3;
    return `${-pad * 0.25} ${-top} ${width + pad * 0.7} ${top - bottom}`;
}

export function kernShift(
    raw: ShapedRun,
    kerned: ShapedRun,
    showKern: boolean
): {
    first: ShapedGlyph | undefined;
    ghost: ShapedGlyph | undefined;
    live: ShapedGlyph | undefined;
    delta: number;
    showDelta: boolean;
} {
    const first = raw.glyphs[0];
    const ghost = raw.glyphs[1];
    const live = showKern ? kerned.glyphs[1] : raw.glyphs[1];
    const delta = (live?.x ?? 0) - (ghost?.x ?? 0);
    return {
        first,
        ghost,
        live,
        delta,
        showDelta: showKern && !!ghost && !!live && Math.abs(delta) > 1,
    };
}

export const LEADING_PROOF_PX = 22;

export function leadingLinePx(lineEm: number, fontPx = LEADING_PROOF_PX): number {
    return lineEm * fontPx;
}
