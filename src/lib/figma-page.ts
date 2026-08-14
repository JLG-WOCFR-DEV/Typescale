import { CHARSET_FR, CHARSET_GROUPS, specForChar } from "../data/charset-fr";
import type { TdOrdre } from "../data/td-ordre";
import type { LoadedFace } from "./font-outline";
import { figmaGrid, resolveTemplateGlyph } from "./figma-grid";
import { templateSvg } from "./figma-template";

export const FIGMA_PAGE_FORMAT = "atelier-td-figma-v1";

export type FigmaPageGlyph = {
  char: string;
  name: string;
  file: string;
  advance: number;
  svg: string;
};

export type FigmaPageGroup = {
  id: string;
  title: string;
  glyphs: FigmaPageGlyph[];
};

export type FigmaPage = {
  format: typeof FIGMA_PAGE_FORMAT;
  familyName: string;
  faceId: string;
  upm: number;
  ascent: number;
  descent: number;
  capHeight: number;
  xHeight: number;
  grid: { unit: number; overshoot: number };
  groups: FigmaPageGroup[];
};

export function isFigmaPage(raw: unknown): raw is FigmaPage {
  if (!raw || typeof raw !== "object") return false;
  const o = raw as FigmaPage;
  return o.format === FIGMA_PAGE_FORMAT && Array.isArray(o.groups);
}

export function buildFigmaPage(
  face: LoadedFace,
  opts: { familyName: string; faceId: string },
): FigmaPage {
  const { metrics } = face;
  const grid = figmaGrid(metrics);
  const family = opts.familyName;
  const groups: FigmaPageGroup[] = CHARSET_GROUPS.filter(
    (g) => g.id !== "noyau",
  ).map((g) => ({
    id: g.id,
    title: g.title,
    glyphs: g.glyphs.map((spec) => {
      const glyph = resolveTemplateGlyph(face, spec);
      return {
        char: spec.char,
        name: spec.name,
        file: spec.file,
        advance: glyph.advanceWidth,
        svg: templateSvg(metrics, glyph, { family, char: spec.char }),
      };
    }),
  }));
  return {
    format: FIGMA_PAGE_FORMAT,
    familyName: family,
    faceId: opts.faceId,
    upm: metrics.unitsPerEm,
    ascent: metrics.ascent,
    descent: metrics.descent,
    capHeight: metrics.capHeight,
    xHeight: metrics.xHeight,
    grid: { unit: grid.unit, overshoot: grid.overshoot },
    groups,
  };
}

export function figmaPageReadme(page: FigmaPage, ordre?: TdOrdre): string {
  const refs = ordre
    ? `\nCommencer par (dans l’ordre) : ${ordre.start.map((s, i) => `${i + 1}. ${s.char} — ${s.why}`).join("\n  ")}\n  Puis : ${ordre.derive}\n  Mot de preuve : ${ordre.word} (${ordre.wordNote})\n`
    : "";
  return `Atelier TD — jeu français
${refs}
Figma
  1. Plugins → Development → Import figma-plugin/manifest.json
  2. Atelier TD → Importer le jeu FR (ce dossier : atelier-figma.json)
  3. Grille du frame : Layout grid → Grid → ${page.grid.unit} px
     Snap to pixel. 1 unité fichier = 1 pixel.
     Overshoot : ${page.grid.overshoot} px au-dessus du x / cap, sous la base.
  4. Dessiner les lettres de référence, Regular puis Bold.
     Épaissir les astes — ne pas ajouter de point.
  5. Atelier TD → Exporter atelier.json → salle 12.

Frame = chasse × corps (ascent − descent = ${page.ascent - page.descent}).
UPM ${page.upm}. Substitut : ${page.familyName}.

Fontra Pak : https://fontra.xyz → glisser Atelier.designspace → Export TTF.
`;
}

export function pageGlyphs(
  face: LoadedFace,
  family: string,
): { name: string; text: string }[] {
  return CHARSET_FR.map((spec) => {
    const glyph = resolveTemplateGlyph(face, specForChar(spec.char));
    return {
      name: `${spec.file}.svg`,
      text: templateSvg(face.metrics, glyph, { family, char: spec.char }),
    };
  });
}
