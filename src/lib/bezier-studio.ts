import type { PathCommand } from 'fontkit';
import { sampleCommands, shoelace, splitContours } from './path-geom';

/**
 * Geometry behind the glyph editor: reading a path as anchors and handles,
 * moving them, and the structural edits of a pen tool (insert, delete, convert).
 * Everything is immutable and free of DOM so the editor component stays thin
 * and the rules that keep two masters interpolable can be tested directly.
 */

export type Point = { x: number; y: number };

export type EditableHandle = {
    id: string;
    cmdIndex: number;
    argIndex: number;
    kind: 'anchor' | 'control';
    x: number;
    y: number;
    /** Anchors only: both handles leave the point on one line. */
    smooth: boolean;
    /** Controls only: the on-curve points this handle pulls from. */
    levers: Point[];
};

export type CurvatureCombSegment = {
    outlinePoints: Array<{ x: number; y: number }>;
    combPoints: Array<{ x: number; y: number }>;
    needles: Array<{ x1: number; y1: number; x2: number; y2: number }>;
};

export type StructuralEdit =
    | { kind: 'insert'; cmdIndex: number; t: number }
    | { kind: 'delete'; cmdIndex: number }
    | { kind: 'convert'; cmdIndex: number }
    /** Appends a whole closed contour: a stem, a bowl, a counter. */
    | { kind: 'add-contour'; contour: PathCommand[] }
    /** Removes the contour this command belongs to. */
    | { kind: 'remove-contour'; cmdIndex: number }
    /** Reverses the direction of a contour: a shape becomes a counter, and back. */
    | { kind: 'reverse-contour'; cmdIndex: number };

export type StructuralResult = {
    commands: PathCommand[];
    /** Command whose anchor should be selected after the edit, if any. */
    select: number | null;
};

type Contour = {
    /** Index of the moveTo. */
    start: number;
    /** Last drawing command; equals `start` for a lone moveTo. */
    lastDraw: number;
    close: number | null;
    /** The last anchor repeats the start point: both are one node on screen. */
    seam: boolean;
};

export function cloneCommands(commands: readonly PathCommand[]): PathCommand[] {
    return commands.map(cmd => ({
        command: cmd.command,
        args: [...cmd.args],
    }));
}

export function snapValue(value: number, grid: number): number {
    if (grid <= 1) return Math.round(value);
    return Math.round(value / grid) * grid;
}

function anchorOf(cmd: PathCommand): Point {
    return { x: cmd.args[cmd.args.length - 2], y: cmd.args[cmd.args.length - 1] };
}

function contourAt(commands: readonly PathCommand[], cmdIndex: number): Contour {
    let start = Math.min(cmdIndex, commands.length - 1);
    while (start > 0 && commands[start].command !== 'moveTo') start--;
    let end = start + 1;
    while (end < commands.length && commands[end].command !== 'moveTo') end++;
    let close: number | null = null;
    for (let index = start + 1; index < end; index++) {
        if (commands[index].command === 'closePath') {
            close = index;
            break;
        }
    }
    const lastDraw = (close ?? end) - 1;
    const first = anchorOf(commands[start]);
    const last = lastDraw > start ? anchorOf(commands[lastDraw]) : null;
    return {
        start,
        lastDraw,
        close,
        seam: !!last && Math.hypot(last.x - first.x, last.y - first.y) < 0.5,
    };
}

function isAnchorAddress(cmd: PathCommand, argIndex: number): boolean {
    return cmd.command !== 'closePath' && argIndex === cmd.args.length - 2;
}

/** Segment arriving at the node of `cmdIndex`, or null for the implicit closing line. */
function incomingOf(contour: Contour, cmdIndex: number): number | null {
    if (cmdIndex > contour.start) return cmdIndex;
    return contour.seam ? contour.lastDraw : null;
}

/** Segment leaving the node of `cmdIndex`, or null for the implicit closing line. */
function outgoingOf(contour: Contour, cmdIndex: number): number | null {
    if (cmdIndex < contour.lastDraw) return cmdIndex + 1;
    return contour.seam && contour.lastDraw > contour.start ? contour.start + 1 : null;
}

type HandleAddress = { cmdIndex: number; argIndex: number };

function nodeHandles(
    commands: readonly PathCommand[],
    cmdIndex: number
): { incoming: HandleAddress | null; outgoing: HandleAddress | null } {
    const contour = contourAt(commands, cmdIndex);
    const incoming = incomingOf(contour, cmdIndex);
    const outgoing = outgoingOf(contour, cmdIndex);
    return {
        incoming:
            incoming != null && commands[incoming].command === 'bezierCurveTo'
                ? { cmdIndex: incoming, argIndex: 2 }
                : null,
        outgoing:
            outgoing != null && commands[outgoing].command === 'bezierCurveTo'
                ? { cmdIndex: outgoing, argIndex: 0 }
                : null,
    };
}

function pointAt(commands: readonly PathCommand[], address: HandleAddress): Point {
    const args = commands[address.cmdIndex].args;
    return { x: args[address.argIndex], y: args[address.argIndex + 1] };
}

/** A node is smooth when its two cubic handles point in opposite directions. */
export function isSmoothNode(commands: readonly PathCommand[], cmdIndex: number): boolean {
    const cmd = commands[cmdIndex];
    if (!cmd || cmd.command === 'closePath') return false;
    const { incoming, outgoing } = nodeHandles(commands, cmdIndex);
    if (!incoming || !outgoing) return false;
    const node = anchorOf(cmd);
    const a = pointAt(commands, incoming);
    const b = pointAt(commands, outgoing);
    const ax = a.x - node.x;
    const ay = a.y - node.y;
    const bx = b.x - node.x;
    const by = b.y - node.y;
    const lengths = Math.hypot(ax, ay) * Math.hypot(bx, by);
    if (lengths < 1e-6) return false;
    // Within about three degrees of a straight line, and on opposite sides.
    return Math.abs(ax * by - ay * bx) / lengths < 0.05 && ax * bx + ay * by < 0;
}

/** Node a cubic handle belongs to, and the handle facing it across that node. */
function handleContext(
    commands: readonly PathCommand[],
    cmdIndex: number,
    argIndex: number
): { node: number; opposite: HandleAddress | null } | null {
    const cmd = commands[cmdIndex];
    if (cmd?.command !== 'bezierCurveTo' || argIndex > 2) return null;
    const contour = contourAt(commands, cmdIndex);
    if (argIndex === 2) {
        return { node: cmdIndex, opposite: nodeHandles(commands, cmdIndex).outgoing };
    }
    const node = cmdIndex - 1 === contour.start && contour.seam ? contour.lastDraw : cmdIndex - 1;
    return { node, opposite: nodeHandles(commands, node).incoming };
}

/** True when dragging this handle should keep its node smooth. */
export function isSmoothHandle(
    commands: readonly PathCommand[],
    cmdIndex: number,
    argIndex: number
): boolean {
    const context = handleContext(commands, cmdIndex, argIndex);
    return !!context?.opposite && isSmoothNode(commands, context.node);
}

export function extractEditableHandles(commands: readonly PathCommand[]): EditableHandle[] {
    const handles: EditableHandle[] = [];
    let previous: Point = { x: 0, y: 0 };

    commands.forEach((cmd, cmdIndex) => {
        if (cmd.command === 'closePath') return;
        const anchor = anchorOf(cmd);
        if (cmd.command === 'quadraticCurveTo') {
            handles.push({
                id: `${cmdIndex}:0`,
                cmdIndex,
                argIndex: 0,
                kind: 'control',
                x: cmd.args[0],
                y: cmd.args[1],
                smooth: false,
                levers: [previous, anchor],
            });
        } else if (cmd.command === 'bezierCurveTo') {
            handles.push({
                id: `${cmdIndex}:0`,
                cmdIndex,
                argIndex: 0,
                kind: 'control',
                x: cmd.args[0],
                y: cmd.args[1],
                smooth: false,
                levers: [previous],
            });
            handles.push({
                id: `${cmdIndex}:2`,
                cmdIndex,
                argIndex: 2,
                kind: 'control',
                x: cmd.args[2],
                y: cmd.args[3],
                smooth: false,
                levers: [anchor],
            });
        }
        previous = anchor;
        // On a seam the start point and the last anchor are one node: the last
        // anchor stands for both, so the node is listed (and grabbed) once.
        if (cmd.command === 'moveTo' && contourAt(commands, cmdIndex).seam) return;
        const argIndex = cmd.args.length - 2;
        handles.push({
            id: `${cmdIndex}:${argIndex}`,
            cmdIndex,
            argIndex,
            kind: 'anchor',
            x: anchor.x,
            y: anchor.y,
            smooth: isSmoothNode(commands, cmdIndex),
            levers: [],
        });
    });

    return handles;
}

/**
 * Moves one anchor or handle immutably. An anchor carries its handles along and
 * keeps a repeated start point joined. With `keepSmooth`, the handle facing the
 * dragged one rotates to stay aligned, as on a smooth node in a font editor.
 */
export function moveEditableHandle(
    commands: readonly PathCommand[],
    cmdIndex: number,
    argIndex: number,
    nextX: number,
    nextY: number,
    snapGrid = 1,
    options: { keepSmooth?: boolean } = {}
): PathCommand[] {
    const next = cloneCommands(commands);
    const target = next[cmdIndex];
    if (!target || argIndex < 0 || argIndex + 1 >= target.args.length) return next;
    if (!Number.isFinite(nextX) || !Number.isFinite(nextY)) return next;

    const sx = snapValue(nextX, snapGrid);
    const sy = snapValue(nextY, snapGrid);
    const dx = sx - target.args[argIndex];
    const dy = sy - target.args[argIndex + 1];

    if (!isAnchorAddress(target, argIndex)) {
        const context = options.keepSmooth ? handleContext(commands, cmdIndex, argIndex) : null;
        target.args[argIndex] = sx;
        target.args[argIndex + 1] = sy;
        if (context?.opposite) {
            const node = anchorOf(next[context.node]);
            const facing = pointAt(commands, context.opposite);
            const reach = Math.hypot(facing.x - node.x, facing.y - node.y);
            const pull = Math.hypot(sx - node.x, sy - node.y);
            if (pull > 1e-6) {
                const args = next[context.opposite.cmdIndex].args;
                args[context.opposite.argIndex] = Math.round(
                    node.x - ((sx - node.x) / pull) * reach
                );
                args[context.opposite.argIndex + 1] = Math.round(
                    node.y - ((sy - node.y) / pull) * reach
                );
            }
        }
        return next;
    }

    const contour = contourAt(commands, cmdIndex);
    const { incoming, outgoing } = nodeHandles(commands, cmdIndex);
    const nodes =
        contour.seam && (cmdIndex === contour.start || cmdIndex === contour.lastDraw)
            ? [contour.start, contour.lastDraw]
            : [cmdIndex];
    for (const node of nodes) {
        const args = next[node].args;
        args[args.length - 2] = sx;
        args[args.length - 1] = sy;
    }
    for (const handle of [incoming, outgoing]) {
        if (!handle) continue;
        const args = next[handle.cmdIndex].args;
        args[handle.argIndex] = Math.round(args[handle.argIndex] + dx);
        args[handle.argIndex + 1] = Math.round(args[handle.argIndex + 1] + dy);
    }
    return next;
}

// ---------------------------------------------------------------------------
// Segments
// ---------------------------------------------------------------------------

type Segment = { kind: 'line' | 'quadratic' | 'cubic'; points: Point[] };

/** Segment drawn by a command; a closePath is the line back to the start point. */
function segmentOf(commands: readonly PathCommand[], cmdIndex: number): Segment | null {
    const cmd = commands[cmdIndex];
    if (!cmd || cmd.command === 'moveTo') return null;
    const contour = contourAt(commands, cmdIndex);
    if (cmd.command === 'closePath') {
        return {
            kind: 'line',
            points: [anchorOf(commands[contour.lastDraw]), anchorOf(commands[contour.start])],
        };
    }
    const from = anchorOf(commands[cmdIndex - 1]);
    const a = cmd.args;
    if (cmd.command === 'lineTo') return { kind: 'line', points: [from, { x: a[0], y: a[1] }] };
    if (cmd.command === 'quadraticCurveTo') {
        return {
            kind: 'quadratic',
            points: [from, { x: a[0], y: a[1] }, { x: a[2], y: a[3] }],
        };
    }
    return {
        kind: 'cubic',
        points: [from, { x: a[0], y: a[1] }, { x: a[2], y: a[3] }, { x: a[4], y: a[5] }],
    };
}

function lerp(a: Point, b: Point, t: number): Point {
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** De Casteljau: every intermediate level, from the control polygon to the point. */
function casteljau(points: Point[], t: number): Point[][] {
    const levels = [points];
    while (levels[levels.length - 1].length > 1) {
        const level = levels[levels.length - 1];
        levels.push(level.slice(1).map((point, index) => lerp(level[index], point, t)));
    }
    return levels;
}

export function pointOnSegment(
    commands: readonly PathCommand[],
    cmdIndex: number,
    t: number
): Point | null {
    const segment = segmentOf(commands, cmdIndex);
    if (!segment) return null;
    const levels = casteljau(segment.points, t);
    return levels[levels.length - 1][0];
}

export type OutlineHit = Point & { cmdIndex: number; t: number; distance: number };

function evalSegment(segment: Segment, t: number): Point {
    const pts = segment.points;
    const u = 1 - t;
    if (segment.kind === 'line') {
        return { x: pts[0].x + (pts[1].x - pts[0].x) * t, y: pts[0].y + (pts[1].y - pts[0].y) * t };
    }
    if (segment.kind === 'quadratic') {
        const uu = u * u;
        const twoUt = 2 * u * t;
        const tt = t * t;
        return {
            x: uu * pts[0].x + twoUt * pts[1].x + tt * pts[2].x,
            y: uu * pts[0].y + twoUt * pts[1].y + tt * pts[2].y,
        };
    }
    const u2 = u * u;
    const t2 = t * t;
    const u3 = u2 * u;
    const threeU2T = 3 * u2 * t;
    const threeUT2 = 3 * u * t2;
    const t3 = t2 * t;
    return {
        x: u3 * pts[0].x + threeU2T * pts[1].x + threeUT2 * pts[2].x + t3 * pts[3].x,
        y: u3 * pts[0].y + threeU2T * pts[1].y + threeUT2 * pts[2].y + t3 * pts[3].y,
    };
}

/** Closest point of the outline to (x, y): where a pen click would land. */
export function nearestOnOutline(
    commands: readonly PathCommand[],
    x: number,
    y: number
): OutlineHit | null {
    let best: OutlineHit | null = null;
    for (let cmdIndex = 0; cmdIndex < commands.length; cmdIndex++) {
        const cmd = commands[cmdIndex];
        if (cmd.command === 'moveTo') continue;
        if (cmd.command === 'closePath' && contourAt(commands, cmdIndex).seam) continue;
        const segment = segmentOf(commands, cmdIndex);
        if (!segment) continue;

        if (segment.kind === 'line') {
            const a = segment.points[0];
            const b = segment.points[1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const lenSq = dx * dx + dy * dy;
            const t =
                lenSq > 1e-12
                    ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lenSq))
                    : 0;
            const px = a.x + dx * t;
            const py = a.y + dy * t;
            const distance = Math.hypot(px - x, py - y);
            if (!best || distance < best.distance) {
                best = { x: px, y: py, cmdIndex, t, distance };
            }
            continue;
        }

        const samples = 16;
        let bestT = 0;
        let bestDistSq = Infinity;
        for (let step = 0; step <= samples; step++) {
            const t = step / samples;
            const p = evalSegment(segment, t);
            const dSq = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
            if (dSq < bestDistSq) {
                bestDistSq = dSq;
                bestT = t;
            }
        }
        // Ternary search around the best sample: distance is unimodal locally.
        let low = Math.max(0, bestT - 1 / samples);
        let high = Math.min(1, bestT + 1 / samples);
        for (let round = 0; round < 20; round++) {
            const ta = low + (high - low) / 3;
            const tb = high - (high - low) / 3;
            const pa = evalSegment(segment, ta);
            const pb = evalSegment(segment, tb);
            const daSq = (pa.x - x) * (pa.x - x) + (pa.y - y) * (pa.y - y);
            const dbSq = (pb.x - x) * (pb.x - x) + (pb.y - y) * (pb.y - y);
            if (daSq < dbSq) high = tb;
            else low = ta;
        }
        const refinedT = (low + high) / 2;
        const rp = evalSegment(segment, refinedT);
        const rDistSq = (rp.x - x) * (rp.x - x) + (rp.y - y) * (rp.y - y);
        const finalT = rDistSq < bestDistSq ? refinedT : bestT;
        const fp = rDistSq < bestDistSq ? rp : evalSegment(segment, bestT);
        const distance = Math.hypot(fp.x - x, fp.y - y);
        if (!best || distance < best.distance) {
            best = { x: fp.x, y: fp.y, cmdIndex, t: finalT, distance };
        }
    }
    return best;
}

// ---------------------------------------------------------------------------
// Structural edits
// ---------------------------------------------------------------------------

function rounded(point: Point): [number, number] {
    return [Math.round(point.x), Math.round(point.y)];
}

function insertAnchor(
    commands: readonly PathCommand[],
    cmdIndex: number,
    t: number
): StructuralResult | null {
    const segment = segmentOf(commands, cmdIndex);
    if (!segment || !(t > 0 && t < 1)) return null;
    const levels = casteljau(segment.points, t);
    const split = levels[levels.length - 1][0];
    const end = segment.points[segment.points.length - 1];
    const next = cloneCommands(commands);

    if (commands[cmdIndex].command === 'closePath') {
        next.splice(cmdIndex, 0, { command: 'lineTo', args: rounded(split) });
    } else if (segment.kind === 'line') {
        next.splice(
            cmdIndex,
            1,
            { command: 'lineTo', args: rounded(split) },
            {
                command: 'lineTo',
                args: [end.x, end.y],
            }
        );
    } else if (segment.kind === 'quadratic') {
        next.splice(
            cmdIndex,
            1,
            { command: 'quadraticCurveTo', args: [...rounded(levels[1][0]), ...rounded(split)] },
            { command: 'quadraticCurveTo', args: [...rounded(levels[1][1]), end.x, end.y] }
        );
    } else {
        next.splice(
            cmdIndex,
            1,
            {
                command: 'bezierCurveTo',
                args: [...rounded(levels[1][0]), ...rounded(levels[2][0]), ...rounded(split)],
            },
            {
                command: 'bezierCurveTo',
                args: [...rounded(levels[2][1]), ...rounded(levels[1][2]), end.x, end.y],
            }
        );
    }
    return { commands: next, select: cmdIndex };
}

/** One segment standing in for two, once the anchor between them is removed. */
function mergeSegments(from: Point, first: PathCommand, second: PathCommand): PathCommand {
    const end = anchorOf(second);
    if (first.command === 'lineTo' && second.command === 'lineTo') {
        return { command: 'lineTo', args: [end.x, end.y] };
    }
    if (first.command === 'quadraticCurveTo' && second.command === 'quadraticCurveTo') {
        // The merged control sits where the two outer tangents meet.
        const ax = first.args[0] - from.x;
        const ay = first.args[1] - from.y;
        const bx = second.args[0] - end.x;
        const by = second.args[1] - end.y;
        const cross = ax * by - ay * bx;
        if (Math.abs(cross) > 1e-6) {
            const s = ((end.x - from.x) * by - (end.y - from.y) * bx) / cross;
            if (s > 0) {
                return {
                    command: 'quadraticCurveTo',
                    args: [Math.round(from.x + ax * s), Math.round(from.y + ay * s), end.x, end.y],
                };
            }
        }
        return {
            command: 'quadraticCurveTo',
            args: [
                Math.round((first.args[0] + second.args[0]) / 2),
                Math.round((first.args[1] + second.args[1]) / 2),
                end.x,
                end.y,
            ],
        };
    }
    if (first.command === 'quadraticCurveTo' && second.command === 'lineTo') {
        return { command: 'quadraticCurveTo', args: [first.args[0], first.args[1], end.x, end.y] };
    }
    if (first.command === 'lineTo' && second.command === 'quadraticCurveTo') {
        return {
            command: 'quadraticCurveTo',
            args: [second.args[0], second.args[1], end.x, end.y],
        };
    }
    // At least one cubic: keep the outer handle of each side, retracted if the
    // side was straight, so the curve still leaves and arrives the same way.
    const leave =
        first.command === 'lineTo'
            ? [from.x, from.y]
            : first.command === 'quadraticCurveTo'
              ? [
                    Math.round(from.x + ((first.args[0] - from.x) * 2) / 3),
                    Math.round(from.y + ((first.args[1] - from.y) * 2) / 3),
                ]
              : [first.args[0], first.args[1]];
    const arrive =
        second.command === 'lineTo'
            ? [end.x, end.y]
            : second.command === 'quadraticCurveTo'
              ? [
                    Math.round(end.x + ((second.args[0] - end.x) * 2) / 3),
                    Math.round(end.y + ((second.args[1] - end.y) * 2) / 3),
                ]
              : [second.args[2], second.args[3]];
    return { command: 'bezierCurveTo', args: [...leave, ...arrive, end.x, end.y] };
}

function deleteAnchor(commands: readonly PathCommand[], cmdIndex: number): StructuralResult | null {
    const cmd = commands[cmdIndex];
    if (!cmd || cmd.command === 'closePath') return null;
    const contour = contourAt(commands, cmdIndex);
    const nodeCount = contour.lastDraw - contour.start + (contour.seam ? 0 : 1);
    // A contour needs two nodes to enclose anything once a point is gone.
    if (nodeCount < 3) return null;
    const next = cloneCommands(commands);
    const first = contour.start + 1;

    if (cmdIndex === contour.start || (contour.seam && cmdIndex === contour.lastDraw)) {
        const start = anchorOf(commands[first]);
        if (contour.seam) {
            const from = anchorOf(commands[contour.lastDraw - 1]);
            next[contour.lastDraw] = mergeSegments(
                from,
                commands[contour.lastDraw],
                commands[first]
            );
        }
        next[contour.start] = { command: 'moveTo', args: [start.x, start.y] };
        next.splice(first, 1);
        return { commands: next, select: contour.seam ? contour.lastDraw - 1 : contour.start };
    }
    if (cmdIndex === contour.lastDraw) {
        // The implicit closing line takes over from the removed segment.
        next.splice(cmdIndex, 1);
        return { commands: next, select: cmdIndex - 1 };
    }
    const from = anchorOf(commands[cmdIndex - 1]);
    next.splice(cmdIndex, 2, mergeSegments(from, commands[cmdIndex], commands[cmdIndex + 1]));
    return { commands: next, select: cmdIndex };
}

/** Turns the segment ending at this anchor into a curve, or back into a line. */
function convertSegment(
    commands: readonly PathCommand[],
    cmdIndex: number
): StructuralResult | null {
    const segment = segmentOf(commands, cmdIndex);
    const cmd = commands[cmdIndex];
    if (!segment || cmd.command === 'closePath') return null;
    const [from] = segment.points;
    const end = segment.points[segment.points.length - 1];
    const next = cloneCommands(commands);
    next[cmdIndex] =
        segment.kind === 'line'
            ? {
                  command: 'bezierCurveTo',
                  args: [
                      ...rounded(lerp(from, end, 1 / 3)),
                      ...rounded(lerp(from, end, 2 / 3)),
                      end.x,
                      end.y,
                  ],
              }
            : { command: 'lineTo', args: [end.x, end.y] };
    return { commands: next, select: cmdIndex };
}

/** Commands of the contour holding `cmdIndex`, as [start, end). */
function contourRange(commands: readonly PathCommand[], cmdIndex: number): [number, number] {
    const { start } = contourAt(commands, cmdIndex);
    let end = start + 1;
    while (end < commands.length && commands[end].command !== 'moveTo') end++;
    return [start, end];
}

function addContour(
    commands: readonly PathCommand[],
    contour: readonly PathCommand[]
): StructuralResult | null {
    if (contour[0]?.command !== 'moveTo') return null;
    return {
        commands: [...cloneCommands(commands), ...cloneCommands(contour)],
        select: commands.length,
    };
}

function removeContour(
    commands: readonly PathCommand[],
    cmdIndex: number
): StructuralResult | null {
    if (!commands[cmdIndex]) return null;
    const [start, end] = contourRange(commands, cmdIndex);
    // A glyph keeps at least one contour: there would be nothing left to edit.
    if (start === 0 && end >= commands.length) return null;
    const next = cloneCommands(commands);
    next.splice(start, end - start);
    return { commands: next, select: null };
}

function reverseContour(
    commands: readonly PathCommand[],
    cmdIndex: number
): StructuralResult | null {
    if (!commands[cmdIndex]) return null;
    const contour = contourAt(commands, cmdIndex);
    if (contour.close == null || contour.lastDraw <= contour.start) return null;
    const origin = anchorOf(commands[contour.start]);
    const reversed: PathCommand[] = [{ command: 'moveTo', args: [origin.x, origin.y] }];
    // The implicit closing line is travelled first once the direction is turned.
    if (!contour.seam) {
        const last = anchorOf(commands[contour.lastDraw]);
        reversed.push({ command: 'lineTo', args: [last.x, last.y] });
    }
    for (let index = contour.lastDraw; index > contour.start; index--) {
        const cmd = commands[index];
        const to = anchorOf(commands[index - 1]);
        // A straight return to the start goes back to being the implicit closing line.
        if (!contour.seam && index === contour.start + 1 && cmd.command === 'lineTo') break;
        const controls: number[] = [];
        for (let arg = cmd.args.length - 4; arg >= 0; arg -= 2) {
            controls.push(cmd.args[arg], cmd.args[arg + 1]);
        }
        reversed.push({ command: cmd.command, args: [...controls, to.x, to.y] });
    }
    reversed.push({ command: 'closePath', args: [] });
    const [start, end] = contourRange(commands, cmdIndex);
    const next = cloneCommands(commands);
    next.splice(start, end - start, ...reversed);
    return { commands: next, select: start };
}

/** Slides a whole contour without changing its shape. */
export function translateContour(
    commands: readonly PathCommand[],
    cmdIndex: number,
    dx: number,
    dy: number
): PathCommand[] {
    const next = cloneCommands(commands);
    if (!commands[cmdIndex]) return next;
    const [start, end] = contourRange(commands, cmdIndex);
    for (let index = start; index < end; index++) {
        next[index].args = next[index].args.map((value, arg) => value + (arg % 2 ? dy : dx));
    }
    return next;
}

function contourAreas(commands: readonly PathCommand[]): number[] {
    return splitContours(commands as PathCommand[]).map(contour =>
        shoelace(sampleCommands(contour, 8))
    );
}

function outerArea(areas: number[]): number {
    return areas.reduce((best, area) => (Math.abs(area) > Math.abs(best) ? area : best), 0);
}

/**
 * Which contour a command belongs to, how many the outline has, and whether that
 * contour runs against the largest one — which makes it a counter.
 */
export function contourInfo(
    commands: readonly PathCommand[],
    cmdIndex: number
): { index: number; count: number; counter: boolean } {
    let index = -1;
    commands.forEach((cmd, position) => {
        if (cmd.command === 'moveTo' && position <= cmdIndex) index++;
    });
    index = Math.max(0, index);
    const areas = contourAreas(commands);
    return {
        index,
        count: areas.length,
        counter: (areas[index] ?? 0) * outerArea(areas) < 0,
    };
}

/**
 * A new contour turned the way the outline already runs. Two overlapping shapes
 * only add up when they share a direction; opposed, their overlap is cut out.
 */
export function alignedContour(
    commands: readonly PathCommand[],
    contour: readonly PathCommand[]
): PathCommand[] {
    const outer = outerArea(contourAreas(commands));
    const own = outerArea(contourAreas(contour));
    if (outer * own >= 0) return cloneCommands(contour);
    return reverseContour(contour, 0)?.commands ?? cloneCommands(contour);
}

export function applyStructuralEdit(
    commands: readonly PathCommand[],
    edit: StructuralEdit
): StructuralResult | null {
    if (edit.kind === 'insert') return insertAnchor(commands, edit.cmdIndex, edit.t);
    if (edit.kind === 'delete') return deleteAnchor(commands, edit.cmdIndex);
    if (edit.kind === 'add-contour') return addContour(commands, edit.contour);
    if (edit.kind === 'remove-contour') return removeContour(commands, edit.cmdIndex);
    if (edit.kind === 'reverse-contour') return reverseContour(commands, edit.cmdIndex);
    return convertSegment(commands, edit.cmdIndex);
}

function structure(commands: readonly PathCommand[]): string {
    return commands.map(cmd => cmd.command[0] + cmd.args.length).join('');
}

/** Same commands in the same order: the condition for two masters to interpolate. */
export function sameStructure(a: readonly PathCommand[], b: readonly PathCommand[]): boolean {
    return structure(a) === structure(b);
}

/**
 * Command of the segment that arrives at an anchor. For a start point this is
 * the closing segment of its contour, which may be the implicit closePath line.
 */
export function segmentBefore(commands: readonly PathCommand[], cmdIndex: number): number | null {
    const cmd = commands[cmdIndex];
    if (!cmd || cmd.command === 'closePath') return null;
    if (cmd.command !== 'moveTo') return cmdIndex;
    const contour = contourAt(commands, cmdIndex);
    return contour.seam ? contour.lastDraw : contour.close;
}

/**
 * Applies a structural edit to a master and mirrors it on its companion, at the
 * same place and the same curve parameter. Two masters that could interpolate
 * before the edit can still interpolate after it; if the companion cannot follow
 * (its contour closes differently), the edit is refused rather than breaking the
 * axis. A companion that was already incompatible is left untouched.
 */
export function applyStructuralEditToMasters(
    primary: readonly PathCommand[],
    companion: readonly PathCommand[] | null | undefined,
    edit: StructuralEdit
): (StructuralResult & { companion: PathCommand[] | null }) | null {
    const result = applyStructuralEdit(primary, edit);
    if (!result) return null;
    if (!companion) return { ...result, companion: null };
    if (structure(primary) !== structure(companion)) {
        return { ...result, companion: cloneCommands(companion) };
    }
    const mirrored = applyStructuralEdit(companion, edit);
    if (!mirrored || structure(mirrored.commands) !== structure(result.commands)) return null;
    return { ...result, companion: mirrored.commands };
}

/**
 * Computes Runebender-style curvature combs along cubic & quadratic Bézier segments.
 */
export function computeCurvatureCombs(
    commands: readonly PathCommand[],
    amplitude = 26000,
    maxNeedle = 120,
    steps = 12
): CurvatureCombSegment[] {
    const segments: CurvatureCombSegment[] = [];
    let curX = 0;
    let curY = 0;
    let startX = 0;
    let startY = 0;

    for (const cmd of commands) {
        if (cmd.command === 'moveTo') {
            [curX, curY] = cmd.args;
            startX = curX;
            startY = curY;
            continue;
        }
        if (cmd.command === 'lineTo') {
            [curX, curY] = cmd.args;
            continue;
        }
        if (cmd.command === 'closePath') {
            curX = startX;
            curY = startY;
            continue;
        }
        if (cmd.command === 'bezierCurveTo') {
            const [x1, y1, x2, y2, x3, y3] = cmd.args;
            const x0 = curX;
            const y0 = curY;
            const outlinePoints: Array<{ x: number; y: number }> = [];
            const combPoints: Array<{ x: number; y: number }> = [];
            const needles: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const mt = 1 - t;
                const px =
                    mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3;
                const py =
                    mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3;
                const dx = 3 * mt * mt * (x1 - x0) + 6 * mt * t * (x2 - x1) + 3 * t * t * (x3 - x2);
                const dy = 3 * mt * mt * (y1 - y0) + 6 * mt * t * (y2 - y1) + 3 * t * t * (y3 - y2);
                const ddx = 6 * mt * (x2 - 2 * x1 + x0) + 6 * t * (x3 - 2 * x2 + x1);
                const ddy = 6 * mt * (y2 - 2 * y1 + y0) + 6 * t * (y3 - 2 * y2 + y1);

                const speed = Math.hypot(dx, dy);
                if (speed < 1e-4) continue;
                const kappa = (dx * ddy - dy * ddx) / (speed * speed * speed);
                const len = Math.max(-maxNeedle, Math.min(maxNeedle, kappa * amplitude));
                const nx = -dy / speed;
                const ny = dx / speed;
                const cx = px + nx * len;
                const cy = py + ny * len;

                outlinePoints.push({ x: px, y: py });
                combPoints.push({ x: cx, y: cy });
                needles.push({ x1: px, y1: py, x2: cx, y2: cy });
            }

            if (combPoints.length > 1) {
                segments.push({ outlinePoints, combPoints, needles });
            }
            curX = x3;
            curY = y3;
        } else if (cmd.command === 'quadraticCurveTo') {
            const [x1, y1, x2, y2] = cmd.args;
            const x0 = curX;
            const y0 = curY;
            const outlinePoints: Array<{ x: number; y: number }> = [];
            const combPoints: Array<{ x: number; y: number }> = [];
            const needles: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const mt = 1 - t;
                const px = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
                const py = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
                const dx = 2 * mt * (x1 - x0) + 2 * t * (x2 - x1);
                const dy = 2 * mt * (y1 - y0) + 2 * t * (y2 - y1);
                const ddx = 2 * (x2 - 2 * x1 + x0);
                const ddy = 2 * (y2 - 2 * y1 + y0);
                const speed = Math.hypot(dx, dy);
                if (speed < 1e-4) continue;
                const kappa = (dx * ddy - dy * ddx) / (speed * speed * speed);
                const len = Math.max(-maxNeedle, Math.min(maxNeedle, kappa * amplitude));
                const nx = -dy / speed;
                const ny = dx / speed;
                const cx = px + nx * len;
                const cy = py + ny * len;

                outlinePoints.push({ x: px, y: py });
                combPoints.push({ x: cx, y: cy });
                needles.push({ x1: px, y1: py, x2: cx, y2: cy });
            }

            if (combPoints.length > 1) {
                segments.push({ outlinePoints, combPoints, needles });
            }
            curX = x2;
            curY = y2;
        }
    }

    return segments;
}
