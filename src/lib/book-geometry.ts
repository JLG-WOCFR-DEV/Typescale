import { Geometry, type OGLRenderingContext } from 'ogl';

// Sweep a section through the book's height: each point is [x, thickness].
// Folded sections join both leaves continuously around their fold.
export function sectionSurface(gl: OGLRenderingContext, section: number[][], depth = 4.55) {
    const position: number[] = [],
        normal: number[] = [],
        uv: number[] = [],
        index: number[] = [];
    for (let row = 0; row < 2; row++)
        for (let i = 0; i < section.length; i++) {
            const before = section[Math.max(0, i - 1)],
                after = section[Math.min(section.length - 1, i + 1)];
            const dx = after[0] - before[0],
                dy = after[1] - before[1],
                length = Math.hypot(dx, dy) || 1;
            position.push(section[i][0], section[i][1], (row - 0.5) * depth);
            normal.push(-dy / length, dx / length, 0);
            uv.push(i / (section.length - 1), 1 - row);
            if (row === 0 && i < section.length - 1)
                index.push(
                    i,
                    i + 1,
                    i + section.length,
                    i + 1,
                    i + section.length + 1,
                    i + section.length
                );
        }
    return new Geometry(gl, {
        position: { size: 3, data: new Float32Array(position) },
        normal: { size: 3, data: new Float32Array(normal) },
        uv: { size: 2, data: new Float32Array(uv) },
        index: { data: new Uint16Array(index) },
    });
}
export function foldedSection(radius: number, angle: number, width = 3.2) {
    const points: number[][] = [];
    for (let i = 16; i >= 0; i--) points.push([(i * width) / 16, -radius]);
    for (let i = 1; i <= 16; i++) {
        const a = -Math.PI / 2 - (i * Math.PI) / 16;
        points.push([Math.cos(a) * radius, Math.sin(a) * radius]);
    }
    for (let i = 1; i <= 24; i++) {
        const x = (i * width) / 24;
        points.push([x, radius + x * Math.tan(angle)]);
    }
    return points;
}
export function sewingTube(gl: OGLRenderingContext) {
    const path: number[][] = [];
    // A single strand advances along the fold and loops through five stations.
    for (let station = 0; station < 5; station++) {
        const z = -1.75 + station * 0.875;
        for (let i = 0; i <= 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            path.push([-0.04 - 0.095 * Math.cos(a), 0.09 * Math.sin(a), z + (i / 24) * 0.1]);
        }
        if (station < 4)
            for (let i = 1; i <= 6; i++) path.push([-0.135, 0, z + 0.1 + (i / 6) * 0.775]);
    }
    const p: number[] = [],
        n: number[] = [],
        uv: number[] = [],
        ix: number[] = [];
    for (let i = 0; i < path.length; i++)
        for (let j = 0; j < 6; j++) {
            const a = (j / 6) * Math.PI * 2,
                dx = Math.cos(a),
                dy = Math.sin(a);
            p.push(path[i][0] + dx * 0.012, path[i][1] + dy * 0.012, path[i][2]);
            n.push(dx, dy, 0);
            uv.push(i / path.length, j / 6);
            if (i < path.length - 1) {
                const k = i * 6 + j,
                    l = i * 6 + ((j + 1) % 6);
                ix.push(k, l, k + 6, l, l + 6, k + 6);
            }
        }
    return new Geometry(gl, {
        position: { size: 3, data: new Float32Array(p) },
        normal: { size: 3, data: new Float32Array(n) },
        uv: { size: 2, data: new Float32Array(uv) },
        index: { data: new Uint16Array(ix) },
    });
}
