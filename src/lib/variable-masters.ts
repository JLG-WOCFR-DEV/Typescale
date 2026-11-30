import type { GlyphOutline, OutlineMetrics } from './font-outline';
import { constructionMasters, stemFromCourse } from './fonte-construction';
import { constructionN, constructionO, type TdGlyph } from './td-outline';

export type MasterSet = {
    regular: TdGlyph[];
    bold: TdGlyph[];
};

export type MasterSlot = 'regular' | 'bold';

export function axisMix(wght: number): number {
    return (wght - 400) / 300;
}

export function boldStemFromRegular(stem0: number, advance: number): number {
    return Math.min(stem0 * 1.7, (advance - advance * 0.16) * 0.38);
}

export function demoVariableMasters(
    metrics: OutlineMetrics,
    courseN: GlyphOutline | null
): MasterSet {
    const advance = courseN?.advanceWidth ?? metrics.unitsPerEm * 0.52;
    const stem0 = stemFromCourse(courseN, metrics, advance);
    const stem1 = boldStemFromRegular(stem0, advance);
    const xHeight = metrics.xHeight;
    const advanceO = Math.round(advance * 1.05);
    const glyph = (char: 'n' | 'o', stem: number, adv: number): TdGlyph => ({
        char,
        advance: adv,
        commands:
            char === 'n'
                ? constructionN({ stem, advance: adv, xHeight })
                : constructionO({ stem, advance: adv, xHeight }),
        source: 'construction',
    });
    return {
        regular: [glyph('n', stem0, advance), glyph('o', stem0, advanceO)],
        bold: [glyph('n', stem1, advance), glyph('o', stem1, advanceO)],
    };
}

/**
 * The constructed n and o in both masters. The Bold only changes the stem, so
 * each letter keeps its points and the pair interpolates as soon as it exists.
 */
export function constructionMasterSet(
    nOutline: GlyphOutline | null,
    oOutline: GlyphOutline | null,
    metrics: OutlineMetrics
): MasterSet {
    const regular = constructionMasters(nOutline, oOutline, metrics);
    const nAdvance = regular[0].advance;
    const stem = boldStemFromRegular(stemFromCourse(nOutline, metrics, nAdvance), nAdvance);
    const xHeight = metrics.xHeight;
    return {
        regular,
        bold: regular.map(glyph => ({
            ...glyph,
            commands:
                glyph.char === 'n'
                    ? constructionN({ stem, advance: glyph.advance, xHeight })
                    : constructionO({ stem, advance: glyph.advance, xHeight }),
        })),
    };
}

export function resolveMasters({
    custom,
    draftRegular,
    draftBold,
    forceDemo,
    demo,
}: {
    custom: MasterSet | null;
    draftRegular: TdGlyph[];
    draftBold: TdGlyph[];
    forceDemo: boolean;
    demo: MasterSet | null;
}): MasterSet | null {
    if (custom) return custom;
    if (!forceDemo && draftRegular.length > 0 && draftBold.length > 0) {
        return { regular: draftRegular, bold: draftBold };
    }
    return demo;
}

export function replaceSlotGlyph(base: MasterSet, slot: MasterSlot, glyph: TdGlyph): MasterSet {
    const next = { regular: [...base.regular], bold: [...base.bold] };
    const list = slot === 'regular' ? next.regular : next.bold;
    const index = list.findIndex(item => item.char === glyph.char);
    if (index >= 0) list[index] = glyph;
    else list.push(glyph);
    return next;
}

export function mastersPairLayout(
    n: GlyphOutline,
    o: GlyphOutline | null,
    unitsPerEm: number
): { gap: number; span: GlyphOutline; strokeWidth: number; oOffset: number } {
    const gap = n.advanceWidth * 0.12;
    const span: GlyphOutline = {
        ...n,
        advanceWidth: n.advanceWidth + gap + (o?.advanceWidth ?? 0),
        bbox: {
            minX: Math.min(n.bbox.minX, 0),
            minY: Math.min(n.bbox.minY, o?.bbox.minY ?? n.bbox.minY),
            maxX: n.advanceWidth + gap + (o?.bbox.maxX ?? 0),
            maxY: Math.max(n.bbox.maxY, o?.bbox.maxY ?? n.bbox.maxY),
        },
    };
    return {
        gap,
        span,
        strokeWidth: Math.max(6, unitsPerEm * 0.008),
        oOffset: n.advanceWidth + gap,
    };
}

export function compatibilityHint(
    reason: string
): { kind: 'count'; regular: number; bold: number } | { kind: 'types' } {
    const counts = reason.match(/\((\d+) \/ (\d+)\)/);
    if (counts) {
        return { kind: 'count', regular: Number(counts[1]), bold: Number(counts[2]) };
    }
    return { kind: 'types' };
}
