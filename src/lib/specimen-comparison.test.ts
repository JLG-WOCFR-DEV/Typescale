import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CatalogueReferenceFont } from '../data/font-catalogue';
import {
    clearSpecimenComparison,
    getSpecimenComparison,
    getSpecimenComparisonSnapshot,
    initializeSpecimenComparison,
    pinSpecimen,
    resetSpecimenComparisonForTests,
    retrySpecimenComparisonStorage,
    setComparisonFont,
    setComparisonSize,
    setComparisonText,
    specimenFont,
    swapSpecimenComparison,
    takeRestoredComparisonFace,
} from './specimen-comparison';

const storage = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn() }));
vi.mock('./specimen-comparison-storage', () => ({
    readSpecimenComparison: storage.read,
    writeSpecimenComparison: storage.write,
}));
let saved: unknown;
beforeEach(() => {
    saved = undefined;
    resetSpecimenComparisonForTests();
    storage.read.mockReset().mockImplementation(async () => saved);
    storage.write.mockReset().mockImplementation(async value => {
        saved = structuredClone(value);
    });
});

describe('persistent Specimen comparison', () => {
    it('swaps exact font snapshots in both directions and restores the swapped order', async () => {
        await initializeSpecimenComparison();
        await swapSpecimenComparison();
        expect(storage.write).not.toHaveBeenCalled();
        const reference: CatalogueReferenceFont = {
            faceId: 'inter',
            slot: 'regular',
            familyName: 'Original A',
            name: 'A.otf',
            buffer: new Uint8Array([1, 2, 3]).buffer,
            storage: 'memory',
        };
        await pinSpecimen(specimenFont('inter', [reference]), 'À conserver\nAV 123');
        await setComparisonFont(specimenFont('garamond', []));
        await setComparisonSize(48);
        const original = getSpecimenComparison()!;
        await swapSpecimenComparison();
        expect(getSpecimenComparison()).toEqual({
            ...original,
            pinned: original.current,
            current: original.pinned,
        });
        await swapSpecimenComparison();
        expect(getSpecimenComparison()).toEqual(original);
        await swapSpecimenComparison();
        resetSpecimenComparisonForTests();
        await initializeSpecimenComparison();
        const restored = getSpecimenComparison()!;
        expect(restored).toMatchObject({
            pinned: { entry: { courseFaceId: 'garamond' } },
            current: { entry: { courseFaceId: 'inter', renderedFamily: 'Original A' } },
            text: 'À conserver\nAV 123',
            size: 48,
        });
        expect([...new Uint8Array(restored.current.source as ArrayBuffer)]).toEqual([1, 2, 3]);
        expect(takeRestoredComparisonFace()).toBe('inter');
    });

    it('restores both exact imported files, their metadata, multiline text and size', async () => {
        const original: CatalogueReferenceFont = {
            faceId: 'garamond',
            slot: 'regular',
            familyName: 'Original A',
            name: 'A.otf',
            buffer: new Uint8Array([1, 2, 3]).buffer,
            storage: 'memory',
        };
        const other: CatalogueReferenceFont = {
            ...original,
            faceId: 'inter',
            familyName: 'Original B',
            name: 'B.otf',
            buffer: new Uint8Array([4, 5]).buffer,
        };
        await initializeSpecimenComparison();
        await pinSpecimen(specimenFont('garamond', [original]), 'Initial');
        await setComparisonFont(specimenFont('inter', [other]));
        await setComparisonText('À livre ouvert\nAV 0123');
        await setComparisonSize(52);
        new Uint8Array(original.buffer!)[0] = 99;
        new Uint8Array(other.buffer!)[0] = 88;
        resetSpecimenComparisonForTests();
        await initializeSpecimenComparison();
        const comparison = getSpecimenComparison()!;
        expect(getSpecimenComparisonSnapshot()).toMatchObject({ storage: 'saved', error: null });
        expect(comparison).toMatchObject({ text: 'À livre ouvert\nAV 0123', size: 52 });
        expect(comparison.pinned.entry.renderedFamily).toBe('Original A');
        expect(comparison.current.entry.renderedFamily).toBe('Original B');
        expect([...new Uint8Array(comparison.pinned.source as ArrayBuffer)]).toEqual([1, 2, 3]);
        expect([...new Uint8Array(comparison.current.source as ArrayBuffer)]).toEqual([4, 5]);
        expect(takeRestoredComparisonFace()).toBe('inter');
        expect(takeRestoredComparisonFace()).toBeNull();
    });

    it('restores bundled identities and intentional empty text without saving build URLs', async () => {
        await initializeSpecimenComparison();
        await pinSpecimen(specimenFont('inter', []), 'Initial');
        await setComparisonFont(specimenFont('jenson', []));
        await setComparisonText('');
        await setComparisonSize(72);
        expect(JSON.stringify(saved)).not.toMatch(/url\(|\.woff2|cssFamily/);
        resetSpecimenComparisonForTests();
        await initializeSpecimenComparison();
        expect(getSpecimenComparison()).toMatchObject({
            pinned: { entry: { courseFaceId: 'inter' } },
            current: { entry: { courseFaceId: 'jenson' } },
            text: '',
            size: 72,
        });
    });

    it('serializes edits and closing so pending writes cannot resurrect a comparison', async () => {
        await initializeSpecimenComparison();
        void pinSpecimen(specimenFont('inter', []), 'A');
        void setComparisonText('B');
        void setComparisonSize(60);
        await clearSpecimenComparison();
        expect(storage.write.mock.calls.at(-1)?.[0]).toBeNull();
        resetSpecimenComparisonForTests();
        await initializeSpecimenComparison();
        expect(getSpecimenComparison()).toBeNull();
    });

    it('does not overwrite a new comparison with a late restored record', async () => {
        let finish!: (value: unknown) => void;
        storage.read.mockImplementationOnce(
            () =>
                new Promise(resolve => {
                    finish = resolve;
                })
        );
        const restoring = initializeSpecimenComparison();
        await pinSpecimen(specimenFont('inter', []), 'New');
        finish(null);
        await restoring;
        expect(getSpecimenComparison()?.text).toBe('New');
    });

    it('keeps edits usable after a write failure and retries the latest state', async () => {
        await initializeSpecimenComparison();
        storage.write.mockRejectedValueOnce(new Error('Quota exceeded'));
        await pinSpecimen(specimenFont('inter', []), 'À conserver');
        expect(getSpecimenComparisonSnapshot()).toMatchObject({ storage: 'memory', error: 'save' });
        expect(getSpecimenComparison()?.text).toBe('À conserver');
        await retrySpecimenComparisonStorage();
        expect(getSpecimenComparisonSnapshot()).toMatchObject({ storage: 'saved', error: null });
        resetSpecimenComparisonForTests();
        await initializeSpecimenComparison();
        expect(getSpecimenComparison()?.text).toBe('À conserver');
    });

    it('reports failed deletion without claiming the previous comparison is gone from storage', async () => {
        await initializeSpecimenComparison();
        await pinSpecimen(specimenFont('inter', []), 'Saved');
        storage.write.mockRejectedValueOnce(new Error('Blocked'));
        await clearSpecimenComparison();
        expect(getSpecimenComparisonSnapshot()).toMatchObject({ comparison: null, error: 'save' });
        await retrySpecimenComparisonStorage();
        resetSpecimenComparisonForTests();
        await initializeSpecimenComparison();
        expect(getSpecimenComparison()).toBeNull();
    });

    it('recovers an unavailable read and rejects corrupt or unsupported records', async () => {
        await initializeSpecimenComparison();
        await pinSpecimen(specimenFont('inter', []), 'Saved');
        resetSpecimenComparisonForTests();
        storage.read.mockRejectedValueOnce(new Error('Blocked'));
        await initializeSpecimenComparison();
        expect(getSpecimenComparisonSnapshot()).toMatchObject({
            comparison: null,
            error: 'restore',
        });
        await retrySpecimenComparisonStorage();
        expect(getSpecimenComparison()?.text).toBe('Saved');
        const valid = saved as Record<string, unknown>;
        for (const invalid of [
            { ...valid, version: 2 },
            { ...valid, size: Infinity },
            { ...valid, text: 'x'.repeat(301) },
            { ...valid, pinned: { faceId: 'unknown', reference: null } },
            { ...valid, current: { faceId: 'inter', reference: { buffer: 'not a font' } } },
        ]) {
            saved = invalid;
            resetSpecimenComparisonForTests();
            await initializeSpecimenComparison();
            expect(getSpecimenComparisonSnapshot()).toMatchObject({
                comparison: null,
                error: 'restore',
            });
        }
        await pinSpecimen(specimenFont('inter', []), 'Recommencer');
        expect(getSpecimenComparisonSnapshot()).toMatchObject({ storage: 'saved', error: null });
    });
});
