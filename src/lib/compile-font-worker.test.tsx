import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CompileFontRequest, CompileFontResponse } from './compile-font-protocol';
import {
    COMPILE_DEBOUNCE_MS,
    compileOpenTypeAsync,
    otfBlob,
    useCompiledFace,
} from './compile-font';
import type { OutlineMetrics } from './font-outline';
import type { TdGlyph } from './td-outline';

const metrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Test',
    capFromOs2: true,
    xFromOs2: true,
};

const glyphs: TdGlyph[] = [
    {
        char: 'n',
        advance: 520,
        source: 'construction',
        commands: [
            { command: 'moveTo', args: [80, 0] },
            { command: 'lineTo', args: [80, 500] },
            { command: 'lineTo', args: [160, 500] },
            { command: 'lineTo', args: [160, 0] },
            { command: 'closePath', args: [] },
        ],
    },
];

class MockCompileWorker {
    static instances: MockCompileWorker[] = [];

    readonly posted: CompileFontRequest[] = [];
    terminated = false;
    readonly #messages = new Set<(event: MessageEvent<CompileFontResponse>) => void>();
    readonly #errors = new Set<(event: ErrorEvent) => void>();

    constructor() {
        MockCompileWorker.instances.push(this);
    }

    addEventListener(type: string, listener: (event: never) => void) {
        if (type === 'message') {
            this.#messages.add(
                listener as unknown as (event: MessageEvent<CompileFontResponse>) => void
            );
        }
        if (type === 'error') {
            this.#errors.add(listener as unknown as (event: ErrorEvent) => void);
        }
    }

    postMessage(request: CompileFontRequest) {
        this.posted.push(request);
    }

    terminate() {
        this.terminated = true;
    }

    emit(response: CompileFontResponse) {
        if (this.terminated) return;
        const event = { data: response } as MessageEvent<CompileFontResponse>;
        for (const listener of this.#messages) listener(event);
    }
}

function installWorker() {
    MockCompileWorker.instances = [];
    vi.stubGlobal('Worker', MockCompileWorker);
}

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('compilation OpenType hors du thread principal', () => {
    it('exposes the compiled bytes with the OpenType MIME type', () => {
        expect(otfBlob(new ArrayBuffer(4)).type).toBe('font/otf');
    });

    it('résout le résultat transféré puis termine le Worker', async () => {
        installWorker();
        const promise = compileOpenTypeAsync(
            metrics,
            { familyName: 'Test', styleName: 'Regular', weightClass: 400 },
            glyphs
        );
        const worker = MockCompileWorker.instances[0];
        const request = worker.posted[0];
        const buffer = new ArrayBuffer(8);

        worker.emit({ kind: 'compile', id: request.id, ok: true, buffer });

        await expect(promise).resolves.toBe(buffer);
        expect(worker.terminated).toBe(true);
    });

    it('annule une compilation en terminant immédiatement son Worker', async () => {
        installWorker();
        const controller = new AbortController();
        const promise = compileOpenTypeAsync(
            metrics,
            { familyName: 'Test', styleName: 'Regular', weightClass: 400 },
            glyphs,
            { signal: controller.signal }
        );
        const worker = MockCompileWorker.instances[0];

        controller.abort();

        await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
        expect(worker.terminated).toBe(true);
    });

    it('debounce les changements et ne publie que la dernière compilation', async () => {
        installWorker();
        vi.useFakeTimers();
        vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:derniere-compilation');
        const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
        const { result, rerender, unmount } = renderHook(
            ({ weightClass }) =>
                useCompiledFace(
                    metrics,
                    { familyName: 'Test', styleName: `wght${weightClass}`, weightClass },
                    glyphs
                ),
            { initialProps: { weightClass: 400 } }
        );

        act(() => vi.advanceTimersByTime(COMPILE_DEBOUNCE_MS - 1));
        expect(MockCompileWorker.instances).toHaveLength(0);
        act(() => vi.advanceTimersByTime(1));
        const first = MockCompileWorker.instances[0];

        rerender({ weightClass: 500 });
        expect(first.terminated).toBe(true);
        act(() => vi.advanceTimersByTime(COMPILE_DEBOUNCE_MS));
        const latest = MockCompileWorker.instances[1];
        const request = latest.posted[0];

        await act(async () => {
            latest.emit({
                kind: 'compile',
                id: request.id,
                ok: true,
                buffer: new ArrayBuffer(4),
            });
            await Promise.resolve();
        });

        expect(result.current).toBe('blob:derniere-compilation');
        unmount();
        expect(latest.terminated).toBe(true);
        expect(revoke).toHaveBeenCalledWith('blob:derniere-compilation');
    });
});
