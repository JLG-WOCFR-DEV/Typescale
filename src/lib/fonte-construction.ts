import { findStems, stemWidthsAt, type GlyphOutline, type OutlineMetrics } from './font-outline';
import { constructionN, constructionO, stemGuess, type TdGlyph } from './td-outline';

export function stemFromCourse(
    glyph: GlyphOutline | null,
    metrics: OutlineMetrics,
    advance: number
): number {
    if (!glyph) return stemGuess(metrics, advance);
    const widths = stemWidthsAt(glyph, metrics.xHeight * 0.52);
    const stems = findStems(glyph, metrics.xHeight * 0.35, metrics.xHeight * 0.75);
    if (widths[0]) return widths[0];
    if (stems[0]) return stems[0].maxX - stems[0].minX;
    return stemGuess(metrics, advance);
}

export function constructionMasters(
    nOutline: GlyphOutline | null,
    oOutline: GlyphOutline | null,
    metrics: OutlineMetrics
): TdGlyph[] {
    const nAdv = nOutline?.advanceWidth ?? metrics.unitsPerEm * 0.5;
    const oAdv = oOutline?.advanceWidth ?? Math.round(nAdv * 1.05);
    const stem = stemFromCourse(nOutline, metrics, nAdv);
    const xHeight = metrics.xHeight;
    return [
        {
            char: 'n',
            advance: nAdv,
            commands: constructionN({ stem, advance: nAdv, xHeight }),
            source: 'construction',
        },
        {
            char: 'o',
            advance: oAdv,
            commands: constructionO({ stem, advance: oAdv, xHeight }),
            source: 'construction',
        },
    ];
}
