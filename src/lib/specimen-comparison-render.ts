import type { Comparison } from './specimen-comparison';

type ColumnLabel = { heading: string; details: string };
export type ComparisonExportLabels = {
    title: string;
    settings: string;
    columns: readonly [ColumnLabel, ColumnLabel];
};
let sequence = 0;
const WIDTH = 1200;
const PAD = 32;
const COLUMN = WIDTH / 2;
const MEASURE = COLUMN - PAD * 2;
const UI = '"IBM Plex Sans"';

export type ComparisonRenderer = {
    lineCount: number;
    linesPerPage: (height: number) => number;
    render: (firstLine?: number, lineCount?: number) => HTMLCanvasElement;
};

/** Preserve explicit line breaks and whitespace; split long words at grapheme boundaries. */
export function wrapComparisonText(ctx: CanvasRenderingContext2D, text: string, width: number) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const lines: string[] = [];
    for (const paragraph of text.replace(/\r\n?/g, '\n').split('\n')) {
        let line = '';
        for (const word of paragraph.split(/(\s+)/u)) {
            if (ctx.measureText(line + word).width <= width) {
                line += word;
                continue;
            }
            if (line) lines.push(line);
            line = '';
            for (const { segment } of segmenter.segment(word)) {
                if (line && ctx.measureText(line + segment).width > width) {
                    lines.push(line);
                    line = '';
                }
                line += segment;
            }
        }
        lines.push(line);
    }
    return lines;
}

/** Render from the captured comparison, never from mutable course CSS aliases. */
export async function withComparisonRenderer<T>(
    comparison: Comparison,
    labels: ComparisonExportLabels,
    consume: (renderer: ComparisonRenderer) => Promise<T>
) {
    const id = ++sequence;
    const faces = [comparison.pinned, comparison.current].map(
        (font, index) =>
            new FontFace(`Atelier export ${id} ${index}`, font.source, {
                style: 'normal',
                weight: '400',
            })
    );
    const style = getComputedStyle(document.documentElement);
    const paper = style.getPropertyValue('--color-paper').trim() || '#e6e3db';
    const ink = style.getPropertyValue('--color-ink').trim() || '#12110e';
    const soft = style.getPropertyValue('--color-ink-soft').trim() || '#3c3933';
    const rule = style.getPropertyValue('--color-rule').trim() || '#b9b5ac';
    try {
        await Promise.all([
            ...faces.map(face => face.load()),
            document.fonts.load(`400 16px ${UI}`),
            document.fonts.load(`500 24px ${UI}`),
        ]);
        faces.forEach(face => document.fonts.add(face));
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        ctx.font = `500 24px ${UI}`;
        const title = wrapComparisonText(ctx, labels.title, WIDTH - PAD * 2);
        ctx.font = `400 16px ${UI}`;
        const settings = wrapComparisonText(ctx, labels.settings, WIDTH - PAD * 2);
        const headerY = PAD + title.length * 32 + 8 + settings.length * 24 + PAD;
        const columns = faces.map((face, index) => {
            ctx.font = `500 22px ${UI}`;
            const heading = wrapComparisonText(ctx, labels.columns[index].heading, MEASURE);
            ctx.font = `400 16px ${UI}`;
            const details = wrapComparisonText(ctx, labels.columns[index].details, MEASURE);
            ctx.font = `400 ${comparison.size}px "${face.family}"`;
            const text = wrapComparisonText(ctx, comparison.text, MEASURE);
            const metrics = text.map(line => ctx.measureText(line));
            return {
                face,
                heading,
                details,
                text,
                ascent: Math.max(comparison.size, ...metrics.map(m => m.actualBoundingBoxAscent)),
                descent: Math.max(
                    comparison.size * 0.4,
                    ...metrics.map(m => m.actualBoundingBoxDescent)
                ),
            };
        });
        const bodyY =
            headerY +
            PAD * 2 +
            Math.max(
                ...columns.map(
                    column => column.heading.length * 30 + 8 + column.details.length * 22
                )
            );
        const lineHeight = comparison.size * 1.4;
        const ascent = Math.max(...columns.map(column => column.ascent));
        const descent = Math.max(...columns.map(column => column.descent));
        const lineCount = Math.max(...columns.map(column => column.text.length));
        const render = (firstLine = 0, count = lineCount) => {
            const visible = columns.map(column => ({
                ...column,
                text: column.text.slice(firstLine, firstLine + count),
            }));
            const bodyHeight = Math.max(
                180,
                ...visible.map(
                    column => ascent + (column.text.length - 1) * lineHeight + column.descent
                )
            );
            const height = Math.ceil(bodyY + PAD * 2 + bodyHeight);
            // Normal exports use 2× resolution. Bound extreme 300-line input without cropping it.
            const scale = Math.min(2, 8192 / height, Math.sqrt(16_000_000 / (WIDTH * height)));
            canvas.width = Math.floor(WIDTH * scale);
            canvas.height = Math.floor(height * scale);
            ctx.scale(scale, scale);
            ctx.fillStyle = paper;
            ctx.fillRect(0, 0, WIDTH, height);
            ctx.textBaseline = 'alphabetic';
            const draw = (lines: string[], x: number, y: number, leading: number) => {
                lines.forEach((line, index) => ctx.fillText(line, x, y + index * leading));
            };
            ctx.fillStyle = ink;
            ctx.font = `500 24px ${UI}`;
            draw(title, PAD, PAD + 24, 32);
            ctx.fillStyle = soft;
            ctx.font = `400 16px ${UI}`;
            draw(settings, PAD, PAD + title.length * 32 + 8 + 16, 24);
            ctx.strokeStyle = rule;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, headerY);
            ctx.lineTo(WIDTH, headerY);
            ctx.moveTo(0, bodyY);
            ctx.lineTo(WIDTH, bodyY);
            ctx.moveTo(COLUMN, headerY);
            ctx.lineTo(COLUMN, height);
            ctx.stroke();
            // Let the browser resolve dir=auto, as it does for the on-screen specimens.
            const direction = document.createElement('span');
            direction.dir = 'auto';
            direction.hidden = true;
            direction.textContent = comparison.text;
            document.body.append(direction);
            const rtl = getComputedStyle(direction).direction === 'rtl';
            direction.remove();
            visible.forEach((column, index) => {
                const x = index * COLUMN + PAD;
                ctx.direction = 'ltr';
                ctx.textAlign = 'left';
                ctx.fillStyle = ink;
                ctx.font = `500 22px ${UI}`;
                draw(column.heading, x, headerY + PAD + 22, 30);
                ctx.fillStyle = soft;
                ctx.font = `400 16px ${UI}`;
                draw(column.details, x, headerY + PAD + column.heading.length * 30 + 8 + 16, 22);
                ctx.fillStyle = ink;
                ctx.font = `400 ${comparison.size}px "${column.face.family}"`;
                ctx.direction = rtl ? 'rtl' : 'ltr';
                ctx.textAlign = rtl ? 'right' : 'left';
                draw(column.text, rtl ? x + MEASURE : x, bodyY + PAD + ascent, lineHeight);
            });
            return canvas;
        };
        return await consume({
            lineCount,
            linesPerPage: height =>
                Math.max(
                    1,
                    Math.floor((height - bodyY - PAD * 2 - ascent - descent) / lineHeight) + 1
                ),
            render,
        });
    } finally {
        faces.forEach(face => document.fonts.delete(face));
    }
}
