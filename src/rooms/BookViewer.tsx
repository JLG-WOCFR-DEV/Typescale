import { useFirstScreenFit } from '../components/useFirstScreenFit';
import { IconButton } from '../components/IconButton';
import { useCallback, useEffect, useReducer, useState, type CSSProperties } from 'react';
import type { Face } from '../data/library';
import {
    BOOK_SPREADS,
    INITIAL_BOOK,
    bookReducer,
    partsForBinding,
    type BookBinding,
    type BookView,
    type BookFinish,
    type BookPartId,
} from '../data/book-anatomy';
import type { BookCopy } from '../lib/book-pages';
import { bookEdgeUrl } from '../lib/book-edge-art';
import { BookDiagram } from './BookDiagram';
import { BookSpread } from './BookSpread';
import BookCanvas from './BookCanvas';
function useForcedColors() {
    const [forced, setForced] = useState(
        () => window.matchMedia?.('(forced-colors: active)').matches ?? false
    );
    useEffect(() => {
        const query = window.matchMedia?.('(forced-colors: active)');
        if (!query) return;
        const update = () => setForced(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return forced;
}
export function BookViewer({
    face,
    copy,
    language,
}: {
    face: Face;
    copy: BookCopy;
    language: string;
}) {
    const [state, dispatch] = useReducer(bookReducer, INITIAL_BOOK);
    const [flat, setFlat] = useState(false);
    const [failed, setFailed] = useState(false);
    const forced = useForcedColors();
    const onFailure = useCallback(() => setFailed(true), []);
    const onPart = useCallback((value: BookPartId) => dispatch({ type: 'part', value }), []);
    const isFlat = flat || failed || forced;
    const visual = useFirstScreenFit(
        isFlat ? '.book-diagram > svg' : '.book-canvas-host',
        isFlat ? '.book-diagram-key' : '.book-orbit'
    );
    const spread = BOOK_SPREADS[state.spread];
    return (
        <section className="book-viewer" aria-label={copy.model} data-keyboard-scope="local">
            <div className="book-toolbar">
                <label>
                    {copy.binding}
                    <select
                        value={state.binding}
                        onChange={e =>
                            dispatch({ type: 'binding', value: e.target.value as BookBinding })
                        }
                    >
                        {Object.entries(copy.bindings).map(([id, text]) => (
                            <option key={id} value={id}>
                                {text}
                            </option>
                        ))}
                    </select>
                </label>
                <div className="book-view-buttons" role="group" aria-label={copy.view}>
                    {Object.entries(copy.views).map(([id, text]) => (
                        <button
                            key={id}
                            className="course-button"
                            aria-pressed={state.view === id}
                            onClick={() => dispatch({ type: 'view', value: id as BookView })}
                        >
                            {text}
                        </button>
                    ))}
                </div>
                <button
                    className="course-button"
                    aria-pressed={isFlat}
                    disabled={failed || forced}
                    onClick={() => setFlat(value => !value)}
                >
                    {isFlat ? copy.three : copy.flat}
                </button>
            </div>
            <div className="book-pagination">
                <label>
                    {copy.spread}
                    <select
                        value={state.spread}
                        onChange={e => dispatch({ type: 'spread', value: Number(e.target.value) })}
                    >
                        {BOOK_SPREADS.map((s, i) => (
                            <option key={s.id} value={i}>
                                {i + 1 + ' · ' + copy.spreads[s.id].title}
                            </option>
                        ))}
                    </select>
                </label>
                <button
                    className="course-button"
                    disabled={state.spread === 0}
                    onClick={() => dispatch({ type: 'spread', value: state.spread - 1 })}
                >
                    {copy.previous}
                </button>
                <button
                    className="course-button"
                    disabled={state.spread === BOOK_SPREADS.length - 1}
                    onClick={() => dispatch({ type: 'spread', value: state.spread + 1 })}
                >
                    {copy.next}
                </button>
            </div>
            <div className="book-explorer">
                <div className="book-visual" ref={visual}>
                    {failed && <p role="status">{copy.unavailable}</p>}
                    {isFlat ? (
                        <BookDiagram state={state} copy={copy} />
                    ) : (
                        <>
                            <BookCanvas
                                state={state}
                                dispatch={dispatch}
                                face={face}
                                copy={copy}
                                language={language}
                                onFailure={onFailure}
                                onPart={onPart}
                            />
                        </>
                    )}
                    {!isFlat && (
                        <>
                            <div className="book-orbit">
                                <div
                                    className="book-orbit-group"
                                    role="group"
                                    aria-label={copy.orientation}
                                >
                                    <IconButton
                                        icon="left"
                                        label={copy.left}
                                        onClick={() =>
                                            dispatch({ type: 'orbit', yaw: -0.3, pitch: 0 })
                                        }
                                    />
                                    <IconButton
                                        icon="right"
                                        label={copy.right}
                                        onClick={() =>
                                            dispatch({ type: 'orbit', yaw: 0.3, pitch: 0 })
                                        }
                                    />
                                    <IconButton
                                        icon="up"
                                        label={copy.up}
                                        onClick={() =>
                                            dispatch({ type: 'orbit', yaw: 0, pitch: 0.2 })
                                        }
                                    />
                                    <IconButton
                                        icon="down"
                                        label={copy.down}
                                        onClick={() =>
                                            dispatch({ type: 'orbit', yaw: 0, pitch: -0.2 })
                                        }
                                    />
                                </div>
                                <div
                                    className="book-orbit-group"
                                    role="group"
                                    aria-label={copy.magnification}
                                >
                                    <IconButton
                                        icon="zoomIn"
                                        label={copy.zoomIn}
                                        disabled={state.zoom >= 1.65}
                                        onClick={() =>
                                            dispatch({ type: 'zoom', value: state.zoom + 0.15 })
                                        }
                                    />
                                    <IconButton
                                        icon="zoomOut"
                                        label={copy.zoomOut}
                                        disabled={state.zoom <= 0.7}
                                        onClick={() =>
                                            dispatch({ type: 'zoom', value: state.zoom - 0.15 })
                                        }
                                    />
                                    <button
                                        className="course-button"
                                        onClick={() => dispatch({ type: 'zoom', value: 1 })}
                                    >
                                        {copy.fitBook}
                                    </button>
                                    <IconButton
                                        icon="reset"
                                        label={copy.reset}
                                        onClick={() => dispatch({ type: 'reset' })}
                                    />
                                </div>
                            </div>
                            <p className="book-hint">{copy.gestures}</p>
                        </>
                    )}
                </div>
                <div className="book-parts">
                    <label>
                        {copy.parts}
                        <select
                            value={state.part}
                            onChange={e => onPart(e.target.value as BookPartId)}
                        >
                            {partsForBinding(state.binding).map(p => (
                                <option key={p.id} value={p.id}>
                                    {copy.partsCopy[p.id][0]}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="book-definition" aria-live="polite">
                        <h3>{copy.partsCopy[state.part][0]}</h3>
                        <p>{copy.partsCopy[state.part][1]}</p>
                    </div>
                    <button className="course-link" onClick={() => onPart(state.part)}>
                        {copy.locate}
                    </button>
                    <label>
                        {copy.finish}
                        <select
                            value={state.finish}
                            onChange={e =>
                                dispatch({ type: 'finish', value: e.target.value as BookFinish })
                            }
                        >
                            {Object.entries(copy.finishes).map(([id, text]) => (
                                <option key={id} value={id}>
                                    {text}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="book-fan">
                        {copy.fan}
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={Math.round(state.fan * 100)}
                            onChange={e =>
                                dispatch({ type: 'fan', value: Number(e.target.value) / 100 })
                            }
                        />
                    </label>
                </div>
            </div>
            <figure className="book-edge-proof" aria-label={copy.unfolded}>
                <div
                    aria-hidden="true"
                    className="book-edge-map"
                    style={
                        {
                            '--book-edge-art': 'url("' + bookEdgeUrl(state.finish) + '")',
                        } as CSSProperties
                    }
                >
                    {Array.from({ length: 16 }, (_, index) => (
                        <span
                            key={index}
                            style={{
                                backgroundPositionY: (index * 100) / 15 + '%',
                                transform:
                                    'translate(' +
                                    (15 - index) * state.fan * 0.16 +
                                    '%, ' +
                                    (index - 7.5) * state.fan * 8 +
                                    '%)',
                            }}
                        />
                    ))}
                </div>
                <figcaption>
                    <span>{copy.head}</span>
                    <span>{copy.fore}</span>
                    <span>{copy.tail}</span>
                </figcaption>
            </figure>
            <p className="book-scope">{copy.scope}</p>
            <p className="book-excerpt-note">{copy.excerpts}</p>
            <h3 className="book-spread-heading">{copy.spreads[spread.id].title}</h3>
            <p>{copy.spreads[spread.id].note}</p>
            <BookSpread
                binding={state.binding}
                index={state.spread}
                copy={copy}
                face={face}
                language={language}
            />
        </section>
    );
}
