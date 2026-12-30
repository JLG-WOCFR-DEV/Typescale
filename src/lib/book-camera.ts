// Matrices limited to the book's orbit camera and rigid component transforms.
// OGL still owns buffers, programs, textures and WebGL state.
export function bookDistance(view: 'closed' | 'open' | 'exploded', zoom: number, aspect: number) {
    const distance = view === 'open' ? 13.8 : view === 'exploded' ? 14.5 : 10.8;
    return (distance * Math.max(1, 1.2 / aspect)) / zoom;
}
export function bookProjection(
    yaw: number,
    pitch: number,
    distance: number,
    aspect: number,
    targetY: number
): Float32Array {
    const sy = Math.sin(yaw),
        cy = Math.cos(yaw),
        sp = Math.sin(pitch),
        cp = Math.cos(pitch);
    const eye = [sy * cp * distance, sp * distance, cy * cp * distance];
    const f = [eye[0], eye[1] - targetY, eye[2]];
    const length = Math.hypot(...f) || 1;
    for (let i = 0; i < 3; i++) f[i] /= length;
    const r = [cy, 0, -sy],
        u = [-sy * f[1], Math.hypot(f[0], f[2]), -cy * f[1]];
    const dot = (a: number[]) => a.reduce((sum, v, i) => sum + v * eye[i], 0);
    const view = [
        r[0],
        u[0],
        f[0],
        0,
        r[1],
        u[1],
        f[1],
        0,
        r[2],
        u[2],
        f[2],
        0,
        -dot(r),
        -dot(u),
        -dot(f),
        1,
    ];
    const zoom = 1 / Math.tan((34 * Math.PI) / 360),
        near = 0.1,
        far = 70;
    const projection = [
        zoom / aspect,
        0,
        0,
        0,
        0,
        zoom,
        0,
        0,
        0,
        0,
        (far + near) / (near - far),
        -1,
        0,
        0,
        (2 * far * near) / (near - far),
        0,
    ];
    const result = new Float32Array(16);
    for (let col = 0; col < 4; col++)
        for (let row = 0; row < 4; row++)
            for (let k = 0; k < 4; k++)
                result[col * 4 + row] += projection[k * 4 + row] * view[col * 4 + k];
    return result;
}
export function bookTransform(
    position: number[],
    scale: number[],
    rotation: number[]
): Float32Array {
    const cx = Math.cos(rotation[0]),
        sx = Math.sin(rotation[0]),
        cz = Math.cos(rotation[2]),
        sz = Math.sin(rotation[2]);
    return new Float32Array([
        cz * scale[0],
        sz * scale[0],
        0,
        0,
        -sz * cx * scale[1],
        cz * cx * scale[1],
        sx * scale[1],
        0,
        sz * sx * scale[2],
        -cz * sx * scale[2],
        cx * scale[2],
        0,
        ...position,
        1,
    ]);
}
export function projectBookPoint(matrix: Float32Array, x: number, y: number, z: number) {
    const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
    if (!Number.isFinite(w) || Math.abs(w) < 1e-6) return [0, 0, 2];
    return [0, 1, 2].map(
        row => (matrix[row] * x + matrix[row + 4] * y + matrix[row + 8] * z + matrix[row + 12]) / w
    );
}
