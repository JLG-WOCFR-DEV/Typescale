import { parseOutlineSnapshot } from './font-outline-parse';
import type { OutlineParseRequest, OutlineParseResponse } from './font-outline-protocol';

type WorkerScope = {
    addEventListener: (
        type: 'message',
        listener: (event: MessageEvent<OutlineParseRequest>) => void
    ) => void;
    postMessage: (message: OutlineParseResponse) => void;
};

const workerScope = globalThis as unknown as WorkerScope;

workerScope.addEventListener('message', event => {
    const request = event.data;
    try {
        if (request.kind !== 'outline') throw new Error('Unknown outline request');
        const snapshot = parseOutlineSnapshot(request.buffer);
        workerScope.postMessage({ kind: 'outline', id: request.id, ok: true, snapshot });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Lecture de contours impossible';
        workerScope.postMessage({
            kind: 'outline',
            id: request.id,
            ok: false,
            message,
        });
    }
});
