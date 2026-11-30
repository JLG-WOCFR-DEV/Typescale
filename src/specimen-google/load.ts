import { Data, Effect } from 'effect';
import { stylesheetUrl, type Choice } from './catalogue';

export class FontRequestError extends Data.TaggedError('FontRequestError')<{
    stage: 'stylesheet' | 'file';
    cause: unknown;
}> {}
type Source = { url: string; ranges: [number, number][]; descriptor: string };
const cache = new Map<string, Source[]>();

// The last subscriber aborts the underlying request. A subsequent choice starts fresh.
type Flight = { controller: AbortController; result: Promise<ArrayBuffer>; users: number };
const downloads = new Map<string, Flight>();

function download(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
    signal.throwIfAborted();
    let flight = downloads.get(url);
    if (!flight) {
        const controller = new AbortController();
        const result = fetch(url, { signal: controller.signal }).then(response => {
            if (!response.ok) throw new Error(String(response.status));
            return response.arrayBuffer();
        });
        flight = { controller, result, users: 0 };
        downloads.set(url, flight);
    }
    const current = flight;
    current.users++;
    return new Promise((resolve, reject) => {
        let active = true;
        function release() {
            if (!active) return;
            active = false;
            signal.removeEventListener('abort', abort);
            if (--current.users === 0) {
                if (downloads.get(url) === current) downloads.delete(url);
                current.controller.abort();
            }
        }
        function abort() {
            release();
            reject(signal.reason);
        }
        signal.addEventListener('abort', abort, { once: true });
        current.result.then(
            buffer => {
                if (active) {
                    release();
                    resolve(buffer);
                }
            },
            error => {
                if (active) {
                    release();
                    reject(error);
                }
            }
        );
    });
}

function sources(css: string): Source[] {
    const result: Source[] = [];
    for (const [block] of css.matchAll(/@font-face\s*\{[^}]*\}/g)) {
        const url = /src:\s*url\(([^)]+)\)/.exec(block)?.[1]?.replace(/['"]/g, '');
        if (!url || new URL(url).origin !== 'https://fonts.gstatic.com') continue;
        const descriptor = /unicode-range:\s*([^;}]*)/i.exec(block)?.[1]?.trim() || 'U+0-10FFFF';
        const ranges: [number, number][] = descriptor.split(',').map(range => {
            const [start, end] = range.trim().slice(2).split('-');
            return [
                parseInt(start.replaceAll('?', '0'), 16),
                parseInt((end ?? start).replaceAll('?', 'F'), 16),
            ];
        });
        result.push({ url, descriptor, ranges });
    }
    if (!result.length) throw new Error('No usable font source');
    return result;
}

let serial = 0;
export function loadChoice(choice: Choice, sample: string) {
    return Effect.gen(function* () {
        const url = stylesheetUrl(choice);
        const files =
            cache.get(url) ??
            (yield* Effect.tryPromise({
                try: async signal => {
                    const response = await fetch(url, { signal });
                    if (!response.ok) throw new Error(String(response.status));
                    const parsed = sources(await response.text());
                    if (cache.size >= 64) cache.delete(cache.keys().next().value!);
                    cache.set(url, parsed);
                    return parsed;
                },
                catch: cause => new FontRequestError({ stage: 'stylesheet', cause }),
            }));
        const chars = Array.from(new Set(Array.from(sample).filter(c => c.trim())));
        const covers = (file: Source, char: string) =>
            file.ranges.some(
                ([lo, hi]) => char.codePointAt(0)! >= lo && char.codePointAt(0)! <= hi
            );
        const missing = chars.filter(char => !files.some(file => covers(file, char)));
        const matching = files.filter(file => chars.some(char => covers(file, char)));
        const family = 'Atelier Google ' + ++serial;
        const faces = yield* Effect.forEach(
            matching,
            file =>
                Effect.tryPromise({
                    try: async signal => {
                        const data = await download(file.url, signal);
                        const face = new FontFace(family, data, {
                            unicodeRange: file.descriptor,
                            weight: String(choice.axes.wght ?? parseInt(choice.cut)),
                            style: choice.cut.endsWith('i') ? 'italic' : 'normal',
                        });
                        return face.load();
                    },
                    catch: cause => new FontRequestError({ stage: 'file', cause }),
                }),
            { concurrency: 4 }
        );
        return { family, faces, missing };
    });
}
