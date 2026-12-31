import { describe, expect, it } from 'vitest';
import { evenlySpaced } from './ductus';
import { ductusStrokes, type DuctusTool } from './ductus-alphabet';
import { inkedPoints, penPose } from './ductus-pen';
import { gestureTimeline, momentAt, timeAtProgress } from './ductus-timeline';
import type { Pt } from './path-geom';

function distanceToPath(point: Pt, path: Pt[]) {
    let best = Infinity;
    for (let i = 1; i < path.length; i++) {
        const a = path[i - 1];
        const dx = path[i].x - a.x;
        const dy = path[i].y - a.y;
        const along = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1);
        const t = Math.max(0, Math.min(1, along));
        best = Math.min(best, Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy));
    }
    return best;
}

const cases = ['n', 'o', 'é'].flatMap(letter =>
    (['nib', 'pointed', 'even'] as DuctusTool[]).map(tool => [letter, tool] as const)
);

describe.each(cases)('pen on %s with %s', (letter, tool) => {
    const raw = ductusStrokes(letter, tool);
    const model = raw.map(stroke => evenlySpaced(stroke));
    const timeline = gestureTimeline(model.map(points => points.length));

    it('keeps its tip on the drawn path at 100 positions', () => {
        const gaps = Array.from({ length: 100 }, (_, i) => {
            const position = ((i + 0.5) / 100) * model.length;
            const step = Math.floor(position);
            const time = timeAtProgress(timeline, step, position - step);
            const pose = penPose(model, momentAt(timeline, time));
            return pose.height === 0 ? distanceToPath(pose.ground, raw[step]) : Infinity;
        });
        expect(Math.max(...gaps)).toBeLessThan(0.1);
    });

    it('never inks in the air and never jumps between two frames', () => {
        let previous = penPose(model, momentAt(timeline, 0));
        let inkInTheAir = 0;
        let jump = 0;
        for (let time = 4; time <= timeline.total; time += 4) {
            const moment = momentAt(timeline, time);
            const pose = penPose(model, moment);
            if (pose.height > 0 && moment.phase === 'draw') inkInTheAir++;
            jump = Math.max(
                jump,
                Math.hypot(pose.ground.x - previous.ground.x, pose.ground.y - previous.ground.y),
                (pose.height - previous.height) * 10
            );
            previous = pose;
        }
        expect(inkInTheAir).toBe(0);
        // 4 ms at normal speed: a visible jump would be several sheet units.
        expect(jump).toBeLessThan(1.5);
        expect(previous.height).toBeGreaterThan(0.99);
    });
});

it('ends the ink exactly under the tip', () => {
    const stroke = [
        { x: 0, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: 2 },
    ];
    expect(inkedPoints(stroke, 0)).toEqual([{ x: 0, y: 0 }]);
    expect(inkedPoints(stroke, 0.75).at(-1)).toEqual({ x: 0, y: 1.5 });
    expect(inkedPoints(stroke, 1)).toEqual(stroke);
});
