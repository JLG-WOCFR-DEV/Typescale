import { create, type Font, type FontCollection, type Glyph } from 'fontkit';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';
import { fontTableDirectory } from './font-table-directory';
import { MAX_OUTLINE_CODEPOINTS, type OutlineSnapshot } from './font-outline-protocol';
import type {
    FileAxis,
    FileNameRecords,
    FileSheet,
    GlyphContour,
    GlyphOutline,
    LayoutOpts,
    LoadedFace,
    OutlineKind,
    OutlineMetrics,
    ShapedGlyph,
    ShapedRun,
} from './font-outline';
import { bboxOf, contourToSvg, sampleCommands, shoelace, splitContours } from './path-geom';

const KERN_SAMPLE = 'HamburgevonsAVToWe n';

function isCollection(font: Font | FontCollection): font is FontCollection {
    return 'fonts' in font;
}

function axesOf(f: Font): FileAxis[] {
    return Object.entries(f.variationAxes).flatMap(([tag, axis]) =>
        axis ? [{ tag, ...axis }] : []
    );
}

function outlineKind(f: Font): OutlineKind {
    const g = f.glyphForCodePoint('a'.codePointAt(0)!) ?? f.glyphForCodePoint('o'.codePointAt(0)!);
    if (!g?.path.commands.length) return 'empty';
    let q = false;
    let c = false;
    for (const cmd of g.path.commands) {
        if (cmd.command === 'quadraticCurveTo') q = true;
        if (cmd.command === 'bezierCurveTo') c = true;
    }
    if (q && c) return 'mixed';
    if (c) return 'cubic';
    if (q) return 'quadratic';
    return 'empty';
}

function nameRecordsOf(f: Font): FileNameRecords | undefined {
    const names: FileNameRecords = {};
    const keys = {
        family: 'fontFamily',
        subfamily: 'fontSubfamily',
        full: 'fullName',
        postScript: 'postscriptName',
        version: 'version',
        copyright: 'copyright',
        license: 'license',
        licenseUrl: 'licenseURL',
    } as const;
    for (const [field, key] of Object.entries(keys) as [keyof FileNameRecords, string][]) {
        const value = f.getName(key, 'en');
        if (typeof value === 'string' && value.length) names[field] = value;
    }
    return Object.keys(names).length ? names : undefined;
}

export function outlineFromGlyph(g: Glyph | undefined, char: string): GlyphOutline | null {
    if (!g || !g.path.commands.length) return null;
    const groups = splitContours(g.path.commands);
    const raw = groups.map(commands => {
        const samples = sampleCommands(commands);
        const area = shoelace(samples);
        return {
            d: contourToSvg(commands),
            area,
            hole: false,
            samples,
            bbox: bboxOf(samples),
        };
    });
    const largest = raw.reduce(
        (m, c) => (Math.abs(c.area) > Math.abs(m) ? c.area : m),
        raw[0]?.area ?? 0
    );
    const contours: GlyphContour[] = raw.map(c => ({
        ...c,
        hole: Math.abs(c.area) > 1 && c.area * largest < 0,
    }));
    const bbox = g.bbox;
    return {
        char,
        d: g.path.toSVG(),
        commands: g.path.commands,
        contours,
        advanceWidth: g.advanceWidth,
        bbox: {
            minX: bbox.minX,
            minY: bbox.minY,
            maxX: bbox.maxX,
            maxY: bbox.maxY,
        },
        leftBearing: bbox.minX,
        rightBearing: g.advanceWidth - bbox.maxX,
    };
}

function layoutRun(f: Font, text: string, opts: LayoutOpts): ShapedRun {
    const kern = !!opts.kern;
    const extra = (opts.trackingEm ?? 0) * f.unitsPerEm;
    const run = f.layout(text, {
        kern,
        liga: false,
        rlig: false,
        calt: false,
    });
    let x = 0;
    const glyphs: ShapedGlyph[] = run.glyphs.map((g, i) => {
        const char = g.codePoints.length ? String.fromCodePoint(...g.codePoints) : '';
        const pos = run.positions[i];
        const shaped: ShapedGlyph = {
            char,
            x: x + (pos?.xOffset ?? 0),
            advance: pos?.xAdvance ?? g.advanceWidth,
            xOffset: pos?.xOffset ?? 0,
            outline: outlineFromGlyph(g, char),
        };
        x += shaped.advance + (i < run.glyphs.length - 1 ? extra : 0);
        return shaped;
    });
    return { glyphs, width: x, kern };
}

function nominalGlyphsOf(f: Font): NonNullable<FileSheet['nominalGlyphs']> {
    return Object.fromEntries(
        f.characterSet
            .filter(point => f.hasGlyphForCodePoint(point))
            .map(point => {
                const glyph = f.glyphForCodePoint(point);
                let name: string | undefined;
                // A missing/unsupported name table must not hide the cmap mapping.
                try {
                    name =
                        typeof glyph.name === 'string' && glyph.name.length
                            ? glyph.name
                            : undefined;
                } catch {
                    name = undefined;
                }
                return [String.fromCodePoint(point), { id: glyph.id, ...(name ? { name } : {}) }];
            })
    );
}

function sheetOf(f: Font, tables?: string[]): FileSheet {
    const italicAngle = Number.isFinite(f.italicAngle) ? f.italicAngle : undefined;
    return {
        type: f.type,
        familyName: f.familyName,
        postscriptName: f.postscriptName,
        unitsPerEm: f.unitsPerEm,
        numGlyphs: f.numGlyphs,
        features: f.availableFeatures,
        axes: axesOf(f),
        outline: outlineKind(f),
        nameRecords: nameRecordsOf(f),
        nominalGlyphs: nominalGlyphsOf(f),
        italicAngle,
        codePoints: [...new Set(f.characterSet)].sort((a, b) => a - b),
        tables,
    };
}

export function wrapFont(f: Font, tables?: string[]): LoadedFace {
    const H = f.glyphForCodePoint('H'.codePointAt(0)!);
    const x = f.glyphForCodePoint('x'.codePointAt(0)!);
    const capFromOs2 = f.capHeight > 0;
    const xFromOs2 = f.xHeight > 0;
    const metrics: OutlineMetrics = {
        unitsPerEm: f.unitsPerEm,
        ascent: f.ascent,
        descent: f.descent,
        capHeight: capFromOs2 ? f.capHeight : H.bbox.maxY,
        xHeight: xFromOs2 ? f.xHeight : x.bbox.maxY,
        lineGap: f.lineGap,
        familyName: f.familyName,
        capFromOs2,
        xFromOs2,
    };
    const glyphCache = new Map<string, GlyphOutline | null>();

    return {
        metrics,
        sheet: sheetOf(f, tables),
        hasGlyph(char: string) {
            if (!char) return false;
            return f.hasGlyphForCodePoint(char.codePointAt(0)!);
        },
        advance(char: string) {
            if (!char) return 0;
            const g = f.glyphForCodePoint(char.codePointAt(0)!);
            return g?.advanceWidth ?? 0;
        },
        glyph(char: string) {
            if (!char) return null;
            if (glyphCache.has(char)) return glyphCache.get(char) ?? null;
            if (!f.hasGlyphForCodePoint(char.codePointAt(0)!)) return null;
            const g = f.glyphForCodePoint(char.codePointAt(0)!);
            const outline = outlineFromGlyph(g, char);
            glyphCache.set(char, outline);
            return outline;
        },
        layout(text: string, opts: LayoutOpts = {}) {
            return layoutRun(f, text, opts);
        },
    };
}

function openFont(buffer: ArrayBuffer): Font {
    if (buffer.byteLength > MAX_FONT_IMPORT_BYTES) throw new Error('Font exceeds import limit');
    const font = create(new Uint8Array(buffer) as never);
    if (isCollection(font)) throw new Error('Font collections are not supported');
    if (!Number.isFinite(font.unitsPerEm) || font.unitsPerEm <= 0 || !font.numGlyphs)
        throw new Error('Invalid font metrics');
    if (font.characterSet.length > MAX_OUTLINE_CODEPOINTS)
        throw new Error('Font character set exceeds the parse limit');
    return font;
}

export function parseOutlineSnapshot(buffer: ArrayBuffer): OutlineSnapshot {
    const font = openFont(buffer);
    const face = wrapFont(font, fontTableDirectory(buffer));
    const glyphs: Record<string, GlyphOutline | null> = {};
    const advances: Record<string, number> = {};
    const present: Record<string, boolean> = {};
    for (const codePoint of font.characterSet) {
        const char = String.fromCodePoint(codePoint);
        present[char] = font.hasGlyphForCodePoint(codePoint);
        advances[char] = face.advance(char);
        glyphs[char] = face.glyph(char);
    }
    const kerning: Record<string, number> = {};
    const sample = [...new Set(KERN_SAMPLE)];
    for (const left of sample) {
        for (const right of sample) {
            const pair = `${left}${right}`;
            const withKern = font.layout(pair, {
                kern: true,
                liga: false,
                rlig: false,
                calt: false,
            });
            const without = font.layout(pair, {
                kern: false,
                liga: false,
                rlig: false,
                calt: false,
            });
            const delta =
                (withKern.positions[0]?.xAdvance ?? 0) - (without.positions[0]?.xAdvance ?? 0);
            if (delta) kerning[`${left}|${right}`] = delta;
        }
    }
    return {
        metrics: face.metrics,
        sheet: face.sheet,
        glyphs,
        advances,
        present,
        kerning,
    };
}
