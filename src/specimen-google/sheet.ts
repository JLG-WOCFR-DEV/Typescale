import { wrapComparisonText } from '../lib/specimen-comparison-render';
import { specimenSheetPdf } from '../lib/specimen-comparison-pdf';

export async function exportGoogleSheet(nodes: HTMLElement[], format: 'png' | 'pdf') {
    if (!nodes.length) throw new Error('No specimen to export');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const width = 400,
        padding = 24;
    const columns = nodes.map(node => {
        const style = getComputedStyle(node);
        const font =
            style.fontStyle +
            ' ' +
            style.fontWeight +
            ' ' +
            style.fontSize +
            ' ' +
            style.fontFamily;
        ctx.font = font;
        const lines = wrapComparisonText(ctx, node.textContent || '', width - 2 * padding);
        return {
            font,
            lines,
            leading: parseFloat(style.fontSize) * 1.35,
            name: node.dataset.googleFamily!,
        };
    });
    canvas.width = columns.length * width;
    canvas.height = Math.ceil(110 + Math.max(...columns.map(c => c.lines.length * c.leading)));
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#181715';
    columns.forEach((column, i) => {
        const x = width * i + padding;
        ctx.font = '20px sans-serif';
        ctx.fillText(column.name, x, 34);
        ctx.font = column.font;
        column.lines.forEach((line, j) => ctx.fillText(line, x, 62 + (j + 1) * column.leading));
    });
    if (format === 'pdf') return specimenSheetPdf(canvas, columns.map(c => c.name).join(', '));
    return new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
            blob => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))),
            'image/png'
        )
    );
}
