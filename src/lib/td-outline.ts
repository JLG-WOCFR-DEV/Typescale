import type { PathCommand } from 'fontkit';
import type { GlyphOutline, OutlineMetrics } from './font-outline';
import { bboxOf, contourToSvg, sampleCommands, shoelace, splitContours } from './path-geom';
import { signature } from './svg-path';

export type TdGlyph = {
    char: string;
    advance: number;
    commands: PathCommand[];
    source: 'figma' | 'construction';
};

export function spaceGlyph(advance: number): TdGlyph {
    return { char: ' ', advance, commands: [], source: 'construction' };
}

export function outlineFromCommands(
    char: string,
    commands: PathCommand[],
    advanceWidth: number
): GlyphOutline {
    const groups = splitContours(commands);
    const raw = groups.map(cmds => {
        const samples = sampleCommands(cmds);
        const area = shoelace(samples);
        const bbox = samples.length ? bboxOf(samples) : { minX: 0, minY: 0, maxX: 0, maxY: 0 };
        return { d: contourToSvg(cmds), area, hole: false, samples, bbox };
    });
    const largest = raw.reduce(
        (m, c) => (Math.abs(c.area) > Math.abs(m) ? c.area : m),
        raw[0]?.area ?? 0
    );
    const contours = raw.map(c => ({
        ...c,
        hole: Math.abs(c.area) > 1 && c.area * largest < 0,
    }));
    const all = raw.flatMap(c => c.samples);
    const bbox = all.length ? bboxOf(all) : { minX: 0, minY: 0, maxX: advanceWidth, maxY: 0 };
    return {
        char,
        d: contourToSvg(commands),
        commands,
        contours,
        advanceWidth,
        bbox,
        leftBearing: bbox.minX,
        rightBearing: advanceWidth - bbox.maxX,
    };
}

function r(n: number): number {
    return Math.round(n * 100) / 100;
}

export type ConstructionOpts = {
    stem: number;
    advance: number;
    xHeight: number;
};

/** Même topologie à chaque graisse : interpolable. */
export function constructionN(opts: ConstructionOpts): PathCommand[] {
    const adv = opts.advance;
    const h = opts.xHeight;
    const sb = r(Math.max(adv * 0.08, 20));
    const stem = Math.min(opts.stem, (adv - 2 * sb) * 0.42);
    const x0 = r(sb);
    const x1 = r(sb + stem);
    const x3 = r(adv - sb);
    const x2 = r(adv - sb - stem);
    const k = r(stem * 0.9);
    const join = r(Math.min(stem * 0.4, h * 0.18));
    const ki = r(k * 0.55);
    const mid = r((x0 + x3) / 2);
    return [
        { command: 'moveTo', args: [x0, 0] },
        { command: 'lineTo', args: [x0, h] },
        { command: 'bezierCurveTo', args: [x0, h + k, mid, h + k, x3, h] },
        { command: 'lineTo', args: [x3, 0] },
        { command: 'lineTo', args: [x2, 0] },
        { command: 'lineTo', args: [x2, h - join] },
        {
            command: 'bezierCurveTo',
            args: [x2, h - join + ki, mid, h - join + ki, x1, h - join],
        },
        { command: 'lineTo', args: [x1, 0] },
        { command: 'closePath', args: [] },
    ];
}

const KAPPA = 0.5522847498;

export function constructionO(opts: ConstructionOpts): PathCommand[] {
    const adv = opts.advance;
    const h = opts.xHeight;
    const sb = r(Math.max(adv * 0.08, 20));
    const stem = Math.min(opts.stem, Math.min(adv, h) * 0.38);
    const cx = r(adv / 2);
    const cy = r(h / 2);
    const rx = r((adv - 2 * sb) / 2);
    const ry = r(h / 2);
    const rxi = r(Math.max(rx - stem, rx * 0.2));
    const ryi = r(Math.max(ry - stem, ry * 0.2));
    return [...ellipseContour(cx, cy, rx, ry, false), ...ellipseContour(cx, cy, rxi, ryi, true)];
}

export function ellipseContour(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    hole: boolean
): PathCommand[] {
    const kx = r(rx * KAPPA);
    const ky = r(ry * KAPPA);
    if (!hole) {
        return [
            { command: 'moveTo', args: [cx + rx, cy] },
            {
                command: 'bezierCurveTo',
                args: [cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
            },
            {
                command: 'bezierCurveTo',
                args: [cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
            },
            {
                command: 'bezierCurveTo',
                args: [cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
            },
            {
                command: 'bezierCurveTo',
                args: [cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy],
            },
            { command: 'closePath', args: [] },
        ];
    }
    return [
        { command: 'moveTo', args: [cx + rx, cy] },
        {
            command: 'bezierCurveTo',
            args: [cx + rx, cy - ky, cx + kx, cy - ry, cx, cy - ry],
        },
        {
            command: 'bezierCurveTo',
            args: [cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy],
        },
        {
            command: 'bezierCurveTo',
            args: [cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry],
        },
        {
            command: 'bezierCurveTo',
            args: [cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy],
        },
        { command: 'closePath', args: [] },
    ];
}

export function notdefCommands(metrics: OutlineMetrics): PathCommand[] {
    const u = metrics.unitsPerEm;
    const w = u * 0.55;
    const pad = u * 0.06;
    const y0 = metrics.descent < 0 ? metrics.descent * 0.3 : -u * 0.15;
    const y1 = metrics.capHeight;
    const t = Math.max(u * 0.04, 30);
    return [
        { command: 'moveTo', args: [pad, y0] },
        { command: 'lineTo', args: [pad, y1] },
        { command: 'lineTo', args: [pad + w, y1] },
        { command: 'lineTo', args: [pad + w, y0] },
        { command: 'closePath', args: [] },
        { command: 'moveTo', args: [pad + t, y0 + t] },
        { command: 'lineTo', args: [pad + w - t, y0 + t] },
        { command: 'lineTo', args: [pad + w - t, y1 - t] },
        { command: 'lineTo', args: [pad + t, y1 - t] },
        { command: 'closePath', args: [] },
    ];
}

export function lerpCommands(
    a: PathCommand[],
    b: PathCommand[],
    t: number
): PathCommand[] | { error: string } {
    const check = compatibility(a, b);
    if (!check.ok) return { error: check.reason };
    return a.map((c, i) => ({
        command: c.command,
        args: c.args.map((n, j) => n + (b[i].args[j] - n) * t),
    }));
}

export function compatibility(
    a: PathCommand[],
    b: PathCommand[]
): { ok: true } | { ok: false; reason: string } {
    if (a.length !== b.length) {
        return {
            ok: false,
            reason: `Pas le même nombre de commandes (${a.length} / ${b.length}). L’interpolation casse.`,
        };
    }
    if (signature(a) !== signature(b)) {
        return {
            ok: false,
            reason: 'Les types de points ne correspondent pas. Même topologie sur les deux masters.',
        };
    }
    return { ok: true };
}

export function stemGuess(metrics: OutlineMetrics, advance: number): number {
    return Math.max(metrics.unitsPerEm * 0.07, advance * 0.14);
}

export function interpolatePair(regular: TdGlyph[], bold: TdGlyph[], t: number): TdGlyph[] {
    return regular.map(g => {
        const b = bold.find(x => x.char === g.char);
        if (!b) return g;
        const cmds = lerpCommands(g.commands, b.commands, t);
        if (!Array.isArray(cmds)) return g;
        return {
            ...g,
            commands: cmds,
            advance: g.advance + (b.advance - g.advance) * t,
        };
    });
}
