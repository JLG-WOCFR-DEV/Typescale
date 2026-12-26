import { findKerningValue, type KerningPairEntry, type ProjectKerning } from './kerning';
import type { TdGlyph } from './td-outline';

export type KerningExportSummary = {
    regularIncluded: number;
    regularOmitted: number;
    boldIncluded: number;
    boldOmitted: number;
    variesAcrossWeight: boolean;
    totalIncluded: number;
};

function countForGlyphs(pairs: readonly KerningPairEntry[], glyphs: readonly TdGlyph[]) {
    const present = new Set(glyphs.map(g => g.char));
    let included = 0;
    let omitted = 0;
    for (const p of pairs) {
        if (p.value === 0) continue;
        if (present.has(p.left) && present.has(p.right)) included += 1;
        else omitted += 1;
    }
    return { included, omitted };
}

/**
 * Summarize per-format kerning coverage (included, omitted due to missing glyphs,
 * and whether Regular & Bold values differ along `wght`) before download.
 */
export function summarizeKerningExport(
    kerning: ProjectKerning,
    regularGlyphs: readonly TdGlyph[],
    boldGlyphs: readonly TdGlyph[]
): KerningExportSummary {
    const reg = countForGlyphs(kerning.regular, regularGlyphs);
    const bold = countForGlyphs(kerning.bold, boldGlyphs);

    const common = new Set(regularGlyphs.map(g => g.char));
    const keys = new Set<string>();
    for (const p of kerning.regular) keys.add(`${p.left}\u0000${p.right}`);
    for (const p of kerning.bold) keys.add(`${p.left}\u0000${p.right}`);

    let variesAcrossWeight = false;
    for (const key of keys) {
        const [left, right] = key.split('\u0000');
        if (!common.has(left) || !common.has(right)) continue;
        const rVal = findKerningValue(kerning.regular, left, right);
        const bVal = findKerningValue(kerning.bold, left, right);
        if (rVal !== bVal) {
            variesAcrossWeight = true;
            break;
        }
    }

    return {
        regularIncluded: reg.included,
        regularOmitted: reg.omitted,
        boldIncluded: bold.included,
        boldOmitted: bold.omitted,
        variesAcrossWeight,
        totalIncluded: reg.included + bold.included,
    };
}
