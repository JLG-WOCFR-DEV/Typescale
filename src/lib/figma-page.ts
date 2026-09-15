import { CHARSET_FR, CHARSET_GROUPS, specForChar } from '../data/charset-fr';
import type { TdOrdre } from '../data/td-ordre';
import type { LoadedFace } from './font-outline';
import { figmaGrid, resolveTemplateGlyph } from './figma-grid';
import { templateSvg } from './figma-template';
import { getArtifactT } from '../i18n/artifact-translation';

export const FIGMA_PAGE_FORMAT = 'atelier-td-figma-v1';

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

export function buildFigmaPage(
    face: LoadedFace,
    opts: { familyName: string; faceId: string }
): FigmaPage {
    const { metrics } = face;
    const grid = figmaGrid(metrics);
    const family = opts.familyName;
    const groups: FigmaPageGroup[] = CHARSET_GROUPS.flatMap(g =>
        g.id === 'noyau'
            ? []
            : [
                  {
                      id: g.id,
                      title: g.title,
                      glyphs: g.glyphs.map(spec => {
                          const glyph = resolveTemplateGlyph(face, spec);
                          return {
                              char: spec.char,
                              name: spec.name,
                              file: spec.file,
                              advance: glyph.advanceWidth,
                              svg: templateSvg(metrics, glyph, { family, char: spec.char }),
                          };
                      }),
                  },
              ]
    );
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

export function figmaPageReadme(
    page: FigmaPage,
    ordre?: TdOrdre,
    options: {
        locale?: 'fr' | 'en';
        orderCopy?: {
            why: readonly string[];
            derive: string;
            wordNote: string;
        };
    } = {}
): string {
    const locale = options.locale ?? 'fr';
    const t = getArtifactT(locale);
    const why = options.orderCopy?.why ?? ordre?.start.map(step => step.why) ?? [];
    const derive = options.orderCopy?.derive ?? ordre?.derive;
    const wordNote = options.orderCopy?.wordNote ?? ordre?.wordNote;
    const refs = ordre
        ? t($ => $.figmaReadme.references, {
              references: ordre.start
                  .map((s, i) => `${i + 1}. ${s.char} — ${why[i] ?? s.why}`)
                  .join('\n  '),
              derive: derive ?? '',
              word: ordre.word,
              wordNote: wordNote ?? '',
          })
        : '';
    return t($ => $.figmaReadme.template, {
        references: refs,
        gridUnit: page.grid.unit,
        overshoot: page.grid.overshoot,
        emSize: page.ascent - page.descent,
        upm: page.upm,
        familyName: page.familyName,
    });
}

export function pageGlyphs(face: LoadedFace, family: string): { name: string; text: string }[] {
    return CHARSET_FR.map(spec => {
        const glyph = resolveTemplateGlyph(face, specForChar(spec.char));
        return {
            name: `${spec.file}.svg`,
            text: templateSvg(face.metrics, glyph, { family, char: spec.char }),
        };
    });
}
