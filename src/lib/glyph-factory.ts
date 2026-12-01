import type { PathCommand } from 'fontkit';
import { cloneCommands, sameStructure } from './bezier-studio';
import { addAccent, type accentRecipe } from './glyph-accents';
import type { GlyphOutline, OutlineMetrics } from './font-outline';
import { bboxOf, sampleCommands, shoelace, splitContours } from './path-geom';
import { constructionO, spaceGlyph, type TdGlyph } from './td-outline';
import type { MasterSet } from './variable-masters';

/**
 * Creating a glyph that exists in both masters from the first second: where its
 * outline comes from (the course face, a letter already drawn, a base shape) and
 * how its Bold is obtained. Whatever the route, Regular and Bold leave here with
 * the same points in the same order, so the new glyph interpolates at once.
 */

type Point = { x: number; y: number };

export type GlyphPair = { regular: TdGlyph; bold: TdGlyph };

export type BaseShape = 'stem' | 'round';

/** How a letter already drawn is turned into the new one. */
export type DeriveTransform = 'none' | 'mirror' | 'flip' | 'rotate';

export type GlyphStart =
    | { kind: 'reference'; outline: GlyphOutline }
    | {
          kind: 'accent';
          mark: NonNullable<ReturnType<typeof accentRecipe>>['mark'];
          regular: TdGlyph;
          bold: TdGlyph | null;
      }
    | { kind: 'derive'; regular: TdGlyph; bold: TdGlyph | null; transform: DeriveTransform }
    | { kind: 'shape'; shape: BaseShape };

/**
 * `auto` thickens the Regular, `copy` repeats it unchanged, `inherit` reuses the
 * Bold of the letter the glyph is derived from.
 */
export type BoldRecipe = 'auto' | 'copy' | 'inherit';

/** A counter (or a stroke being thinned) never gives up more than this share of itself. */
const SHRINK_LIMIT = 0.3;
/** Half of the stem gained by the Bold: 0.35 on each side is a stem 1.7 times wider. */
const BOLD_GAIN = 0.35;

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function boxOf(commands: readonly PathCommand[]) {
    const samples = sampleCommands(commands as PathCommand[], 24);
    return samples.length ? bboxOf(samples) : null;
}

/** Distance each side of a stroke moves out for the automatic Bold. */
export function boldOffset(stem: number): number {
    return Math.max(1, Math.round(stem * BOLD_GAIN));
}

/** Height a new letter should reach: x-height, or the capitals for tall ones. */
export function bodyHeight(char: string, metrics: OutlineMetrics): number {
    const tall = 'bdfhkltß'.includes(char) || char !== char.toLowerCase() || /\d/.test(char);
    return tall ? metrics.capHeight : metrics.xHeight;
}

function offsetContour(contour: PathCommand[], amount: number, side: number): PathCommand[] {
    const next = cloneCommands(contour);
    const points: { cmd: number; arg: number; x: number; y: number }[] = [];
    contour.forEach((cmd, cmdIndex) => {
        if (cmd.command === 'closePath') return;
        for (let arg = 0; arg + 1 < cmd.args.length; arg += 2) {
            points.push({ cmd: cmdIndex, arg, x: cmd.args[arg], y: cmd.args[arg + 1] });
        }
    });
    if (points.length < 3) return next;
    const first = points[0];
    const last = points[points.length - 1];
    // A start point repeated before closing is one node: it must move as one.
    const seam = Math.hypot(last.x - first.x, last.y - first.y) < 0.5;
    const ring = seam ? points.slice(0, -1) : points;
    const count = ring.length;

    const shifts = ring.map((point, index): Point => {
        // Direction of travel through this point, skipping points stacked on it.
        const direction = (step: 1 | -1): Point | null => {
            for (let hop = 1; hop < count; hop++) {
                const other = ring[(((index + step * hop) % count) + count) % count];
                const dx = (other.x - point.x) * step;
                const dy = (other.y - point.y) * step;
                const length = Math.hypot(dx, dy);
                if (length > 1e-6) return { x: dx / length, y: dy / length };
            }
            return null;
        };
        const arriving = direction(-1);
        const leaving = direction(1);
        if (!arriving || !leaving) return { x: 0, y: 0 };
        // Each leg of the control polygon moves out by `amount`; a point lands where
        // its two shifted legs meet. Sharp turns are capped at twice the amount.
        const nx = (arriving.y + leaving.y) * side;
        const ny = -(arriving.x + leaving.x) * side;
        const spread = 1 + arriving.x * leaving.x + arriving.y * leaving.y;
        const factor = amount / Math.max(spread, 0.5);
        return { x: nx * factor, y: ny * factor };
    });

    ring.forEach((point, index) => {
        next[point.cmd].args[point.arg] = round2(point.x + shifts[index].x);
        next[point.cmd].args[point.arg + 1] = round2(point.y + shifts[index].y);
    });
    if (seam) {
        next[last.cmd].args[last.arg] = next[first.cmd].args[first.arg];
        next[last.cmd].args[last.arg + 1] = next[first.cmd].args[first.arg + 1];
    }
    return next;
}

/**
 * Moves every stroke edge out by `amount` (or in, when negative) without adding,
 * removing or reordering a single point: the result interpolates with its source.
 * Counters shrink while outer contours grow, whichever way the glyph is wound.
 */
export function emboldenCommands(commands: readonly PathCommand[], amount: number): PathCommand[] {
    const shapes = splitContours(commands as PathCommand[]).map(contour => {
        const samples = sampleCommands(contour, 8);
        return {
            contour,
            area: shoelace(samples),
            box: samples.length ? bboxOf(samples) : null,
        };
    });
    const outer = shapes.reduce(
        (best, shape) => (Math.abs(shape.area) > Math.abs(best) ? shape.area : best),
        0
    );
    if (!outer || !amount) return cloneCommands(commands);
    // Ink lies to the left of a counter-clockwise outer contour and of its counters.
    const side = outer > 0 ? 1 : -1;
    return shapes.flatMap(({ contour, area, box }) => {
        const counter = area * outer < 0;
        const shrinking = counter === amount > 0;
        const room = box ? Math.min(box.maxX - box.minX, box.maxY - box.minY) : 0;
        const reach = shrinking
            ? Math.sign(amount) * Math.min(Math.abs(amount), room * SHRINK_LIMIT)
            : amount;
        return offsetContour(contour, reach, side);
    });
}

/**
 * The automatic Bold of a glyph. The outline is thickened, then squeezed back to
 * its original height (a Bold keeps the baseline and the x-height, which also
 * leaves horizontal strokes a little thinner than stems) and slid back to its
 * left bearing; the advance grows by what the letter gained in width.
 */
export function emboldenGlyph(glyph: TdGlyph, amount: number): TdGlyph {
    const before = boxOf(glyph.commands);
    const grown = emboldenCommands(glyph.commands, amount);
    const after = boxOf(grown);
    if (!before || !after) return { ...glyph, commands: grown };
    const height = after.maxY - after.minY;
    const scale = height > 0 ? (before.maxY - before.minY) / height : 1;
    const dx = before.minX - after.minX;
    return {
        ...glyph,
        commands: grown.map(cmd => ({
            command: cmd.command,
            args: cmd.args.map((value, index) =>
                index % 2 === 0
                    ? round2(value + dx)
                    : round2(before.minY + (value - after.minY) * scale)
            ),
        })),
        advance: Math.max(
            0,
            Math.round(glyph.advance + (after.maxX - after.minX) - (before.maxX - before.minX))
        ),
    };
}

/**
 * Mirrors or turns an outline inside its own advance: `mirror` makes a d from a
 * b, `flip` a p from a b, `rotate` a u from an n. The pivot height is the middle
 * of the body the letter stands in.
 */
export function transformCommands(
    commands: readonly PathCommand[],
    transform: DeriveTransform,
    frame: { advance: number; height: number }
): PathCommand[] {
    if (transform === 'none') return cloneCommands(commands);
    const mirrorX = transform === 'mirror' || transform === 'rotate';
    const mirrorY = transform === 'flip' || transform === 'rotate';
    return commands.map(cmd => ({
        command: cmd.command,
        args: cmd.args.map((value, index) =>
            index % 2 === 0
                ? mirrorX
                    ? round2(frame.advance - value)
                    : value
                : mirrorY
                  ? round2(frame.height - value)
                  : value
        ),
    }));
}

/** A closed rectangle, wound counter-clockwise. */
export function rectangleContour(x0: number, y0: number, x1: number, y1: number): PathCommand[] {
    return [
        { command: 'moveTo', args: [x0, y0] },
        { command: 'lineTo', args: [x1, y0] },
        { command: 'lineTo', args: [x1, y1] },
        { command: 'lineTo', args: [x0, y1] },
        { command: 'closePath', args: [] },
    ];
}

function shapeGlyph(
    char: string,
    shape: BaseShape,
    metrics: OutlineMetrics,
    stem: number
): TdGlyph {
    const height = bodyHeight(char, metrics);
    const bearing = Math.round(metrics.unitsPerEm * 0.08);
    const width = Math.round(stem);
    if (shape === 'stem') {
        return {
            char,
            advance: width + 2 * bearing,
            commands: rectangleContour(bearing, 0, bearing + width, height),
            source: 'construction',
        };
    }
    const advance = Math.round(height * 1.08);
    return {
        char,
        advance,
        commands: constructionO({ stem: width, advance, xHeight: height }),
        source: 'construction',
    };
}

/** Bold recipes that make sense for a starting point, the preferred one first. */
export function boldRecipesFor(start: GlyphStart): BoldRecipe[] {
    const inherit =
        (start.kind === 'derive' || start.kind === 'accent') &&
        !!start.bold &&
        sameStructure(start.regular.commands, start.bold.commands);
    return inherit ? ['inherit', 'auto', 'copy'] : ['auto', 'copy'];
}

export function buildGlyphPair({
    char,
    start,
    recipe,
    metrics,
    stem,
}: {
    char: string;
    start: GlyphStart;
    recipe: BoldRecipe;
    metrics: OutlineMetrics;
    /** Regular stem width, in font units: it sizes base shapes and the automatic Bold. */
    stem: number;
}): GlyphPair {
    if (char === ' ') {
        const advance =
            start.kind === 'reference' && start.outline.advanceWidth > 0
                ? start.outline.advanceWidth
                : Math.round(metrics.unitsPerEm / 4);
        return { regular: spaceGlyph(advance), bold: spaceGlyph(advance) };
    }
    let regular: TdGlyph;
    let inherited: TdGlyph | null = null;
    if (start.kind === 'reference') {
        regular = {
            char,
            advance: start.outline.advanceWidth,
            commands: cloneCommands(start.outline.commands),
            source: 'construction',
        };
    } else if (start.kind === 'shape') {
        regular = shapeGlyph(char, start.shape, metrics, stem);
    } else {
        const derive = (source: TdGlyph): TdGlyph =>
            start.kind === 'accent'
                ? addAccent(char, source, start.mark, metrics)
                : {
                      char,
                      advance: source.advance,
                      commands: transformCommands(source.commands, start.transform, {
                          advance: source.advance,
                          height: bodyHeight(start.regular.char, metrics),
                      }),
                      source: 'construction',
                  };
        regular = derive(start.regular);
        if (start.bold && sameStructure(start.regular.commands, start.bold.commands)) {
            inherited = derive(start.bold);
        }
    }
    const bold =
        recipe === 'inherit' && inherited
            ? inherited
            : recipe === 'copy'
              ? { ...regular, commands: cloneCommands(regular.commands) }
              : emboldenGlyph(regular, boldOffset(stem));
    return { regular, bold };
}

function upsert(list: TdGlyph[], glyph: TdGlyph): TdGlyph[] {
    // Replaced in place: a glyph keeps its rank in the font when it is redrawn.
    return list.some(item => item.char === glyph.char)
        ? list.map(item => (item.char === glyph.char ? glyph : item))
        : [...list, glyph];
}

export function withGlyphPair(masters: MasterSet, pair: GlyphPair): MasterSet {
    return {
        regular: upsert(masters.regular, pair.regular),
        bold: upsert(masters.bold, pair.bold),
    };
}

export function withMasterGlyph(
    masters: MasterSet,
    slot: 'regular' | 'bold',
    glyph: TdGlyph
): MasterSet {
    return slot === 'bold'
        ? { regular: masters.regular, bold: upsert(masters.bold, glyph) }
        : { regular: upsert(masters.regular, glyph), bold: masters.bold };
}

export function withoutGlyph(masters: MasterSet, char: string): MasterSet {
    return {
        regular: masters.regular.filter(glyph => glyph.char !== char),
        bold: masters.bold.filter(glyph => glyph.char !== char),
    };
}

/**
 * Rebuilds one master of a glyph from the other, for a letter that exists in a
 * single master or whose two drawings no longer share a structure.
 */
export function masterFromOther(
    source: TdGlyph,
    target: 'regular' | 'bold',
    recipe: 'auto' | 'copy',
    stem: number
): TdGlyph {
    if (source.char === ' ') return spaceGlyph(source.advance);
    if (recipe === 'copy') return { ...source, commands: cloneCommands(source.commands) };
    // Thinning a Bold travels the same distance back as thickening a Regular.
    return emboldenGlyph(source, target === 'bold' ? boldOffset(stem) : -boldOffset(stem));
}
