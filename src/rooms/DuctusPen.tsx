import { useId } from 'react';
import type { DuctusTool } from '../lib/ductus-alphabet';
import type { PenPose } from '../lib/ductus-pen';

/** Half the writing edge, the same as the ink drawn by `inkOutline`. */
const EDGE = 4.2;
/** How far the pen rises on the sheet at the top of a lift. */
const RISE = 13;
const HOLDER =
    'M-3 18 L3 18 L3.4 21 C4.6 27 5 33 5 41 L4 84 C3.8 88 -3.8 88 -4 84 L-5 41 C-5 33 -4.6 27 -3.4 21Z';

/** Degrees between the holder and the vertical, towards the writer's right hand. */
function lean(tool: DuctusTool, angle: number) {
    // A flat cut is held with an oblique nib: the holder never stands in front of the stem.
    return tool === 'nib' ? Math.max(28, Math.min(45, angle)) : 38;
}

function nibShape(tool: DuctusTool, angle: number) {
    if (tool === 'pointed') return 'M0 0 C.8 5 3 8 3 13 L2.7 19 L-2.7 19 L-3 13 C-3 8 -.8 5 0 0Z';
    if (tool === 'even')
        return 'M-1.3 .4 C-1.3 -.7 1.3 -.7 1.3 .4 L2.7 12 L2.7 19 L-2.7 19 L-2.7 12Z';
    const skew = ((lean(tool, angle) - angle) * Math.PI) / 180;
    const x = EDGE * Math.cos(skew);
    const y = EDGE * Math.sin(skew);
    return `M${-x} ${-y} L${x} ${y} L3 13 L2.7 19 L-2.7 19 L-3 13Z`;
}

/** A writing pen whose tip stands on `pose.ground`, with its shadow on the paper. */
export function DuctusPen({
    pose,
    tool,
    angle,
}: {
    pose: PenPose;
    tool: DuctusTool;
    angle: number;
}) {
    const id = useId();
    const { ground, height } = pose;
    const turn = lean(tool, angle);
    const nib = nibShape(tool, angle);
    return (
        <g aria-hidden="true" className="ductus-pen">
            <defs>
                <linearGradient id={id + 'm'}>
                    <stop offset="0" stopColor="#77736c" />
                    <stop offset=".38" stopColor="#f4f2ec" />
                    <stop offset="1" stopColor="#8b867d" />
                </linearGradient>
                <linearGradient id={id + 'h'}>
                    <stop offset="0" stopColor="#3b1d16" />
                    <stop offset=".35" stopColor="#a4604a" />
                    <stop offset="1" stopColor="#4a241b" />
                </linearGradient>
            </defs>
            {/* The shadow keeps its tip where the pen will land. */}
            <g
                className="ductus-pen-shadow"
                opacity={0.2 - height * 0.08}
                transform={`translate(${ground.x} ${ground.y}) rotate(${-turn - 10 - height * 5})`}
            >
                <path d={nib} />
                <path d={HOLDER} />
            </g>
            <g
                className="ductus-pen-body"
                // Seen through while in the air: the next contact point stays readable.
                opacity={1 - height * 0.45}
                transform={`translate(${ground.x - height * 2} ${ground.y - height * RISE}) rotate(${-turn})`}
            >
                <path d={HOLDER} fill={`url(#${id}h)`} />
                <path d="M-3.1 17.5 L3.1 17.5 L3.7 24 L-3.7 24Z" fill={`url(#${id}m)`} />
                <path d={nib} fill={`url(#${id}m)`} className="ductus-pen-nib" />
                {tool !== 'even' && <path d="M0 1.5 L0 10" className="ductus-pen-slit" />}
            </g>
        </g>
    );
}
