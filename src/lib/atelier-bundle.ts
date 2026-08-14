import type { OutlineMetrics } from "./font-outline";
import { importSvgGlyph } from "./svg-path";
import type { TdGlyph } from "./td-outline";

export const BUNDLE_FORMAT = "atelier-td-v1";

export type AtelierGlyphSvg = {
  advance?: number;
  regular?: string;
  bold?: string;
};

export type AtelierBundle = {
  format: typeof BUNDLE_FORMAT;
  familyName: string;
  upm?: number;
  ascent?: number;
  descent?: number;
  glyphs: Record<string, AtelierGlyphSvg>;
};

export function isAtelierBundle(raw: unknown): raw is AtelierBundle {
  if (!raw || typeof raw !== "object") return false;
  const o = raw as AtelierBundle;
  return o.format === BUNDLE_FORMAT && !!o.glyphs && typeof o.glyphs === "object";
}

export function parseAtelierBundle(text: string): AtelierBundle | null {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const raw = JSON.parse(trimmed) as unknown;
    return isAtelierBundle(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function bundleFromSvgs(
  metrics: OutlineMetrics,
  familyName: string,
  glyphs: Record<string, AtelierGlyphSvg>,
): AtelierBundle {
  return {
    format: BUNDLE_FORMAT,
    familyName,
    upm: metrics.unitsPerEm,
    ascent: metrics.ascent,
    descent: metrics.descent,
    glyphs,
  };
}

export function glyphsFromBundle(
  bundle: AtelierBundle,
  metrics: OutlineMetrics,
  weight: "regular" | "bold",
): { glyphs: TdGlyph[]; warnings: string[] } {
  const warnings: string[] = [];
  const glyphs: TdGlyph[] = [];
  for (const [char, slot] of Object.entries(bundle.glyphs)) {
    const svg = slot[weight];
    if (!svg) continue;
    const advance = slot.advance ?? metrics.unitsPerEm * 0.5;
    const got = importSvgGlyph(svg, metrics, advance);
    warnings.push(...got.warnings.map((w) => `${char} ${weight} : ${w}`));
    if (!got.commands.length) continue;
    glyphs.push({
      char,
      advance,
      commands: got.commands,
      source: "figma",
    });
  }
  return { glyphs, warnings };
}
