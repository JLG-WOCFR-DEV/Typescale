import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { SelectionGroup } from '../components/SelectionGroup';
import { evenlySpaced, inkOutline } from '../lib/ductus';
import { ductusStrokes, type DuctusTool } from '../lib/ductus-alphabet';
import type { Pt } from '../lib/path-geom';

const copy = {
    fr: {
        lesson: 'Apprendre le geste',
        trace: 'Décalquer',
        free: 'Essai libre',
        mode: 'Mode de dessin',
        play: 'Voir le geste',
        stop: 'Arrêter',
        back: 'Trait précédent',
        next: 'Trait suivant',
        stroke: 'Trait',
        lift: 'Levez la main, puis repartez du point marqué.',
        start: 'Départ au point marqué. Suivez la flèche.',
        undo: 'Annuler le trait',
        clear: 'Effacer',
        board: 'Planche de dessin',
        draw: 'Dessinez avec le doigt, la souris ou le stylet. Au clavier, déplacez la pointe avec les flèches et appuyez sur Espace pour poser ou lever la plume.',
        reveal: 'Revoir le modèle',
        hide: 'Masquer le modèle',
        pose: 'Plume posée',
        raised: 'Plume levée',
    },
    en: {
        lesson: 'Study the stroke',
        trace: 'Trace',
        free: 'Freehand',
        mode: 'Drawing mode',
        play: 'Play strokes',
        stop: 'Stop',
        back: 'Previous stroke',
        next: 'Next stroke',
        stroke: 'Stroke',
        lift: 'Lift the pen, then start at the marked point.',
        start: 'Start at the dot and follow the arrow.',
        undo: 'Undo stroke',
        clear: 'Clear',
        board: 'Drawing sheet',
        draw: 'Draw with a finger, mouse or pen. With a keyboard, move the nib with the arrow keys and press Space to put it down or lift it.',
        reveal: 'Show model',
        hide: 'Hide model',
        pose: 'Pen down',
        raised: 'Pen lifted',
    },
};

type Mode = 'lesson' | 'trace' | 'free';

export function DuctusPractice({
    character,
    tool,
    angle,
    pressure,
    english,
}: {
    character: string;
    tool: DuctusTool;
    angle: number;
    pressure: number;
    english: boolean;
}) {
    const words = copy[english ? 'en' : 'fr'];
    const model = useMemo(
        () => ductusStrokes(character, tool).map(stroke => evenlySpaced(stroke)),
        [character, tool]
    );
    const [mode, setMode] = useState<Mode>('lesson');
    const [step, setStep] = useState(0);
    const [progress, setProgress] = useState(1);
    const [playing, setPlaying] = useState(false);
    const traceSheet = useState<Pt[][]>([]);
    const freeSheet = useState<Pt[][]>([]);
    const [drawing, setDrawing] = mode === 'free' ? freeSheet : traceSheet;
    const [reveal, setReveal] = useState(false);
    const [keyboardPoint, setKeyboardPoint] = useState<Pt>({ x: 45, y: 70 });
    const [keyboardDown, setKeyboardDown] = useState(false);
    const [keyboardFocus, setKeyboardFocus] = useState(false);
    const pointer = useRef<number | null>(null);
    const rendered = useMemo(
        () => model.map(points => inkOutline(points, tool, angle, pressure)),
        [model, tool, angle, pressure]
    );
    const stroke = model[step];
    const initial = stroke[0];
    const arrowEnd = stroke[Math.min(stroke.length - 1, 9)];
    const arrowAngle = (Math.atan2(arrowEnd.y - initial.y, arrowEnd.x - initial.x) * 180) / Math.PI;
    const partial = stroke.slice(0, Math.max(1, Math.ceil(stroke.length * progress)));
    const tip = partial[partial.length - 1];
    const demonstrating = mode === 'lesson' && playing;

    function selectStep(index: number) {
        setPlaying(false);
        setStep(index);
        setProgress(1);
    }

    useEffect(() => {
        if (!playing) return;
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const duration = Math.max(450, stroke.length * 8);
        let frame = 0;
        const begin = performance.now();
        function animate(now: number) {
            const elapsed = now - begin;
            const fraction = Math.min(1, elapsed / duration);
            setProgress(reduced ? 1 : fraction);
            if (elapsed < duration + 300) {
                frame = requestAnimationFrame(animate);
            } else if (step + 1 < model.length) {
                setStep(step + 1);
                setProgress(0);
            } else {
                setPlaying(false);
            }
        }
        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [playing, step, model.length, stroke.length]);

    function sheetPoint(event: PointerEvent<SVGSVGElement>): Pt | null {
        const svg = event.currentTarget;
        const matrix = svg.getScreenCTM();
        if (!matrix) return null;
        const p = svg.createSVGPoint();
        p.x = event.clientX;
        p.y = event.clientY;
        const local = p.matrixTransform(matrix.inverse());
        return {
            x: Math.max(-15, Math.min(118, local.x)),
            y: Math.max(-8, Math.min(134, local.y)),
        };
    }
    function startInk(p: Pt) {
        setDrawing(previous => [...previous, [p]]);
    }
    function extendInk(p: Pt) {
        setDrawing(previous => {
            const last = previous.at(-1);
            if (!last) return previous;
            const q = last[last.length - 1];
            if (Math.hypot(q.x - p.x, q.y - p.y) < 0.45) return previous;
            return [...previous.slice(0, -1), [...last, p]];
        });
    }
    function release() {
        pointer.current = null;
        setKeyboardDown(false);
    }
    function chooseMode(id: string) {
        release();
        setMode(id as Mode);
        setPlaying(false);
        setReveal(false);
        setProgress(1);
    }
    const action = 'ductus-action';
    return (
        <div className="ductus-practice">
            <SelectionGroup
                label={words.mode}
                selectedId={mode}
                onSelect={chooseMode}
                className="ductus-tabs"
                options={(['lesson', 'trace', 'free'] as const).map(id => ({
                    id,
                    label: words[id],
                }))}
                buttonClassName={action}
            />
            {/* The sheet becomes a labelled, keyboard-operated drawing surface in practice modes. */}
            {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions */}
            <svg
                viewBox="-17 -8 138 146"
                className="ductus-sheet"
                role={mode === 'lesson' ? 'img' : 'group'}
                aria-label={words.board + ' · ' + character}
                tabIndex={mode === 'lesson' ? undefined : 0}
                style={{ touchAction: mode === 'lesson' ? 'auto' : 'none' }}
                onKeyDown={event => {
                    if (mode === 'lesson') return;
                    if (event.key === ' ') {
                        event.preventDefault();
                        if (event.repeat) return;
                        if (!keyboardDown) startInk(keyboardPoint);
                        setKeyboardDown(!keyboardDown);
                        return;
                    }
                    const directions: Record<string, Pt> = {
                        ArrowLeft: { x: -1, y: 0 },
                        ArrowRight: { x: 1, y: 0 },
                        ArrowUp: { x: 0, y: -1 },
                        ArrowDown: { x: 0, y: 1 },
                    };
                    const dir = directions[event.key];
                    if (!dir) return;
                    event.preventDefault();
                    event.stopPropagation();
                    setKeyboardFocus(true);
                    const stride = event.shiftKey ? 5 : 1;
                    const p = {
                        x: Math.min(118, Math.max(-15, keyboardPoint.x + dir.x * stride)),
                        y: Math.min(134, Math.max(-8, keyboardPoint.y + dir.y * stride)),
                    };
                    setKeyboardPoint(p);
                    if (keyboardDown) extendInk(p);
                }}
                onFocus={() => setKeyboardFocus(true)}
                onBlur={() => {
                    setKeyboardFocus(false);
                    release();
                }}
                onPointerDown={event => {
                    if (mode === 'lesson' || pointer.current !== null || event.button !== 0) return;
                    const point = sheetPoint(event);
                    if (!point) return;
                    setKeyboardFocus(false);
                    pointer.current = event.pointerId;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    startInk(point);
                }}
                onPointerMove={event => {
                    if (pointer.current !== event.pointerId) return;
                    const point = sheetPoint(event);
                    if (point) extendInk(point);
                }}
                onPointerUp={release}
                onPointerCancel={release}
                onLostPointerCapture={release}
            >
                {[20, 45, 100, 128].map(y => (
                    <line
                        key={y}
                        x1="-10"
                        x2="113"
                        y1={y}
                        y2={y}
                        className={y === 100 ? 'ductus-baseline' : 'ductus-guide'}
                    />
                ))}
                {mode === 'lesson' || mode === 'trace' || reveal ? (
                    <g>
                        {rendered.map((d, index) => (
                            <path
                                key={index}
                                d={d}
                                opacity={
                                    mode !== 'lesson'
                                        ? 0.23
                                        : index === step
                                          ? 0.24
                                          : index < step
                                            ? 0.76
                                            : 0.16
                                }
                                fill="currentColor"
                            />
                        ))}
                    </g>
                ) : null}
                {mode === 'lesson' && (
                    <>
                        <path
                            d={
                                progress >= 1
                                    ? rendered[step]
                                    : inkOutline(partial, tool, angle, pressure)
                            }
                            fill="currentColor"
                        />
                        <circle cx={initial.x} cy={initial.y} r="2.2" className="ductus-accent" />
                        {!demonstrating && (
                            <path
                                d="M-3 -1.8 L0 0 L-3 1.8"
                                transform={
                                    'translate(' +
                                    arrowEnd.x +
                                    ',' +
                                    arrowEnd.y +
                                    ') rotate(' +
                                    arrowAngle +
                                    ')'
                                }
                                fill="none"
                                className="ductus-arrow"
                            />
                        )}
                        {demonstrating && (
                            <circle cx={tip.x} cy={tip.y} r="2.3" className="ductus-accent" />
                        )}
                    </>
                )}
                {mode !== 'lesson' &&
                    drawing.map((points, i) => (
                        <DrawnStroke
                            key={i}
                            points={points}
                            tool={tool}
                            angle={angle}
                            pressure={pressure}
                        />
                    ))}
                {keyboardFocus && mode !== 'lesson' && (
                    <circle
                        cx={keyboardPoint.x}
                        cy={keyboardPoint.y}
                        r="3"
                        className="ductus-cursor"
                    />
                )}
            </svg>
            {mode === 'lesson' ? (
                <div className="ductus-practice-controls">
                    <p aria-live="polite">
                        <strong>
                            {words.stroke} {step + 1}/{model.length}
                        </strong>{' '}
                        · {step === 0 ? words.start : words.lift}
                    </p>
                    <div className="ductus-tabs">
                        <button
                            type="button"
                            className={action}
                            onClick={() => {
                                if (playing) {
                                    selectStep(step);
                                    return;
                                }
                                setStep(0);
                                setProgress(0);
                                setPlaying(true);
                            }}
                        >
                            {playing ? words.stop : words.play}
                        </button>
                        <button
                            type="button"
                            className={action}
                            disabled={!step}
                            onClick={() => selectStep(step - 1)}
                        >
                            {words.back}
                        </button>
                        <button
                            type="button"
                            className={action}
                            disabled={step + 1 === model.length}
                            onClick={() => selectStep(step + 1)}
                        >
                            {words.next}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="ductus-practice-controls">
                    <p>
                        {words.draw} {keyboardFocus && (keyboardDown ? words.pose : words.raised)}
                    </p>
                    <div className="ductus-tabs">
                        <button
                            type="button"
                            className={action}
                            disabled={!drawing.length}
                            onClick={() => {
                                release();
                                setDrawing(d => d.slice(0, -1));
                            }}
                        >
                            {words.undo}
                        </button>
                        <button
                            type="button"
                            className={action}
                            disabled={!drawing.length}
                            onClick={() => {
                                release();
                                setDrawing([]);
                            }}
                        >
                            {words.clear}
                        </button>
                        {mode === 'free' && (
                            <button
                                type="button"
                                className={action}
                                aria-pressed={reveal}
                                onClick={() => setReveal(!reveal)}
                            >
                                {reveal ? words.hide : words.reveal}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

const DrawnStroke = memo(function DrawnStroke({
    points,
    tool,
    angle,
    pressure,
}: {
    points: Pt[];
    tool: DuctusTool;
    angle: number;
    pressure: number;
}) {
    if (points.length === 1)
        return <circle cx={points[0].x} cy={points[0].y} r="1.3" fill="currentColor" />;
    return <path d={inkOutline(points, tool, angle, pressure)} fill="currentColor" />;
});
