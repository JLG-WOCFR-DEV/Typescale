import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { FACES } from '../data/library';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';

const mocks = vi.hoisted(() => ({
    read: vi.fn(),
    write: vi.fn(),
    remove: vi.fn(),
    inspect: vi.fn(),
    load: vi.fn(),
    project: vi.fn(),
}));
vi.mock('./reference-font-storage', () => ({
    readReferenceFiles: mocks.read,
    writeReferenceFile: mocks.write,
    deleteReferenceFile: mocks.remove,
}));
vi.mock('./outline-client', () => ({ inspectOutlineBuffer: mocks.inspect }));
vi.mock('./project-reference-fonts', () => ({ readProjectReferenceFiles: mocks.project }));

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
        mocks.project.mockResolvedValue([]);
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
        expect(entry.contentHash).toMatch(/^[a-f0-9]{64}$/);
        expect(mocks.write).toHaveBeenCalledWith(
            expect.objectContaining({ key: 'garamond:regular', buffer: entry.buffer })
        );
        expect(registry.referenceBuffer('garamond')).toBe(entry.buffer);
        expect(registry.referenceFace(FACES[0]).cssFamily).toContain('Atelier reference garamond');
        expect(registry.referenceFace(FACES[0]).renderedFamily).toBe('Reference family');
        expect(active.size).toBe(3);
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
        expect(active.size).toBe(3);
        const bold = await registry.importReferenceFont('garamond', 'bold', file('Bold.ttf'));
        expect(registry.referenceBuffer('garamond-bold')).toBe(bold.buffer);
        expect(active.size).toBe(3);
        const boldItalic = await registry.importReferenceFont(
            'garamond',
            'boldItalic',
            file('BoldItalic.ttf')
        );
        expect(registry.referenceBuffer('garamond-bold-italic')).toBe(boldItalic.buffer);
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

    it('does not install another bundled cut when the exact style is absent', async () => {
        const registry = await import('./reference-fonts');
        await registry.importReferenceFont('slab', 'regular', file());

        expect([...active].some(face => face.descriptors.style === 'italic')).toBe(false);
        expect(
            [...active].some(
                face => face.descriptors.style === 'normal' && face.descriptors.weight === '700'
            )
        ).toBe(true);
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

    it('loads project defaults, keeps browser overrides, and restores the default after removal', async () => {
        const project = {
            key: 'garamond:regular',
            faceId: 'garamond',
            slot: 'regular',
            name: 'Project.otf',
            buffer: new ArrayBuffer(8),
        };
        const saved = { ...project, name: 'Saved.otf', buffer: new ArrayBuffer(12) };
        const italic = { ...project, key: 'garamond:italic', slot: 'italic' };
        mocks.project.mockResolvedValue([project, italic]);
        mocks.read.mockResolvedValue([saved]);
        const registry = await import('./reference-fonts');
        await registry.initializeReferenceFonts();
        expect(registry.referenceBuffer('garamond')).toBe(saved.buffer);
        expect(registry.referenceBuffer('garamond-italic')).toBe(italic.buffer);
        expect(mocks.write).not.toHaveBeenCalled();

        await registry.removeReferenceFont(saved.key);
        expect(mocks.remove).toHaveBeenCalledWith(saved.key);
        expect(registry.referenceBuffer('garamond')).toBe(project.buffer);
        expect(registry.getReferenceSnapshot().fonts).toEqual([
            expect.objectContaining({ key: italic.key, storage: 'project' }),
            expect.objectContaining({ key: project.key, storage: 'project' }),
        ]);
        await registry.removeReferenceFont(project.key);
        expect(registry.referenceBuffer('garamond')).toBe(project.buffer);
        expect(mocks.remove).toHaveBeenCalledTimes(1);
    });

    it('rejects nameless project cuts without hiding valid fonts or saved imports', async () => {
        const project = {
            key: 'garamond:regular',
            faceId: 'garamond',
            slot: 'regular',
            name: 'Unknown.ttf',
            buffer: new ArrayBuffer(8),
        };
        mocks.project.mockResolvedValue([project]);
        mocks.read.mockResolvedValue([{ ...project, faceId: 'gill', key: 'gill:regular' }]);
        mocks.inspect.mockReturnValueOnce(null);
        const registry = await import('./reference-fonts');
        await registry.initializeReferenceFonts();
        expect(registry.referenceBuffer('garamond')).toBeUndefined();
        expect(registry.referenceBuffer('gill')).toBe(project.buffer);
        expect(registry.getReferenceSnapshot().restoreError).toBe(true);
    });
});
