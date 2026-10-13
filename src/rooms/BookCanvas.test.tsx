import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { INITIAL_BOOK } from '../data/book-anatomy';
import { DEFAULT_FACE } from '../data/library';
import { bookCourseFr } from '../i18n/resources/fr/book-course';
import { createBookScene } from '../lib/book-scene';
import BookCanvas from './BookCanvas';
vi.mock('../lib/book-scene', () => ({ createBookScene: vi.fn() }));
afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});
function environment() {
    vi.stubGlobal('WebGLRenderingContext', class {});
    const disconnect = vi.fn(),
        observe = vi.fn();
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe = observe;
            disconnect = disconnect;
        }
    );
    const engine = { update: vi.fn(), resize: vi.fn(), dispose: vi.fn() };
    vi.mocked(createBookScene).mockReturnValue(engine);
    return { engine, disconnect, observe };
}
it('updates an existing scene, isolates arrow keys and releases it on unmount', async () => {
    const { engine, disconnect, observe } = environment();
    const dispatch = vi.fn(),
        onFailure = vi.fn(),
        onPart = vi.fn();
    const props = {
        state: INITIAL_BOOK,
        dispatch,
        face: DEFAULT_FACE,
        copy: bookCourseFr,
        language: 'fr',
        onFailure,
        onPart,
    };
    const { rerender, unmount } = render(<BookCanvas {...props} />);
    await waitFor(() => expect(createBookScene).toHaveBeenCalledTimes(1));
    expect(observe).toHaveBeenCalledWith(screen.getByRole('img').parentElement);
    const next = { ...INITIAL_BOOK, zoom: 1.3 };
    rerender(<BookCanvas {...props} state={next} />);
    expect(engine.update).toHaveBeenLastCalledWith(next);
    fireEvent.keyDown(screen.getByRole('img'), { key: 'ArrowRight' });
    expect(dispatch).toHaveBeenCalledWith({ type: 'orbit', yaw: 0.2, pitch: 0 });
    expect(createBookScene).toHaveBeenCalledTimes(1);
    unmount();
    expect(engine.dispose).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
});
it('reports context loss through the fallback callback', async () => {
    environment();
    const onFailure = vi.fn();
    render(
        <BookCanvas
            state={INITIAL_BOOK}
            dispatch={vi.fn()}
            face={DEFAULT_FACE}
            copy={bookCourseFr}
            language="fr"
            onFailure={onFailure}
            onPart={vi.fn()}
        />
    );
    await waitFor(() => expect(createBookScene).toHaveBeenCalledOnce());
    act(() => vi.mocked(createBookScene).mock.calls[0][4]());
    expect(onFailure).toHaveBeenCalledOnce();
});
it('does not create a late GPU scene after leaving during font loading', async () => {
    environment();
    let finish!: () => void;
    const ready = new Promise<void>(resolve => {
        finish = resolve;
    });
    const original = Object.getOwnPropertyDescriptor(document, 'fonts');
    Object.defineProperty(document, 'fonts', { configurable: true, value: { ready } });
    try {
        const { unmount } = render(
            <BookCanvas
                state={INITIAL_BOOK}
                dispatch={vi.fn()}
                face={DEFAULT_FACE}
                copy={bookCourseFr}
                language="fr"
                onFailure={vi.fn()}
                onPart={vi.fn()}
            />
        );
        await act(async () => {});
        unmount();
        await act(async () => {
            finish();
            await ready;
        });
        expect(createBookScene).not.toHaveBeenCalled();
    } finally {
        if (original) Object.defineProperty(document, 'fonts', original);
        else Reflect.deleteProperty(document, 'fonts');
    }
});
it('announces loading and reports renderer initialization errors', async () => {
    environment();
    vi.mocked(createBookScene).mockImplementation(() => {
        throw Error('context unavailable');
    });
    const onFailure = vi.fn();
    render(
        <BookCanvas
            state={INITIAL_BOOK}
            dispatch={vi.fn()}
            face={DEFAULT_FACE}
            copy={bookCourseFr}
            language="fr"
            onFailure={onFailure}
            onPart={vi.fn()}
        />
    );
    expect(screen.getByRole('status')).toHaveTextContent(bookCourseFr.loading);
    await waitFor(() => expect(onFailure).toHaveBeenCalledOnce());
});
