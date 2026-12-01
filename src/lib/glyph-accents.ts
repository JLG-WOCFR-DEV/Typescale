import type { PathCommand } from 'fontkit';
import { cloneCommands } from './bezier-studio';
import type { OutlineMetrics } from './font-outline';
import { bboxOf, sampleCommands, shoelace, splitContours, type Pt } from './path-geom';
import type { TdGlyph } from './td-outline';

const MARKS = {
    '\u0300': 'grave',
    '\u0301': 'acute',
    '\u0302': 'circumflex',
    '\u0308': 'dieresis',
} as const;

export function accentRecipe(char: string) {
    const [base, mark, extra] = char.normalize('NFD');
    if (!mark || extra || !Object.hasOwn(MARKS, mark) || !/^[a-zA-Z]$/.test(base)) return null;
    return { base: base === 'i' ? 'ı' : base, mark: MARKS[mark as keyof typeof MARKS] };
}

/** A detached starter contour. Each master follows the ink box of its own base. */
export function addAccent(
    char: string,
    base: TdGlyph,
    mark: NonNullable<ReturnType<typeof accentRecipe>>['mark'],
    metrics: OutlineMetrics
): TdGlyph {
    const contours = splitContours(base.commands).map(contour => sampleCommands(contour));
    const box = bboxOf(contours.flat());
    const center = (box.minX + box.maxX) / 2;
    const em = metrics.unitsPerEm;
    const y = box.maxY + em * 0.045;
    const width = Math.min(em * 0.24, Math.max(em * 0.115, (box.maxX - box.minX) * 0.64));
    const height = em * 0.115;
    const slash: Pt[] = [
        { x: -0.5, y: 0 },
        { x: -0.15, y: 0 },
        { x: 0.5, y: 1 },
        { x: 0.07, y: 1 },
    ];
    const polygons: Pt[][] = [];
    if (mark === 'dieresis') {
        for (const x of [-0.5, 0.17]) {
            polygons.push([
                { x, y: 0.1 },
                { x: x + 0.33, y: 0.1 },
                { x: x + 0.33, y: 0.76 },
                { x, y: 0.76 },
            ]);
        }
    } else if (mark === 'circumflex') {
        polygons.push([
            { x: -0.5, y: 0 },
            { x: -0.18, y: 0 },
            { x: 0, y: 0.59 },
            { x: 0.18, y: 0 },
            { x: 0.5, y: 0 },
            { x: 0.1, y: 1 },
            { x: -0.1, y: 1 },
        ]);
    } else {
        polygons.push(mark === 'acute' ? slash : slash.map(point => ({ ...point, x: -point.x })));
    }
    const area = contours
        .map(shoelace)
        .reduce((largest, next) => (Math.abs(next) > Math.abs(largest) ? next : largest), 0);
    const accents = polygons.flatMap(polygon => {
        if (shoelace(polygon) * area < 0) polygon.reverse();
        return [
            ...polygon.map<PathCommand>((point, index) => ({
                command: index === 0 ? 'moveTo' : 'lineTo',
                args: [Math.round(center + width * point.x), Math.round(y + height * point.y)],
            })),
            { command: 'closePath' as const, args: [] },
        ];
    });
    return {
        char,
        advance: base.advance,
        commands: [...cloneCommands(base.commands), ...accents],
        source: 'construction',
    };
}
