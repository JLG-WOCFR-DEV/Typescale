import type { TtfCoverRequest, TtfCoverResponse } from './ttf-cover-protocol';

let requestSequence = 0;

function abortError(): DOMException {
    return new DOMException('Inspection annulée', 'AbortError');
}

function workerUnavailableError(): Error {
    return new Error(
        'L’inspection de fonte requiert un navigateur compatible avec les Web Workers.'
    );
}

export function charsInTtfAsync(
    buffer: ArrayBuffer,
    chars: string[],
    options: { signal?: AbortSignal } = {}
): Promise<Set<string>> {
    const { signal } = options;
    if (signal?.aborted) return Promise.reject(abortError());
    if (typeof Worker === 'undefined') return Promise.reject(workerUnavailableError());

    let worker: Worker;
    try {
        worker = new Worker(new URL('./font.worker.ts', import.meta.url), {
            type: 'module',
            name: 'atelier-inspect-font',
        });
    } catch {
        return Promise.reject(workerUnavailableError());
    }

    const id = ++requestSequence;
    const transferableBuffer = buffer.slice(0);
    const request: TtfCoverRequest = { kind: 'cover', id, buffer: transferableBuffer, chars };

    return new Promise((resolve, reject) => {
        let settled = false;
        const finish = (callback: () => void) => {
            if (settled) return;
            settled = true;
            signal?.removeEventListener('abort', onAbort);
            worker.terminate();
            callback();
        };
        const onAbort = () => finish(() => reject(abortError()));

        worker.addEventListener('message', (event: MessageEvent<TtfCoverResponse>) => {
            const response = event.data;
            if (response.kind !== 'cover' || response.id !== id) return;
            if (response.ok) finish(() => resolve(new Set(response.chars)));
            else finish(() => reject(new Error(response.message)));
        });
        worker.addEventListener('error', () => {
            finish(() => reject(workerUnavailableError()));
        });
        signal?.addEventListener('abort', onAbort, { once: true });
        worker.postMessage(request, [transferableBuffer]);
    });
}
