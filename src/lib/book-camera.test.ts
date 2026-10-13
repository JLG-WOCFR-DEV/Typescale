import { expect, it } from 'vitest';
import { bookDistance, bookProjection, bookTransform, projectBookPoint } from './book-camera';
it('fits the complete open book at default zoom on narrow and wide canvases', () => {
    for (const aspect of [265 / 280, 335 / 280, 588 / 280, 635 / 470]) {
        const matrix = bookProjection(-0.52, 0.65, bookDistance('open', 1, aspect), aspect, 0);
        for (const x of [-3.4, 3.4])
            for (const y of [-0.3, 0.3])
                for (const z of [-2.4, 2.4]) {
                    const point = projectBookPoint(matrix, x, y, z);
                    expect(Math.abs(point[0])).toBeLessThan(0.95);
                    expect(Math.abs(point[1])).toBeLessThan(0.95);
                }
    }
});
it('projects the camera target to the centre for every supported orbit', () => {
    for (const yaw of [-3, -1, 0, 2, 4])
        for (const pitch of [-1.15, 0.65, 1.35]) {
            const projected = projectBookPoint(
                bookProjection(yaw, pitch, 12, 1.5, 0.35),
                0,
                0.35,
                0
            );
            expect(projected[0]).toBeCloseTo(0, 5);
            expect(projected[1]).toBeCloseTo(0, 5);
            expect(projected[2]).toBeGreaterThan(-1);
            expect(projected[2]).toBeLessThan(1);
        }
});
it('keeps model transforms finite when the page turns over', () => {
    const matrix = bookTransform([0, 0.1, 0], [1, 1, 1], [0, 0, Math.PI]);
    expect([...matrix].every(Number.isFinite)).toBe(true);
    expect(projectBookPoint(matrix, 3, 0, 0)[0]).toBeCloseTo(-3);
    expect(projectBookPoint(matrix, 3, 0, 0)[1]).toBeCloseTo(0.1);
});
