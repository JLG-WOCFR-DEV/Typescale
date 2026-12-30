/** Settling the nib on the marked point before the ink starts. */
const PLACE_MS = 300;
/** Time the pen spends in the air between two strokes. */
const LIFT_MS = 420;
/** Hold on the finished stroke before the pen leaves the paper. */
const HOLD_MS = 260;

export type GesturePhase = 'lift' | 'place' | 'draw' | 'hold';

interface Span {
    /** The pen leaves the previous stroke. */
    start: number;
    place: number;
    draw: number;
    hold: number;
    end: number;
}

/** The whole gesture on one clock, in milliseconds at normal speed. */
export interface GestureTimeline {
    spans: Span[];
    total: number;
}

export interface GestureMoment {
    step: number;
    phase: GesturePhase;
    /** Share of the current stroke already inked, 0 to 1. */
    progress: number;
    /** Share of the air travel already covered, or null when the nib is on the paper. */
    lift: number | null;
}

export function gestureTimeline(pointCounts: number[]): GestureTimeline {
    let clock = 0;
    const spans = pointCounts.map((count, index) => {
        const start = clock;
        const place = start + (index ? LIFT_MS : 0);
        const draw = place + PLACE_MS;
        const hold = draw + Math.max(450, count * 8);
        clock = hold + HOLD_MS;
        return { start, place, draw, hold, end: clock };
    });
    return { spans, total: clock };
}

export function momentAt({ spans }: GestureTimeline, time: number): GestureMoment {
    const found = spans.findIndex(span => time < span.end);
    const step = found < 0 ? spans.length - 1 : found;
    const span = spans[step];
    if (time < span.place)
        return {
            step,
            phase: 'lift',
            progress: 0,
            lift: (time - span.start) / (span.place - span.start),
        };
    if (time < span.draw) return { step, phase: 'place', progress: 0, lift: null };
    if (time < span.hold)
        return {
            step,
            phase: 'draw',
            progress: (time - span.draw) / (span.hold - span.draw),
            lift: null,
        };
    return { step, phase: 'hold', progress: 1, lift: null };
}

export function timeAtProgress({ spans }: GestureTimeline, step: number, progress: number) {
    const span = spans[Math.min(step, spans.length - 1)];
    return span.draw + progress * (span.hold - span.draw);
}

/** Moves the clock forward. Looping wraps, otherwise the gesture rests on its last frame. */
export function advance({ total }: GestureTimeline, time: number, delta: number, loop: boolean) {
    const next = time + Math.max(0, delta);
    return next < total ? next : loop ? next % total : total;
}

/** Same place in the gesture on another tool's timeline, whose strokes differ in length. */
export function transferTime(from: GestureTimeline, to: GestureTimeline, time: number) {
    if (time >= from.total) return to.total;
    const { step, progress } = momentAt(from, time);
    const before = from.spans[step];
    const after = to.spans[Math.min(step, to.spans.length - 1)];
    if (time < before.draw) return after.start + (time - before.start);
    if (time < before.hold) return timeAtProgress(to, step, progress);
    return after.hold + (time - before.hold);
}
