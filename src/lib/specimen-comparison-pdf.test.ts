import { Blob as NodeBlob } from 'node:buffer';
import { inflateSync } from 'node:zlib';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { specimenFont } from './specimen-comparison';
import { withComparisonRenderer, type ComparisonExportLabels } from './specimen-comparison-render';
import { createComparisonPdf } from './specimen-comparison-pdf';

vi.mock('./specimen-comparison-render', () => ({ withComparisonRenderer: vi.fn() }));
const rgba = new Uint8ClampedArray([
    255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255,
]);
const getImageData = vi.fn(() => ({ data: rgba }));
const render = vi.fn(
    () =>
        ({
            width: 2,
            height: 2,
            getContext: () => ({ getImageData }),
        }) as unknown as HTMLCanvasElement
);
const labels: ComparisonExportLabels = {
    title: 'Comparateur A/B',
    settings: 'Corps commun : 48 px',
    columns: [
        { heading: 'A · Inter', details: 'Fonte affichée : Inter' },
        { heading: 'B · Garamond', details: 'Fonte affichée : EB Garamond' },
    ],
};
const comparison = {
    pinned: specimenFont('inter', []),
    current: specimenFont('garamond', []),
    text: 'À livre ouvert\nAV 123',
    size: 48,
};
beforeEach(() => {
    vi.stubGlobal('Blob', NodeBlob);
    render.mockClear();
    getImageData.mockClear();
    vi.mocked(withComparisonRenderer).mockImplementation((_, __, consume) =>
        consume({ lineCount: 3, linesPerPage: () => 2, render })
    );
});
afterEach(() => vi.unstubAllGlobals());

it('writes a binary-safe multipage A4 PDF with lossless RGB, Unicode metadata and exact cross references', async () => {
    const pdf = await createComparisonPdf(comparison, labels);
    expect(pdf.type).toBe('application/pdf');
    expect(render.mock.calls).toEqual([
        [0, 2],
        [2, 2],
    ]);
    const bytes = Buffer.from(await pdf.arrayBuffer());
    const source = bytes.toString('latin1');
    expect(source.startsWith('%PDF-1.7\n')).toBe(true);
    expect(source).toContain('/Count 2');
    expect(source.match(/\/MediaBox \[0 0 841\.89 595\.28\]/g)).toHaveLength(2);
    const images = [
        ...source.matchAll(
            /\/Subtype \/Image \/Width 2 \/Height 2[^]*?\/Length (\d+) >>\nstream\n/g
        ),
    ];
    expect(images).toHaveLength(2);
    for (const image of images) {
        const start = image.index! + image[0].length;
        expect([...inflateSync(bytes.subarray(start, start + Number(image[1])))]).toEqual([
            255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255,
        ]);
    }
    const xref = Number(/startxref\n(\d+)/.exec(source)![1]);
    expect(source.slice(xref, xref + 4)).toBe('xref');
    const rows = source.slice(xref).split('\n');
    const count = Number(rows[1].split(' ')[1]);
    for (let id = 1; id < count; id++) {
        const offset = Number(rows[id + 2].slice(0, 10));
        expect(source.slice(offset).startsWith(`${id} 0 obj\n`)).toBe(true);
    }
    const metadata = Buffer.from(/\/Subject <([^>]+)>/.exec(source)![1], 'hex');
    let subject = '';
    for (let offset = 2; offset < metadata.length; offset += 2)
        subject += String.fromCharCode(metadata.readUInt16BE(offset));
    expect(subject).toContain('48 px');
    expect(subject).toContain('EB Garamond');
    expect(subject).toContain(comparison.text);
    expect(source).toContain('(1 / 2) Tj');
    expect(source).toContain('(2 / 2) Tj');
});

it('rejects a failed compression instead of returning an incomplete PDF', async () => {
    vi.stubGlobal(
        'CompressionStream',
        class {
            constructor() {
                throw new Error('Compression unavailable');
            }
        }
    );
    await expect(createComparisonPdf(comparison, labels)).rejects.toThrow(
        'Compression unavailable'
    );
});
