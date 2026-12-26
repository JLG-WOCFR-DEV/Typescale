import { Font, Glyph, Path, type FontConstructorOptions } from 'opentype.js';
import type { PathCommand } from 'fontkit';
import type { OutlineMetrics } from './font-outline';
import type { KerningPairEntry } from './kerning';
import { buildKerningTables, injectSfntTables } from './opentype-kerning';
import { withCoreGlyphs, type UfoStyle } from './ufo';
import type { TdGlyph } from './td-outline';

function toPath(commands: PathCommand[]): Path {
    const path = new Path();
    for (const command of commands) {
        const args = command.args;
        switch (command.command) {
            case 'moveTo':
                path.moveTo(args[0], args[1]);
                break;
            case 'lineTo':
                path.lineTo(args[0], args[1]);
                break;
            case 'quadraticCurveTo':
                path.quadraticCurveTo(args[0], args[1], args[2], args[3]);
                break;
            case 'bezierCurveTo':
                path.bezierCurveTo(args[0], args[1], args[2], args[3], args[4], args[5]);
                break;
            case 'closePath':
                path.closePath();
                break;
        }
    }
    return path;
}

function psName(family: string, style: string): string {
    // OpenType name ID 6 / CFF Name INDEX: ASCII, no delimiters, 63 chars maximum.
    // The human-readable family/style names below keep their original Unicode.
    const clean = (value: string) => value.normalize('NFKD').replace(/[^a-zA-Z0-9]/g, '');
    const suffix = clean(style).slice(0, 30) || 'Regular';
    const prefix = (clean(family) || 'AtelierTD').slice(0, 62 - suffix.length);
    return `${prefix}-${suffix}`;
}

/** opentype.js serializes these outlines as OpenType/CFF (`OTTO`), not TrueType/glyf. */
export function compileOpenType(
    metrics: OutlineMetrics,
    style: UfoStyle,
    glyphs: TdGlyph[],
    kerningPairs?: readonly KerningPairEntry[]
): ArrayBuffer {
    const descender = metrics.descent < 0 ? metrics.descent : -metrics.descent;
    const allGlyphs = withCoreGlyphs(metrics, glyphs);
    const openTypeGlyphs = allGlyphs.map((glyph, index) => {
        const name =
            glyph.char === '.notdef' ? '.notdef' : glyph.char === ' ' ? 'space' : glyph.char;
        const unicode = glyph.char === '.notdef' ? undefined : glyph.char.codePointAt(0);
        return new Glyph({
            index,
            name,
            unicode,
            advanceWidth: Math.round(glyph.advance),
            path: toPath(glyph.commands),
        });
    });

    const kerningTables = kerningPairs?.length
        ? buildKerningTables(
              allGlyphs.map(g => g.char),
              kerningPairs
          )
        : null;

    const options: FontConstructorOptions & { italicAngle?: number } = {
        familyName: style.familyName,
        styleName: style.styleName,
        italicAngle: style.italicAngle,
        unitsPerEm: metrics.unitsPerEm,
        ascender: Math.round(metrics.ascent),
        descender: Math.round(descender),
        glyphs: openTypeGlyphs,
        designer: 'Atelier TD',
        license: 'Travail d’étudiant — pas une fonte de fonderie.',
        description: kerningTables
            ? 'Compile de démonstration (opentype.js) avec table GPOS kern.'
            : 'Quelques glyphes, pas de GPOS. Compile de démonstration (opentype.js).',
        version: '0.1',
        postScriptName: psName(style.familyName, style.styleName),
    };
    const baseBuffer = new Font(options).toArrayBuffer();
    if (!kerningTables) return baseBuffer;
    return injectSfntTables(baseBuffer, [{ tag: 'GPOS', bytes: kerningTables.gpos }]);
}
