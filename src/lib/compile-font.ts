import { Font, Glyph, Path } from "opentype.js";
import { useEffect, useState } from "react";
import type { PathCommand } from "fontkit";
import type { OutlineMetrics } from "./font-outline";
import { withCoreGlyphs, type UfoStyle } from "./ufo";
import type { TdGlyph } from "./td-outline";

function toPath(commands: PathCommand[]): Path {
  const p = new Path();
  for (const c of commands) {
    const a = c.args;
    switch (c.command) {
      case "moveTo":
        p.moveTo(a[0], a[1]);
        break;
      case "lineTo":
        p.lineTo(a[0], a[1]);
        break;
      case "quadraticCurveTo":
        p.quadraticCurveTo(a[0], a[1], a[2], a[3]);
        break;
      case "bezierCurveTo":
        p.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]);
        break;
      case "closePath":
        p.closePath();
        break;
    }
  }
  return p;
}

function psName(family: string, style: string): string {
  return `${family.replace(/\s+/g, "")}-${style.replace(/\s+/g, "")}`;
}

export function compileTtf(
  metrics: OutlineMetrics,
  style: UfoStyle,
  glyphs: TdGlyph[],
): ArrayBuffer {
  const desc = metrics.descent < 0 ? metrics.descent : -metrics.descent;
  const all = withCoreGlyphs(metrics, glyphs);
  const otGlyphs = all.map((g, index) => {
    const name =
      g.char === ".notdef" ? ".notdef" : g.char === " " ? "space" : g.char;
    const unicode =
      g.char === ".notdef" ? undefined : g.char.codePointAt(0);
    return new Glyph({
      index,
      name,
      unicode,
      advanceWidth: Math.round(g.advance),
      path: toPath(g.commands),
    });
  });

  const font = new Font({
    familyName: style.familyName,
    styleName: style.styleName,
    unitsPerEm: metrics.unitsPerEm,
    ascender: Math.round(metrics.ascent),
    descender: Math.round(desc),
    glyphs: otGlyphs,
    designer: "Atelier TD",
    license: "Travail d’étudiant — pas une fonte de fonderie.",
    description:
      "Quelques glyphes, pas de GPOS. Compile de démonstration (opentype.js).",
    version: "0.1",
    postScriptName: psName(style.familyName, style.styleName),
  });
  return font.toArrayBuffer();
}

export function ttfBlob(buf: ArrayBuffer): Blob {
  return new Blob([buf], { type: "font/ttf" });
}

export function useCompiledFace(
  metrics: OutlineMetrics | null,
  style: UfoStyle,
  glyphs: TdGlyph[],
) {
  const [url, setUrl] = useState<string | null>(null);
  const { familyName, styleName, weightClass } = style;
  useEffect(() => {
    if (!metrics || !glyphs.length) {
      setUrl(null);
      return;
    }
    const buf = compileTtf(
      metrics,
      { familyName, styleName, weightClass },
      glyphs,
    );
    const next = URL.createObjectURL(ttfBlob(buf));
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [metrics, glyphs, familyName, styleName, weightClass]);
  return url;
}
