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

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isOptionalMetric(value: unknown): value is number | undefined {
  return value === undefined || isFiniteNumber(value);
}

function isGlyphKey(value: string): boolean {
  return Array.from(value).length === 1;
}

function isSvg(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 2_000_000 &&
    value.trimStart().startsWith("<svg")
  );
}

function isGlyphSlot(value: unknown): value is AtelierGlyphSvg {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const slot = value as Record<string, unknown>;
  if (slot.advance !== undefined && (!isFiniteNumber(slot.advance) || slot.advance <= 0)) {
    return false;
  }
  if (slot.regular !== undefined && !isSvg(slot.regular)) return false;
  if (slot.bold !== undefined && !isSvg(slot.bold)) return false;
  return slot.regular !== undefined || slot.bold !== undefined;
}

export function isAtelierBundle(raw: unknown): raw is AtelierBundle {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const o = raw as Record<string, unknown>;
  if (o.format !== BUNDLE_FORMAT) return false;
  if (typeof o.familyName !== "string" || !o.familyName.trim() || o.familyName.length > 200) {
    return false;
  }
  if (!isOptionalMetric(o.upm) || !isOptionalMetric(o.ascent) || !isOptionalMetric(o.descent)) {
    return false;
  }
  if (!o.glyphs || typeof o.glyphs !== "object" || Array.isArray(o.glyphs)) return false;
  return Object.entries(o.glyphs).every(
    ([char, slot]) => isGlyphKey(char) && isGlyphSlot(slot),
  );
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
