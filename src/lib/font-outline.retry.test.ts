import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
    OutlineParseRequest,
    OutlineParseResponse,
    OutlineSnapshot,
} from './font-outline-protocol';

const mocks = vi.hoisted(() => ({
    referenceBuffer: vi.fn((_faceId: string): ArrayBuffer | undefined => undefined),
    snapshot: { revision: 0, fonts: [], loading: false, restoreError: false },
}));

vi.mock('./reference-fonts', () => ({
    referenceBuffer: (faceId: string) => mocks.referenceBuffer(faceId),
    useReferenceFonts: () => mocks.snapshot,
    getReferenceSnapshot: () => mocks.snapshot,
}));

import {
    loadFaceOutline,
    resetFaceOutlineForTests,
    retryFaceOutline,
    useFaceOutline,
} from './font-outline';

function snapshot(familyName: string): OutlineSnapshot {
    return {
        metrics: {
            unitsPerEm: 1000,
            ascent: 800,
            descent: -200,
            capHeight: 700,
            xHeight: 500,
            lineGap: 0,
            familyName,
            capFromOs2: true,
            xFromOs2: true,
        },
        sheet: {
            type: 'TTF',
            familyName,
            postscriptName: `${familyName}-Regular`,
            unitsPerEm: 1000,
            numGlyphs: 1,
            features: [],
            axes: [],
            outline: 'empty',
        },
        glyphs: {},
        advances: {},
        present: {},
        kerning: {},
    };
}

class AutoOutlineWorker {
    static instances: AutoOutlineWorker[] = [];
    request: OutlineParseRequest | null = null;
    terminated = false;
    readonly #messages = new Set<(event: MessageEvent<OutlineParseResponse>) => void>();

    constructor() {
        AutoOutlineWorker.instances.push(this);
    }

    addEventListener(type: string, listener: (event: never) => void) {
        if (type === 'message') {
            this.#messages.add(
                listener as unknown as (event: MessageEvent<OutlineParseResponse>) => void
            );
        }
    }

    postMessage(request: OutlineParseRequest) {
        this.request = request;
        const family = request.buffer.byteLength === 4 ? 'Locale Sans' : 'Retry Sans';
        queueMicrotask(() => {
            if (this.terminated) return;
            const event = {
                data: {
                    kind: 'outline',
                    id: request.id,
                    ok: true,
                    snapshot: snapshot(family),
                },
            } as MessageEvent<OutlineParseResponse>;
            for (const listener of this.#messages) listener(event);
        });
    }

    terminate() {
        this.terminated = true;
    }
}

function okResponse(bytes = new Uint8Array([1, 2, 3])) {
    return {
        ok: true,
        arrayBuffer: async () =>
            bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    };
}

function failResponse(status = 503) {
    return { ok: false, status, arrayBuffer: async () => new ArrayBuffer(0) };
}

describe('retry du chargement de fonte', () => {
    beforeEach(() => {
        resetFaceOutlineForTests();
        mocks.referenceBuffer.mockReturnValue(undefined);
        mocks.snapshot = { revision: 0, fonts: [], loading: false, restoreError: false };
        AutoOutlineWorker.instances = [];
        vi.stubGlobal('Worker', AutoOutlineWorker);
    });

    afterEach(() => {
        resetFaceOutlineForTests();
        vi.unstubAllGlobals();
    });

    it('n’empoisonne pas le cache après un fetch rejeté, puis charge au second essai', async () => {
        const fetch = vi
            .fn()
            .mockResolvedValueOnce(failResponse())
            .mockResolvedValueOnce(okResponse());
        vi.stubGlobal('fetch', fetch);

        await expect(loadFaceOutline('garamond')).rejects.toThrow(/503/);
        expect(fetch).toHaveBeenCalledOnce();

        const face = await loadFaceOutline('garamond');
        expect(face.metrics.familyName).toBe('Retry Sans');
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('reste en erreur tant qu’on n’a pas demandé un retry explicite', async () => {
        const fetch = vi.fn().mockResolvedValue(failResponse());
        vi.stubGlobal('fetch', fetch);

        const { result } = renderHook(() => useFaceOutline('garamond'));
        await waitFor(() => expect(result.current.status).toBe('error'));
        expect(fetch).toHaveBeenCalledOnce();

        await act(async () => {
            await Promise.resolve();
        });
        expect(fetch).toHaveBeenCalledOnce();
        expect(result.current.status).toBe('error');
    });

    it('réussit un deuxième chargement après un retry explicite', async () => {
        const fetch = vi
            .fn()
            .mockResolvedValueOnce(failResponse())
            .mockResolvedValueOnce(okResponse());
        vi.stubGlobal('fetch', fetch);

        const { result } = renderHook(() => useFaceOutline('garamond'));
        await waitFor(() => expect(result.current.status).toBe('error'));

        await act(async () => {
            if (result.current.status === 'error') result.current.retry();
        });
        await waitFor(() => expect(result.current.status).toBe('ready'));

        expect(result.current.status === 'ready' && result.current.face.metrics.familyName).toBe(
            'Retry Sans'
        );
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('ignore un résultat obsolète quand la référence change pendant le chargement', async () => {
        let resolveBundled!: (value: ReturnType<typeof okResponse>) => void;
        const bundled = new Promise<ReturnType<typeof okResponse>>(resolve => {
            resolveBundled = resolve;
        });
        const fetch = vi.fn().mockReturnValue(bundled);
        vi.stubGlobal('fetch', fetch);

        const { result, rerender } = renderHook(() => useFaceOutline('garamond'));
        expect(result.current.status).toBe('loading');
        expect(fetch).toHaveBeenCalledOnce();

        const local = new Uint8Array([9, 8, 7, 6]).buffer;
        mocks.referenceBuffer.mockReturnValue(local);
        mocks.snapshot = { revision: 1, fonts: [], loading: false, restoreError: false };
        rerender();

        await waitFor(() => expect(result.current.status).toBe('ready'));
        expect(result.current.status === 'ready' && result.current.face.metrics.familyName).toBe(
            'Locale Sans'
        );

        await act(async () => {
            resolveBundled(okResponse());
            await bundled;
        });
        expect(result.current.status === 'ready' && result.current.face.metrics.familyName).toBe(
            'Locale Sans'
        );
        expect(fetch).toHaveBeenCalledOnce();
    });

    it('relance aussi le store courant via retryFaceOutline', async () => {
        const fetch = vi
            .fn()
            .mockResolvedValueOnce(failResponse())
            .mockResolvedValueOnce(okResponse());
        vi.stubGlobal('fetch', fetch);

        const { result } = renderHook(() => useFaceOutline('garamond'));
        await waitFor(() => expect(result.current.status).toBe('error'));

        await act(async () => {
            retryFaceOutline('garamond');
        });
        await waitFor(() => expect(result.current.status).toBe('ready'));
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});
