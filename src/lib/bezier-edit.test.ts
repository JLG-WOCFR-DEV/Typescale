import type { PathCommand } from 'fontkit';
import { describe, expect, it } from 'vitest';
import { editablePoints, moveBezierPoint } from './bezier-edit';

const commands: PathCommand[] = [
    { command: 'moveTo', args: [0, 0] },
    { command: 'quadraticCurveTo', args: [50, 100, 100, 0] },
    { command: 'bezierCurveTo', args: [100, -50, 0, -50, 0, 0] },
    { command: 'closePath', args: [] },
];

describe('Bézier outline experiments', () => {
    it('moves a control point without changing the source or the curve endpoints', () => {
        const handle = editablePoints(commands)[1];
        const moved = moveBezierPoint(commands, handle, 60, 120);
        expect(moved[1].args).toEqual([60, 120, 100, 0]);
        expect(commands[1].args).toEqual([50, 100, 100, 0]);
        expect(moved[2]).toBe(commands[2]);
    });

    it('keeps the explicit closing anchor joined through successive drag events', () => {
        const start = editablePoints(commands)[0];
        const moved = moveBezierPoint(commands, start, 20, 30);
        const again = moveBezierPoint(moved, start, 40, 50);
        expect(again[0].args).toEqual([40, 50]);
        expect(again[2].args).toEqual([100, -50, 0, -50, 40, 50]);
        expect(commands[0].args).toEqual([0, 0]);
    });

    it('rejects a temporarily empty numeric field without corrupting the path', () => {
        expect(moveBezierPoint(commands, editablePoints(commands)[0], NaN, 0)).toBe(commands);
    });
});
