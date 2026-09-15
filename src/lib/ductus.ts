import type { VoxClass } from '../data/library';
import type { Pt } from './path-geom';

export type DuctusLetter = 'n' | 'o';

export type Skeleton = { pts: Pt[]; closed: boolean };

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

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n: number): Pt[] {
    const pts: Pt[] = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        const u = 1 - t;
        pts.push({
            x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
            y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
        });
    }
    return pts;
}

/** Squelette pédagogique en em 1000, y vers le haut, ligne de base à 0. */
export function skeleton(letter: DuctusLetter): Skeleton {
    if (letter === 'o') {
        const pts: Pt[] = [];
        const cx = 420;
        const cy = 270;
        const rx = 268;
        const ry = 248;
        for (let i = 0; i < 72; i++) {
            const a = (i / 72) * Math.PI * 2 - Math.PI / 2;
            pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
        }
        return { pts, closed: true };
    }
    const left: Pt[] = [];
    for (let i = 0; i <= 24; i++) left.push({ x: 200, y: (i / 24) * 520 });
    const arch = cubic(
        { x: 200, y: 520 },
        { x: 200, y: 780 },
        { x: 640, y: 780 },
        { x: 640, y: 520 },
        32
    );
    const right: Pt[] = [];
    for (let i = 1; i <= 24; i++) right.push({ x: 640, y: 520 - (i / 24) * 520 });
    return { pts: [...left, ...arch.slice(1), ...right], closed: false };
}

/** Quads successifs : un bec qui balaie, pas un polygone qui se croise. */
function strip(left: Pt[], right: Pt[], closed: boolean): string {
    const n = left.length;
    const segs = closed ? n : n - 1;
    let d = '';
    for (let i = 0; i < segs; i++) {
        const j = (i + 1) % n;
        d += `M${left[i].x} ${left[i].y} L${right[i].x} ${right[i].y} L${right[j].x} ${right[j].y} L${left[j].x} ${left[j].y} Z`;
    }
    return d;
}

/**
 * Ruban de translation : le bec est un rectangle d’orientation fixe.
 * Épaisseur perçue = |sin| entre le geste et le fil du bec.
 */
export function nibRibbon(
    pts: Pt[],
    width: number,
    angleDeg: number,
    closed: boolean,
    hairline = 8
): string {
    if (pts.length < 2) return '';
    const a = (angleDeg * Math.PI) / 180;
    const vx = Math.cos(a) * (width / 2);
    const vy = Math.sin(a) * (width / 2);
    const px = -Math.sin(a) * (hairline / 2);
    const py = Math.cos(a) * (hairline / 2);
    const left: Pt[] = [];
    const right: Pt[] = [];
    for (const p of pts) {
        left.push({ x: p.x - vx - px, y: p.y - vy - py });
        right.push({ x: p.x + vx + px, y: p.y + vy + py });
    }
    return strip(left, right, closed);
}

export function evenRibbon(pts: Pt[], width: number, closed: boolean): string {
    if (pts.length < 2) return '';
    const n = pts.length;
    const left: Pt[] = [];
    const right: Pt[] = [];
    for (let i = 0; i < n; i++) {
        const prev = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
        const next = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
        let tx = next.x - prev.x;
        let ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        tx /= len;
        ty /= len;
        const nx = -ty * (width / 2);
        const ny = tx * (width / 2);
        left.push({ x: pts[i].x + nx, y: pts[i].y + ny });
        right.push({ x: pts[i].x - nx, y: pts[i].y - ny });
    }
    return strip(left, right, closed);
}

export const NIB_VIEW = { minX: -40, minY: -80, width: 920, height: 920 };
