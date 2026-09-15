import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { FACES } from '../data/library';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';

const mocks = vi.hoisted(() => ({
    read: vi.fn(),
    write: vi.fn(),
    remove: vi.fn(),
    inspect: vi.fn(),
    load: vi.fn(),
}));
vi.mock('./reference-font-storage', () => ({
    readReferenceFiles: mocks.read,
    writeReferenceFile: mocks.write,
    deleteReferenceFile: mocks.remove,
}));
vi.mock('./outline-client', () => ({ inspectOutlineBuffer: mocks.inspect }));

class TestFontFace {
    constructor(
        readonly family: string,
        readonly source: string | ArrayBuffer,
        readonly descriptors: FontFaceDescriptors
    ) {}
    async load() {
        await mocks.load();
        return this;
    }
}
const active = new Set<TestFontFace>();
function file(name = 'Reference.woff2', buffer = new ArrayBuffer(8)): File {
    return { name, size: buffer.byteLength, arrayBuffer: async () => buffer } as File;
}

describe('local reference font registry', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.resetAllMocks();
        active.clear();
        mocks.read.mockResolvedValue([]);
        mocks.inspect.mockReturnValue('Reference family');
        vi.stubGlobal('FontFace', TestFontFace);
        Object.defineProperty(document, 'fonts', { configurable: true, value: active });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('uses the same local bytes for CSS and outlines, with explicit bundled style fallbacks', async () => {
        const registry = await import('./reference-fonts');
        const source = file();
        const entry = await registry.importReferenceFont('garamond', 'regular', source);
        expect(entry.storage).toBe('local');
        expect(mocks.write).toHaveBeenCalledWith(
            expect.objectContaining({ key: 'garamond:regular', buffer: entry.buffer })
        );
        expect(registry.referenceBuffer('garamond')).toBe(entry.buffer);
        expect(registry.referenceFace(FACES[0]).cssFamily).toContain('Atelier reference garamond');
        expect(active.size).toBe(4);
        expect(
            [...active].find(
                face => face.descriptors.style === 'normal' && face.descriptors.weight === '400'
            )
        ).toMatchObject({ source: entry.buffer, descriptors: { display: 'swap' } });
        expect([...active].find(face => face.descriptors.style === 'italic')?.source).toMatch(
            /^url\(/
        );
        const italic = await registry.importReferenceFont('garamond', 'italic', file('Italic.ttf'));
        expect(registry.referenceBuffer('garamond-italic')).toBe(italic.buffer);
        expect(active.size).toBe(4);
    });

    it('preserves the previous font if parsing or browser loading fails', async () => {
        const registry = await import('./reference-fonts');
        const original = await registry.importReferenceFont('garamond', 'regular', file());
        const originalCss = [...active];
        mocks.inspect.mockImplementationOnce(() => {
            throw new Error('corrupt');
        });
        await expect(
            registry.importReferenceFont('garamond', 'regular', file('Bad.ttf'))
        ).rejects.toThrow('corrupt');
        mocks.load.mockRejectedValueOnce(new Error('browser rejected font'));
        await expect(
            registry.importReferenceFont('garamond', 'regular', file('Bad.woff2'))
        ).rejects.toThrow('browser rejected');
        expect(registry.referenceBuffer('garamond')).toBe(original.buffer);
        expect([...active]).toEqual(originalCss);
        expect(mocks.write).toHaveBeenCalledTimes(1);
        await registry.importReferenceFont('garamond', 'regular', file('Replacement.ttf'));
        expect(registry.getReferenceSnapshot().fonts).toHaveLength(1);
    });

    it('rejects unsupported extensions and oversized files before parsing', async () => {
        const registry = await import('./reference-fonts');
        await expect(
            registry.importReferenceFont('garamond', 'regular', file('script.js'))
        ).rejects.toThrow('invalid');
        const read = vi.fn();
        await expect(
            registry.importReferenceFont('garamond', 'regular', {
                name: 'Huge.ttf',
                size: MAX_FONT_IMPORT_BYTES + 1,
                arrayBuffer: read,
            } as unknown as File)
        ).rejects.toThrow('size');
        expect(read).not.toHaveBeenCalled();
        expect(mocks.inspect).not.toHaveBeenCalled();
    });

    it('restores persisted fonts and isolates malformed records', async () => {
        const source = {
            key: 'garamond:regular',
            faceId: 'garamond',
            slot: 'regular',
            name: 'Saved.ttf',
            buffer: new ArrayBuffer(8),
        };
        mocks.read.mockResolvedValue([source, { ...source, key: 'forged' }]);
        const registry = await import('./reference-fonts');
        await registry.initializeReferenceFonts();
        expect(registry.referenceBuffer('garamond')).toBe(source.buffer);
        expect(registry.getReferenceSnapshot()).toMatchObject({
            loading: false,
            restoreError: true,
            fonts: [expect.objectContaining({ storage: 'local' })],
        });
        await registry.removeReferenceFont(source.key);
        expect(mocks.remove).toHaveBeenCalledWith(source.key);
        expect(active.size).toBe(0);
        expect(registry.referenceFace(FACES[0])).toBe(FACES[0]);
    });

    it('permits removing session-only imports when storage is unavailable', async () => {
        mocks.write.mockRejectedValue(new Error('quota'));
        mocks.remove.mockRejectedValue(new Error('unavailable'));
        const registry = await import('./reference-fonts');
        const entry = await registry.importReferenceFont('garamond', 'regular', file());
        expect(entry.storage).toBe('memory');
        await registry.removeReferenceFont(entry.key);
        expect(registry.getReferenceSnapshot().fonts).toHaveLength(0);
    });

    it('does not claim durable removal when the storage transaction fails', async () => {
        const registry = await import('./reference-fonts');
        const entry = await registry.importReferenceFont('garamond', 'regular', file());
        mocks.remove.mockRejectedValue(new Error('aborted'));
        await expect(registry.removeReferenceFont(entry.key)).rejects.toThrow('storage');
        expect(registry.referenceBuffer('garamond')).toBe(entry.buffer);
    });
});
