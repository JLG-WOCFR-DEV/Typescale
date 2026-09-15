import { glyphsFromBundle, parseAtelierBundle } from './atelier-bundle';
import type { OutlineMetrics } from './font-outline';
import { importSvgGlyph } from './svg-path';
import type { TdGlyph } from './td-outline';
import { replaceSlotGlyph, type MasterSet, type MasterSlot } from './variable-masters';

export type VariableIngestResult =
    | {
          type: 'bundle';
          regular: TdGlyph[];
          bold: TdGlyph[];
          familyName: string;
          warnings: string[];
      }
    | { type: 'svg'; next: MasterSet | null; warnings: string[] };

export function ingestVariableText({
    text,
    metrics,
    slot,
    base,
}: {
    text: string;
    metrics: OutlineMetrics;
    slot: MasterSlot;
    base: MasterSet;
}): VariableIngestResult {
    const bundle = parseAtelierBundle(text);
    if (bundle) {
        const regular = glyphsFromBundle(bundle, metrics, 'regular');
        const bold = glyphsFromBundle(bundle, metrics, 'bold');
        return {
            type: 'bundle',
            regular: regular.glyphs,
            bold: bold.glyphs,
            familyName: bundle.familyName,
            warnings: [...regular.warnings, ...bold.warnings],
        };
    }

    const proto =
        (slot === 'regular' ? base.regular : base.bold).find(glyph => glyph.char === 'n') ??
        base.regular.find(glyph => glyph.char === 'n');
    if (!proto) return { type: 'svg', next: null, warnings: [] };

    const got = importSvgGlyph(text, metrics, proto.advance);
    if (!got.commands.length) return { type: 'svg', next: null, warnings: got.warnings };
    return {
        type: 'svg',
        next: replaceSlotGlyph(base, slot, {
            char: 'n',
            advance: proto.advance,
            commands: got.commands,
            source: 'figma',
        }),
        warnings: got.warnings,
    };
}
