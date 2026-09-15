import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OutlineParseRequest, OutlineParseResponse } from './font-outline-protocol';
import type { OutlineSnapshot } from './font-outline-protocol';

const mocks = vi.hoisted(() => ({
    referenceBuffer: vi.fn((_faceId: string): ArrayBuffer | undefined => undefined),
    snapshot: { revision: 0, fonts: [], loading: false, restoreError: false },
}));

vi.mock('./reference-fonts', () => ({
    referenceBuffer: (faceId: string) => mocks.referenceBuffer(faceId),
    useReferenceFonts: () => mocks.snapshot,
    getReferenceSnapshot: () => mocks.snapshot,
}));

import { loadFaceOutline, resetFaceOutlineForTests } from './font-outline';

const emptySnapshot: OutlineSnapshot = {
    metrics: {
        unitsPerEm: 1000,
        ascent: 800,
        descent: -200,
        capHeight: 700,
        xHeight: 500,
        lineGap: 0,
        familyName: 'Worker Sans',
        capFromOs2: true,
        xFromOs2: true,
    },
    sheet: {
        type: 'TTF',
        familyName: 'Worker Sans',
        postscriptName: 'WorkerSans-Regular',
        unitsPerEm: 1000,
        numGlyphs: 1,
        features: [],
        axes: [],
        outline: 'empty',
    },
    glyphs: {},
    advances: { a: 500 },
    present: { a: true },
    kerning: {},
};

class MockOutlineWorker {
    static instances: MockOutlineWorker[] = [];

    request: OutlineParseRequest | null = null;
    transfer: Transferable[] = [];
    terminated = false;
    readonly #messages = new Set<(event: MessageEvent<OutlineParseResponse>) => void>();

    constructor() {
        MockOutlineWorker.instances.push(this);
    }

    addEventListener(type: string, listener: (event: never) => void) {
        if (type === 'message') {
            this.#messages.add(
                listener as unknown as (event: MessageEvent<OutlineParseResponse>) => void
            );
        }
    }

    postMessage(request: OutlineParseRequest, transfer: Transferable[]) {
        this.request = request;
        this.transfer = transfer;
    }

    terminate() {
        this.terminated = true;
    }

    emit(response: OutlineParseResponse) {
        if (this.terminated) return;
        const event = { data: response } as MessageEvent<OutlineParseResponse>;
        for (const listener of this.#messages) listener(event);
    }
}

describe('parsing de contours hors du thread principal', () => {
    afterEach(() => {
        resetFaceOutlineForTests();
        vi.unstubAllGlobals();
        MockOutlineWorker.instances = [];
    });

    it('envoie une copie du buffer et conserve l’original pour CSS/IndexedDB', async () => {
        MockOutlineWorker.instances = [];
        vi.stubGlobal('Worker', MockOutlineWorker);
        const original = new ArrayBuffer(8);
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                arrayBuffer: async () => original,
            })
        );

        const pending = loadFaceOutline('garamond');
        await vi.waitFor(() => expect(MockOutlineWorker.instances[0]?.request).toBeTruthy());
        const worker = MockOutlineWorker.instances[0];
        expect(worker.request?.buffer).not.toBe(original);
        expect(original.byteLength).toBe(8);
        expect(worker.transfer[0]).toBe(worker.request?.buffer);

        worker.emit({
            kind: 'outline',
            id: worker.request!.id,
            ok: true,
            snapshot: emptySnapshot,
        });

        const face = await pending;
        expect(face.metrics.familyName).toBe('Worker Sans');
        expect(face.advance('a')).toBe(500);
        expect(worker.terminated).toBe(true);
    });

    it('termine le Worker si le parsing est annulé', async () => {
        MockOutlineWorker.instances = [];
        vi.stubGlobal('Worker', MockOutlineWorker);
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                arrayBuffer: async () => new ArrayBuffer(8),
            })
        );
        const controller = new AbortController();
        const pending = loadFaceOutline('garamond', { signal: controller.signal });
        await vi.waitFor(() => expect(MockOutlineWorker.instances[0]?.request).toBeTruthy());
        const worker = MockOutlineWorker.instances[0];

        controller.abort();
        await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
        expect(worker.terminated).toBe(true);
    });
});
