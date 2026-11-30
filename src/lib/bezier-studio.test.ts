import type { PathCommand } from 'fontkit';
import { describe, expect, it } from 'vitest';
import {
    alignedContour,
    applyStructuralEdit,
    applyStructuralEditToMasters,
    computeCurvatureCombs,
    contourInfo,
    extractEditableHandles,
    isSmoothHandle,
    isSmoothNode,
    moveEditableHandle,
    nearestOnOutline,
    pointOnSegment,
    sameStructure,
    translateContour,
} from './bezier-studio';
import { sampleCommands, shoelace, splitContours } from './path-geom';
import { compatibility, constructionN, constructionO, lerpCommands } from './td-outline';

const n = () => constructionN({ stem: 85, advance: 560, xHeight: 480 });
const o = () => constructionO({ stem: 80, advance: 560, xHeight: 480 });

/** Largest distance from a point of `a` to the outline `b`. */
function drift(a: PathCommand[], b: PathCommand[]): number {
    return Math.max(
        ...sampleCommands(a, 24).map(p => nearestOnOutline(b, p.x, p.y)?.distance ?? Infinity)
    );
}

describe('reading a path as anchors and handles', () => {
    it('lists each node once, including the one shared by a closing seam', () => {
        const handles = extractEditableHandles(o());
        // Two ellipses of four nodes each; the repeated start point is not doubled.
        expect(handles.filter(h => h.kind === 'anchor')).toHaveLength(8);
        expect(handles.filter(h => h.kind === 'control')).toHaveLength(16);
        expect(handles.filter(h => h.kind === 'control').every(h => h.levers.length === 1)).toBe(
            true
        );
    });

    it('tells smooth nodes from corners', () => {
        const round = extractEditableHandles(o()).filter(h => h.kind === 'anchor');
        expect(round.every(h => h.smooth)).toBe(true);
        const stem = extractEditableHandles(n()).filter(h => h.kind === 'anchor');
        expect(stem.some(h => h.smooth)).toBe(false);
        expect(isSmoothNode(o(), 4)).toBe(true); // the seam node, through the wrap
    });

    it('gives a quadratic control both of its on-curve neighbours', () => {
        const quad: PathCommand[] = [
            { command: 'moveTo', args: [0, 0] },
            { command: 'quadraticCurveTo', args: [50, 100, 100, 0] },
            { command: 'closePath', args: [] },
        ];
        const control = extractEditableHandles(quad).find(h => h.kind === 'control')!;
        expect(control.levers).toEqual([
            { x: 0, y: 0 },
            { x: 100, y: 0 },
        ]);
    });
});

describe('moving points', () => {
    it('never mutates its input and keeps masters compatible', () => {
        const regular = o();
        const bold = constructionO({ stem: 130, advance: 600, xHeight: 480 });
        const snapshot = JSON.stringify(bold);
        const edited = moveEditableHandle(bold, 1, 4, 300, 510, 10);
        expect(JSON.stringify(bold)).toBe(snapshot);
        expect(edited[1].args.slice(4)).toEqual([300, 510]);
        expect(compatibility(regular, edited).ok).toBe(true);
    });

    it('carries both handles along with an anchor', () => {
        const before = o();
        const after = moveEditableHandle(
            before,
            1,
            4,
            before[1].args[4] + 20,
            before[1].args[5],
            1
        );
        expect(after[1].args[2]).toBe(Math.round(before[1].args[2] + 20));
        expect(after[2].args[0]).toBe(Math.round(before[2].args[0] + 20));
    });

    it('moves the seam as one node from either of its two addresses', () => {
        const fromStart = moveEditableHandle(o(), 0, 0, 530, 260, 1);
        expect(fromStart[0].args).toEqual([530, 260]);
        expect(fromStart[4].args.slice(4)).toEqual([530, 260]);
        const fromEnd = moveEditableHandle(o(), 4, 4, 530, 260, 1);
        expect(fromEnd[0].args).toEqual([530, 260]);
        // The handle leaving the seam belongs to the first segment.
        expect(fromEnd[1].args[1]).toBe(Math.round(o()[1].args[1] + 20));
    });

    it('leaves the last point alone when the contour closes with an implicit line', () => {
        const before = n();
        // The start point and the last anchor are distinct corners of the stem.
        const nudged = moveEditableHandle(before, 0, 0, before[0].args[0] + 1, 0, 1);
        expect(nudged[7].args).toEqual(before[7].args);
        const nearStart = moveEditableHandle(before, 7, 0, before[0].args[0] + 1, 0, 1);
        expect(nearStart[0].args).toEqual(before[0].args);
    });

    it('rotates the facing handle of a smooth node, and only when asked', () => {
        const before = o();
        expect(isSmoothHandle(before, 1, 2)).toBe(true);
        const [cx, cy, ax, ay] = before[1].args.slice(2);
        const reach = Math.hypot(before[2].args[0] - ax, before[2].args[1] - ay);

        const free = moveEditableHandle(before, 1, 2, cx, cy + 40, 1);
        expect(free[2].args.slice(0, 2)).toEqual(before[2].args.slice(0, 2));
        expect(isSmoothNode(free, 1)).toBe(false);

        const smooth = moveEditableHandle(before, 1, 2, cx, cy + 40, 1, { keepSmooth: true });
        expect(isSmoothNode(smooth, 1)).toBe(true);
        expect(Math.hypot(smooth[2].args[0] - ax, smooth[2].args[1] - ay)).toBeCloseTo(reach, 0);
    });

    it('ignores addresses that do not exist', () => {
        expect(moveEditableHandle(n(), 99, 0, 1, 1)).toEqual(n());
        expect(moveEditableHandle(n(), 8, 0, 1, 1)).toEqual(n());
        expect(moveEditableHandle(n(), 0, 0, Number.NaN, 1)).toEqual(n());
    });
});

describe('finding the outline under the pen', () => {
    it('projects a nearby point onto a curve', () => {
        const outline = o();
        const on = pointOnSegment(outline, 2, 0.37)!;
        const hit = nearestOnOutline(outline, on.x - 3, on.y + 3)!;
        expect(hit.cmdIndex).toBe(2);
        expect(hit.t).toBeCloseTo(0.37, 1);
        expect(hit.distance).toBeLessThan(5);
    });

    it('reaches the implicit closing line of a contour', () => {
        const outline = n();
        const hit = nearestOnOutline(outline, (outline[0].args[0] + outline[7].args[0]) / 2, -4)!;
        expect(outline[hit.cmdIndex].command).toBe('closePath');
        expect(hit.distance).toBeCloseTo(4, 5);
    });
});

describe('pen tool edits', () => {
    it('inserts a point without changing the shape', () => {
        const before = o();
        const result = applyStructuralEdit(before, { kind: 'insert', cmdIndex: 2, t: 0.4 })!;
        expect(result.commands).toHaveLength(before.length + 1);
        expect(result.select).toBe(2);
        expect(drift(result.commands, before)).toBeLessThan(1.5);
        expect(isSmoothNode(result.commands, 2)).toBe(true);
    });

    it('splits a straight side and the implicit closing line', () => {
        const before = n();
        const side = applyStructuralEdit(before, { kind: 'insert', cmdIndex: 1, t: 0.5 })!;
        // New points land on whole units, like every point the editor moves.
        expect(side.commands[1]).toEqual({
            command: 'lineTo',
            args: [Math.round(before[0].args[0]), 240],
        });
        expect(side.commands[2]).toEqual(before[1]);

        const closing = applyStructuralEdit(before, { kind: 'insert', cmdIndex: 8, t: 0.5 })!;
        expect(closing.commands[8].command).toBe('lineTo');
        expect(closing.commands[9].command).toBe('closePath');
        expect(drift(closing.commands, before)).toBeLessThan(1);
    });

    it('deletes the point it just inserted and gets the curve back', () => {
        const before = o();
        const inserted = applyStructuralEdit(before, { kind: 'insert', cmdIndex: 2, t: 0.5 })!;
        const removed = applyStructuralEdit(inserted.commands, { kind: 'delete', cmdIndex: 2 })!;
        expect(removed.commands).toHaveLength(before.length);
        expect(removed.commands[2].command).toBe('bezierCurveTo');
        // The outer handles are kept as split, hence a slightly flatter curve.
        expect(drift(removed.commands, before)).toBeLessThan(45);
    });

    it('deletes the seam node and keeps the contour closed', () => {
        const before = o();
        const result = applyStructuralEdit(before, { kind: 'delete', cmdIndex: 4 })!;
        const outer = result.commands.slice(0, 5);
        expect(outer.map(c => c.command)).toEqual([
            'moveTo',
            'bezierCurveTo',
            'bezierCurveTo',
            'bezierCurveTo',
            'closePath',
        ]);
        expect(outer[3].args.slice(4)).toEqual(outer[0].args);
        expect(result.select).toBe(3);
    });

    it('deletes the start point of a contour closed by an implicit line', () => {
        const before = n();
        const result = applyStructuralEdit(before, { kind: 'delete', cmdIndex: 0 })!;
        expect(result.commands[0]).toEqual({ command: 'moveTo', args: before[1].args });
        expect(result.commands).toHaveLength(before.length - 1);
    });

    it('refuses to reduce a contour below two nodes', () => {
        const lens: PathCommand[] = [
            { command: 'moveTo', args: [0, 0] },
            { command: 'bezierCurveTo', args: [30, 60, 70, 60, 100, 0] },
            { command: 'bezierCurveTo', args: [70, -60, 30, -60, 0, 0] },
            { command: 'closePath', args: [] },
        ];
        expect(applyStructuralEdit(lens, { kind: 'delete', cmdIndex: 1 })).toBeNull();
    });

    it('converts a side to a curve and back', () => {
        const before = n();
        const curved = applyStructuralEdit(before, { kind: 'convert', cmdIndex: 1 })!;
        expect(curved.commands[1].command).toBe('bezierCurveTo');
        expect(drift(curved.commands, before)).toBeLessThan(1);
        const straight = applyStructuralEdit(curved.commands, { kind: 'convert', cmdIndex: 1 })!;
        expect(straight.commands).toEqual(before);
    });
});

describe('structural edits across two masters', () => {
    const regular = () => constructionN({ stem: 80, advance: 560, xHeight: 480 });
    const bold = () => constructionN({ stem: 150, advance: 600, xHeight: 480 });

    it.each([
        { kind: 'insert', cmdIndex: 2, t: 0.3 },
        { kind: 'insert', cmdIndex: 8, t: 0.5 },
        { kind: 'delete', cmdIndex: 3 },
        { kind: 'delete', cmdIndex: 0 },
        { kind: 'convert', cmdIndex: 4 },
    ] as const)('mirrors $kind at command $cmdIndex so the axis survives', edit => {
        const result = applyStructuralEditToMasters(regular(), bold(), edit)!;
        expect(compatibility(result.commands, result.companion!).ok).toBe(true);
        expect(Array.isArray(lerpCommands(result.commands, result.companion!, 0.5))).toBe(true);
    });

    it('inserts at the same parameter, so the new point is the interpolation of its twins', () => {
        const result = applyStructuralEditToMasters(regular(), bold(), {
            kind: 'insert',
            cmdIndex: 2,
            t: 0.5,
        })!;
        const expected = pointOnSegment(bold(), 2, 0.5)!;
        expect(result.companion![2].args.slice(4)).toEqual([
            Math.round(expected.x),
            Math.round(expected.y),
        ]);
    });

    it('edits alone when the companion was already incompatible', () => {
        const stray = o();
        const result = applyStructuralEditToMasters(regular(), stray, {
            kind: 'insert',
            cmdIndex: 1,
            t: 0.5,
        })!;
        expect(result.commands).toHaveLength(regular().length + 1);
        expect(result.companion).toEqual(stray);
    });

    it('refuses an edit the companion cannot follow', () => {
        // Same commands, but only this master repeats its start point before closing.
        // Deleting the last anchor then merges into a curve here and into a line there.
        const open: PathCommand[] = [
            { command: 'moveTo', args: [0, 0] },
            { command: 'bezierCurveTo', args: [30, -20, 70, -20, 100, 0] },
            { command: 'lineTo', args: [100, 100] },
            { command: 'lineTo', args: [0, 100] },
            { command: 'lineTo', args: [0, 50] },
            { command: 'closePath', args: [] },
        ];
        const seamed = open.map((cmd, index) => (index === 4 ? { ...cmd, args: [0, 0] } : cmd));
        expect(compatibility(open, seamed).ok).toBe(true);
        expect(
            applyStructuralEditToMasters(open, seamed, { kind: 'delete', cmdIndex: 4 })
        ).toBeNull();
    });
});

describe('whole contours', () => {
    const square = (x: number): PathCommand[] => [
        { command: 'moveTo', args: [x, 0] },
        { command: 'lineTo', args: [x + 100, 0] },
        { command: 'lineTo', args: [x + 100, 100] },
        { command: 'lineTo', args: [x, 100] },
        { command: 'closePath', args: [] },
    ];
    const area = (commands: PathCommand[]) => shoelace(sampleCommands(commands, 24));

    it('appends a contour and selects its first point', () => {
        const result = applyStructuralEdit(n(), { kind: 'add-contour', contour: square(600) })!;
        expect(result.commands).toHaveLength(n().length + 5);
        expect(result.select).toBe(n().length);
        expect(splitContours(result.commands)).toHaveLength(2);
        expect(applyStructuralEdit(n(), { kind: 'add-contour', contour: [] })).toBeNull();
    });

    it('removes a contour but never the last one', () => {
        const round = o();
        const result = applyStructuralEdit(round, { kind: 'remove-contour', cmdIndex: 8 })!;
        expect(result.commands).toEqual(round.slice(0, 6));
        expect(applyStructuralEdit(n(), { kind: 'remove-contour', cmdIndex: 3 })).toBeNull();
    });

    it('reverses a contour drawn with lines, keeping its points and its start', () => {
        const result = applyStructuralEdit(square(0), { kind: 'reverse-contour', cmdIndex: 2 })!;
        expect(result.commands.map(cmd => cmd.args)).toEqual([
            [0, 0],
            [0, 100],
            [100, 100],
            [100, 0],
            [],
        ]);
        expect(area(result.commands)).toBeCloseTo(-area(square(0)), 5);
        expect(sameStructure(result.commands, square(0))).toBe(true);
    });

    it('reverses curves with their handles, and twice gives the outline back', () => {
        const round = o();
        const once = applyStructuralEdit(round, { kind: 'reverse-contour', cmdIndex: 2 })!;
        const outer = splitContours(once.commands)[0];
        expect(area(outer)).toBeCloseTo(-area(splitContours(round)[0]), 0);
        expect(drift(outer, splitContours(round)[0])).toBeLessThan(0.01);
        // The counter was left alone.
        expect(once.commands.slice(6)).toEqual(round.slice(6));
        const twice = applyStructuralEdit(once.commands, { kind: 'reverse-contour', cmdIndex: 0 })!;
        expect(twice.commands).toEqual(round);
    });

    it('reverses the shoulder of an n, whose closing line is implicit', () => {
        const once = applyStructuralEdit(n(), { kind: 'reverse-contour', cmdIndex: 0 })!;
        expect(area(once.commands)).toBeCloseTo(-area(n()), 0);
        expect(drift(once.commands, n())).toBeLessThan(0.01);
        expect(once.commands[0]).toEqual(n()[0]);
    });

    it('mirrors contour edits on the companion master', () => {
        const bold = constructionO({ stem: 140, advance: 600, xHeight: 480 });
        for (const edit of [
            { kind: 'add-contour', contour: square(700) },
            { kind: 'reverse-contour', cmdIndex: 7 },
            { kind: 'remove-contour', cmdIndex: 7 },
        ] as const) {
            const result = applyStructuralEditToMasters(o(), bold, edit)!;
            expect(compatibility(result.commands, result.companion!).ok).toBe(true);
        }
    });

    it('slides one contour and leaves the others where they were', () => {
        const moved = translateContour(o(), 8, 25, -10);
        expect(moved.slice(0, 6)).toEqual(o().slice(0, 6));
        expect(moved[6].args).toEqual([o()[6].args[0] + 25, o()[6].args[1] - 10]);
        expect(moved[7].args[4]).toBe(o()[7].args[4] + 25);
        expect(moved[7].args[5]).toBe(o()[7].args[5] - 10);
    });

    it('tells a counter from a filled contour', () => {
        expect(contourInfo(o(), 2)).toEqual({ index: 0, count: 2, counter: false });
        expect(contourInfo(o(), 9)).toEqual({ index: 1, count: 2, counter: true });
        expect(contourInfo(n(), 4)).toEqual({ index: 0, count: 1, counter: false });
    });

    it('turns a new contour the way the outline already runs', () => {
        // The construction n runs clockwise, the square counter-clockwise.
        expect(area(n()) * area(square(0))).toBeLessThan(0);
        const aligned = alignedContour(n(), square(0));
        expect(area(aligned) * area(n())).toBeGreaterThan(0);
        expect(alignedContour(o(), square(0))).toEqual(square(0));
        expect(alignedContour([], square(0))).toEqual(square(0));
    });
});

describe('curvature comb', () => {
    it('draws one comb per curved segment', () => {
        const combs = computeCurvatureCombs(o());
        expect(combs).toHaveLength(8);
        expect(combs[0].needles.length).toBeGreaterThan(5);
    });
});
