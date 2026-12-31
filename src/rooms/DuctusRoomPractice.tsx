import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { SelectionGroup } from '../components/SelectionGroup';
import { evenlySpaced, inkOutline } from '../lib/ductus';
import { ductusStrokes, type DuctusTool } from '../lib/ductus-alphabet';
import {
    advance,
    gestureTimeline,
    momentAt,
    timeAtProgress,
    transferTime,
} from '../lib/ductus-timeline';
import { updateTrial, useTrials, type Trial } from '../lib/ductus-trials';
import { inkedPoints, penPose } from '../lib/ductus-pen';
import type { Pt } from '../lib/path-geom';
import { DuctusPen } from './DuctusPen';

const copy = {
    fr: {
        lesson: 'Apprendre le geste',
        trace: 'Décalquer',
        free: 'Essai libre',
        mode: 'Mode de dessin',
        play: 'Voir le geste',
        pause: 'Pause',
        resume: 'Reprendre',
        restart: 'Recommencer',
        back: 'Trait précédent',
        next: 'Trait suivant',
        stroke: 'Trait',
        start: 'Départ au point marqué. Suivez la flèche.',
        phases: {
            place: 'Posez la plume sur le point marqué.',
            draw: 'Tracez sans lever la plume.',
            hold: 'Levez la plume, le trait est fini.',
            lift: 'Plume levée, rejoignez le prochain départ.',
        },
        overlay: 'Superposer les autres outils',
        overlaid: 'En couleur',
        tools: { pointed: 'Plume pointue', nib: 'Bec', even: 'Trait égal' },
        undo: 'Annuler le trait',
        clear: 'Effacer',
        board: 'Planche de dessin',
        draw: 'Dessinez avec le doigt, la souris ou le stylet. Au clavier, déplacez la pointe avec les flèches et appuyez sur Espace pour poser ou lever la plume.',
        reveal: 'Revoir le modèle',
        hide: 'Masquer le modèle',
        pose: 'Plume posée',
        raised: 'Plume levée',
        speed: 'Vitesse',
        slow: 'Lent',
        normal: 'Normal',
        fast: 'Rapide',
        loop: 'En boucle',
        scrub: 'Position dans le geste',
        pen: 'Montrer la plume',
        note: 'Un geste possible, à un rythme simulé.',
    },
    en: {
        lesson: 'Study the stroke',
        trace: 'Trace',
        free: 'Freehand',
        mode: 'Drawing mode',
        play: 'Play strokes',
        pause: 'Pause',
        resume: 'Resume',
        restart: 'Start over',
        back: 'Previous stroke',
        next: 'Next stroke',
        stroke: 'Stroke',
        start: 'Start at the dot and follow the arrow.',
        phases: {
            place: 'Put the pen down on the marked point.',
            draw: 'Draw without lifting the pen.',
            hold: 'Lift the pen, the stroke is done.',
            lift: 'Pen in the air, move to the next start.',
        },
        overlay: 'Overlay the other tools',
        overlaid: 'In colour',
        tools: { pointed: 'Pointed nib', nib: 'Broad nib', even: 'Even stroke' },
        undo: 'Undo stroke',
        clear: 'Clear',
        board: 'Drawing sheet',
        draw: 'Draw with a finger, mouse or pen. With a keyboard, move the nib with the arrow keys and press Space to put it down or lift it.',
        reveal: 'Show model',
        hide: 'Hide model',
        pose: 'Pen down',
        raised: 'Pen lifted',
        speed: 'Speed',
        slow: 'Slow',
        normal: 'Normal',
        fast: 'Fast',
        loop: 'Loop',
        scrub: 'Position in the gesture',
        pen: 'Show the pen',
        note: 'One possible gesture, at a simulated pace.',
    },
};

type Mode = 'lesson' | 'trace' | 'free';
type Speed = 'slow' | 'normal' | 'fast';

const SPEED: Record<Speed, number> = { slow: 0.5, normal: 1, fast: 2 };
const TOOLS: DuctusTool[] = ['pointed', 'nib', 'even'];
/** Longest step of the clock, so that a background tab does not skip strokes on return. */
const MAX_FRAME_MS = 100;

function motionAllowed() {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    return query ? !query.matches : false;
}

/** Stroke number, set back from the start against the direction of travel. */
function numberAnchor(points: Pt[]): Pt {
    const start = points[0];
    const ahead = points[Math.min(points.length - 1, 6)];
    const length = Math.hypot(ahead.x - start.x, ahead.y - start.y) || 1;
    return {
        x: start.x - ((ahead.x - start.x) / length) * 7,
        y: start.y - ((ahead.y - start.y) / length) * 7,
    };
}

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
    const timeline = useMemo(() => gestureTimeline(model.map(points => points.length)), [model]);
    const [clock, setClock] = useState(() => ({
        timeline,
        time: motionAllowed() ? 0 : timeAtProgress(timeline, 0, 1),
    }));
    // Another tool draws strokes of another length: stay at the same place in the gesture.
    const time =
        clock.timeline === timeline
            ? clock.time
            : transferTime(clock.timeline, timeline, clock.time);
    if (clock.timeline !== timeline) setClock({ timeline, time });
    // Plays on arrival when motion is allowed: the gesture is the lesson.
    const [playing, setPlaying] = useState(motionAllowed);
    const [speed, setSpeed] = useState<Speed>('normal');
    const [loop, setLoop] = useState(false);
    const [showPen, setShowPen] = useState(true);
    const running = playing && (loop || time < timeline.total);
    const finished = time >= timeAtProgress(timeline, model.length - 1, 1);
    const moment = momentAt(timeline, time);
    const { step, phase } = moment;
    // With reduced motion, playback shows each finished stroke in turn.
    const stepped = running && !motionAllowed();
    const progress = stepped ? 1 : moment.progress;
    const trialOf = useTrials();
    const sheet = mode === 'free' ? 'free' : 'trace';
    const drawing = trialOf(character, tool, sheet);
    const setDrawing = (change: (previous: Trial) => Trial) =>
        updateTrial(character, tool, sheet, change);
    const otherTools = TOOLS.filter(
        other => other !== tool && trialOf(character, other, sheet).length > 0
    );
    const [overlay, setOverlay] = useState(false);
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
    const arrowEnd =
        stroke[Math.min(stroke.length - 1, Math.max(12, Math.round(stroke.length * 0.22)))];
    const arrowAngle = (Math.atan2(arrowEnd.y - initial.y, arrowEnd.x - initial.x) * 180) / Math.PI;
    const partial = inkedPoints(stroke, progress);
    // A still image for each finished stroke, the pen in motion otherwise.
    const pose = stepped
        ? { ground: stroke[stroke.length - 1], height: 0 }
        : penPose(model, moment);
    const tip = pose.ground;
    const demonstrating =
        mode === 'lesson' && (running || progress < 1 || (moment.fraction > 0 && !finished));
    const liftFrom = step > 0 ? model[step - 1][model[step - 1].length - 1] : null;
    const liftTip = !stepped && phase === 'lift' ? tip : null;
    const nibRadians = (-angle * Math.PI) / 180;
    const nibDx = 4.2 * Math.cos(nibRadians);
    const nibDy = 4.2 * Math.sin(nibRadians);

    function seek(next: number) {
        setPlaying(false);
        setClock({ timeline, time: next });
    }

    function selectStep(index: number) {
        seek(timeAtProgress(timeline, index, 1));
    }

    function scrubTo(value: number) {
        const position = value / 100;
        const index = Math.min(model.length - 1, Math.floor(position));
        seek(timeAtProgress(timeline, index, Math.min(1, position - index)));
    }

    function togglePlayback() {
        if (running) {
            if (stepped) selectStep(step);
            else setPlaying(false);
            return;
        }
        if (finished) setClock({ timeline, time: 0 });
        setPlaying(true);
    }

    useEffect(() => {
        if (!running) return;
        let last = performance.now();
        let frame = requestAnimationFrame(function animate(now) {
            const delta = Math.min(MAX_FRAME_MS, now - last) * SPEED[speed];
            last = now;
            setClock(previous =>
                previous.timeline === timeline
                    ? { timeline, time: advance(timeline, previous.time, delta, loop) }
                    : previous
            );
            frame = requestAnimationFrame(animate);
        });
        return () => cancelAnimationFrame(frame);
    }, [running, speed, loop, timeline]);

    function sheetPoint(event: PointerEvent<SVGSVGElement>): Pt | null {
        const svg = event.currentTarget;
        const matrix = svg.getScreenCTM();
        if (!matrix) return null;
        try {
            const p = svg.createSVGPoint();
            p.x = event.clientX;
            p.y = event.clientY;
            const local = p.matrixTransform(matrix.inverse());
            return {
                x: Math.max(-15, Math.min(118, local.x)),
                y: Math.max(-8, Math.min(134, local.y)),
            };
        } catch {
            return null;
        }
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
        selectStep(step);
        setReveal(false);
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
                        {demonstrating && showPen && (
                            <DuctusPen pose={pose} tool={tool} angle={angle} />
                        )}
                        {model.map((points, index) => {
                            const label = numberAnchor(points);
                            return (
                                <text
                                    key={index}
                                    x={label.x}
                                    y={label.y}
                                    className={
                                        index === step
                                            ? 'ductus-number is-current'
                                            : 'ductus-number'
                                    }
                                    aria-hidden="true"
                                >
                                    {index + 1}
                                </text>
                            );
                        })}
                        {liftFrom && liftTip && (
                            <>
                                <line
                                    x1={liftFrom.x}
                                    y1={liftFrom.y}
                                    x2={liftTip.x}
                                    y2={liftTip.y}
                                    className="ductus-lift"
                                />
                                <circle
                                    cx={liftTip.x}
                                    cy={liftTip.y}
                                    r="2.3"
                                    className="ductus-cursor"
                                />
                            </>
                        )}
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
                        {demonstrating &&
                            pose.height === 0 &&
                            (tool === 'nib' ? (
                                <line
                                    x1={tip.x - nibDx}
                                    y1={tip.y - nibDy}
                                    x2={tip.x + nibDx}
                                    y2={tip.y + nibDy}
                                    className="ductus-nib"
                                />
                            ) : (
                                <circle cx={tip.x} cy={tip.y} r="2.3" className="ductus-accent" />
                            ))}
                    </>
                )}
                {mode !== 'lesson' &&
                    overlay &&
                    otherTools.map(other => (
                        <g key={other} className="ductus-overlay" data-tool={other}>
                            {trialOf(character, other, sheet).map((points, i) => (
                                <DrawnStroke
                                    key={i}
                                    points={points}
                                    tool={other}
                                    angle={angle}
                                    pressure={pressure}
                                />
                            ))}
                        </g>
                    ))}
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
                    <p aria-live={running ? 'off' : 'polite'}>
                        <strong>
                            {words.stroke} {step + 1}/{model.length}
                        </strong>{' '}
                        · {running && !stepped ? words.phases[phase] : words.start}
                    </p>
                    <div className="ductus-tabs">
                        <button type="button" className={action} onClick={togglePlayback}>
                            {running ? words.pause : finished ? words.play : words.resume}
                        </button>
                        <button
                            type="button"
                            className={action}
                            disabled={time === 0}
                            onClick={() => {
                                setClock({ timeline, time: 0 });
                                setPlaying(true);
                            }}
                        >
                            {words.restart}
                        </button>
                        <button
                            type="button"
                            className={action}
                            aria-pressed={loop}
                            onClick={() => {
                                // Turning the loop on must not restart a finished gesture.
                                setPlaying(running);
                                setLoop(!loop);
                            }}
                        >
                            {words.loop}
                        </button>
                        <button
                            type="button"
                            className={action}
                            aria-pressed={showPen}
                            onClick={() => setShowPen(!showPen)}
                        >
                            {words.pen}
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
                    <div className="ductus-playback">
                        <div className="ductus-field">
                            <span aria-hidden="true">{words.speed}</span>
                            <SelectionGroup
                                label={words.speed}
                                selectedId={speed}
                                onSelect={id => setSpeed(id as Speed)}
                                className="ductus-tabs"
                                options={(['slow', 'normal', 'fast'] as const).map(id => ({
                                    id,
                                    label: words[id],
                                }))}
                                buttonClassName={action}
                            />
                        </div>
                        <label className="ductus-field ductus-scrub">
                            <span>{words.scrub}</span>
                            <input
                                type="range"
                                min={0}
                                max={model.length * 100}
                                value={Math.round((step + progress) * 100)}
                                onChange={event => scrubTo(Number(event.target.value))}
                            />
                        </label>
                    </div>
                    <p className="ductus-note">{words.note}</p>
                </div>
            ) : (
                <div className="ductus-practice-controls">
                    <p>
                        {words.draw} {keyboardFocus && (keyboardDown ? words.pose : words.raised)}
                    </p>
                    {overlay && otherTools.length > 0 && (
                        <p className="ductus-overlay-key">
                            {words.overlaid} · {otherTools.map(id => words.tools[id]).join(', ')}
                        </p>
                    )}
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
                                setDrawing(() => []);
                            }}
                        >
                            {words.clear}
                        </button>
                        {otherTools.length > 0 && (
                            <button
                                type="button"
                                className={action}
                                aria-pressed={overlay}
                                onClick={() => setOverlay(!overlay)}
                            >
                                {words.overlay}
                            </button>
                        )}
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
