import { useEffect, useRef, useState, type Dispatch, type PointerEvent } from 'react';
import type { Face } from '../data/library';
import {
    BOOK_SPREADS,
    type BookAction,
    type BookPartId,
    type BookState,
} from '../data/book-anatomy';
import type { BookCopy } from '../lib/book-pages';
import type { BookMarker, BookScene } from '../lib/book-scene';
export default function BookCanvas({
    state,
    dispatch,
    face,
    copy,
    language,
    onFailure,
    onPart,
}: {
    state: BookState;
    dispatch: Dispatch<BookAction>;
    face: Face;
    copy: BookCopy;
    language: string;
    onFailure: () => void;
    onPart: (part: BookPartId) => void;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null),
        engine = useRef<BookScene | null>(null);
    const current = useRef(state),
        pointer = useRef<{ id: number; x: number; y: number; locked: boolean } | null>(null);
    const [markers, setMarkers] = useState<BookMarker[]>([]);
    useEffect(() => {
        current.current = state;
        engine.current?.update(state);
    }, [state]);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        let cancelled = false;
        let observer: ResizeObserver | undefined;
        async function start() {
            if (typeof WebGLRenderingContext === 'undefined') {
                onFailure();
                return;
            }
            try {
                const { createBookScene } = await import('../lib/book-scene');
                await document.fonts?.ready;
                if (cancelled) return;
                engine.current = createBookScene(
                    canvas!,
                    copy,
                    face.cssFamily,
                    setMarkers,
                    onFailure
                );
                engine.current.update(current.current);
                observer = new ResizeObserver(() => engine.current?.resize());
                observer.observe(canvas!.parentElement ?? canvas!);
            } catch {
                if (!cancelled) onFailure();
            }
        }
        void start();
        return () => {
            cancelled = true;
            observer?.disconnect();
            engine.current?.dispose();
            engine.current = null;
        };
    }, [copy, face.cssFamily, language, onFailure]);
    function scrub(direction: number, progress: number | null) {
        engine.current?.scrubTurn?.(direction, progress);
    }
    function move(event: PointerEvent<HTMLCanvasElement>) {
        const p = pointer.current;
        if (!p || p.id !== event.pointerId) return;
        const dx = event.clientX - p.x,
            dy = event.clientY - p.y;
        if (!p.locked) {
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 5) {
                pointer.current = null;
                return;
            }
            if (Math.abs(dx) < 5) return;
            p.locked = true;
            event.currentTarget.setPointerCapture(event.pointerId);
        }
        dispatch({ type: 'orbit', yaw: -dx * 0.012, pitch: 0 });
        p.x = event.clientX;
        p.y = event.clientY;
    }
    return (
        <>
            <div className="book-canvas-host">
                {markers.length === 0 && (
                    <p className="book-loading" role="status">
                        {copy.loading}
                    </p>
                )}
                <canvas
                    ref={canvasRef}
                    tabIndex={0}
                    role="img"
                    aria-label={copy.canvas}
                    aria-describedby="book-canvas-instructions"
                    onPointerDown={e => {
                        if (e.isPrimary)
                            pointer.current = {
                                id: e.pointerId,
                                x: e.clientX,
                                y: e.clientY,
                                locked: false,
                            };
                    }}
                    onPointerMove={move}
                    onPointerUp={() => {
                        pointer.current = null;
                    }}
                    onPointerCancel={() => {
                        pointer.current = null;
                    }}
                    onKeyDown={e => {
                        const shifts: Record<string, [number, number]> = {
                            ArrowLeft: [-0.2, 0],
                            ArrowRight: [0.2, 0],
                            ArrowUp: [0, 0.15],
                            ArrowDown: [0, -0.15],
                        };
                        if (shifts[e.key]) {
                            e.preventDefault();
                            dispatch({
                                type: 'orbit',
                                yaw: shifts[e.key][0],
                                pitch: shifts[e.key][1],
                            });
                        }
                    }}
                />
                {state.view === 'open' &&
                    [-1, 1].map(direction => {
                        const next = state.spread + direction;
                        if (next < 0 || next >= BOOK_SPREADS.length) return null;
                        return (
                            <TurnCorner
                                key={direction}
                                direction={direction}
                                copy={copy}
                                scrub={scrub}
                                turn={() => dispatch({ type: 'spread', value: next })}
                            />
                        );
                    })}
                {markers.map((marker, i) => (
                    <button
                        key={marker.id}
                        className="book-marker"
                        hidden={!marker.visible}
                        style={{ left: marker.x, top: marker.y }}
                        aria-label={`${i + 1} · ${copy.partsCopy[marker.id][0]}`}
                        aria-pressed={state.part === marker.id}
                        onClick={() => onPart(marker.id)}
                    >
                        <span>{i + 1}</span>
                    </button>
                ))}
            </div>
            <ol className="book-marker-list" id="book-canvas-instructions">
                {markers.map((marker, i) => (
                    <li key={marker.id}>
                        {i + 1}. {copy.partsCopy[marker.id][0]}
                    </li>
                ))}
            </ol>
        </>
    );
}

function TurnCorner({
    direction,
    copy,
    scrub,
    turn,
}: {
    direction: number;
    copy: BookCopy;
    scrub: (direction: number, progress: number | null) => void;
    turn: () => void;
}) {
    const corner = useRef<{ id: number; start: number; progress: number; distance: number } | null>(
        null
    );
    const skipClick = useRef(false);
    return (
        <button
            type="button"
            className={'book-corner book-corner-' + (direction > 0 ? 'right' : 'left')}
            aria-label={copy.turnCorner + ' · ' + (direction > 0 ? copy.next : copy.previous)}
            onPointerDown={e => {
                if (!e.isPrimary) return;
                skipClick.current = false;
                corner.current = {
                    id: e.pointerId,
                    start: e.clientX,
                    progress: 0,
                    distance: 0,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={e => {
                const drag = corner.current;
                if (!drag || drag.id !== e.pointerId) return;
                drag.distance = Math.abs(e.clientX - drag.start);
                if (drag.distance < 4) return;
                drag.progress = Math.max(
                    0,
                    Math.min(
                        1,
                        ((drag.start - e.clientX) * direction) /
                            Math.max(
                                100,
                                (e.currentTarget.parentElement?.clientWidth ?? 400) * 0.42
                            )
                    )
                );
                scrub(direction, drag.progress);
            }}
            onPointerUp={e => {
                const drag = corner.current;
                if (!drag || drag.id !== e.pointerId) return;
                corner.current = null;
                if (drag.distance < 4) return;
                skipClick.current = true;
                if (drag.progress > 0.24) turn();
                else scrub(direction, null);
            }}
            onPointerCancel={() => {
                corner.current = null;
                scrub(direction, null);
            }}
            onClick={e => {
                if (!skipClick.current || e.detail === 0) turn();
                skipClick.current = false;
            }}
        >
            {direction > 0 ? '↶' : '↷'}
        </button>
    );
}
