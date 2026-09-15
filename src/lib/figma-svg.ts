import type { PathCommand } from 'fontkit';
import type { GlyphOutline, OutlineMetrics } from './font-outline';

/** TrueType Q → cubique C (ce que Figma parlera). */
export function cubicPath(commands: PathCommand[]): string {
    let d = '';
    let cx = 0;
    let cy = 0;
    for (const c of commands) {
        const a = c.args;
        switch (c.command) {
            case 'moveTo':
                d += `M${fmt(a[0])} ${fmt(a[1])}`;
                cx = a[0];
                cy = a[1];
                break;
            case 'lineTo':
                d += `L${fmt(a[0])} ${fmt(a[1])}`;
                cx = a[0];
                cy = a[1];
                break;
            case 'quadraticCurveTo': {
                const qx = a[0];
                const qy = a[1];
                const x = a[2];
                const y = a[3];
                const c1x = cx + ((qx - cx) * 2) / 3;
                const c1y = cy + ((qy - cy) * 2) / 3;
                const c2x = x + ((qx - x) * 2) / 3;
                const c2y = y + ((qy - y) * 2) / 3;
                d += `C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(x)} ${fmt(y)}`;
                cx = x;
                cy = y;
                break;
            }
            case 'bezierCurveTo':
                d += `C${a.map(fmt).join(' ')}`;
                cx = a[4];
                cy = a[5];
                break;
            case 'closePath':
                d += 'Z';
                break;
        }
    }
    return d;
}

export type CadranRecipe = {
    upm: number;
    ascent: number;
    descent: number;
    cap: number;
    xHeight: number;
    lineGap: number;
    advance: number;
    leftBearing: number;
    rightBearing: number;
    body: number;
    baselineY: number;
};

export function cadranRecipe(metrics: OutlineMetrics, glyph: GlyphOutline): CadranRecipe {
    const body = metrics.ascent - metrics.descent;
    return {
        upm: metrics.unitsPerEm,
        ascent: metrics.ascent,
        descent: metrics.descent,
        cap: metrics.capHeight,
        xHeight: metrics.xHeight,
        lineGap: metrics.lineGap,
        advance: glyph.advanceWidth,
        leftBearing: glyph.leftBearing,
        rightBearing: glyph.rightBearing,
        body,
        baselineY: metrics.ascent,
    };
}

function fmt(n: number): string {
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
