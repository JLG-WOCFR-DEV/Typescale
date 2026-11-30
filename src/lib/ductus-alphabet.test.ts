import { describe, expect, it } from 'vitest';
import { DUCTUS_SERIES, ductusStrokes, type DuctusTool } from './ductus-alphabet';
import { evenlySpaced, inkOutline } from './ductus';

const characters = Object.values(DUCTUS_SERIES).join('');

describe('Ductus teaching sheets', () => {
    it('includes each of the 119 advertised characters once', () => {
        expect(Object.values(DUCTUS_SERIES).map(s => s.length)).toEqual([26, 26, 10, 36, 21]);
        expect(new Set(characters).size).toBe(119);
    });

    it.each<DuctusTool>(['even', 'nib', 'pointed'])(
        'renders every character and every pen lift with %s',
        tool => {
            for (const char of characters) {
                const strokes = ductusStrokes(char, tool);
                expect(strokes.length, char).toBeGreaterThan(0);
                for (const stroke of strokes) {
                    expect(stroke.length, char).toBeGreaterThan(1);
                    const sampled = evenlySpaced(stroke);
                    const path = inkOutline(sampled, tool, 30, 70);
                    expect(path, char).toMatch(/^M.+Z$/);
                    expect(path, char).not.toMatch(/NaN|Infinity/);
                    expect(
                        stroke.every(({ x, y }) => x >= -13 && x <= 116 && y >= -4 && y <= 134),
                        char
                    ).toBe(true);
                }
            }
        }
    );
    it('places diacritics at the right height and replaces the dot on accented i', () => {
        expect(ductusStrokes('ï', 'even')).toHaveLength(3);
        expect(ductusStrokes('î', 'even')).toHaveLength(2);
        expect(ductusStrokes('É', 'nib').at(-1)?.[0].y).toBeLessThan(20);
        expect(ductusStrokes('ç', 'nib').at(-1)?.[0].y).toBe(100);
        expect(ductusStrokes('œ', 'even')).toHaveLength(2);
    });
    it('distinguishes downstroke pressure and nib angles on the same path', () => {
        const stem = evenlySpaced([
            { x: 44, y: 20 },
            { x: 44, y: 100 },
        ]);
        expect(inkOutline(stem, 'pointed', 30, 10)).not.toEqual(
            inkOutline(stem, 'pointed', 30, 90)
        );
        expect(inkOutline(stem, 'nib', 0, 70)).not.toEqual(inkOutline(stem, 'nib', 45, 70));
        expect(inkOutline(stem, 'even', 0, 10)).toEqual(inkOutline(stem, 'even', 45, 90));
    });
});
