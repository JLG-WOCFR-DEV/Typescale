import { expect, it } from 'vitest';
import { foldedSection } from './book-geometry';
it('connects both leaves through a rounded fold and nests successive bifolia', () => {
    const inner = foldedSection(0.022, 0.1),
        outer = foldedSection(0.076, 0.22);
    expect(inner[0]).toEqual([3.2, -0.022]);
    expect(inner.at(-1)?.[0]).toBeCloseTo(3.2);
    expect(Math.min(...inner.map(p => p[0]))).toBeCloseTo(-0.022);
    expect(Math.min(...outer.map(p => p[0]))).toBeCloseTo(-0.076);
    expect(outer.at(-1)![1]).toBeGreaterThan(inner.at(-1)![1]);
    for (let i = 1; i < outer.length; i++)
        expect(
            Math.hypot(outer[i][0] - outer[i - 1][0], outer[i][1] - outer[i - 1][1])
        ).toBeLessThan(0.22);
});
