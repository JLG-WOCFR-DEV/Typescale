import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { specimenFont, type Comparison } from './specimen-comparison';
import { createComparisonPng, type ComparisonPngLabels } from './specimen-comparison-png';
import { withComparisonRenderer } from './specimen-comparison-render';

const load = vi.fn();
class TestFontFace {
    constructor(
        readonly family: string,
        readonly source: string | ArrayBuffer
    ) {}
    async load() {
        await load(this);
        return this;
    }
}
const installed = Object.assign(new Set<TestFontFace>(), { load: vi.fn(async () => []) });
const drawn: { text: string; font: string; x: number; y: number }[] = [];
const encoded: { width: number; height: number }[] = [];
const ctx = {
    font: '',
    measureText(text: string) {
        const size = Number(/([\d.]+)px/.exec(this.font)?.[1] ?? 16);
        return {
            width: [...text].length * size * 0.6,
            actualBoundingBoxAscent: size * 0.9,
            actualBoundingBoxDescent: size * 0.2,
        };
    },
    fillText(text: string, x: number, y: number) {
        drawn.push({ text, font: this.font, x, y });
    },
    scale: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
};
const labels: ComparisonPngLabels = {
    title: 'Comparateur A/B',
    settings: 'Corps commun : 48 px · Romain · interligne 1,4 · approche 0',
    columns: [
        { heading: 'A · Inter', details: 'Fonte affichée : Mon import · fichier importé' },
        { heading: 'B · Garamond', details: 'Fonte affichée : EB Garamond · substitut du cours' },
    ],
};
const imported = new Uint8Array([1, 2, 3]).buffer;
const comparison = (): Comparison => ({
    pinned: specimenFont('inter', [
        {
            faceId: 'inter',
            slot: 'regular',
            familyName: 'Mon import',
            name: 'Original.otf',
            buffer: imported,
            storage: 'memory',
        },
    ]),
    current: specimenFont('garamond', []),
    text: 'À livre ouvert\nAV 0123456789',
    size: 48,
});
beforeEach(() => {
    load.mockReset().mockResolvedValue(undefined);
    installed.clear();
    drawn.length = 0;
    encoded.length = 0;
    vi.stubGlobal('FontFace', TestFontFace);
    Object.defineProperty(document, 'fonts', { configurable: true, value: installed });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
        ctx as unknown as CanvasRenderingContext2D
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
        this: HTMLCanvasElement,
        callback,
        type
    ) {
        encoded.push({ width: this.width, height: this.height });
        callback(new Blob(['png'], { type }));
    });
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

it('waits for both exact fonts, renders names, multiline text and size at 2×, then releases font faces', async () => {
    let finish!: () => void;
    load.mockImplementationOnce(
        () =>
            new Promise<void>(resolve => {
                finish = resolve;
            })
    );
    const exporting = createComparisonPng(comparison(), labels);
    expect(encoded).toHaveLength(0);
    expect(load.mock.calls.map(([face]) => face.source)).toEqual([
        imported,
        comparison().current.source,
    ]);
    finish();
    const blob = await exporting;
    expect(blob.type).toBe('image/png');
    expect(encoded[0].width).toBe(2400);
    expect(drawn.map(line => line.text)).toEqual(
        expect.arrayContaining([
            labels.title,
            labels.settings,
            labels.columns[0].heading,
            labels.columns[1].heading,
        ])
    );
    expect(drawn.map(line => line.text).join('')).toContain(labels.columns[0].details);
    expect(drawn.map(line => line.text).join('')).toContain(labels.columns[1].details);
    const specimens = drawn.filter(line => line.font.startsWith('400 48px'));
    expect(specimens.map(line => line.text)).toEqual([
        'À livre ouvert',
        'AV 0123456789',
        'À livre ouvert',
        'AV 0123456789',
    ]);
    expect(specimens[0].font).not.toBe(specimens[2].font);
    expect(specimens[0].y).toBe(specimens[2].y);
    expect(specimens[1].y - specimens[0].y).toBeCloseTo(48 * 1.4);
    expect(installed.size).toBe(0);
});

it('wraps long words without dropping accents or empty lines and bounds extreme canvas dimensions', async () => {
    const value = comparison();
    value.text = 'e\u0301'.repeat(100) + '\n\nAV';
    await createComparisonPng(value, labels);
    const text = drawn.filter(line => line.font.startsWith('400 48px')).map(line => line.text);
    const half = text.slice(0, text.length / 2);
    expect(half.join('')).toBe('e\u0301'.repeat(100) + 'AV');
    expect(half).toContain('');
    expect(half.every(line => !line.startsWith('\u0301'))).toBe(true);
    value.text = '\n'.repeat(299);
    value.size = 72;
    await createComparisonPng(value, labels);
    expect(encoded[1].height).toBeLessThanOrEqual(8192);
    expect(encoded[1].width * encoded[1].height).toBeLessThanOrEqual(16_000_000);
    expect(drawn.filter(line => line.font.startsWith('400 72px'))).toHaveLength(600);
});

it('fails without exporting a substitute when a font fails, and cleans up after encoding failure', async () => {
    load.mockRejectedValueOnce(new Error('Font unavailable'));
    await expect(createComparisonPng(comparison(), labels)).rejects.toThrow('Font unavailable');
    expect(encoded).toHaveLength(0);
    expect(installed.size).toBe(0);
    vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementation(callback => callback(null));
    await expect(createComparisonPng(comparison(), labels)).rejects.toThrow('PNG encoding failed');
    expect(installed.size).toBe(0);
});

it('paginates at shared line boundaries and repeats the two font labels without dropping lines', async () => {
    const value = comparison();
    value.text = Array.from({ length: 12 }, (_, index) => `Ligne ${index + 1}`).join('\n');
    value.size = 72;
    await withComparisonRenderer(value, labels, async renderer => {
        const count = renderer.linesPerPage(820);
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThan(12);
        for (let first = 0; first < renderer.lineCount; first += count) {
            const canvas = renderer.render(first, count);
            expect(canvas.height).toBeLessThanOrEqual(1640);
        }
    });
    const text = drawn.filter(line => line.font.startsWith('400 72px')).map(line => line.text);
    for (let index = 1; index <= 12; index++)
        expect(text.filter(line => line === `Ligne ${index}`)).toHaveLength(2);
    expect(drawn.filter(line => line.text === labels.columns[0].heading).length).toBeGreaterThan(1);
    expect(drawn.filter(line => line.text === labels.columns[1].heading).length).toBeGreaterThan(1);
    expect(installed.size).toBe(0);
});
