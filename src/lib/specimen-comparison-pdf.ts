import type { Comparison } from './specimen-comparison';
import { withComparisonRenderer, type ComparisonExportLabels } from './specimen-comparison-render';

const PAGE_WIDTH = 841.89;
const PAGE_HEIGHT = 595.28;
const MARGIN = 28.35;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const CONTENT_HEIGHT = PAGE_HEIGHT - MARGIN * 2;
const LOGICAL_WIDTH = 1200;
type PdfImage = { width: number; height: number; data: Uint8Array };

/** A lossless image PDF preserves imported cuts and browser shaping without embedding fonts. */
export function createComparisonPdf(comparison: Comparison, labels: ComparisonExportLabels) {
    return withComparisonRenderer(comparison, labels, async renderer => {
        const rows = renderer.linesPerPage((CONTENT_HEIGHT * LOGICAL_WIDTH) / CONTENT_WIDTH);
        const pages: PdfImage[] = [];
        for (let first = 0; first < renderer.lineCount; first += rows) {
            const canvas = renderer.render(first, rows);
            pages.push(await canvasImage(canvas));
        }
        return imagePdf(
            pages,
            labels.title,
            `${labels.settings}\n${labels.columns.map(column => `${column.heading}\n${column.details}`).join('\n')}\n${comparison.text}`
        );
    });
}

async function canvasImage(canvas: HTMLCanvasElement): Promise<PdfImage> {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const rgb = new Uint8Array(canvas.width * canvas.height * 3);
    for (let source = 0, target = 0; source < rgba.length; source += 4) {
        rgb[target++] = rgba[source];
        rgb[target++] = rgba[source + 1];
        rgb[target++] = rgba[source + 2];
    }
    const compressed = new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'));
    return {
        width: canvas.width,
        height: canvas.height,
        data: new Uint8Array(await new Response(compressed).arrayBuffer()),
    };
}

export async function specimenSheetPdf(canvas: HTMLCanvasElement, families: string) {
    return imagePdf([await canvasImage(canvas)], 'Atelier — Google Fonts', families);
}

function pdfString(text: string) {
    let hex = 'feff';
    for (let index = 0; index < text.length; index++)
        hex += text.charCodeAt(index).toString(16).padStart(4, '0');
    return `<${hex}>`;
}

/** Small, binary-safe PDF writer: one RGB image and a page counter per A4 landscape page. */
function imagePdf(pages: PdfImage[], title: string, subject: string) {
    const encoder = new TextEncoder();
    const parts: BlobPart[] = [];
    const offsets: number[] = [0];
    let length = 0;
    function append(value: string | Uint8Array) {
        const bytes = typeof value === 'string' ? encoder.encode(value) : value;
        parts.push(bytes as BlobPart);
        length += bytes.byteLength;
    }
    function object(id: number, values: (string | Uint8Array)[]) {
        offsets[id] = length;
        append(`${id} 0 obj\n`);
        values.forEach(append);
        append('\nendobj\n');
    }
    append('%PDF-1.7\n');
    append(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
    object(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    object(2, [
        `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, index) => `${4 + index * 3} 0 R`).join(' ')}] >>`,
    ]);
    object(3, [
        `<< /Title ${pdfString(title)} /Subject ${pdfString(subject)} /Creator (Atelier) >>`,
    ]);
    pages.forEach((page, index) => {
        const id = 4 + index * 3;
        object(id, [
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /Contents ${id + 2} 0 R >>`,
        ]);
        object(id + 1, [
            `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${page.data.byteLength} >>\nstream\n`,
            page.data,
            '\nendstream',
        ]);
        const scale = Math.min(CONTENT_WIDTH / page.width, CONTENT_HEIGHT / page.height);
        const width = page.width * scale;
        const height = page.height * scale;
        const content = `q\n${width} 0 0 ${height} ${(PAGE_WIDTH - width) / 2} ${PAGE_HEIGHT - MARGIN - height} cm\n/Im0 Do\nQ\nBT /F1 9 Tf ${PAGE_WIDTH / 2 - 12} 14 Td (${index + 1} / ${pages.length}) Tj ET\n`;
        object(id + 2, [
            `<< /Length ${encoder.encode(content).byteLength} >>\nstream\n${content}endstream`,
        ]);
    });
    const xref = length;
    append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    offsets.slice(1).forEach(offset => append(`${offset.toString().padStart(10, '0')} 00000 n \n`));
    append(
        `trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`
    );
    return new Blob(parts, { type: 'application/pdf' });
}
