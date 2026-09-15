import { afterEach, describe, expect, it, vi } from 'vitest';
import { charsInTtfAsync } from './ttf-cover';
import type { TtfCoverRequest, TtfCoverResponse } from './ttf-cover-protocol';

class MockCoverWorker {
    static instances: MockCoverWorker[] = [];

    request: TtfCoverRequest | null = null;
    transfer: Transferable[] = [];
    terminated = false;
    readonly #messages = new Set<(event: MessageEvent<TtfCoverResponse>) => void>();

    constructor() {
        MockCoverWorker.instances.push(this);
    }

    addEventListener(type: string, listener: (event: never) => void) {
        if (type === 'message') {
            this.#messages.add(
                listener as unknown as (event: MessageEvent<TtfCoverResponse>) => void
            );
        }
    }

    postMessage(request: TtfCoverRequest, transfer: Transferable[]) {
        this.request = request;
        this.transfer = transfer;
    }

    terminate() {
        this.terminated = true;
    }

    emit(response: TtfCoverResponse) {
        if (this.terminated) return;
        const event = { data: response } as MessageEvent<TtfCoverResponse>;
        for (const listener of this.#messages) listener(event);
    }
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('inspection de couverture TTF hors du thread principal', () => {
    it('transfère une copie du buffer et restitue les caractères présents', async () => {
        MockCoverWorker.instances = [];
        vi.stubGlobal('Worker', MockCoverWorker);
        const original = new ArrayBuffer(8);
        const promise = charsInTtfAsync(original, ['n', 'o']);
        const worker = MockCoverWorker.instances[0];
        const request = worker.request!;

        expect(request.buffer).not.toBe(original);
        expect(worker.transfer).toEqual([request.buffer]);
        worker.emit({ kind: 'cover', id: request.id, ok: true, chars: ['n'] });

        await expect(promise).resolves.toEqual(new Set(['n']));
        expect(worker.terminated).toBe(true);
        expect(original.byteLength).toBe(8);
    });

    it('termine le Worker lorsque l’inspection devient obsolète', async () => {
        MockCoverWorker.instances = [];
        vi.stubGlobal('Worker', MockCoverWorker);
        const controller = new AbortController();
        const promise = charsInTtfAsync(new ArrayBuffer(8), ['n'], {
            signal: controller.signal,
        });
        const worker = MockCoverWorker.instances[0];

        controller.abort();

        await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
        expect(worker.terminated).toBe(true);
    });

    it('refuse d’inspecter sans Worker plutôt que de parser sur le thread principal', async () => {
        vi.stubGlobal('Worker', undefined);
        await expect(charsInTtfAsync(new ArrayBuffer(8), ['n'])).rejects.toThrow(/Web Workers/);
    });
});
