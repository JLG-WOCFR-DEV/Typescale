import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { PathCommand } from 'fontkit';
import type { OutlineMetrics } from '../lib/font-outline';
import {
    alignedContour,
    applyStructuralEdit,
    applyStructuralEditToMasters,
    computeCurvatureCombs,
    contourInfo,
    extractEditableHandles,
    isSmoothHandle,
    moveEditableHandle,
    nearestOnOutline,
    sameStructure,
    segmentBefore,
    snapValue,
    translateContour,
    type OutlineHit,
    type StructuralEdit,
} from '../lib/bezier-studio';
import { rectangleContour } from '../lib/glyph-factory';
import { bboxOf, contourToSvg, sampleCommands } from '../lib/path-geom';
import { ellipseContour } from '../lib/td-outline';

export type GlyphEdit = {
    commands: PathCommand[];
    advance: number;
    /** Present when a structural edit was mirrored on the companion master. */
    companion?: PathCommand[];
};

export type GlyphEditMeta = {
    /** Consecutive edits sharing a key belong to one undo step. */
    mergeKey?: string;
};

type Tool = 'select' | 'pen';

/** Visible window in font units, y pointing up. */
type View = { x: number; y: number; w: number; h: number };

type Gesture =
    | {
          kind: 'handle';
          pointerId: number;
          cmdIndex: number;
          argIndex: number;
          keepSmooth: boolean;
          /** The whole contour follows the point. */
          contour: boolean;
      }
    | { kind: 'advance'; pointerId: number }
    | {
          kind: 'pan';
          pointerId: number;
          clientX: number;
          clientY: number;
          origin: View;
          moved: boolean;
      };

type Shape = { commands: PathCommand[]; advance: number };

const FALLBACK_SIZE = { width: 640, height: 440 };

function fitView(shape: Shape, metrics: OutlineMetrics): View {
    const upm = metrics.unitsPerEm || 1000;
    const points = sampleCommands(shape.commands, 8);
    const box = points.length ? bboxOf(points) : null;
    const margin = upm * 0.14;
    const left = Math.min(0, box?.minX ?? 0) - margin;
    const right = Math.max(shape.advance, box?.maxX ?? 0) + margin;
    const bottom = Math.min(-upm * 0.06, box?.minY ?? 0) - margin * 0.7;
    const top = Math.max(metrics.xHeight, box?.maxY ?? 0) + margin;
    return { x: left, y: bottom, w: right - left, h: top - bottom };
}

// The canvas is a pointer surface; every edit it offers is also a toolbar button
// or a key, so the drawing itself is exposed as an image with those alternatives.
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
export function BezierGlyphEditor({
    char,
    commands,
    advance,
    metrics,
    stem,
    companion,
    ghost,
    history,
    onChange,
    onPreview,
    onLoadReference,
    referenceLabel,
}: {
    char: string;
    commands: PathCommand[];
    advance: number;
    metrics: OutlineMetrics;
    /** Width of the stems added from the toolbar; a tenth of the em by default. */
    stem?: number;
    /** The same glyph in the other master, kept structurally in sync with this one. */
    companion?: { commands: PathCommand[]; label: string } | null;
    /** Reference outline drawn dashed; defaults to the companion master. */
    ghost?: { d: string; label: string } | null;
    history?: { canUndo: boolean; canRedo: boolean; undo: () => void; redo: () => void };
    onChange: (edit: GlyphEdit, meta?: GlyphEditMeta) => void;
    /** Called while a drag is in progress, then with null once it is committed. */
    onPreview?: (shape: Shape | null) => void;
    onLoadReference?: () => void;
    referenceLabel?: string;
}) {
    const { t } = useTranslation('rooms');
    const svgRef = useRef<SVGSVGElement>(null);
    const gestureRef = useRef<Gesture | null>(null);
    const draftRef = useRef<Shape | null>(null);
    const [draft, setDraft] = useState<Shape | null>(null);
    const [tool, setTool] = useState<Tool>('select');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [hover, setHover] = useState<OutlineHit | null>(null);
    const [announcement, setAnnouncement] = useState('');
    const [showHandles, setShowHandles] = useState(true);
    const [showCombs, setShowCombs] = useState(false);
    const [showFill, setShowFill] = useState(true);
    const [snapGrid, setSnapGrid] = useState<1 | 10>(10);
    const [wholeContour, setWholeContour] = useState(false);
    const [size, setSize] = useState(FALLBACK_SIZE);
    const [view, setView] = useState<View>(() => fitView({ commands, advance }, metrics));

    const live: Shape = draft ?? { commands, advance };
    const liveRef = useRef(live);
    const viewRef = useRef(view);
    // Handlers read the latest shape and view; sync them after each commit, not during render.
    useLayoutEffect(() => {
        liveRef.current = live;
        viewRef.current = view;
    });

    const upm = metrics.unitsPerEm || 1000;
    // Font units per CSS pixel: marks keep their size on screen at any zoom.
    const unit = Math.max(view.w / size.width, view.h / size.height);
    const visible = {
        left: view.x + view.w / 2 - (size.width * unit) / 2,
        right: view.x + view.w / 2 + (size.width * unit) / 2,
        bottom: view.y + view.h / 2 - (size.height * unit) / 2,
        top: view.y + view.h / 2 + (size.height * unit) / 2,
    };

    const pathD = useMemo(() => contourToSvg(live.commands), [live.commands]);
    const handles = useMemo(() => extractEditableHandles(live.commands), [live.commands]);
    const anchors = useMemo(() => handles.filter(handle => handle.kind === 'anchor'), [handles]);
    const combs = useMemo(
        () => (showCombs ? computeCurvatureCombs(live.commands, upm * 24, upm * 0.14, 12) : []),
        [live.commands, showCombs, upm]
    );
    const ghostD = useMemo(
        () => ghost?.d ?? (companion ? contourToSvg(companion.commands) : ''),
        [companion, ghost]
    );
    const ghostLabel = (ghost ?? companion)?.label;
    const mirrored = companion ? sameStructure(live.commands, companion.commands) : false;
    const selected = handles.find(handle => handle.id === selectedId) ?? null;
    const selectedAnchor = selected?.kind === 'anchor' ? selected : null;
    const incomingSegment = selectedAnchor
        ? segmentBefore(live.commands, selectedAnchor.cmdIndex)
        : null;
    const incomingKind =
        incomingSegment != null ? live.commands[incomingSegment]?.command : undefined;
    const selectedContour = selected ? contourInfo(live.commands, selected.cmdIndex) : null;

    useEffect(() => {
        const svg = svgRef.current;
        if (!svg || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(entries => {
            const box = entries[0]?.contentRect;
            if (box && box.width > 0 && box.height > 0) {
                setSize({ width: box.width, height: box.height });
            }
        });
        observer.observe(svg);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return;
        // Pinch and Ctrl/⌘ + wheel zoom; a plain wheel keeps scrolling the page.
        const onWheel = (event: WheelEvent) => {
            if (!event.ctrlKey && !event.metaKey) return;
            event.preventDefault();
            zoom(Math.exp(event.deltaY * 0.0025), clientToFont(event.clientX, event.clientY));
        };
        svg.addEventListener('wheel', onWheel, { passive: false });
        return () => svg.removeEventListener('wheel', onWheel);
        // The handler only reads refs, so it never needs to be re-bound.
        // oxlint-disable-next-line react/exhaustive-deps
    }, []);

    function clientToFont(clientX: number, clientY: number): { x: number; y: number } | null {
        const rect = svgRef.current?.getBoundingClientRect();
        if (!rect?.width || !rect.height) return null;
        const current = viewRef.current;
        const scale = Math.min(rect.width / current.w, rect.height / current.h);
        const originX = rect.left + (rect.width - current.w * scale) / 2;
        const originY = rect.top + (rect.height - current.h * scale) / 2;
        return {
            x: current.x + (clientX - originX) / scale,
            y: current.y + current.h - (clientY - originY) / scale,
        };
    }

    function zoom(factor: number, around?: { x: number; y: number } | null) {
        setView(current => {
            const width = Math.max(upm * 0.08, Math.min(upm * 8, current.w * factor));
            const applied = width / current.w;
            const cx = around?.x ?? current.x + current.w / 2;
            const cy = around?.y ?? current.y + current.h / 2;
            return {
                x: cx - (cx - current.x) * applied,
                y: cy - (cy - current.y) * applied,
                w: width,
                h: current.h * applied,
            };
        });
    }

    function idOf(next: PathCommand[], cmdIndex: number | null): string | null {
        const cmd = cmdIndex == null ? undefined : next[cmdIndex];
        if (cmdIndex == null || !cmd || cmd.args.length < 2) return null;
        const id = `${cmdIndex}:${cmd.args.length - 2}`;
        const nodes = extractEditableHandles(next).filter(handle => handle.kind === 'anchor');
        if (nodes.some(handle => handle.id === id)) return id;
        // A start point repeated before closing is listed once, under its last anchor.
        const [x, y] = cmd.args.slice(-2);
        return (
            nodes.find(
                handle => handle.cmdIndex > cmdIndex && Math.hypot(handle.x - x, handle.y - y) < 0.5
            )?.id ?? null
        );
    }

    function structural(edit: StructuralEdit, done: string) {
        const base = liveRef.current;
        const result = applyStructuralEditToMasters(
            base.commands,
            mirrored ? companion?.commands : null,
            edit
        );
        if (!result) {
            const alone = applyStructuralEdit(base.commands, edit);
            setAnnouncement(
                alone
                    ? t($ => $.glyphEditor.announce.refusedCompanion)
                    : edit.kind === 'delete'
                      ? t($ => $.glyphEditor.announce.refusedMinimum)
                      : edit.kind === 'remove-contour'
                        ? t($ => $.glyphEditor.announce.refusedLastContour)
                        : t($ => $.glyphEditor.announce.refused)
            );
            return;
        }
        onChange({
            commands: result.commands,
            advance: base.advance,
            ...(result.companion ? { companion: result.companion } : {}),
        });
        setSelectedId(idOf(result.commands, result.select));
        setHover(null);
        setAnnouncement(done);
    }

    function insertAt(hit: { cmdIndex: number; t: number }) {
        // A click on an existing node would create a zero-length segment.
        const t01 = Math.max(0.02, Math.min(0.98, hit.t));
        structural(
            { kind: 'insert', cmdIndex: hit.cmdIndex, t: t01 },
            t($ => $.glyphEditor.announce.inserted)
        );
    }

    /** Drops a base shape in the middle of the view, standing on the baseline. */
    function addShape(shape: 'stem' | 'round') {
        const current = viewRef.current;
        const centre = snapValue(current.x + current.w / 2, 10);
        const height = Math.round(metrics.xHeight);
        const half = shape === 'stem' ? Math.round((stem ?? upm * 0.1) / 2) : height / 2;
        const contour =
            shape === 'stem'
                ? rectangleContour(centre - half, 0, centre + half, height)
                : ellipseContour(centre, height / 2, half, height / 2, false);
        structural(
            { kind: 'add-contour', contour: alignedContour(liveRef.current.commands, contour) },
            t($ => $.glyphEditor.announce.contourAdded)
        );
    }

    function nudge(dx: number, dy: number) {
        if (!selected) return;
        const base = liveRef.current;
        if (wholeContour) {
            onChange(
                {
                    commands: translateContour(base.commands, selected.cmdIndex, dx, dy),
                    advance: base.advance,
                },
                { mergeKey: `glyph-nudge:${char}:contour:${selectedContour?.index ?? 0}` }
            );
            return;
        }
        onChange(
            {
                commands: moveEditableHandle(
                    base.commands,
                    selected.cmdIndex,
                    selected.argIndex,
                    selected.x + dx,
                    selected.y + dy,
                    1,
                    {
                        keepSmooth: isSmoothHandle(
                            base.commands,
                            selected.cmdIndex,
                            selected.argIndex
                        ),
                    }
                ),
                advance: base.advance,
            },
            { mergeKey: `glyph-nudge:${char}:${selected.id}` }
        );
    }

    function stepSelection(delta: number) {
        if (!anchors.length) return;
        const index = anchors.findIndex(anchor => anchor.id === selectedId);
        const next = index < 0 ? (delta > 0 ? 0 : anchors.length - 1) : index + delta;
        setSelectedId(anchors[(next + anchors.length) % anchors.length].id);
    }

    function begin(event: React.PointerEvent, gesture: Gesture) {
        event.preventDefault();
        const svg = svgRef.current;
        svg?.focus({ preventScroll: true });
        svg?.setPointerCapture?.(event.pointerId);
        gestureRef.current = gesture;
    }

    function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
        const gesture = gestureRef.current;
        const point = clientToFont(event.clientX, event.clientY);
        if (!gesture) {
            if (tool !== 'pen' || !point) return;
            const hit = nearestOnOutline(liveRef.current.commands, point.x, point.y);
            const nextHover = hit && hit.distance < 16 * unit ? hit : null;
            setHover(prev => (prev === null && nextHover === null ? prev : nextHover));
            return;
        }
        if (gesture.pointerId !== event.pointerId) return;
        if (gesture.kind === 'pan') {
            const rect = event.currentTarget.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const scale = Math.min(rect.width / gesture.origin.w, rect.height / gesture.origin.h);
            if (!Number.isFinite(scale) || scale <= 0) return;
            const dx = event.clientX - gesture.clientX;
            const dy = event.clientY - gesture.clientY;
            if (!gesture.moved && Math.hypot(dx, dy) < 3) return;
            gesture.moved = true;
            setView({
                ...gesture.origin,
                x: gesture.origin.x - dx / scale,
                y: gesture.origin.y + dy / scale,
            });
            return;
        }
        if (!point) return;
        const base = liveRef.current;
        const next: Shape =
            gesture.kind === 'advance'
                ? {
                      commands: base.commands,
                      advance: Math.max(0, Math.min(upm * 3, snapValue(point.x, snapGrid))),
                  }
                : gesture.contour
                  ? {
                        commands: translateContour(
                            base.commands,
                            gesture.cmdIndex,
                            snapValue(point.x, snapGrid) -
                                base.commands[gesture.cmdIndex].args[gesture.argIndex],
                            snapValue(point.y, snapGrid) -
                                base.commands[gesture.cmdIndex].args[gesture.argIndex + 1]
                        ),
                        advance: base.advance,
                    }
                  : {
                        commands: moveEditableHandle(
                            base.commands,
                            gesture.cmdIndex,
                            gesture.argIndex,
                            point.x,
                            point.y,
                            snapGrid,
                            { keepSmooth: gesture.keepSmooth && !event.altKey }
                        ),
                        advance: base.advance,
                    };
        draftRef.current = next;
        setDraft(next);
        onPreview?.(next);
    }

    function handlePointerEnd(event: React.PointerEvent<SVGSVGElement>) {
        const gesture = gestureRef.current;
        if (!gesture || gesture.pointerId !== event.pointerId) return;
        gestureRef.current = null;
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
        if (gesture.kind === 'pan') {
            if (!gesture.moved) setSelectedId(null);
            return;
        }
        // One gesture, one write: the drag becomes a single step in the history.
        const committed = draftRef.current;
        draftRef.current = null;
        setDraft(null);
        if (committed && event.type !== 'pointercancel') onChange(committed);
        onPreview?.(null);
    }

    function handleKeyDown(event: React.KeyboardEvent) {
        const primary = event.metaKey || event.ctrlKey;
        if (primary && event.key.toLowerCase() === 'z') {
            event.preventDefault();
            if (event.shiftKey) history?.redo();
            else history?.undo();
            return;
        }
        if (primary && event.key.toLowerCase() === 'y') {
            event.preventDefault();
            history?.redo();
            return;
        }
        if (primary || event.altKey) return;
        if (event.key === 'Escape') {
            if (tool === 'pen') setTool('select');
            else setSelectedId(null);
            return;
        }
        if (!selected) return;
        const step = event.shiftKey ? 10 : 1;
        const moves: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, step],
            ArrowDown: [0, -step],
        };
        const move = moves[event.key];
        if (move) {
            event.preventDefault();
            nudge(move[0], move[1]);
        } else if ((event.key === 'Delete' || event.key === 'Backspace') && selectedAnchor) {
            event.preventDefault();
            structural(
                { kind: 'delete', cmdIndex: selectedAnchor.cmdIndex },
                t($ => $.glyphEditor.announce.removed)
            );
        }
    }

    const gridStep = (() => {
        let step = upm / 10;
        while ((visible.right - visible.left) / step > 60) step *= 2;
        return step;
    })();
    const verticals: number[] = [];
    for (let x = Math.ceil(visible.left / gridStep) * gridStep; x <= visible.right; x += gridStep) {
        verticals.push(x);
    }
    const horizontals: number[] = [];
    for (let y = Math.ceil(visible.bottom / gridStep) * gridStep; y <= visible.top; y += gridStep) {
        horizontals.push(y);
    }
    const metricLines = [
        { y: metrics.ascent, label: t($ => $.glyphEditor.metrics.ascender), strong: false },
        { y: metrics.capHeight, label: t($ => $.glyphEditor.metrics.cap), strong: false },
        { y: metrics.xHeight, label: t($ => $.glyphEditor.metrics.xHeight), strong: true },
        { y: 0, label: t($ => $.glyphEditor.metrics.baseline), strong: true },
        { y: metrics.descent, label: t($ => $.glyphEditor.metrics.descender), strong: false },
    ];
    const anchorHalf = 4.5 * unit;
    const controlRadius = 3.5 * unit;
    const hitRadius = 12 * unit;

    if (char === ' ') {
        return (
            <label className="studio-card block p-4 text-ui-control">
                {t($ => $.glyphCreator.spaceNote)}
                <span className="mt-2 block">
                    {t($ => $.glyphEditor.advance, { value: advance })}
                </span>
                <input
                    type="range"
                    min={1}
                    max={Math.max(advance, upm * 3)}
                    step={1}
                    value={advance}
                    onChange={event =>
                        onChange({
                            advance: event.currentTarget.valueAsNumber,
                            commands: [],
                            companion: companion ? [] : undefined,
                        })
                    }
                />
            </label>
        );
    }
    return (
        <section
            aria-label={t($ => $.glyphEditor.regionLabel, { char })}
            className="studio-card overflow-hidden"
            data-keyboard-scope="local"
            onKeyDown={handleKeyDown}
        >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-(--color-rule) bg-(--color-paper) px-4 py-2.5">
                <span className="studio-badge text-(--color-gloss)">
                    {t($ => $.glyphEditor.badge, { char })}
                </span>
                <ToolGroup label={t($ => $.glyphEditor.tools.label)}>
                    <Pill pressed={tool === 'select'} onClick={() => setTool('select')}>
                        {t($ => $.glyphEditor.tools.select)}
                    </Pill>
                    <Pill
                        pressed={tool === 'pen'}
                        onClick={() => {
                            setTool('pen');
                            setHover(null);
                        }}
                    >
                        {t($ => $.glyphEditor.tools.pen)}
                    </Pill>
                </ToolGroup>
                {history && (
                    <ToolGroup
                        label={`${t($ => $.glyphEditor.history.undo)} / ${t($ => $.glyphEditor.history.redo)}`}
                    >
                        <Pill disabled={!history.canUndo} onClick={history.undo}>
                            {t($ => $.glyphEditor.history.undo)}
                        </Pill>
                        <Pill disabled={!history.canRedo} onClick={history.redo}>
                            {t($ => $.glyphEditor.history.redo)}
                        </Pill>
                    </ToolGroup>
                )}
                <ToolGroup label={t($ => $.glyphEditor.point.label)}>
                    <Pill
                        label={t($ => $.glyphEditor.point.previous)}
                        onClick={() => stepSelection(-1)}
                    >
                        <span aria-hidden="true">←</span>
                    </Pill>
                    <Pill label={t($ => $.glyphEditor.point.next)} onClick={() => stepSelection(1)}>
                        <span aria-hidden="true">→</span>
                    </Pill>
                    <Pill
                        disabled={incomingSegment == null}
                        onClick={() =>
                            incomingSegment != null &&
                            insertAt({ cmdIndex: incomingSegment, t: 0.5 })
                        }
                    >
                        {t($ => $.glyphEditor.point.add)}
                    </Pill>
                    <Pill
                        disabled={!selectedAnchor}
                        onClick={() =>
                            selectedAnchor &&
                            structural(
                                { kind: 'delete', cmdIndex: selectedAnchor.cmdIndex },
                                t($ => $.glyphEditor.announce.removed)
                            )
                        }
                    >
                        {t($ => $.glyphEditor.point.remove)}
                    </Pill>
                    <Pill
                        disabled={incomingSegment == null || incomingKind === 'closePath'}
                        onClick={() =>
                            incomingSegment != null &&
                            structural(
                                { kind: 'convert', cmdIndex: incomingSegment },
                                incomingKind === 'lineTo'
                                    ? t($ => $.glyphEditor.announce.curved)
                                    : t($ => $.glyphEditor.announce.straightened)
                            )
                        }
                    >
                        {incomingKind === 'bezierCurveTo' || incomingKind === 'quadraticCurveTo'
                            ? t($ => $.glyphEditor.point.toLine)
                            : t($ => $.glyphEditor.point.toCurve)}
                    </Pill>
                </ToolGroup>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-(--color-rule) bg-(--color-paper) px-4 py-2">
                <ToolGroup label={t($ => $.glyphEditor.contour.label)}>
                    <Pill onClick={() => addShape('stem')}>
                        {t($ => $.glyphEditor.contour.addStem)}
                    </Pill>
                    <Pill onClick={() => addShape('round')}>
                        {t($ => $.glyphEditor.contour.addRound)}
                    </Pill>
                    <Pill pressed={wholeContour} onClick={() => setWholeContour(value => !value)}>
                        {t($ => $.glyphEditor.contour.moveWhole)}
                    </Pill>
                    <Pill
                        disabled={!selected}
                        onClick={() =>
                            selected &&
                            structural(
                                { kind: 'reverse-contour', cmdIndex: selected.cmdIndex },
                                selectedContour?.counter
                                    ? t($ => $.glyphEditor.announce.contourFilled)
                                    : t($ => $.glyphEditor.announce.contourHollowed)
                            )
                        }
                    >
                        {t($ => $.glyphEditor.contour.reverse)}
                    </Pill>
                    <Pill
                        disabled={!selected || (selectedContour?.count ?? 0) < 2}
                        onClick={() =>
                            selected &&
                            structural(
                                { kind: 'remove-contour', cmdIndex: selected.cmdIndex },
                                t($ => $.glyphEditor.announce.contourRemoved)
                            )
                        }
                    >
                        {t($ => $.glyphEditor.contour.remove)}
                    </Pill>
                </ToolGroup>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-(--color-rule) bg-(--color-paper) px-4 py-2">
                <ToolGroup label={t($ => $.glyphEditor.display.label)}>
                    <Pill pressed={showHandles} onClick={() => setShowHandles(value => !value)}>
                        {t($ => $.glyphEditor.display.handles)}
                    </Pill>
                    <Pill pressed={showCombs} onClick={() => setShowCombs(value => !value)}>
                        {t($ => $.glyphEditor.display.comb)}
                    </Pill>
                    <Pill pressed={showFill} onClick={() => setShowFill(value => !value)}>
                        {t($ => $.glyphEditor.display.fill)}
                    </Pill>
                    <Pill
                        pressed={snapGrid === 10}
                        onClick={() => setSnapGrid(grid => (grid === 10 ? 1 : 10))}
                    >
                        {t($ => $.glyphEditor.display.snap)}
                    </Pill>
                </ToolGroup>
                <ToolGroup label={t($ => $.glyphEditor.view.label)}>
                    <Pill label={t($ => $.glyphEditor.view.zoomOut)} onClick={() => zoom(1.25)}>
                        <span aria-hidden="true">−</span>
                    </Pill>
                    <Pill label={t($ => $.glyphEditor.view.zoomIn)} onClick={() => zoom(0.8)}>
                        <span aria-hidden="true">+</span>
                    </Pill>
                    <Pill onClick={() => setView(fitView(liveRef.current, metrics))}>
                        {t($ => $.glyphEditor.view.fit)}
                    </Pill>
                </ToolGroup>
                {onLoadReference && referenceLabel && (
                    <div className="ml-auto">
                        <Pill onClick={onLoadReference}>{referenceLabel}</Pill>
                    </div>
                )}
            </div>

            <div className="bg-(--color-surface)">
                <svg
                    ref={svgRef}
                    viewBox={`${view.x} ${-(view.y + view.h)} ${view.w} ${view.h}`}
                    className={`block h-[min(60vh,30rem)] w-full touch-none select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-proof) ${
                        tool === 'pen' ? 'cursor-crosshair' : 'cursor-default'
                    }`}
                    role="img"
                    tabIndex={0}
                    aria-label={t($ => $.glyphEditor.canvasLabel, {
                        char,
                        anchors: anchors.length,
                    })}
                    onPointerDown={event => {
                        if (event.button !== 0) return;
                        if (tool === 'pen' && hover) {
                            event.preventDefault();
                            insertAt(hover);
                            return;
                        }
                        begin(event, {
                            kind: 'pan',
                            pointerId: event.pointerId,
                            clientX: event.clientX,
                            clientY: event.clientY,
                            origin: viewRef.current,
                            moved: false,
                        });
                    }}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    onPointerLeave={() => setHover(null)}
                    onDoubleClick={event => {
                        if (tool !== 'select') return;
                        const point = clientToFont(event.clientX, event.clientY);
                        const hit = point
                            ? nearestOnOutline(liveRef.current.commands, point.x, point.y)
                            : null;
                        if (hit && hit.distance < 12 * unit) insertAt(hit);
                    }}
                >
                    <g stroke="var(--color-ink)" strokeWidth={unit * 0.75} opacity={0.07}>
                        {verticals.map(x => (
                            <line
                                key={`v${x}`}
                                x1={x}
                                x2={x}
                                y1={-visible.top}
                                y2={-visible.bottom}
                            />
                        ))}
                        {horizontals.map(y => (
                            <line
                                key={`h${y}`}
                                x1={visible.left}
                                x2={visible.right}
                                y1={-y}
                                y2={-y}
                            />
                        ))}
                    </g>

                    {metricLines.map(line => (
                        <g key={line.label}>
                            <line
                                x1={visible.left}
                                x2={visible.right}
                                y1={-line.y}
                                y2={-line.y}
                                stroke={
                                    line.strong ? 'var(--color-gloss)' : 'var(--color-ink-muted)'
                                }
                                strokeWidth={unit * (line.strong ? 1.25 : 1)}
                                opacity={line.strong ? 0.55 : 0.4}
                            />
                            <text
                                x={visible.left + 10 * unit}
                                y={-line.y - 5 * unit}
                                fontSize={11 * unit}
                                fontFamily="IBM Plex Sans, sans-serif"
                                fill={line.strong ? 'var(--color-gloss)' : 'var(--color-ink-muted)'}
                            >
                                {line.label}
                            </text>
                        </g>
                    ))}

                    <line
                        x1={0}
                        x2={0}
                        y1={-visible.top}
                        y2={-visible.bottom}
                        stroke="var(--color-ink-muted)"
                        strokeWidth={unit * 1.25}
                        strokeDasharray={`${5 * unit} ${4 * unit}`}
                    />

                    <g transform="scale(1,-1)">
                        {ghostD && (
                            <path
                                d={ghostD}
                                fill="var(--color-proof)"
                                fillOpacity={0.06}
                                stroke="var(--color-proof)"
                                strokeWidth={unit * 1.25}
                                strokeDasharray={`${6 * unit} ${4 * unit}`}
                                opacity={0.7}
                            />
                        )}

                        {combs.map((comb, index) => (
                            <g key={index} opacity={0.7} stroke="var(--color-gloss)" fill="none">
                                {comb.needles.map((needle, needleIndex) => (
                                    <line
                                        key={needleIndex}
                                        x1={needle.x1}
                                        y1={needle.y1}
                                        x2={needle.x2}
                                        y2={needle.y2}
                                        strokeWidth={unit * 0.75}
                                    />
                                ))}
                                <polyline
                                    strokeWidth={unit * 1.25}
                                    points={comb.combPoints.map(p => `${p.x},${p.y}`).join(' ')}
                                />
                            </g>
                        ))}

                        {pathD && (
                            <path
                                d={pathD}
                                fill="var(--color-ink)"
                                fillOpacity={showFill ? 0.14 : 0}
                                stroke="var(--color-ink)"
                                strokeWidth={unit * 1.75}
                                strokeLinejoin="round"
                            />
                        )}

                        {showHandles && (
                            <g>
                                {handles.flatMap(handle =>
                                    handle.levers.map((lever, index) => (
                                        <line
                                            key={`${handle.id}-${index}`}
                                            x1={lever.x}
                                            y1={lever.y}
                                            x2={handle.x}
                                            y2={handle.y}
                                            stroke="var(--color-proof)"
                                            strokeWidth={unit}
                                            opacity={0.8}
                                        />
                                    ))
                                )}
                                {handles.map(handle => {
                                    const isSelected = selectedId === handle.id;
                                    return (
                                        <g
                                            key={handle.id}
                                            data-handle={handle.id}
                                            data-kind={
                                                handle.kind === 'control'
                                                    ? 'control'
                                                    : handle.smooth
                                                      ? 'smooth'
                                                      : 'corner'
                                            }
                                            className="cursor-grab active:cursor-grabbing"
                                            onPointerDown={event => {
                                                if (event.button !== 0) return;
                                                event.stopPropagation();
                                                setSelectedId(handle.id);
                                                begin(event, {
                                                    kind: 'handle',
                                                    pointerId: event.pointerId,
                                                    cmdIndex: handle.cmdIndex,
                                                    argIndex: handle.argIndex,
                                                    keepSmooth: isSmoothHandle(
                                                        liveRef.current.commands,
                                                        handle.cmdIndex,
                                                        handle.argIndex
                                                    ),
                                                    contour: wholeContour,
                                                });
                                            }}
                                        >
                                            <circle
                                                cx={handle.x}
                                                cy={handle.y}
                                                r={hitRadius}
                                                fill="transparent"
                                            />
                                            {handle.kind === 'control' ? (
                                                <circle
                                                    cx={handle.x}
                                                    cy={handle.y}
                                                    r={controlRadius}
                                                    fill={
                                                        isSelected
                                                            ? 'var(--color-ink)'
                                                            : 'var(--color-proof)'
                                                    }
                                                    stroke="var(--color-surface)"
                                                    strokeWidth={unit}
                                                />
                                            ) : (
                                                <rect
                                                    x={handle.x - anchorHalf}
                                                    y={handle.y - anchorHalf}
                                                    width={anchorHalf * 2}
                                                    height={anchorHalf * 2}
                                                    rx={handle.smooth ? anchorHalf : 0}
                                                    fill={
                                                        isSelected
                                                            ? 'var(--color-proof)'
                                                            : 'var(--color-surface)'
                                                    }
                                                    stroke={
                                                        handle.smooth
                                                            ? 'var(--color-gloss)'
                                                            : 'var(--color-ink)'
                                                    }
                                                    strokeWidth={unit * 1.5}
                                                />
                                            )}
                                        </g>
                                    );
                                })}
                            </g>
                        )}

                        {hover && (
                            <circle
                                cx={hover.x}
                                cy={hover.y}
                                r={5 * unit}
                                fill="var(--color-gloss)"
                                stroke="var(--color-surface)"
                                strokeWidth={unit * 1.5}
                                pointerEvents="none"
                            />
                        )}
                    </g>

                    <g
                        className="cursor-ew-resize"
                        data-handle="advance"
                        onPointerDown={event => {
                            if (event.button !== 0) return;
                            event.stopPropagation();
                            begin(event, { kind: 'advance', pointerId: event.pointerId });
                        }}
                    >
                        <title>
                            {t($ => $.glyphEditor.advanceHandle, {
                                value: Math.round(live.advance),
                            })}
                        </title>
                        <line
                            x1={live.advance}
                            x2={live.advance}
                            y1={-visible.top}
                            y2={-visible.bottom}
                            stroke="transparent"
                            strokeWidth={unit * 20}
                        />
                        <line
                            x1={live.advance}
                            x2={live.advance}
                            y1={-visible.top}
                            y2={-visible.bottom}
                            stroke="var(--color-gloss)"
                            strokeWidth={unit * 1.5}
                        />
                        <rect
                            x={live.advance - 6 * unit}
                            y={-6 * unit}
                            width={12 * unit}
                            height={12 * unit}
                            rx={2 * unit}
                            fill="var(--color-gloss)"
                        />
                        <text
                            x={live.advance + 11 * unit}
                            y={16 * unit}
                            fontSize={11 * unit}
                            fontFamily="IBM Plex Sans, sans-serif"
                            fontWeight={600}
                            fill="var(--color-gloss)"
                        >
                            {t($ => $.glyphEditor.advance, { value: Math.round(live.advance) })}
                        </text>
                    </g>
                </svg>
            </div>

            <div className="space-y-1.5 border-t border-(--color-rule) bg-(--color-paper) px-4 py-2.5 text-[0.8rem] leading-relaxed text-(--color-ink-soft)">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="m-0 max-w-[62ch]">
                        {tool === 'pen'
                            ? t($ => $.glyphEditor.hints.pen)
                            : wholeContour
                              ? t($ => $.glyphEditor.hints.contour)
                              : t($ => $.glyphEditor.hints.select)}
                    </p>
                    <p className="tabular m-0 flex flex-wrap gap-x-3 font-mono text-[0.78rem]">
                        <span>
                            {t($ => $.glyphEditor.status.anchors, { count: anchors.length })}
                        </span>
                        <span>
                            {t($ => $.glyphEditor.advance, { value: Math.round(live.advance) })}
                        </span>
                        {selectedContour && selectedContour.count > 1 && (
                            <span>
                                {selectedContour.counter
                                    ? t($ => $.glyphEditor.status.counter, {
                                          index: selectedContour.index + 1,
                                          count: selectedContour.count,
                                      })
                                    : t($ => $.glyphEditor.status.contour, {
                                          index: selectedContour.index + 1,
                                          count: selectedContour.count,
                                      })}
                            </span>
                        )}
                        {selected && (
                            <span className="font-semibold text-(--color-proof-text)">
                                {selected.kind === 'control'
                                    ? t($ => $.glyphEditor.status.handle)
                                    : selected.smooth
                                      ? t($ => $.glyphEditor.status.smooth)
                                      : t($ => $.glyphEditor.status.corner)}{' '}
                                ·{' '}
                                {t($ => $.glyphEditor.status.position, {
                                    x: Math.round(selected.x),
                                    y: Math.round(selected.y),
                                })}
                            </span>
                        )}
                    </p>
                </div>
                {ghostLabel && (
                    <p className="m-0">
                        {t($ => $.glyphEditor.status.ghost, { label: ghostLabel })}
                    </p>
                )}
                {companion && (
                    <p className={`m-0 ${mirrored ? '' : 'text-(--color-proof-text)'}`}>
                        {mirrored
                            ? t($ => $.glyphEditor.sync.mirrored, { label: companion.label })
                            : t($ => $.glyphEditor.sync.broken, { label: companion.label })}
                    </p>
                )}
                <p role="status" className="m-0 min-h-[1.2em] text-(--color-proof-text)">
                    {announcement}
                </p>
            </div>
        </section>
    );
}

function ToolGroup({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
            {children}
        </div>
    );
}

function Pill({
    pressed,
    disabled,
    label,
    onClick,
    children,
}: {
    pressed?: boolean;
    disabled?: boolean;
    label?: string;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            aria-label={label}
            title={label}
            disabled={disabled}
            onClick={onClick}
            className={`studio-pill min-h-9 min-w-9 border px-2.5 text-[0.78rem] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${
                pressed
                    ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                    : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink) hover:border-(--color-ink)'
            }`}
        >
            {children}
        </button>
    );
}
