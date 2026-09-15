export type RasterBitmap = {
    width: number;
    height: number;
    /** RGBA, 1 CSS pixel per cell. */
    data: Uint8ClampedArray;
    padX: number;
    baseline: number;
};

export function cssFamilyName(cssFamily: string): string {
    return cssFamily.split(',')[0].replace(/"/g, '').trim();
}

export async function rasterGlyph(opts: {
    cssFamily: string;
    char: string;
    px: number;
    paper: string;
    ink: string;
}): Promise<RasterBitmap> {
    const name = cssFamilyName(opts.cssFamily);
    try {
        await document.fonts.load(`${opts.px}px "${name}"`);
    } catch {
        /* la fonte CSS peut déjà être là */
    }

    const probe = document.createElement('canvas');
    probe.width = 4;
    probe.height = 4;
    const pctx = probe.getContext('2d');
    if (!pctx) throw new Error('Canvas indisponible');
    pctx.font = `${opts.px}px "${name}", ${opts.cssFamily}`;
    pctx.textBaseline = 'alphabetic';
    const m = pctx.measureText(opts.char);
    const left = Math.ceil(Math.max(0, -m.actualBoundingBoxLeft));
    const right = Math.ceil(Math.max(m.width, m.actualBoundingBoxRight));
    const ascent = Math.ceil(Math.max(opts.px * 0.8, m.actualBoundingBoxAscent));
    const descent = Math.ceil(Math.max(opts.px * 0.25, m.actualBoundingBoxDescent));
    const pad = 2;
    const width = Math.max(8, left + right + pad * 2);
    const height = Math.max(8, ascent + descent + pad * 2);
    const padX = pad + left;
    const baseline = pad + ascent;

    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas indisponible');
    ctx.fillStyle = opts.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = opts.ink;
    ctx.font = `${opts.px}px "${name}", ${opts.cssFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(opts.char, padX, baseline);

    return {
        width,
        height,
        data: ctx.getImageData(0, 0, width, height).data,
        padX,
        baseline,
    };
}

export function thresholdBitmap(
    src: RasterBitmap,
    paper: [number, number, number],
    ink: [number, number, number]
): RasterBitmap {
    const data = new Uint8ClampedArray(src.data.length);
    for (let i = 0; i < src.data.length; i += 4) {
        const r = src.data[i];
        const g = src.data[i + 1];
        const b = src.data[i + 2];
        const lum = (r + g + b) / 3;
        const paperLum = (paper[0] + paper[1] + paper[2]) / 3;
        const inkLum = (ink[0] + ink[1] + ink[2]) / 3;
        const t = (lum - paperLum) / (inkLum - paperLum || 1);
        const on = t > 0.45;
        const c = on ? ink : paper;
        data[i] = c[0];
        data[i + 1] = c[1];
        data[i + 2] = c[2];
        data[i + 3] = 255;
    }
    return { ...src, data };
}

export function paintBitmap(canvas: HTMLCanvasElement, bmp: RasterBitmap, mag: number) {
    canvas.width = bmp.width * mag;
    canvas.height = bmp.height * mag;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#12110e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const gap = mag > 12 ? 1 : 0;
    const d = bmp.data;
    for (let y = 0; y < bmp.height; y++) {
        for (let x = 0; x < bmp.width; x++) {
            const i = (y * bmp.width + x) * 4;
            ctx.fillStyle = `rgb(${d[i]}, ${d[i + 1]}, ${d[i + 2]})`;
            ctx.fillRect(x * mag, y * mag, mag - gap, mag - gap);
        }
    }
}
