import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { AnatomyViewport } from './AnatomyViewport';

const glyph: GlyphOutline = {
    char: 'n',
    d: 'M 10 0 L 440 0 L 440 700 L 10 700 Z',
    commands: [],
    contours: [],
    advanceWidth: 500,
    bbox: { minX: 10, minY: 0, maxX: 440, maxY: 700 },
    leftBearing: 10,
    rightBearing: 60,
};

const baseMetrics: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: 'Fixture',
    capFromOs2: true,
    xFromOs2: true,
};

describe('AnatomyViewport', () => {
    let resize: (width: number, height: number) => void;
    let frames: Map<number, FrameRequestCallback>;
    let nextFrame: number;

    beforeEach(() => {
        frames = new Map();
        nextFrame = 0;
        vi.stubGlobal(
            'requestAnimationFrame',
            vi.fn((callback: FrameRequestCallback) => {
                const id = ++nextFrame;
                frames.set(id, callback);
                return id;
            })
        );
        vi.stubGlobal(
            'cancelAnimationFrame',
            vi.fn((id: number) => {
                frames.delete(id);
            })
        );
        vi.stubGlobal(
            'ResizeObserver',
            class {
                constructor(callback: ResizeObserverCallback) {
                    resize = (width, height) => {
                        callback(
                            [
                                {
                                    contentRect: new DOMRect(0, 0, width, height),
                                } as ResizeObserverEntry,
                            ],
                            this
                        );
                    };
                }
                observe() {
                    resize(500, 300);
                }
                unobserve() {}
                disconnect() {}
            }
        );
    });

    afterEach(() => vi.unstubAllGlobals());

    function viewportTransform() {
        return screen
            .getByRole('img', { name: 'Glyphe n' })
            .querySelector('g[transform]')
            ?.getAttribute('transform');
    }

    function renderViewport(metrics: OutlineMetrics = baseMetrics) {
        return render(
            <AnatomyViewport glyph={glyph} metrics={metrics} term="stem">
                <path d={glyph.d} />
            </AnatomyViewport>
        );
    }

    it('reserves the rendered label width and keeps the right edge inside the SVG after fitting', () => {
        const previous = Object.getOwnPropertyDescriptor(SVGElement.prototype, 'getBBox');
        Object.defineProperty(SVGElement.prototype, 'getBBox', {
            configurable: true,
            value: () => new DOMRect(0, 0, 142.5, 200),
        });
        try {
            renderViewport();
            fireEvent.click(screen.getByRole('button', { name: 'Agrandir' }));
            const svg = screen.getByRole('img', { name: 'Glyphe n' });
            const zoomed = [...svg.querySelectorAll('g[text-anchor="end"] > text')];
            expect(zoomed.some(label => label.textContent?.includes('↑'))).toBe(true);
            expect(zoomed.some(label => label.textContent?.includes('↓'))).toBe(true);
            expect(
                zoomed.every(label => {
                    const y = Number(label.getAttribute('y'));
                    return y >= 8 && y <= 292;
                })
            ).toBe(true);
            fireEvent.click(screen.getByRole('button', { name: 'Ajuster' }));
            const labels = svg.querySelectorAll('g[text-anchor="end"] > text');
            expect(labels).toHaveLength(5);
            expect([...labels].every(label => label.getAttribute('x') === '492')).toBe(true);
            expect(svg.querySelector('line')).toHaveAttribute('x2', '341');
        } finally {
            if (previous) Object.defineProperty(SVGElement.prototype, 'getBBox', previous);
            else Reflect.deleteProperty(SVGElement.prototype, 'getBBox');
        }
    });

    it('keeps the zoom-out control readable when it is disabled', () => {
        renderViewport();
        const zoomOut = screen.getByRole('button', { name: 'Réduire' });
        fireEvent.click(zoomOut);
        fireEvent.click(zoomOut);
        expect(zoomOut).toBeDisabled();
        expect(zoomOut.className).not.toMatch(/opacity-/);
        expect(zoomOut.className).toMatch(/ink-muted/);
    });

    it('exposes a labelled region and keeps arrow-key panning', () => {
        renderViewport();
        expect(screen.queryByRole('application')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Agrandir' }));
        const viewport = screen.getByRole('region', { name: 'Vue du caractère' });
        const before = viewportTransform();
        const handled = fireEvent.keyDown(viewport, { key: 'ArrowRight' });

        expect(handled).toBe(false);
        expect(viewportTransform()).not.toBe(before);
    });

    it('ignores repeated ResizeObserver dimensions', () => {
        let ascentReads = 0;
        const metrics = { ...baseMetrics };
        Object.defineProperty(metrics, 'ascent', {
            configurable: true,
            get: () => {
                ascentReads += 1;
                return baseMetrics.ascent;
            },
        });
        renderViewport(metrics);
        const readsAfterLayout = ascentReads;

        act(() => resize(500, 300));

        expect(ascentReads).toBe(readsAfterLayout);
    });

    it('coalesces pointer movement into one animation frame', () => {
        renderViewport();
        fireEvent.click(screen.getByRole('button', { name: 'Agrandir' }));
        const viewport = screen.getByRole('region', { name: 'Vue du caractère' });
        Object.assign(viewport, {
            setPointerCapture: vi.fn(),
            hasPointerCapture: vi.fn(() => true),
            releasePointerCapture: vi.fn(),
        });
        const before = viewportTransform();

        fireEvent.pointerDown(viewport, { button: 0, pointerId: 7, clientX: 10, clientY: 10 });
        fireEvent.pointerMove(viewport, { pointerId: 7, clientX: 20, clientY: 10 });
        fireEvent.pointerMove(viewport, { pointerId: 7, clientX: 35, clientY: 10 });

        expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
        expect(viewportTransform()).toBe(before);

        act(() => {
            const callbacks = [...frames.values()];
            frames.clear();
            callbacks.forEach(callback => callback(0));
        });
        expect(viewportTransform()).not.toBe(before);
    });

    it('cancels a pending pointer frame when unmounted', () => {
        const { unmount } = renderViewport();
        fireEvent.click(screen.getByRole('button', { name: 'Agrandir' }));
        const viewport = screen.getByRole('region', { name: 'Vue du caractère' });
        Object.assign(viewport, {
            setPointerCapture: vi.fn(),
            hasPointerCapture: vi.fn(() => true),
            releasePointerCapture: vi.fn(),
        });
        fireEvent.pointerDown(viewport, { button: 0, pointerId: 9, clientX: 10, clientY: 10 });
        fireEvent.pointerMove(viewport, { pointerId: 9, clientX: 20, clientY: 10 });
        expect(frames.size).toBe(1);

        unmount();

        expect(cancelAnimationFrame).toHaveBeenCalledTimes(1);
        expect(frames.size).toBe(0);
    });
});
