import type { PathCommand } from 'fontkit';
import type { OutlineMetrics } from './font-outline';
import type { ProjectKerning } from './kerning';
import { buildKerningTables } from './opentype-kerning';
import { splitContours } from './path-geom';
import { compatibility, type TdGlyph } from './td-outline';
import { withCoreGlyphs } from './ufo';

/**
 * Compiles two compatible masters into a real OpenType variable font
 * (TrueType outlines + `fvar` / `gvar` / `HVAR` / `STAT`), entirely in the browser.
 *
 * The default master is the regular one; the bold master is stored as point
 * deltas at the far end of a single `wght` axis. Nothing here depends on the DOM:
 * the module is a pure function from masters to bytes so it can be tested by
 * reading the result back with independent parsers.
 */

export const VARIABLE_WEIGHT_MIN = 400;
export const VARIABLE_WEIGHT_MAX = 700;

/** Named instances exposed in font menus. Name IDs start at {@link FIRST_INSTANCE_NAME_ID}. */
export const VARIABLE_INSTANCES = [
    { weight: 400, name: 'Regular' },
    { weight: 500, name: 'Medium' },
    { weight: 600, name: 'SemiBold' },
    { weight: 700, name: 'Bold' },
] as const;

const AXIS_NAME_ID = 256;
const FIRST_INSTANCE_NAME_ID = 257;
/** cu2qu and fontmake use the same budget: one thousandth of the em. */
const QUADRATIC_TOLERANCE_EM = 0.001;
const MAX_QUADRATICS_PER_CUBIC = 12;
const MAC_EPOCH_OFFSET_SECONDS = 2082844800;

export type VariableGlyphIssue = 'missing-bold' | 'incompatible';

export type VariableGlyphReport = {
    char: string;
    points: number;
    contours: number;
    /** False when the bold master brings no delta: the glyph stays frozen along the axis. */
    varies: boolean;
    issue?: VariableGlyphIssue;
};

export type VariableFontTable = { tag: string; length: number };

export type VariableFont = {
    buffer: ArrayBuffer;
    glyphs: VariableGlyphReport[];
    tables: VariableFontTable[];
};

export type VariableFontInput = {
    metrics: OutlineMetrics;
    familyName: string;
    regular: TdGlyph[];
    bold: TdGlyph[];
    /** Optional per-master kerning pairs written into GPOS (and GDEF ItemVariationStore when varying). */
    kerning?: ProjectKerning;
    /** Injected for reproducible output; defaults to the current time. */
    timestamp?: Date;
};

type QuadPoint = { x: number; y: number; on: boolean };
type QuadContour = QuadPoint[];

type BuiltGlyph = {
    char: string;
    codePoint: number | null;
    regular: QuadContour[];
    bold: QuadContour[];
    advanceRegular: number;
    advanceBold: number;
    issue?: VariableGlyphIssue;
};

// ---------------------------------------------------------------------------
// Outline conversion: cubic PostScript-style paths to compatible quadratics
// ---------------------------------------------------------------------------

function cubicPoint(
    p0: number,
    p1: number,
    p2: number,
    p3: number,
    t: number
): { value: number; slope: number } {
    const u = 1 - t;
    return {
        value: u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3,
        slope: 3 * u * u * (p1 - p0) + 6 * u * t * (p2 - p1) + 3 * t * t * (p3 - p2),
    };
}

/**
 * Number of equal-parameter pieces needed so that one quadratic per piece stays
 * within `tolerance` of the cubic. The error of the midpoint approximation is
 * `(√3 / 36) · |p3 − 3p2 + 3p1 − p0| / n³`, and it is linear in the control
 * points: a count that fits every master also fits every interpolated instance.
 */
export function quadraticsForCubic(
    start: readonly [number, number],
    args: readonly number[],
    tolerance: number
): number {
    const dx = args[4] - 3 * args[2] + 3 * args[0] - start[0];
    const dy = args[5] - 3 * args[3] + 3 * args[1] - start[1];
    const error = (Math.sqrt(3) / 36) * Math.hypot(dx, dy);
    if (error <= tolerance) return 1;
    return Math.min(MAX_QUADRATICS_PER_CUBIC, Math.ceil(Math.cbrt(error / tolerance)));
}

function appendCubic(
    out: QuadContour,
    start: readonly [number, number],
    args: readonly number[],
    pieces: number
): void {
    const xs = [start[0], args[0], args[2], args[4]] as const;
    const ys = [start[1], args[1], args[3], args[5]] as const;
    for (let piece = 0; piece < pieces; piece++) {
        const t0 = piece / pieces;
        const t1 = (piece + 1) / pieces;
        const span = (t1 - t0) / 3;
        const ax = cubicPoint(xs[0], xs[1], xs[2], xs[3], t0);
        const ay = cubicPoint(ys[0], ys[1], ys[2], ys[3], t0);
        const bx = cubicPoint(xs[0], xs[1], xs[2], xs[3], t1);
        const by = cubicPoint(ys[0], ys[1], ys[2], ys[3], t1);
        // Control points of the sub-cubic, then the single quadratic control that
        // matches both end tangents on average: (3(c1 + c2) − (p0 + p3)) / 4.
        const c1x = ax.value + span * ax.slope;
        const c1y = ay.value + span * ay.slope;
        const c2x = bx.value - span * bx.slope;
        const c2y = by.value - span * by.slope;
        out.push({
            x: (3 * (c1x + c2x) - (ax.value + bx.value)) / 4,
            y: (3 * (c1y + c2y) - (ay.value + by.value)) / 4,
            on: false,
        });
        // The last on-curve point is exact rather than recomputed at t = 1.
        out.push(
            piece === pieces - 1
                ? { x: args[4], y: args[5], on: true }
                : { x: bx.value, y: by.value, on: true }
        );
    }
}

function signedArea(contour: QuadContour): number {
    let area = 0;
    for (let index = 0; index < contour.length; index++) {
        const a = contour[index];
        const b = contour[(index + 1) % contour.length];
        area += a.x * b.y - b.x * a.y;
    }
    return area / 2;
}

/**
 * Converts structurally identical masters to TrueType contours with the same
 * point count and point order in each master. Returns null when a master does
 * not follow the first one, which the caller reports as an incompatibility.
 */
export function compatibleQuadratics(
    masters: readonly PathCommand[][],
    unitsPerEm: number
): QuadContour[][] | null {
    const tolerance = unitsPerEm * QUADRATIC_TOLERANCE_EM;
    const split = masters.map(commands => splitContours(commands));
    const contourCount = split[0]?.length ?? 0;
    if (split.some(contours => contours.length !== contourCount)) return null;

    const result: QuadContour[][] = masters.map(() => []);
    for (let contourIndex = 0; contourIndex < contourCount; contourIndex++) {
        const sources = split.map(contours => contours[contourIndex]);
        const reference = sources[0];
        if (reference[0]?.command !== 'moveTo') continue;
        if (
            sources.some(
                source =>
                    source.length !== reference.length ||
                    source.some((command, index) => command.command !== reference[index].command)
            )
        ) {
            return null;
        }

        const contours: QuadContour[] = sources.map(source => [
            { x: source[0].args[0], y: source[0].args[1], on: true },
        ]);
        const pens: [number, number][] = sources.map(source => [
            source[0].args[0],
            source[0].args[1],
        ]);

        for (let commandIndex = 1; commandIndex < reference.length; commandIndex++) {
            const kind = reference[commandIndex].command;
            if (kind === 'closePath' || kind === 'moveTo') continue;
            const pieces =
                kind === 'bezierCurveTo'
                    ? Math.max(
                          ...sources.map((source, master) =>
                              quadraticsForCubic(pens[master], source[commandIndex].args, tolerance)
                          )
                      )
                    : 1;
            sources.forEach((source, master) => {
                const args = source[commandIndex].args;
                const out = contours[master];
                if (kind === 'lineTo') {
                    out.push({ x: args[0], y: args[1], on: true });
                } else if (kind === 'quadraticCurveTo') {
                    out.push({ x: args[0], y: args[1], on: false });
                    out.push({ x: args[2], y: args[3], on: true });
                } else {
                    appendCubic(out, pens[master], args, pieces);
                }
                pens[master] = [args[args.length - 2], args[args.length - 1]];
            });
        }

        for (const contour of contours) {
            for (const point of contour) {
                point.x = Math.round(point.x);
                point.y = Math.round(point.y);
            }
        }
        // Drawing tools often repeat the start point before closing. TrueType closes
        // implicitly, so the duplicate goes — but only when every master agrees.
        const closesOnStart = contours.every(contour => {
            const first = contour[0];
            const last = contour[contour.length - 1];
            return contour.length > 1 && last.on && last.x === first.x && last.y === first.y;
        });
        if (closesOnStart) contours.forEach(contour => contour.pop());
        if (contours[0].length < 2) continue;
        contours.forEach((contour, master) => result[master].push(contour));
    }

    // TrueType fills clockwise outer contours (CFF and most drawing tools go the
    // other way). The default master decides so that every master flips together.
    const areas = result[0].map(signedArea);
    const outer = areas.reduce((best, area) => (Math.abs(area) > Math.abs(best) ? area : best), 0);
    if (outer > 0) {
        for (const contours of result) {
            for (const contour of contours) {
                const [first, ...rest] = contour;
                contour.splice(0, contour.length, first, ...rest.reverse());
            }
        }
    }
    return result;
}

function buildGlyphs(input: VariableFontInput): BuiltGlyph[] {
    const { metrics } = input;
    const regular = withCoreGlyphs(metrics, input.regular);
    const boldByChar = new Map(withCoreGlyphs(metrics, input.bold).map(g => [g.char, g]));
    const seen = new Set<string>();
    const built: BuiltGlyph[] = [];

    for (const glyph of regular) {
        if (seen.has(glyph.char)) continue;
        seen.add(glyph.char);
        const bold = boldByChar.get(glyph.char);
        let issue: VariableGlyphIssue | undefined;
        let pair: QuadContour[][] | null = null;
        if (!bold) issue = 'missing-bold';
        else if (!compatibility(glyph.commands, bold.commands).ok) issue = 'incompatible';
        else pair = compatibleQuadratics([glyph.commands, bold.commands], metrics.unitsPerEm);
        if (bold && !issue && !pair) issue = 'incompatible';

        if (!pair) {
            const alone = compatibleQuadratics([glyph.commands], metrics.unitsPerEm)?.[0] ?? [];
            pair = [alone, alone];
        }
        const advanceRegular = Math.max(0, Math.round(glyph.advance));
        built.push({
            char: glyph.char,
            codePoint: glyph.char === '.notdef' ? null : (glyph.char.codePointAt(0) ?? null),
            regular: pair[0],
            bold: pair[1],
            advanceRegular,
            advanceBold: bold && !issue ? Math.max(0, Math.round(bold.advance)) : advanceRegular,
            issue,
        });
    }

    // Glyph 0 must be .notdef; the rest keeps the order the student drew them in.
    const notdef = built.findIndex(glyph => glyph.char === '.notdef');
    if (notdef > 0) built.unshift(...built.splice(notdef, 1));
    return built;
}

// ---------------------------------------------------------------------------
// Binary writer
// ---------------------------------------------------------------------------

class ByteWriter {
    private bytes: number[] = [];

    get length(): number {
        return this.bytes.length;
    }

    u8(value: number): this {
        this.bytes.push(value & 0xff);
        return this;
    }

    u16(value: number): this {
        this.bytes.push((value >>> 8) & 0xff, value & 0xff);
        return this;
    }

    i16(value: number): this {
        return this.u16(clampInt16(value) & 0xffff);
    }

    u32(value: number): this {
        this.bytes.push(
            (value >>> 24) & 0xff,
            (value >>> 16) & 0xff,
            (value >>> 8) & 0xff,
            value & 0xff
        );
        return this;
    }

    /** 16.16 fixed-point number. */
    fixed(value: number): this {
        return this.u32(Math.round(value * 65536) >>> 0);
    }

    tag(value: string): this {
        for (let index = 0; index < 4; index++) this.u8(value.charCodeAt(index) || 0x20);
        return this;
    }

    append(other: ByteWriter | readonly number[]): this {
        const source = other instanceof ByteWriter ? other.bytes : other;
        for (const byte of source) this.bytes.push(byte);
        return this;
    }

    pad(multiple: number): this {
        while (this.bytes.length % multiple) this.bytes.push(0);
        return this;
    }

    setU32(offset: number, value: number): void {
        this.bytes[offset] = (value >>> 24) & 0xff;
        this.bytes[offset + 1] = (value >>> 16) & 0xff;
        this.bytes[offset + 2] = (value >>> 8) & 0xff;
        this.bytes[offset + 3] = value & 0xff;
    }

    toUint8Array(): Uint8Array<ArrayBuffer> {
        return Uint8Array.from(this.bytes);
    }
}

function clampInt16(value: number): number {
    return Math.max(-32768, Math.min(32767, Math.round(value)));
}

function tableChecksum(bytes: Uint8Array): number {
    let sum = 0;
    for (let offset = 0; offset < bytes.length; offset += 4) {
        sum =
            (sum +
                (((bytes[offset] ?? 0) << 24) |
                    ((bytes[offset + 1] ?? 0) << 16) |
                    ((bytes[offset + 2] ?? 0) << 8) |
                    (bytes[offset + 3] ?? 0))) >>>
            0;
    }
    return sum;
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

type Bounds = { xMin: number; yMin: number; xMax: number; yMax: number };

function boundsOf(contours: QuadContour[]): Bounds | null {
    let bounds: Bounds | null = null;
    for (const contour of contours) {
        for (const point of contour) {
            if (!bounds) {
                bounds = { xMin: point.x, yMin: point.y, xMax: point.x, yMax: point.y };
            } else {
                bounds.xMin = Math.min(bounds.xMin, point.x);
                bounds.yMin = Math.min(bounds.yMin, point.y);
                bounds.xMax = Math.max(bounds.xMax, point.x);
                bounds.yMax = Math.max(bounds.yMax, point.y);
            }
        }
    }
    return bounds;
}

function glyfRecord(contours: QuadContour[]): ByteWriter {
    const record = new ByteWriter();
    const bounds = boundsOf(contours);
    if (!bounds) return record;

    record.i16(contours.length);
    record.i16(bounds.xMin).i16(bounds.yMin).i16(bounds.xMax).i16(bounds.yMax);
    let end = -1;
    for (const contour of contours) {
        end += contour.length;
        record.u16(end);
    }
    record.u16(0); // no hinting instructions

    const flags: number[] = [];
    const xs = new ByteWriter();
    const ys = new ByteWriter();
    let previousX = 0;
    let previousY = 0;
    for (const contour of contours) {
        for (const point of contour) {
            let flag = point.on ? 0x01 : 0;
            const dx = point.x - previousX;
            const dy = point.y - previousY;
            if (dx === 0) flag |= 0x10;
            else if (Math.abs(dx) <= 255) {
                flag |= 0x02 | (dx > 0 ? 0x10 : 0);
                xs.u8(Math.abs(dx));
            } else xs.i16(dx);
            if (dy === 0) flag |= 0x20;
            else if (Math.abs(dy) <= 255) {
                flag |= 0x04 | (dy > 0 ? 0x20 : 0);
                ys.u8(Math.abs(dy));
            } else ys.i16(dy);
            flags.push(flag);
            previousX = point.x;
            previousY = point.y;
        }
    }
    // OVERLAP_SIMPLE: student contours may cross, and interpolation can make
    // separate strokes overlap. Rasterizers must not knock the overlap out.
    flags[0] |= 0x40;
    record.append(flags).append(xs).append(ys);
    return record.pad(4);
}

/** Packed deltas of a tuple variation: runs of zeros, bytes or words. */
export function packDeltas(deltas: readonly number[]): number[] {
    const out: number[] = [];
    let index = 0;
    while (index < deltas.length) {
        const start = index;
        if (deltas[index] === 0) {
            while (index < deltas.length && deltas[index] === 0 && index - start < 64) index++;
            out.push(0x80 | (index - start - 1));
            continue;
        }
        const isByte = (value: number) => value !== 0 && value >= -128 && value <= 127;
        if (isByte(deltas[index])) {
            while (index < deltas.length && isByte(deltas[index]) && index - start < 64) index++;
            out.push(index - start - 1);
            for (let cursor = start; cursor < index; cursor++) out.push(deltas[cursor] & 0xff);
            continue;
        }
        const isWord = (value: number) => value < -128 || value > 127;
        while (index < deltas.length && isWord(deltas[index]) && index - start < 64) index++;
        out.push(0x40 | (index - start - 1));
        for (let cursor = start; cursor < index; cursor++) {
            const value = clampInt16(deltas[cursor]) & 0xffff;
            out.push(value >>> 8, value & 0xff);
        }
    }
    return out;
}

function glyphVariationData(glyph: BuiltGlyph): ByteWriter {
    const data = new ByteWriter();
    const dx: number[] = [];
    const dy: number[] = [];
    glyph.regular.forEach((contour, contourIndex) => {
        contour.forEach((point, pointIndex) => {
            const target = glyph.bold[contourIndex][pointIndex];
            dx.push(target.x - point.x);
            dy.push(target.y - point.y);
        });
    });
    // Four phantom points follow the outline: left origin, advance, top, bottom.
    // Only the advance moves, which is how a variable font widens a glyph.
    dx.push(0, glyph.advanceBold - glyph.advanceRegular, 0, 0);
    dy.push(0, 0, 0, 0);
    if (dx.every(value => value === 0) && dy.every(value => value === 0)) return data;

    // 0x00 = "all points" for the private point numbers of this single tuple.
    const serialized = [0x00, ...packDeltas(dx), ...packDeltas(dy)];
    data.u16(1); // tupleVariationCount, no shared point numbers
    data.u16(8); // offset to the serialized data
    data.u16(serialized.length);
    data.u16(0x2000); // PRIVATE_POINT_NUMBERS | shared tuple 0 (peak wght = 1)
    data.append(serialized);
    return data.pad(2);
}

function gvarTable(glyphs: BuiltGlyph[]): ByteWriter {
    const records = glyphs.map(glyphVariationData);
    const table = new ByteWriter();
    const sharedTuplesOffset = 20 + (glyphs.length + 1) * 4;
    table.u16(1).u16(0); // version
    table.u16(1); // axisCount
    table.u16(1); // sharedTupleCount
    table.u32(sharedTuplesOffset);
    table.u16(glyphs.length);
    table.u16(1); // long offsets
    table.u32(sharedTuplesOffset + 2);
    let offset = 0;
    for (const record of records) {
        table.u32(offset);
        offset += record.length;
    }
    table.u32(offset);
    table.u16(0x4000); // shared tuple: wght peak at +1.0 (F2Dot14)
    for (const record of records) table.append(record);
    return table;
}

function fvarTable(): ByteWriter {
    const table = new ByteWriter();
    table.u16(1).u16(0);
    table.u16(16); // axesArrayOffset
    table.u16(2); // reserved
    table.u16(1); // axisCount
    table.u16(20); // axisSize
    table.u16(VARIABLE_INSTANCES.length);
    table.u16(8); // instanceSize: nameID + flags + one coordinate
    table.tag('wght');
    table.fixed(VARIABLE_WEIGHT_MIN).fixed(VARIABLE_WEIGHT_MIN).fixed(VARIABLE_WEIGHT_MAX);
    table.u16(0).u16(AXIS_NAME_ID);
    VARIABLE_INSTANCES.forEach((instance, index) => {
        table
            .u16(FIRST_INSTANCE_NAME_ID + index)
            .u16(0)
            .fixed(instance.weight);
    });
    return table;
}

/** Advance deltas, duplicated from gvar so shapers need not decode outlines. */
function hvarTable(glyphs: BuiltGlyph[]): ByteWriter {
    const table = new ByteWriter();
    table.u16(1).u16(0);
    table.u32(20); // itemVariationStoreOffset
    table.u32(0).u32(0).u32(0); // implicit glyph-index mapping, no side-bearing data
    // ItemVariationStore
    table.u16(1); // format
    table.u32(12); // variationRegionListOffset
    table.u16(1); // itemVariationDataCount
    table.u32(22); // itemVariationDataOffsets[0]
    // VariationRegionList: one region rising from the default to the bold master
    table.u16(1).u16(1);
    table.u16(0).u16(0x4000).u16(0x4000);
    // ItemVariationData: one int16 delta per glyph
    table.u16(glyphs.length);
    table.u16(1); // wordDeltaCount
    table.u16(1); // regionIndexCount
    table.u16(0);
    for (const glyph of glyphs) table.i16(glyph.advanceBold - glyph.advanceRegular);
    return table;
}

function statTable(): ByteWriter {
    const table = new ByteWriter();
    const valueCount = VARIABLE_INSTANCES.length;
    table.u16(1).u16(1);
    table.u16(8); // designAxisSize
    table.u16(1); // designAxisCount
    table.u32(20); // designAxesOffset
    table.u16(valueCount);
    table.u32(28); // offsetToAxisValueOffsets
    table.u16(2); // elidedFallbackNameID: "Regular"
    table.tag('wght').u16(AXIS_NAME_ID).u16(0);
    for (let index = 0; index < valueCount; index++) table.u16(valueCount * 2 + index * 12);
    VARIABLE_INSTANCES.forEach((instance, index) => {
        table.u16(1); // format 1: a single named value
        table.u16(0); // axisIndex
        table.u16(instance.weight === VARIABLE_WEIGHT_MIN ? 0x0002 : 0); // elidable default
        table.u16(FIRST_INSTANCE_NAME_ID + index);
        table.fixed(instance.weight);
    });
    return table;
}

function asciiName(value: string, fallback: string): string {
    return value.normalize('NFKD').replace(/[^a-zA-Z0-9]/g, '') || fallback;
}

function nameTable(familyName: string): ByteWriter {
    const postScriptFamily = asciiName(familyName, 'AtelierTD').slice(0, 40);
    const entries: [number, string][] = [
        [1, familyName],
        [2, 'Regular'],
        [3, `1.000;ATLR;${postScriptFamily}-Regular`],
        [4, `${familyName} Regular`],
        [5, 'Version 1.000'],
        [6, `${postScriptFamily}-Regular`],
        [9, 'Atelier TD'],
        [25, postScriptFamily],
        [AXIS_NAME_ID, 'Weight'],
        ...VARIABLE_INSTANCES.map((instance, index): [number, string] => [
            FIRST_INSTANCE_NAME_ID + index,
            instance.name,
        ]),
    ];
    const table = new ByteWriter();
    const strings = new ByteWriter();
    table
        .u16(0)
        .u16(entries.length)
        .u16(6 + entries.length * 12);
    for (const [nameId, text] of entries) {
        const offset = strings.length;
        for (let index = 0; index < text.length; index++) strings.u16(text.charCodeAt(index));
        // Windows platform, Unicode BMP, US English
        table.u16(3).u16(1).u16(0x0409).u16(nameId);
        table.u16(strings.length - offset).u16(offset);
    }
    return table.append(strings);
}

function cmapTable(glyphs: BuiltGlyph[]): ByteWriter {
    const mapping = glyphs
        .map((glyph, glyphId) => ({ codePoint: glyph.codePoint, glyphId }))
        .filter((entry): entry is { codePoint: number; glyphId: number } => entry.codePoint != null)
        .sort((a, b) => a.codePoint - b.codePoint);
    type Range = { start: number; end: number; glyphId: number };
    const group = (entries: typeof mapping): Range[] => {
        const ranges: Range[] = [];
        for (const entry of entries) {
            const last = ranges[ranges.length - 1];
            if (
                last &&
                entry.codePoint === last.end + 1 &&
                entry.glyphId === last.glyphId + (last.end - last.start) + 1
            ) {
                last.end = entry.codePoint;
            } else {
                ranges.push({
                    start: entry.codePoint,
                    end: entry.codePoint,
                    glyphId: entry.glyphId,
                });
            }
        }
        return ranges;
    };

    const bmp = group(mapping.filter(entry => entry.codePoint < 0xffff));
    const segments = [...bmp, { start: 0xffff, end: 0xffff, glyphId: 0 }];
    const segCount = segments.length;
    const entrySelector = Math.floor(Math.log2(segCount));
    const searchRange = 2 ** entrySelector * 2;
    const format4 = new ByteWriter();
    format4
        .u16(4)
        .u16(16 + segCount * 8)
        .u16(0);
    format4
        .u16(segCount * 2)
        .u16(searchRange)
        .u16(entrySelector)
        .u16(segCount * 2 - searchRange);
    for (const segment of segments) format4.u16(segment.end);
    format4.u16(0);
    for (const segment of segments) format4.u16(segment.start);
    segments.forEach((segment, index) => {
        // The terminating 0xFFFF segment maps to glyph 0 through idDelta = 1.
        format4.u16(index === segCount - 1 ? 1 : (segment.glyphId - segment.start) & 0xffff);
    });
    for (let index = 0; index < segCount; index++) format4.u16(0);

    const hasAstral = mapping.some(entry => entry.codePoint > 0xffff);
    const table = new ByteWriter();
    const subtableCount = hasAstral ? 2 : 1;
    const firstOffset = 4 + subtableCount * 8;
    table.u16(0).u16(subtableCount);
    table.u16(3).u16(1).u32(firstOffset);
    if (hasAstral)
        table
            .u16(3)
            .u16(10)
            .u32(firstOffset + format4.length);
    table.append(format4);
    if (hasAstral) {
        const all = group(mapping);
        table
            .u16(12)
            .u16(0)
            .u32(16 + all.length * 12)
            .u32(0)
            .u32(all.length);
        for (const range of all) table.u32(range.start).u32(range.end).u32(range.glyphId);
    }
    return table;
}

// ---------------------------------------------------------------------------
// Font assembly
// ---------------------------------------------------------------------------

export function compileVariableFont(input: VariableFontInput): VariableFont {
    const { metrics, familyName } = input;
    const glyphs = buildGlyphs(input);
    const unitsPerEm = Math.round(metrics.unitsPerEm);
    const ascender = Math.round(metrics.ascent);
    const descender = -Math.abs(Math.round(metrics.descent));
    const lineGap = Math.max(0, Math.round(metrics.lineGap));

    // glyf + loca, with the font-wide statistics the header tables need.
    const glyf = new ByteWriter();
    const loca = new ByteWriter();
    const hmtx = new ByteWriter();
    const font: Bounds = { xMin: 0, yMin: 0, xMax: 0, yMax: 0 };
    let hasBounds = false;
    let maxPoints = 0;
    let maxContours = 0;
    let advanceWidthMax = 0;
    let minLeft = Infinity;
    let minRight = Infinity;
    let xMaxExtent = 0;
    let advanceSum = 0;
    let highest = ascender;
    let lowest = descender;
    for (const glyph of glyphs) {
        loca.u32(glyf.length);
        glyf.append(glyfRecord(glyph.regular));
        const bounds = boundsOf(glyph.regular);
        const boldBounds = boundsOf(glyph.bold);
        hmtx.u16(glyph.advanceRegular).i16(bounds?.xMin ?? 0);
        advanceWidthMax = Math.max(advanceWidthMax, glyph.advanceRegular, glyph.advanceBold);
        advanceSum += glyph.advanceRegular;
        maxContours = Math.max(maxContours, glyph.regular.length);
        maxPoints = Math.max(
            maxPoints,
            glyph.regular.reduce((sum, contour) => sum + contour.length, 0)
        );
        for (const each of [bounds, boldBounds]) {
            if (!each) continue;
            highest = Math.max(highest, each.yMax);
            lowest = Math.min(lowest, each.yMin);
        }
        if (!bounds) continue;
        if (!hasBounds) Object.assign(font, bounds);
        else {
            font.xMin = Math.min(font.xMin, bounds.xMin);
            font.yMin = Math.min(font.yMin, bounds.yMin);
            font.xMax = Math.max(font.xMax, bounds.xMax);
            font.yMax = Math.max(font.yMax, bounds.yMax);
        }
        hasBounds = true;
        minLeft = Math.min(minLeft, bounds.xMin);
        minRight = Math.min(minRight, glyph.advanceRegular - bounds.xMax);
        xMaxExtent = Math.max(xMaxExtent, bounds.xMax);
    }
    loca.u32(glyf.length);

    const seconds = Math.floor((input.timestamp ?? new Date()).getTime() / 1000);
    const macSeconds = seconds + MAC_EPOCH_OFFSET_SECONDS;
    const head = new ByteWriter();
    head.u16(1).u16(0).fixed(1);
    head.u32(0); // checkSumAdjustment, patched once the whole file is laid out
    head.u32(0x5f0f3cf5);
    head.u16(0x0003); // baseline at y = 0, left side bearing at x = 0
    head.u16(unitsPerEm);
    head.u32(Math.floor(macSeconds / 2 ** 32)).u32(macSeconds >>> 0);
    head.u32(Math.floor(macSeconds / 2 ** 32)).u32(macSeconds >>> 0);
    head.i16(font.xMin).i16(font.yMin).i16(font.xMax).i16(font.yMax);
    head.u16(0); // macStyle: the default instance is the regular
    head.u16(8); // lowestRecPPEM
    head.i16(2); // fontDirectionHint
    head.i16(1); // long loca offsets
    head.i16(0);

    const hhea = new ByteWriter();
    hhea.u16(1).u16(0).i16(ascender).i16(descender).i16(lineGap);
    hhea.u16(advanceWidthMax);
    hhea.i16(Number.isFinite(minLeft) ? minLeft : 0);
    hhea.i16(Number.isFinite(minRight) ? minRight : 0);
    hhea.i16(xMaxExtent);
    hhea.i16(1).i16(0).i16(0); // upright caret
    hhea.i16(0).i16(0).i16(0).i16(0);
    hhea.i16(0);
    hhea.u16(glyphs.length);

    const maxp = new ByteWriter();
    maxp.u32(0x00010000).u16(glyphs.length).u16(maxPoints).u16(maxContours);
    maxp.u16(0).u16(0); // no composite glyphs
    maxp.u16(1); // one zone: no twilight points without hinting
    for (let index = 0; index < 8; index++) maxp.u16(0);

    const codePoints = glyphs
        .map(glyph => glyph.codePoint)
        .filter((codePoint): codePoint is number => codePoint != null);
    const os2 = new ByteWriter();
    os2.u16(4);
    os2.i16(glyphs.length ? advanceSum / glyphs.length : 0);
    os2.u16(VARIABLE_WEIGHT_MIN).u16(5).u16(0);
    os2.i16(unitsPerEm * 0.65)
        .i16(unitsPerEm * 0.6)
        .i16(0)
        .i16(unitsPerEm * 0.075);
    os2.i16(unitsPerEm * 0.65)
        .i16(unitsPerEm * 0.6)
        .i16(0)
        .i16(unitsPerEm * 0.35);
    os2.i16(unitsPerEm * 0.05).i16(metrics.xHeight * 0.6);
    os2.i16(0);
    for (let index = 0; index < 10; index++) os2.u8(0); // PANOSE: any
    const latin1 = codePoints.some(codePoint => codePoint >= 0x80 && codePoint <= 0xff);
    os2.u32(1 | (latin1 ? 2 : 0))
        .u32(0)
        .u32(0)
        .u32(0);
    os2.tag('ATLR');
    os2.u16(0x00c0); // REGULAR | USE_TYPO_METRICS
    os2.u16(Math.min(0xffff, Math.min(...codePoints, 0xffff)));
    os2.u16(Math.min(0xffff, Math.max(...codePoints, 0)));
    os2.i16(ascender).i16(descender).i16(lineGap);
    os2.u16(Math.max(0, highest)).u16(Math.max(0, -lowest));
    os2.u32(1).u32(0); // code page 1252
    os2.i16(metrics.xHeight).i16(metrics.capHeight);
    os2.u16(0).u16(0x20).u16(0);

    const post = new ByteWriter();
    post.u32(0x00030000).fixed(0);
    post.i16(-unitsPerEm * 0.1).i16(unitsPerEm * 0.05);
    post.u32(0).u32(0).u32(0).u32(0).u32(0);

    const gasp = new ByteWriter();
    gasp.u16(1).u16(1).u16(0xffff).u16(0x000a); // grayscale + symmetric smoothing everywhere

    const kerningTables = input.kerning
        ? buildKerningTables(
              glyphs.map(g => g.char),
              input.kerning.regular,
              input.kerning.bold
          )
        : null;

    const rawEntries: Array<{ tag: string; length: number; bytes: Uint8Array }> = (
        [
            ['HVAR', hvarTable(glyphs)],
            ['OS/2', os2],
            ['STAT', statTable()],
            ['cmap', cmapTable(glyphs)],
            ['fvar', fvarTable()],
            ['gasp', gasp],
            ['glyf', glyf],
            ['gvar', gvarTable(glyphs)],
            ['head', head],
            ['hhea', hhea],
            ['hmtx', hmtx],
            ['loca', loca],
            ['maxp', maxp],
            ['name', nameTable(familyName)],
            ['post', post],
        ] as const
    ).map(([tag, writer]) => ({ tag, length: writer.length, bytes: writer.pad(4).toUint8Array() }));

    if (kerningTables) {
        const pad4 = (src: Uint8Array) => {
            const out = new Uint8Array((src.length + 3) & ~3);
            out.set(src);
            return out;
        };
        rawEntries.push({
            tag: 'GPOS',
            length: kerningTables.gpos.length,
            bytes: pad4(kerningTables.gpos),
        });
        if (kerningTables.gdef) {
            rawEntries.push({
                tag: 'GDEF',
                length: kerningTables.gdef.length,
                bytes: pad4(kerningTables.gdef),
            });
        }
    }

    const tables = rawEntries.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));

    const file = new ByteWriter();
    const entrySelector = Math.floor(Math.log2(tables.length));
    const searchRange = 2 ** entrySelector * 16;
    file.u32(0x00010000).u16(tables.length);
    file.u16(searchRange)
        .u16(entrySelector)
        .u16(tables.length * 16 - searchRange);
    let offset = 12 + tables.length * 16;
    let headOffset = 0;
    for (const table of tables) {
        if (table.tag === 'head') headOffset = offset;
        file.tag(table.tag).u32(tableChecksum(table.bytes)).u32(offset).u32(table.length);
        offset += table.bytes.length;
    }
    for (const table of tables) file.append(Array.from(table.bytes));
    file.setU32(headOffset + 8, (0xb1b0afba - tableChecksum(file.toUint8Array())) >>> 0);

    return {
        buffer: file.toUint8Array().buffer,
        glyphs: glyphs.map(glyph => ({
            char: glyph.char,
            points: glyph.regular.reduce((sum, contour) => sum + contour.length, 0),
            contours: glyph.regular.length,
            varies:
                glyph.advanceBold !== glyph.advanceRegular ||
                glyph.regular.some((contour, contourIndex) =>
                    contour.some((point, pointIndex) => {
                        const target = glyph.bold[contourIndex][pointIndex];
                        return target.x !== point.x || target.y !== point.y;
                    })
                ),
            issue: glyph.issue,
        })),
        tables: tables.map(({ tag, length }) => ({ tag, length })),
    };
}

export function ttfBlob(buffer: ArrayBuffer): Blob {
    return new Blob([buffer], { type: 'font/ttf' });
}
