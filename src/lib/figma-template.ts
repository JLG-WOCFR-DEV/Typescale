import type { GlyphOutline, OutlineMetrics } from './font-outline';
import { cadranRecipe, cubicPath } from './figma-svg';
import { figmaGrid } from './figma-grid';

function fmt(n: number): string {
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function gridLines(w: number, h: number, unit: number, color: string): string {
    const verts: string[] = [];
    const hors: string[] = [];
    for (let x = unit; x < w; x += unit) {
        verts.push(
            `<line x1="${fmt(x)}" x2="${fmt(x)}" y1="0" y2="${fmt(h)}" stroke="${color}" stroke-opacity="0.07" stroke-width="1"/>`
        );
    }
    for (let y = unit; y < h; y += unit) {
        hors.push(
            `<line x1="0" x2="${fmt(w)}" y1="${fmt(y)}" y2="${fmt(y)}" stroke="${color}" stroke-opacity="0.07" stroke-width="1"/>`
        );
    }
    return `${verts.join('\n  ')}\n  ${hors.join('\n  ')}`;
}

/** Cadratin Figma : frame = chasse × corps, grille UPM, Regular / Bold. */
export function templateSvg(
    metrics: OutlineMetrics,
    glyph: GlyphOutline,
    opts: { family: string; char: string }
): string {
    const r = cadranRecipe(metrics, glyph);
    const grid = figmaGrid(metrics);
    const w = r.advance;
    const h = r.body;
    const ink = '#12110e';
    const proof = '#c41e3a';
    const paper = '#e6e3db';
    const y = (fontY: number) => r.baselineY - fontY;
    const d = glyph.d ? cubicPath(glyph.commands) : '';
    const os = grid.overshoot;

    const metricsLines = [
        { y: y(metrics.ascent), label: 'ascendantes', ink: proof, op: '0.35' },
        { y: y(metrics.capHeight), label: 'capitales', ink: proof, op: '0.35' },
        { y: y(metrics.xHeight), label: 'hauteur d’x', ink: proof, op: '0.35' },
        { y: y(0), label: 'ligne de base', ink, op: '0.55' },
        { y: y(metrics.descent), label: 'descendantes', ink: proof, op: '0.35' },
    ];
    const overshootLines = [
        { y: y(metrics.capHeight + os), label: 'overshoot cap' },
        { y: y(metrics.xHeight + os), label: 'overshoot x' },
        { y: y(-os), label: 'overshoot base' },
    ];

    const guides = metricsLines
        .map(
            ln =>
                `<line data-name="${ln.label}" x1="0" x2="${fmt(w)}" y1="${fmt(ln.y)}" y2="${fmt(ln.y)}" stroke="${ln.ink}" stroke-opacity="${ln.op}" stroke-width="1"/>`
        )
        .join('\n  ');
    const overshoots = overshootLines
        .map(
            ln =>
                `<line data-name="${ln.label}" x1="0" x2="${fmt(w)}" y1="${fmt(ln.y)}" y2="${fmt(ln.y)}" stroke="${proof}" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="4 6"/>`
        )
        .join('\n  ');

    const ghost = d
        ? `<g id="_fantome" data-name="_fantome" transform="translate(0 ${r.baselineY}) scale(1,-1)">
    <path d="${d}" fill="${ink}" fill-opacity="0.12"/>
  </g>`
        : `<g id="_fantome" data-name="_fantome"></g>`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" id="${opts.char}" data-atelier-char="${opts.char}" data-advance="${fmt(w)}" data-unit="${grid.unit}" data-overshoot="${os}" viewBox="0 0 ${fmt(w)} ${fmt(h)}" width="${fmt(w)}" height="${fmt(h)}" overflow="visible" style="background:${paper}">
  <!-- Template Atelier · ${opts.family} « ${opts.char} »
       Frame = chasse × corps · 1 u = 1 px · grille ${grid.unit}
       Calques : _guides (verrouiller) · Regular · Bold
       Bold = les mêmes points, astes plus larges. -->
  <g id="_guides" data-name="_guides">
    <rect x="0" y="0" width="${fmt(w)}" height="${fmt(h)}" fill="${paper}"/>
    ${gridLines(w, h, grid.unit, ink)}
    ${guides}
    ${overshoots}
    <line data-name="approche gauche" x1="0" x2="0" y1="0" y2="${fmt(h)}" stroke="${ink}" stroke-opacity="0.4" stroke-width="1"/>
    <line data-name="approche droite" x1="${fmt(w)}" x2="${fmt(w)}" y1="0" y2="${fmt(h)}" stroke="${ink}" stroke-opacity="0.4" stroke-width="1"/>
  </g>
  ${ghost}
  <g id="Regular" data-name="Regular">
    <rect x="0" y="0" width="${fmt(w)}" height="${fmt(h)}" fill="${ink}" fill-opacity="0"/>
  </g>
  <g id="Bold" data-name="Bold">
    <rect x="0" y="0" width="${fmt(w)}" height="${fmt(h)}" fill="${ink}" fill-opacity="0"/>
  </g>
</svg>
`;
}
