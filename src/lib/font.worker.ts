import { parse } from 'opentype.js';
import { compileOpenType } from './compile-font-core';
import type { CompileFontRequest, CompileFontResponse } from './compile-font-protocol';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';
import type { TtfCoverRequest, TtfCoverResponse } from './ttf-cover-protocol';

type FontWorkerRequest = CompileFontRequest | TtfCoverRequest;
type FontWorkerResponse = CompileFontResponse | TtfCoverResponse;

type WorkerScope = {
    addEventListener: (
        type: 'message',
        listener: (event: MessageEvent<FontWorkerRequest>) => void
    ) => void;
    postMessage: (message: FontWorkerResponse, transfer?: Transferable[]) => void;
};

const workerScope = globalThis as unknown as WorkerScope;

workerScope.addEventListener('message', event => {
    const request = event.data;
    try {
        if (request.kind === 'compile') {
            const buffer = compileOpenType(
                request.metrics,
                request.style,
                request.glyphs,
                request.kerning
            );
            workerScope.postMessage({ kind: 'compile', id: request.id, ok: true, buffer }, [
                buffer,
            ]);
            return;
        }

        if (request.buffer.byteLength > MAX_FONT_IMPORT_BYTES) {
            throw new Error('Font file exceeds the import limit');
        }
        const font = parse(request.buffer);
        const chars = request.chars.filter(char => font.hasChar(char));
        workerScope.postMessage({ kind: 'cover', id: request.id, ok: true, chars });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Opération de fonte impossible';
        if (request.kind === 'compile') {
            workerScope.postMessage({ kind: 'compile', id: request.id, ok: false, message });
        } else {
            workerScope.postMessage({ kind: 'cover', id: request.id, ok: false, message });
        }
    }
});
