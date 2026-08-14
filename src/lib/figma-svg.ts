import type { PathCommand } from "fontkit";
import type { GlyphOutline, OutlineMetrics } from "./font-outline";

/** TrueType Q → cubique C (ce que Figma parlera). */
export function cubicPath(commands: PathCommand[]): string {
  let d = "";
  let cx = 0;
  let cy = 0;
  for (const c of commands) {
    const a = c.args;
    switch (c.command) {
      case "moveTo":
        d += `M${fmt(a[0])} ${fmt(a[1])}`;
        cx = a[0];
        cy = a[1];
        break;
      case "lineTo":
        d += `L${fmt(a[0])} ${fmt(a[1])}`;
        cx = a[0];
        cy = a[1];
        break;
      case "quadraticCurveTo": {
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
      case "bezierCurveTo":
        d += `C${a.map(fmt).join(" ")}`;
        cx = a[4];
        cy = a[5];
        break;
      case "closePath":
        d += "Z";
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

export function cadranRecipe(
  metrics: OutlineMetrics,
  glyph: GlyphOutline,
): CadranRecipe {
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

/** SVG Y-down, 1 unité fichier = 1 px. Collable dans Figma. */
export function cadranSvg(
  metrics: OutlineMetrics,
  glyph: GlyphOutline,
  opts: { ghost: boolean; family: string; char: string },
): string {
  const r = cadranRecipe(metrics, glyph);
  const x0 = Math.min(0, glyph.bbox.minX);
  const x1 = Math.max(r.advance, glyph.bbox.maxX);
  const w = x1 - x0;
  const h = r.body;
  const ink = "#12110e";
  const proof = "#c41e3a";
  const paper = "#e6e3db";
  const y = (fontY: number) => r.baselineY - fontY;
  const d = cubicPath(glyph.commands);
  const ghost = opts.ghost
    ? `<g transform="translate(0 ${r.baselineY}) scale(1,-1)">
  <path d="${d}" fill="${ink}" fill-opacity="0.12"/>
</g>`
    : "";

  const lines = [
    { y: y(metrics.ascent), label: "ascendantes" },
    { y: y(metrics.capHeight), label: "capitales" },
    { y: y(metrics.xHeight), label: "hauteur d’x" },
    { y: y(0), label: "ligne de base" },
    { y: y(metrics.descent), label: "descendantes" },
  ];

  const guides = lines
    .map(
      (ln) =>
        `<line x1="${fmt(x0)}" x2="${fmt(x1)}" y1="${fmt(ln.y)}" y2="${fmt(ln.y)}" stroke="${ln.label === "ligne de base" ? ink : proof}" stroke-opacity="${ln.label === "ligne de base" ? "0.55" : "0.35"}" stroke-width="1"/>`,
    )
    .join("\n  ");

  const verts = `<line x1="0" x2="0" y1="0" y2="${fmt(h)}" stroke="${ink}" stroke-opacity="0.35" stroke-width="1"/>
  <line x1="${fmt(r.advance)}" x2="${fmt(r.advance)}" y1="0" y2="${fmt(h)}" stroke="${ink}" stroke-opacity="0.35" stroke-width="1"/>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(x0)} 0 ${fmt(w)} ${fmt(h)}" width="${fmt(w)}" height="${fmt(h)}" style="background:${paper}">
  <!-- ${opts.family} « ${opts.char} » · UPM ${r.upm} · 1 u = 1 px · Q convertis en C · pas une fonte -->
  <rect x="${fmt(x0)}" y="0" width="${fmt(w)}" height="${fmt(h)}" fill="${paper}"/>
  ${guides}
  ${verts}
  ${ghost}
</svg>
`;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
