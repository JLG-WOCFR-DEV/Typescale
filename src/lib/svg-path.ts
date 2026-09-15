import type { PathCommand } from 'fontkit';
import type { OutlineMetrics } from './font-outline';
import { MAX_SVG_COMMANDS, MAX_SVG_PATHS, MAX_SVG_TEXT_LENGTH } from './import-limits.ts';

export type Mat = [number, number, number, number, number, number];

const I: Mat = [1, 0, 0, 1, 0, 0];

function mul(a: Mat, b: Mat): Mat {
    return [
        a[0] * b[0] + a[2] * b[1],
        a[1] * b[0] + a[3] * b[1],
        a[0] * b[2] + a[2] * b[3],
        a[1] * b[2] + a[3] * b[3],
        a[0] * b[4] + a[2] * b[5] + a[4],
        a[1] * b[4] + a[3] * b[5] + a[5],
    ];
}

function apply(m: Mat, x: number, y: number): [number, number] {
    return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function parseTransform(s: string | null): Mat {
    if (!s) return I;
    let m = I;
    const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
    let hit: RegExpExecArray | null;
    while ((hit = re.exec(s))) {
        const kind = hit[1];
        const nums = hit[2]
            .trim()
            .split(/[\s,]+/)
            .filter(Boolean)
            .map(Number);
        let t: Mat = I;
        if (kind === 'matrix' && nums.length >= 6) {
            t = [nums[0], nums[1], nums[2], nums[3], nums[4], nums[5]];
        } else if (kind === 'translate') {
            t = [1, 0, 0, 1, nums[0] ?? 0, nums[1] ?? 0];
        } else if (kind === 'scale') {
            const sx = nums[0] ?? 1;
            t = [sx, 0, 0, nums[1] ?? sx, 0, 0];
        } else if (kind === 'rotate') {
            const a = ((nums[0] ?? 0) * Math.PI) / 180;
            const c = Math.cos(a);
            const s2 = Math.sin(a);
            if (nums.length >= 3) {
                const cx = nums[1];
                const cy = nums[2];
                t = mul(mul([1, 0, 0, 1, cx, cy], [c, s2, -s2, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
            } else {
                t = [c, s2, -s2, c, 0, 0];
            }
        }
        m = mul(m, t);
    }
    return m;
}

function ctmOf(el: Element): Mat {
    const chain: Element[] = [];
    let n: Element | null = el;
    while (n && n.tagName.toLowerCase() !== 'svg') {
        chain.push(n);
        n = n.parentElement;
    }
    if (n) chain.push(n);
    chain.reverse();
    let m = I;
    for (const node of chain) m = mul(m, parseTransform(node.getAttribute('transform')));
    return m;
}

export function parsePathD(d: string): PathCommand[] {
    const cmds: PathCommand[] = [];
    const tokens = d.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
    if (!tokens) return cmds;
    if (tokens.length > 50_000) return cmds;

    let i = 0;
    let cx = 0;
    let cy = 0;
    let sx = 0;
    let sy = 0;
    let prev: string = '';
    let c1x = 0;
    let c1y = 0;

    const num = () => Number(tokens[i++]);
    const isCmd = (t: string) => /^[A-Za-z]$/.test(t);

    const push = (command: PathCommand['command'], args: number[]) => {
        cmds.push({ command, args });
    };

    while (i < tokens.length) {
        const t = tokens[i];
        let type: string;
        if (isCmd(t)) {
            i += 1;
            type = t;
        } else if (prev) {
            type = prev === 'M' ? 'L' : prev === 'm' ? 'l' : prev;
        } else {
            i += 1;
            continue;
        }
        const incoming = prev;
        prev = type;
        const rel = type === type.toLowerCase();
        const T = type.toUpperCase();

        const xy = (): [number, number] => {
            const x = num();
            const y = num();
            return rel ? [cx + x, cy + y] : [x, y];
        };

        if (T === 'Z') {
            push('closePath', []);
            cx = sx;
            cy = sy;
            prev = '';
            continue;
        }
        if (T === 'M') {
            const [x, y] = xy();
            push('moveTo', [x, y]);
            cx = sx = x;
            cy = sy = y;
            prev = rel ? 'l' : 'L';
            continue;
        }
        if (T === 'L') {
            const [x, y] = xy();
            push('lineTo', [x, y]);
            cx = x;
            cy = y;
            continue;
        }
        if (T === 'H') {
            const x = rel ? cx + num() : num();
            push('lineTo', [x, cy]);
            cx = x;
            continue;
        }
        if (T === 'V') {
            const y = rel ? cy + num() : num();
            push('lineTo', [cx, y]);
            cy = y;
            continue;
        }
        if (T === 'C') {
            const [x1, y1] = xy();
            const [x2, y2] = xy();
            const [x, y] = xy();
            push('bezierCurveTo', [x1, y1, x2, y2, x, y]);
            c1x = x2;
            c1y = y2;
            cx = x;
            cy = y;
            continue;
        }
        if (T === 'S') {
            const rx =
                incoming.toUpperCase() === 'C' || incoming.toUpperCase() === 'S'
                    ? 2 * cx - c1x
                    : cx;
            const ry =
                incoming.toUpperCase() === 'C' || incoming.toUpperCase() === 'S'
                    ? 2 * cy - c1y
                    : cy;
            const [x2, y2] = xy();
            const [x, y] = xy();
            push('bezierCurveTo', [rx, ry, x2, y2, x, y]);
            c1x = x2;
            c1y = y2;
            cx = x;
            cy = y;
            continue;
        }
        if (T === 'Q') {
            const [x1, y1] = xy();
            const [x, y] = xy();
            push('quadraticCurveTo', [x1, y1, x, y]);
            c1x = x1;
            c1y = y1;
            cx = x;
            cy = y;
            continue;
        }
        if (T === 'T') {
            const x1 =
                incoming.toUpperCase() === 'Q' || incoming.toUpperCase() === 'T'
                    ? 2 * cx - c1x
                    : cx;
            const y1 =
                incoming.toUpperCase() === 'Q' || incoming.toUpperCase() === 'T'
                    ? 2 * cy - c1y
                    : cy;
            const [x, y] = xy();
            push('quadraticCurveTo', [x1, y1, x, y]);
            c1x = x1;
            c1y = y1;
            cx = x;
            cy = y;
            continue;
        }
        if (T === 'A') {
            const rx = Math.abs(num());
            const ry = Math.abs(num());
            const rot = num();
            const large = num();
            const sweep = num();
            const [x, y] = xy();
            for (const c of arcToCubics(cx, cy, rx, ry, rot, large, sweep, x, y)) cmds.push(c);
            cx = x;
            cy = y;
            continue;
        }
        break;
    }
    return cmds;
}

function arcToCubics(
    x1: number,
    y1: number,
    rx: number,
    ry: number,
    phiDeg: number,
    large: number,
    sweep: number,
    x2: number,
    y2: number
): PathCommand[] {
    if (rx < 1e-6 || ry < 1e-6) return [{ command: 'lineTo', args: [x2, y2] }];
    const phi = (phiDeg * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const dx = (x1 - x2) / 2;
    const dy = (y1 - y2) / 2;
    const x1p = cos * dx + sin * dy;
    const y1p = -sin * dx + cos * dy;
    let rxs = rx * rx;
    let rys = ry * ry;
    const lambda = (x1p * x1p) / rxs + (y1p * y1p) / rys;
    if (lambda > 1) {
        const s = Math.sqrt(lambda);
        rx *= s;
        ry *= s;
        rxs = rx * rx;
        rys = ry * ry;
    }
    const sign = large !== sweep ? 1 : -1;
    const n = rxs * rys - rxs * y1p * y1p - rys * x1p * x1p;
    const d = rxs * y1p * y1p + rys * x1p * x1p;
    const coef = sign * Math.sqrt(Math.max(0, n / d));
    const cxp = (coef * rx * y1p) / ry;
    const cyp = (-coef * ry * x1p) / rx;
    const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
    const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
    const a1 = Math.atan2((y1p - cyp) / ry, (x1p - cxp) / rx);
    let da = Math.atan2((-y1p - cyp) / ry, (-x1p - cxp) / rx) - a1;
    if (sweep && da < 0) da += Math.PI * 2;
    if (!sweep && da > 0) da -= Math.PI * 2;
    const segs = Math.ceil(Math.abs(da) / (Math.PI / 2));
    const out: PathCommand[] = [];
    for (let i = 0; i < segs; i++) {
        const t1 = a1 + (da / segs) * i;
        const t2 = a1 + (da / segs) * (i + 1);
        const k = (4 / 3) * Math.tan((t2 - t1) / 4);
        const e = (th: number) => {
            const x = rx * Math.cos(th);
            const y = ry * Math.sin(th);
            return [cos * x - sin * y + cx, sin * x + cos * y + cy] as const;
        };
        const dth = (th: number) => {
            const x = -rx * Math.sin(th);
            const y = ry * Math.cos(th);
            return [cos * x - sin * y, sin * x + cos * y] as const;
        };
        const p1 = e(t1);
        const p2 = e(t2);
        const d1 = dth(t1);
        const d2 = dth(t2);
        out.push({
            command: 'bezierCurveTo',
            args: [
                p1[0] + k * d1[0],
                p1[1] + k * d1[1],
                p2[0] - k * d2[0],
                p2[1] - k * d2[1],
                p2[0],
                p2[1],
            ],
        });
    }
    return out;
}

function mapCommands(
    cmds: PathCommand[],
    f: (x: number, y: number) => [number, number]
): PathCommand[] {
    return cmds.map(c => {
        if (c.command === 'closePath') return c;
        const args = [...c.args];
        for (let i = 0; i + 1 < args.length; i += 2) {
            const [x, y] = f(args[i], args[i + 1]);
            args[i] = x;
            args[i + 1] = y;
        }
        return { command: c.command, args };
    });
}

export function cubicize(cmds: PathCommand[]): PathCommand[] {
    const out: PathCommand[] = [];
    let cx = 0;
    let cy = 0;
    for (const c of cmds) {
        if (c.command === 'quadraticCurveTo') {
            const [qx, qy, x, y] = c.args;
            out.push({
                command: 'bezierCurveTo',
                args: [
                    cx + ((qx - cx) * 2) / 3,
                    cy + ((qy - cy) * 2) / 3,
                    x + ((qx - x) * 2) / 3,
                    y + ((qy - y) * 2) / 3,
                    x,
                    y,
                ],
            });
            cx = x;
            cy = y;
            continue;
        }
        out.push(c);
        const a = c.args;
        if (c.command === 'moveTo' || c.command === 'lineTo') {
            cx = a[0];
            cy = a[1];
        } else if (c.command === 'bezierCurveTo') {
            cx = a[4];
            cy = a[5];
        }
    }
    return out;
}

function opacityOf(el: Element): number {
    const a = el.getAttribute('fill-opacity');
    if (a != null && a !== '') return Number(a);
    const style = el.getAttribute('style') ?? '';
    const m = style.match(/fill-opacity\s*:\s*([0-9.]+)/);
    return m ? Number(m[1]) : 1;
}

function fillOf(el: Element): string {
    const f = el.getAttribute('fill');
    if (f) return f.trim();
    const style = el.getAttribute('style') ?? '';
    const m = style.match(/fill\s*:\s*([^;]+)/);
    return m ? m[1].trim() : '';
}

function isGhost(el: Element): boolean {
    return opacityOf(el) < 0.3;
}

function isFilled(el: Element): boolean {
    const fill = fillOf(el).toLowerCase();
    if (fill === 'none') return false;
    if (isGhost(el)) return false;
    return true;
}

export type SvgImport = {
    commands: PathCommand[];
    warnings: string[];
    skippedGhost: boolean;
    pathCount: number;
};

export function importSvgGlyph(
    svgText: string,
    metrics: OutlineMetrics,
    fallbackAdvance: number
): SvgImport {
    const warnings: string[] = [];
    if (svgText.length > MAX_SVG_TEXT_LENGTH) {
        return {
            commands: [],
            warnings: ['SVG trop volumineux.'],
            skippedGhost: false,
            pathCount: 0,
        };
    }
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    if (doc.querySelector('parsererror')) {
        return { commands: [], warnings: ['SVG illisible.'], skippedGhost: false, pathCount: 0 };
    }
    const svg = doc.documentElement;
    const vb = (svg.getAttribute('viewBox') ?? '0 0 0 0').split(/[\s,]+/).map(Number);
    if (vb.length < 4 || !vb.every(Number.isFinite)) {
        return { commands: [], warnings: ['SVG illisible.'], skippedGhost: false, pathCount: 0 };
    }
    const vbY = vb[1] ?? 0;
    const vbH = vb[3] || 1;
    const body = metrics.ascent - metrics.descent;
    const scale = Math.abs(vbH - body) / Math.max(body, 1) > 0.05 ? body / vbH : 1;

    let skippedGhost = false;
    const parts: PathCommand[][] = [];
    const paths = Array.from(svg.querySelectorAll('path'));
    if (paths.length > MAX_SVG_PATHS) {
        return {
            commands: [],
            warnings: ['SVG trop complexe.'],
            skippedGhost: false,
            pathCount: paths.length,
        };
    }
    let commandCount = 0;
    for (const el of paths) {
        const d = el.getAttribute('d');
        if (!d) continue;
        if (isGhost(el)) {
            skippedGhost = true;
            continue;
        }
        if (!isFilled(el) && fillOf(el) === 'none') continue;
        if (!isFilled(el) && (el.getAttribute('stroke') || '').length) {
            warnings.push('Un trait sans aplat a été ignoré. Le glyphe se dessine en aplats.');
            continue;
        }
        const m = ctmOf(el);
        const local = cubicize(parsePathD(d));
        const user = mapCommands(local, (x, y) => apply(m, x, y));
        const font = mapCommands(user, (x, y) => [x * scale, metrics.ascent - (y - vbY) * scale]);
        if (font.some(command => command.args.some(value => !Number.isFinite(value)))) {
            return {
                commands: [],
                warnings: ['SVG illisible.'],
                skippedGhost,
                pathCount: paths.length,
            };
        }
        commandCount += font.length;
        if (commandCount > MAX_SVG_COMMANDS) {
            return {
                commands: [],
                warnings: ['SVG trop complexe.'],
                skippedGhost,
                pathCount: paths.length,
            };
        }
        if (font.length) parts.push(font);
    }

    const commands = parts.flat();
    if (!commands.length && skippedGhost) {
        warnings.push(
            'C’est le fantôme du cadran, pas votre dessin. Dessinez par-dessus dans Figma, puis collez le calque du n.'
        );
    } else if (!commands.length) {
        warnings.push(
            'Aucun contour rempli. Exportez le calque du glyphe, pas seulement les guides.'
        );
    }
    void fallbackAdvance;
    return { commands, warnings, skippedGhost, pathCount: parts.length };
}

export function svgFromClipboard(e: ClipboardEvent): string | null {
    const html = e.clipboardData?.getData('text/html') ?? '';
    const text = e.clipboardData?.getData('text/plain') ?? '';
    const pick = (s: string) => {
        const m = s.match(/<svg[\s\S]*<\/svg>/i);
        return m ? m[0] : null;
    };
    return pick(html) ?? (text.includes('<svg') ? (pick(text) ?? text) : null);
}

export function signature(cmds: PathCommand[]): string {
    return cmds.map(c => c.command[0] + c.args.length).join('');
}
