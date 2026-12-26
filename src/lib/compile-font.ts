import { useEffect, useState } from 'react';
import type { OutlineMetrics } from './font-outline';
import type { CompileFontRequest, CompileFontResponse } from './compile-font-protocol';
import type { KerningPairEntry } from './kerning';
import type { TdGlyph } from './td-outline';
import type { UfoStyle } from './ufo';

export const COMPILE_DEBOUNCE_MS = 120;

let requestSequence = 0;

function abortError(): DOMException {
    return new DOMException('Compilation annulée', 'AbortError');
}

function workerUnavailableError(): Error {
    return new Error('La compilation requiert un navigateur compatible avec les Web Workers.');
}

export function compileOpenTypeAsync(
    metrics: OutlineMetrics,
    style: UfoStyle,
    glyphs: TdGlyph[],
    options: { signal?: AbortSignal; kerning?: readonly KerningPairEntry[] } = {}
): Promise<ArrayBuffer> {
    const { signal, kerning } = options;
    if (signal?.aborted) return Promise.reject(abortError());

    if (typeof Worker === 'undefined') return Promise.reject(workerUnavailableError());

    let worker: Worker;
    try {
        worker = new Worker(new URL('./font.worker.ts', import.meta.url), {
            type: 'module',
            name: 'atelier-compile-font',
        });
    } catch {
        return Promise.reject(workerUnavailableError());
    }
    const id = ++requestSequence;
    const request: CompileFontRequest = { kind: 'compile', id, metrics, style, glyphs, kerning };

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

        worker.addEventListener('message', (event: MessageEvent<CompileFontResponse>) => {
            const response = event.data;
            if (response.kind !== 'compile' || response.id !== id) return;
            if (response.ok) finish(() => resolve(response.buffer));
            else finish(() => reject(new Error(response.message)));
        });
        worker.addEventListener('error', () => {
            finish(() => reject(workerUnavailableError()));
        });
        signal?.addEventListener('abort', onAbort, { once: true });
        worker.postMessage(request);
    });
}

export function otfBlob(buffer: ArrayBuffer): Blob {
    return new Blob([buffer], { type: 'font/otf' });
}

export function useCompiledFace(
    metrics: OutlineMetrics | null,
    style: UfoStyle,
    glyphs: TdGlyph[],
    kerning?: readonly KerningPairEntry[]
) {
    const [url, setUrl] = useState<string | null>(null);
    const { familyName, styleName, weightClass } = style;

    useEffect(() => {
        setUrl(null);
        if (!metrics || !glyphs.length) return;

        const controller = new AbortController();
        let objectUrl: string | null = null;
        const timer = window.setTimeout(() => {
            void compileOpenTypeAsync(metrics, { familyName, styleName, weightClass }, glyphs, {
                signal: controller.signal,
                kerning,
            })
                .then(buffer => {
                    if (controller.signal.aborted) return;
                    objectUrl = URL.createObjectURL(otfBlob(buffer));
                    setUrl(objectUrl);
                })
                .catch(error => {
                    if (error instanceof DOMException && error.name === 'AbortError') return;
                    console.error('Compilation de la fonte impossible', error);
                });
        }, COMPILE_DEBOUNCE_MS);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [metrics, glyphs, kerning, familyName, styleName, weightClass]);

    return url;
}
