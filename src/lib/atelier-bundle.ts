import type { OutlineMetrics } from './font-outline';
import { cubicPath } from './figma-svg';
import { MAX_SVG_TEXT_LENGTH, MAX_TEXT_IMPORT_BYTES } from './import-limits';
import { importSvgGlyph } from './svg-path';
import type { TdGlyph } from './td-outline';

export const BUNDLE_FORMAT = 'atelier-td-v1';
const MAX_GLYPHS_PER_BUNDLE = 4_096;

export type AtelierGlyphSvg = {
    advance?: number;
    boldAdvance?: number;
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
    return typeof value === 'number' && Number.isFinite(value);
}

function isOptionalMetric(value: unknown): value is number | undefined {
    return value === undefined || isFiniteNumber(value);
}

function isGlyphKey(value: string): boolean {
    return Array.from(value).length === 1;
}

function isSvg(value: unknown): value is string {
    return (
        typeof value === 'string' &&
        value.length <= MAX_SVG_TEXT_LENGTH &&
        value.trimStart().startsWith('<svg')
    );
}

function isGlyphSlot(value: unknown): value is AtelierGlyphSvg {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const slot = value as Record<string, unknown>;
    if (slot.advance !== undefined && (!isFiniteNumber(slot.advance) || slot.advance <= 0)) {
        return false;
    }
    if (
        slot.boldAdvance !== undefined &&
        (!isFiniteNumber(slot.boldAdvance) || slot.boldAdvance <= 0)
    )
        return false;
    if (slot.regular !== undefined && !isSvg(slot.regular)) return false;
    if (slot.bold !== undefined && !isSvg(slot.bold)) return false;
    return slot.regular !== undefined || slot.bold !== undefined;
}

export function isAtelierBundle(raw: unknown): raw is AtelierBundle {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    const o = raw as Record<string, unknown>;
    if (o.format !== BUNDLE_FORMAT) return false;
    if (typeof o.familyName !== 'string' || !o.familyName.trim() || o.familyName.length > 200) {
        return false;
    }
    if (!isOptionalMetric(o.upm) || !isOptionalMetric(o.ascent) || !isOptionalMetric(o.descent)) {
        return false;
    }
    if (!o.glyphs || typeof o.glyphs !== 'object' || Array.isArray(o.glyphs)) return false;
    const glyphs = Object.entries(o.glyphs);
    if (glyphs.length > MAX_GLYPHS_PER_BUNDLE) return false;
    let svgCharacters = 0;
    for (const [char, slot] of glyphs) {
        if (!isGlyphKey(char) || !isGlyphSlot(slot)) return false;
        svgCharacters += (slot.regular?.length ?? 0) + (slot.bold?.length ?? 0);
        if (svgCharacters > MAX_TEXT_IMPORT_BYTES) return false;
    }
    return true;
}

export function parseAtelierBundle(text: string): AtelierBundle | null {
    if (text.length > MAX_TEXT_IMPORT_BYTES) return null;
    const trimmed = text.trim();
    if (!trimmed.startsWith('{')) return null;
    try {
        const raw = JSON.parse(trimmed) as unknown;
        return isAtelierBundle(raw) ? raw : null;
    } catch {
        return null;
    }
}

function svgFromGlyph(glyph: TdGlyph, metrics: OutlineMetrics): string {
    const body = metrics.ascent - metrics.descent;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${glyph.advance} ${body}">
  <path d="${cubicPath(glyph.char === ' ' ? [] : glyph.commands)}" transform="translate(0 ${metrics.ascent}) scale(1 -1)"/>
</svg>`;
}

export function bundleFromGlyphs(
    familyName: string,
    metrics: OutlineMetrics,
    regular: TdGlyph[],
    bold: TdGlyph[]
): AtelierBundle {
    const glyphs: Record<string, AtelierGlyphSvg> = {};
    for (const glyph of regular) {
        glyphs[glyph.char] = {
            advance: glyph.advance,
            regular: svgFromGlyph(glyph, metrics),
        };
    }
    for (const glyph of bold) {
        const slot = glyphs[glyph.char] ?? { advance: glyph.advance };
        if (glyph.advance !== slot.advance) slot.boldAdvance = glyph.advance;
        slot.bold = svgFromGlyph(glyph, metrics);
        glyphs[glyph.char] = slot;
    }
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
    weight: 'regular' | 'bold'
): { glyphs: TdGlyph[]; warnings: string[] } {
    const warnings: string[] = [];
    const glyphs: TdGlyph[] = [];
    for (const [char, slot] of Object.entries(bundle.glyphs)) {
        const svg = slot[weight];
        if (!svg) continue;
        const storedAdvance = weight === 'bold' ? (slot.boldAdvance ?? slot.advance) : slot.advance;
        if (char === ' ') {
            glyphs.push({
                char,
                advance: storedAdvance ?? Math.round(metrics.unitsPerEm / 4),
                commands: [],
                source: 'figma',
            });
            continue;
        }
        const advance = storedAdvance ?? metrics.unitsPerEm * 0.5;
        const got = importSvgGlyph(svg, metrics, advance);
        warnings.push(...got.warnings.map(w => `${char} ${weight} : ${w}`));
        if (!got.commands.length) continue;
        glyphs.push({
            char,
            advance,
            commands: got.commands,
            source: 'figma',
        });
    }
    return { glyphs, warnings };
}
