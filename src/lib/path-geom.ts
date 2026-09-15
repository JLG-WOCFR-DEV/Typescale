import type { PathCommand } from 'fontkit';

export type HandleLine = { x1: number; y1: number; x2: number; y2: number };

export type BezierPlot = {
    onCurve: Pt[];
    offCurve: Pt[];
    handles: HandleLine[];
    quadratic: number;
    cubic: number;
    lines: number;
};

export function plotBezier(commands: PathCommand[]): BezierPlot {
    const onCurve: Pt[] = [];
    const offCurve: Pt[] = [];
    const handles: HandleLine[] = [];
    let quadratic = 0;
    let cubic = 0;
    let lines = 0;
    let cx = 0;
    let cy = 0;

    const on = (p: Pt) => {
        onCurve.push(p);
        cx = p.x;
        cy = p.y;
    };

    for (const c of commands) {
        const a = c.args;
        switch (c.command) {
            case 'moveTo':
                on({ x: a[0], y: a[1] });
                break;
            case 'lineTo':
                lines += 1;
                on({ x: a[0], y: a[1] });
                break;
            case 'quadraticCurveTo': {
                quadratic += 1;
                const h = { x: a[0], y: a[1] };
                const p = { x: a[2], y: a[3] };
                offCurve.push(h);
                handles.push({ x1: cx, y1: cy, x2: h.x, y2: h.y });
                handles.push({ x1: h.x, y1: h.y, x2: p.x, y2: p.y });
                on(p);
                break;
            }
            case 'bezierCurveTo': {
                cubic += 1;
                const h1 = { x: a[0], y: a[1] };
                const h2 = { x: a[2], y: a[3] };
                const p = { x: a[4], y: a[5] };
                offCurve.push(h1, h2);
                handles.push({ x1: cx, y1: cy, x2: h1.x, y2: h1.y });
                handles.push({ x1: h2.x, y1: h2.y, x2: p.x, y2: p.y });
                on(p);
                break;
            }
            default:
                break;
        }
    }

    return { onCurve, offCurve, handles, quadratic, cubic, lines };
}

export type Pt = { x: number; y: number };

export function contourToSvg(commands: PathCommand[]): string {
    let d = '';
    for (const c of commands) {
        const a = c.args;
        switch (c.command) {
            case 'moveTo':
                d += `M${a[0]} ${a[1]}`;
                break;
            case 'lineTo':
                d += `L${a[0]} ${a[1]}`;
                break;
            case 'quadraticCurveTo':
                d += `Q${a[0]} ${a[1]} ${a[2]} ${a[3]}`;
                break;
            case 'bezierCurveTo':
                d += `C${a[0]} ${a[1]} ${a[2]} ${a[3]} ${a[4]} ${a[5]}`;
                break;
            case 'closePath':
                d += 'Z';
                break;
        }
    }
    return d;
}

export function splitContours(commands: PathCommand[]): PathCommand[][] {
    const contours: PathCommand[][] = [];
    let current: PathCommand[] = [];
    for (const c of commands) {
        if (c.command === 'moveTo' && current.length) {
            contours.push(current);
            current = [c];
        } else {
            current.push(c);
        }
    }
    if (current.length) contours.push(current);
    return contours;
}

export function sampleCommands(commands: PathCommand[], steps = 6): Pt[] {
    const pts: Pt[] = [];
    let cx = 0;
    let cy = 0;
    let start: Pt = { x: 0, y: 0 };

    const push = (p: Pt) => {
        const last = pts[pts.length - 1];
        if (!last || last.x !== p.x || last.y !== p.y) pts.push(p);
    };

    for (const c of commands) {
        const a = c.args;
        switch (c.command) {
            case 'moveTo':
                cx = a[0];
                cy = a[1];
                start = { x: cx, y: cy };
                push(start);
                break;
            case 'lineTo':
                push({ x: a[0], y: a[1] });
                cx = a[0];
                cy = a[1];
                break;
            case 'quadraticCurveTo': {
                const p0 = { x: cx, y: cy };
                const p1 = { x: a[0], y: a[1] };
                const p2 = { x: a[2], y: a[3] };
                for (let i = 1; i <= steps; i++) {
                    const t = i / steps;
                    const u = 1 - t;
                    push({
                        x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
                        y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
                    });
                }
                cx = p2.x;
                cy = p2.y;
                break;
            }
            case 'bezierCurveTo': {
                const p0 = { x: cx, y: cy };
                const p1 = { x: a[0], y: a[1] };
                const p2 = { x: a[2], y: a[3] };
                const p3 = { x: a[4], y: a[5] };
                for (let i = 1; i <= steps; i++) {
                    const t = i / steps;
                    const u = 1 - t;
                    push({
                        x:
                            u * u * u * p0.x +
                            3 * u * u * t * p1.x +
                            3 * u * t * t * p2.x +
                            t * t * t * p3.x,
                        y:
                            u * u * u * p0.y +
                            3 * u * u * t * p1.y +
                            3 * u * t * t * p2.y +
                            t * t * t * p3.y,
                    });
                }
                cx = p3.x;
                cy = p3.y;
                break;
            }
            case 'closePath':
                push(start);
                cx = start.x;
                cy = start.y;
                break;
        }
    }
    return pts;
}

export function shoelace(pts: Pt[]): number {
    let a = 0;
    const n = pts.length;
    if (n < 3) return 0;
    for (let i = 0; i < n; i++) {
        const p = pts[i];
        const q = pts[(i + 1) % n];
        a += p.x * q.y - q.x * p.y;
    }
    return a / 2;
}

export function bboxOf(pts: Pt[]): {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
} {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
    }
    return { minX, minY, maxX, maxY };
}

/** Intersect a ray with a closed polyline; returns farthest hit in the ray direction. */
export function rayHit(origin: Pt, dir: Pt, ring: Pt[]): Pt | null {
    let best: Pt | null = null;
    let bestT = 0;
    for (let i = 0; i < ring.length; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % ring.length];
        const hit = segmentRay(origin, dir, a, b);
        if (hit && hit.t > 0.0001 && hit.t > bestT) {
            bestT = hit.t;
            best = hit.p;
        }
    }
    return best;
}

function segmentRay(o: Pt, d: Pt, a: Pt, b: Pt): { t: number; p: Pt } | null {
    const rx = b.x - a.x;
    const ry = b.y - a.y;
    const den = d.x * ry - d.y * rx;
    if (Math.abs(den) < 1e-8) return null;
    const t = ((a.x - o.x) * ry - (a.y - o.y) * rx) / den;
    const u = ((a.x - o.x) * d.y - (a.y - o.y) * d.x) / den;
    if (u < 0 || u > 1 || t <= 0) return null;
    return { t, p: { x: o.x + d.x * t, y: o.y + d.y * t } };
}

export function clusterXs(xs: number[], gap: number): { min: number; max: number }[] {
    if (!xs.length) return [];
    const s = [...xs].sort((a, b) => a - b);
    const out: { min: number; max: number }[] = [];
    let min = s[0];
    let max = s[0];
    for (let i = 1; i < s.length; i++) {
        if (s[i] - max > gap) {
            out.push({ min, max });
            min = s[i];
            max = s[i];
        } else {
            max = s[i];
        }
    }
    out.push({ min, max });
    return out;
}
