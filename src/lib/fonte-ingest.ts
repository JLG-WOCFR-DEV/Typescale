import { glyphsFromBundle, parseAtelierBundle } from './atelier-bundle';
import type { OutlineMetrics } from './font-outline';
import { parsePortableProject, type PortableAtelierProject } from './project-workspace';
import { importSvgGlyph } from './svg-path';
import type { TdGlyph } from './td-outline';

const IMPORT_WARNING_IDS = {
    'L’espace se règle par sa chasse dans l’éditeur.': 'spaceWidthOnly',
    'SVG illisible.': 'svgUnreadable',
    'Un trait sans aplat a été ignoré. Le glyphe se dessine en aplats.': 'strokeIgnored',
    'SVG trop volumineux.': 'svgTooLarge',
    'SVG trop complexe.': 'svgTooComplex',
    'C’est le fantôme du cadran, pas votre dessin. Dessinez par-dessus dans Figma, puis collez le calque du n.':
        'ghostIgnored',
    'Aucun contour rempli. Exportez le calque du glyphe, pas seulement les guides.':
        'noFilledContour',
} as const;

export type FonteImportWarningId = (typeof IMPORT_WARNING_IDS)[keyof typeof IMPORT_WARNING_IDS];

export type FonteIngestResult =
    | { type: 'empty-figma' }
    | { type: 'face-mismatch'; sourceFaceId: string }
    | { type: 'project'; project: PortableAtelierProject; firstChar: string | undefined }
    | {
          type: 'bundle';
          regular: TdGlyph[];
          bold: TdGlyph[];
          familyName: string;
          warnings: string[];
          firstChar: string | undefined;
      }
    | { type: 'svg'; glyph: TdGlyph | null; warnings: string[] };

export function splitFonteImportWarning(warning: string): {
    prefix: string;
    raw: string;
    id: FonteImportWarningId | undefined;
} {
    const prefix = warning.match(/^(.*? : )(.*)$/);
    const raw = prefix?.[2] ?? warning;
    return {
        prefix: prefix?.[1] ?? '',
        raw,
        id: IMPORT_WARNING_IDS[raw as keyof typeof IMPORT_WARNING_IDS],
    };
}

export function ingestFonteText({
    text,
    faceId,
    char,
    metrics,
    courseAdvance,
}: {
    text: string;
    faceId: string;
    char: string;
    metrics: OutlineMetrics | null;
    courseAdvance: number | null;
}): FonteIngestResult | null {
    if (text.includes('atelier-td-figma-v1')) return { type: 'empty-figma' };

    const portable = parsePortableProject(text);
    if (portable) {
        if (portable.sourceFaceId !== faceId) {
            return { type: 'face-mismatch', sourceFaceId: portable.sourceFaceId };
        }
        return {
            type: 'project',
            project: portable,
            firstChar: (portable.glyphs[0] ?? portable.bold[0])?.char,
        };
    }

    if (!metrics) return null;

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
            firstChar: (regular.glyphs[0] ?? bold.glyphs[0])?.char,
        };
    }

    if (char === ' ') {
        return {
            type: 'svg',
            glyph: null,
            warnings: ['L’espace se règle par sa chasse dans l’éditeur.'],
        };
    }
    const advance = courseAdvance ?? metrics.unitsPerEm * 0.5;
    const got = importSvgGlyph(text, metrics, advance);
    if (!got.commands.length) return { type: 'svg', glyph: null, warnings: got.warnings };
    return {
        type: 'svg',
        glyph: { char, advance, commands: got.commands, source: 'figma' },
        warnings: got.warnings,
    };
}
