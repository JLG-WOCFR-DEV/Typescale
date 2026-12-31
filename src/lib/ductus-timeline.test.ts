import { expect, it } from 'vitest';
import {
    advance,
    gestureTimeline,
    momentAt,
    timeAtProgress,
    transferTime,
} from './ductus-timeline';

const line = gestureTimeline([80, 120]);

it('orders place, draw, hold and lift, without ink in the air', () => {
    const phases: string[] = [];
    for (let time = 0; time <= line.total; time += 5) {
        const { step, phase, progress, fraction } = momentAt(line, time);
        const label = `${step}:${phase}`;
        if (phases.at(-1) !== label) phases.push(label);
        expect(fraction).toBeGreaterThanOrEqual(0);
        expect(fraction).toBeLessThanOrEqual(1);
        expect(progress > 0 && phase === 'lift').toBe(false);
    }
    expect(phases).toEqual([
        '0:place',
        '0:draw',
        '0:hold',
        '1:lift',
        '1:place',
        '1:draw',
        '1:hold',
    ]);
    expect(momentAt(line, line.total)).toMatchObject({ step: 1, progress: 1 });
});

it('stops on the complete last stroke or wraps when looping', () => {
    expect(advance(line, line.total - 10, 50, false)).toBe(line.total);
    expect(advance(line, line.total - 10, 50, true)).toBe(40);
    expect(advance(line, 100, -16, false)).toBe(100);
});

it('keeps the place in the gesture on a longer timeline', () => {
    const longer = gestureTimeline([200, 300]);
    const moved = transferTime(line, longer, timeAtProgress(line, 1, 0.4));
    expect(momentAt(longer, moved)).toMatchObject({ step: 1, phase: 'draw' });
    expect(momentAt(longer, moved).progress).toBeCloseTo(0.4);
    expect(transferTime(line, longer, line.total)).toBe(longer.total);
});
