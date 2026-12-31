import type { GestureMoment } from './ductus-timeline';
import type { Pt } from './path-geom';

export interface PenPose {
    /** Point of the paper right under the tip: on the path whenever ink flows. */
    ground: Pt;
    /** 0 on the paper, 1 at the top of a lift. */
    height: number;
}

/** Share of the hold during which the nib still rests on the finished stroke. */
const REST = 0.35;

const ease = (t: number) => t * t * (3 - 2 * t);

const between = (a: Pt, b: Pt, t: number): Pt => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
});

/** The inked part of a stroke. Its last point is the exact place of the tip. */
export function inkedPoints(stroke: Pt[], progress: number): Pt[] {
    const position = Math.max(0, Math.min(1, progress)) * (stroke.length - 1);
    const index = Math.floor(position);
    const points = stroke.slice(0, index + 1);
    if (position > index) points.push(between(stroke[index], stroke[index + 1], position - index));
    return points;
}

/** Where the pen is at a moment of the gesture. Ink and tip share the same path. */
export function penPose(model: Pt[][], moment: GestureMoment): PenPose {
    const { step, phase, progress, fraction } = moment;
    const stroke = model[step];
    if (phase === 'lift') {
        const previous = model[step - 1];
        return {
            ground: between(previous[previous.length - 1], stroke[0], ease(fraction)),
            height: 1,
        };
    }
    if (phase === 'place') return { ground: stroke[0], height: 1 - ease(fraction) };
    if (phase === 'hold')
        return {
            ground: stroke[stroke.length - 1],
            height: ease(Math.max(0, (fraction - REST) / (1 - REST))),
        };
    return { ground: inkedPoints(stroke, progress).at(-1)!, height: 0 };
}
