import type { DuctusTool } from './ductus-alphabet';
import type { VoxClass } from '../data/library';
import type { Pt } from './path-geom';

/** Angle du bec depuis l’horizontale. 30° = humane / garalde ; 0° = didone (stress vertical). */
export function classNibAngle(vox: VoxClass): number {
    switch (vox) {
        case 'humane':
        case 'garalde':
            return 30;
        case 'reale':
            return 12;
        case 'didone':
            return 0;
        default:
            return 30;
    }
}

export function hasPenDuctus(vox: VoxClass): boolean {
    return (
        vox === 'humane' ||
        vox === 'garalde' ||
        vox === 'reale' ||
        vox === 'didone' ||
        vox === 'scripte' ||
        vox === 'manuaire'
    );
}

// Distribute points by distance so a straight stem and a curve replay at the
// same speed, independently of the number of Bézier controls in the drawing.
export function evenlySpaced(stroke: Pt[], spacing = 1): Pt[] {
    if (stroke.length < 2) return stroke;
    const points = [stroke[0]];
    let untilNext = spacing;
    for (let i = 1; i < stroke.length; i++) {
        const from = stroke[i - 1];
        const to = stroke[i];
        const dx = to.x - from.x,
            dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        let distance = untilNext;
        while (distance <= length) {
            points.push({
                x: from.x + (dx * distance) / length,
                y: from.y + (dy * distance) / length,
            });
            distance += spacing;
        }
        untilNext = distance - length;
    }
    const last = stroke[stroke.length - 1];
    if (
        Math.hypot(last.x - points[points.length - 1].x, last.y - points[points.length - 1].y) >
        0.01
    )
        points.push(last);
    return points;
}

export function inkOutline(
    points: Pt[],
    tool: DuctusTool,
    angle: number,
    pressure: number
): string {
    if (points.length < 2) return '';
    const left: string[] = [],
        right: string[] = [];
    const radians = (-angle * Math.PI) / 180;
    for (let i = 0; i < points.length; i++) {
        const prev = points[Math.max(0, i - 1)],
            next = points[Math.min(points.length - 1, i + 1)];
        const dx = next.x - prev.x,
            dy = next.y - prev.y;
        const length = Math.hypot(dx, dy) || 1;
        const nx = -dy / length,
            ny = dx / length;
        let radius = 1.8;
        if (tool === 'nib') {
            const across = nx * Math.cos(radians) + ny * Math.sin(radians);
            radius = Math.hypot(
                4.2 * across,
                0.6 * (nx * Math.sin(radians) - ny * Math.cos(radians))
            );
        } else if (tool === 'pointed') {
            // Pressure can grow on a pull stroke and releases at either end.
            const taper = Math.min(1, (i + 1) / 5, (points.length - i) / 5);
            radius = 0.6 + 4 * (pressure / 100) * Math.max(0, dy / length) * taper;
        }
        left.push(
            (points[i].x + nx * radius).toFixed(2) + ',' + (points[i].y + ny * radius).toFixed(2)
        );
        right.push(
            (points[i].x - nx * radius).toFixed(2) + ',' + (points[i].y - ny * radius).toFixed(2)
        );
    }
    return 'M' + left.join('L') + 'L' + right.reverse().join('L') + 'Z';
}
