import type { KerningPairEntry } from './kerning';
import { findKerningValue } from './kerning';
import { contourToSvg } from './path-geom';
import type { TdGlyph } from './td-outline';

export type PersonalLaidOutGlyph = {
    char: string;
    x: number;
    advance: number;
    /** Kerning adjustment applied immediately BEFORE this glyph (ordered pair prev -> char). */
    kernBefore: number;
    d: string;
};

export type PersonalWordLayout = {
    word: string;
    glyphs: PersonalLaidOutGlyph[];
    totalWidth: number;
    missingChars: string[];
};

/**
 * CSS properties that explicitly disable native/CSS OpenType kerning whenever explicit
 * kerning offsets are applied, preventing any double application.
 */
export const PERSONAL_CSS_KERNING_GUARD = {
    fontKerning: 'none',
    fontFeatureSettings: '"kern" 0',
} as const;

export function personalProofWord(left: string, right: string): string {
    const pair = `${left}${right}`;
    if (pair === 'AV') return 'AVAL';
    if (pair === 'VA') return 'VALA';
    if (pair === 'To') return 'Total';
    return `${left}${right}${left}${right}`;
}

/**
 * Lay out a word strictly from the student's drawn glyphs and ordered kerning pairs.
 * Never mutates any glyph's advance width; applies kerning ONLY to exact ordered pairs
 * (e.g. AV does not affect VA).
 */
export function layoutPersonalWord(
    word: string,
    masterGlyphs: readonly TdGlyph[],
    pairs: readonly KerningPairEntry[],
    options: { applyKerning?: boolean; fallbackAdvance?: number } = {}
): PersonalWordLayout {
    const applyKerning = options.applyKerning ?? true;
    const fallbackAdvance = options.fallbackAdvance ?? 500;
    const byChar = new Map(masterGlyphs.map(g => [g.char, g]));
    const chars = Array.from(word);
    const glyphs: PersonalLaidOutGlyph[] = [];
    const missingSet = new Set<string>();

    let cursorX = 0;
    let prevChar: string | null = null;
    let prevPresent = false;

    for (const char of chars) {
        const drawn = byChar.get(char);
        const present = Boolean(drawn);
        if (!present) missingSet.add(char);

        const kernBefore =
            applyKerning && prevChar !== null && prevPresent && present
                ? findKerningValue(pairs, prevChar, char)
                : 0;
        cursorX += kernBefore;

        const advance = drawn ? drawn.advance : fallbackAdvance;
        glyphs.push({
            char,
            x: cursorX,
            advance,
            kernBefore,
            d: drawn ? contourToSvg(drawn.commands) : '',
        });
        cursorX += advance;
        prevChar = char;
        prevPresent = present;
    }

    return {
        word,
        glyphs,
        totalWidth: cursorX,
        missingChars: [...missingSet],
    };
}
