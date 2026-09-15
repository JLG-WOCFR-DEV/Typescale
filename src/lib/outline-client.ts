import { MAX_FONT_IMPORT_BYTES } from './import-limits';
import type {
    OutlineParseRequest,
    OutlineParseResponse,
    OutlineSnapshot,
} from './font-outline-protocol';
import type { LayoutOpts, LoadedFace, ShapedGlyph } from './font-outline';

let outlineRequest = 0;

function abortError(): DOMException {
    return new DOMException('Lecture de contours annulée', 'AbortError');
}

function workerUnavailableError(): Error {
    return new Error(
        'La lecture des contours requiert un navigateur compatible avec les Web Workers.'
    );
}

export function loadedFaceFromSnapshot(snapshot: OutlineSnapshot): LoadedFace {
    return {
        metrics: snapshot.metrics,
        sheet: snapshot.sheet,
        hasGlyph(char: string) {
            return snapshot.present[char] === true;
        },
        advance(char: string) {
            return snapshot.advances[char] ?? 0;
        },
        glyph(char: string) {
            if (!char) return null;
            return snapshot.glyphs[char] ?? null;
        },
        layout(text: string, opts: LayoutOpts = {}) {
            const extra = (opts.trackingEm ?? 0) * snapshot.metrics.unitsPerEm;
            const chars = [...text];
            let x = 0;
            const glyphs: ShapedGlyph[] = chars.map((char, i) => {
                if (opts.kern && i > 0) x += snapshot.kerning[`${chars[i - 1]}|${char}`] ?? 0;
                const outline = snapshot.glyphs[char] ?? null;
                const shaped: ShapedGlyph = {
                    char,
                    x,
                    advance: snapshot.advances[char] ?? outline?.advanceWidth ?? 0,
                    xOffset: 0,
                    outline,
                };
                x += shaped.advance + (i < chars.length - 1 ? extra : 0);
                return shaped;
            });
            return { glyphs, width: x, kern: !!opts.kern };
        },
    };
}

export function parseOutlineFace(buffer: ArrayBuffer, signal?: AbortSignal): Promise<LoadedFace> {
    if (buffer.byteLength > MAX_FONT_IMPORT_BYTES) {
        return Promise.reject(new Error('Font exceeds import limit'));
    }
    if (signal?.aborted) return Promise.reject(abortError());
    if (typeof Worker === 'undefined') return Promise.reject(workerUnavailableError());

    let worker: Worker;
    try {
        worker = new Worker(new URL('./outline.worker.ts', import.meta.url), {
            type: 'module',
            name: 'atelier-outline-font',
        });
    } catch {
        return Promise.reject(workerUnavailableError());
    }

    const id = ++outlineRequest;
    const copy = buffer.slice(0);
    const request: OutlineParseRequest = { kind: 'outline', id, buffer: copy };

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

        worker.addEventListener('message', (event: MessageEvent<OutlineParseResponse>) => {
            const response = event.data;
            if (response.kind !== 'outline' || response.id !== id) return;
            if (response.ok) finish(() => resolve(loadedFaceFromSnapshot(response.snapshot)));
            else finish(() => reject(new Error(response.message)));
        });
        worker.addEventListener('error', () => {
            finish(() => reject(workerUnavailableError()));
        });
        signal?.addEventListener('abort', onAbort, { once: true });
        worker.postMessage(request, [copy]);
    });
}

export async function inspectOutlineBuffer(buffer: ArrayBuffer): Promise<string> {
    const face = await parseOutlineFace(buffer);
    face.glyph('a');
    return face.metrics.familyName;
}
