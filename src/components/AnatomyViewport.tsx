import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { AnatomyTermId } from '../data/anatomy';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';

type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Props = {
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
    term: AnatomyTermId;
    description?: string;
    children: ReactNode;
};

const MIN_ZOOM = 50;
const MAX_ZOOM = 400;
const ZOOM_STEP = 25;
const PADDING = 16;
const LABEL_GAP = 8;

function clampPan(pan: Point, zoom: number, width: number, height: number): Point {
    const extra = Math.max(0, zoom / 100 - 1) / 2;
    return {
        x: Math.max(-width * extra, Math.min(width * extra, pan.x)),
        y: Math.max(-height * extra, Math.min(height * extra, pan.y)),
    };
}

function layout(
    glyph: GlyphOutline,
    size: Size,
    zoom: number,
    pan: Point,
    frameLines: readonly number[],
    labelWidth: number
) {
    const plotWidth = Math.max(1, size.width - labelWidth - 2 * LABEL_GAP);
    const left = Math.min(0, glyph.bbox.minX);
    const right = Math.max(glyph.advanceWidth, glyph.bbox.maxX);
    const top = Math.max(glyph.bbox.maxY, 0, ...frameLines);
    const bottom = Math.min(glyph.bbox.minY, 0, ...frameLines);
    // Include the outline's 14-unit stroke as well as the screen-space margin.
    const fit = Math.min(
        Math.max(1, plotWidth - PADDING * 2) / (right - left + 14),
        Math.max(1, size.height - PADDING * 2) / (top - bottom + 14)
    );
    const scale = (fit * zoom) / 100;
    const offset = clampPan(pan, zoom, plotWidth, size.height);
    return {
        plotWidth,
        scale,
        x: plotWidth / 2 - ((left + right) / 2) * scale + offset.x,
        y: size.height / 2 + ((top + bottom) / 2) * scale + offset.y,
    };
}

/** Keep the labels in order even when zoom or panning moves their lines off-screen. */
function placeGuideLabels(
    guides: { id: string; y: number }[],
    frame: { y: number; scale: number },
    height: number
) {
    const positions = new Map<string, { y: number; direction: string }>();
    const sorted = [...guides].sort((a, b) => b.y - a.y);
    const spacing = 16;
    let previous = PADDING - spacing;
    for (const [index, guide] of sorted.entries()) {
        const actual = frame.y - guide.y * frame.scale;
        const last = height - PADDING - spacing * (sorted.length - index - 1);
        const y = Math.min(last, Math.max(actual, previous + spacing));
        const direction = actual < 0 ? '↑ ' : actual > height ? '↓ ' : '';
        positions.set(guide.id, { y, direction });
        previous = y;
    }
    return positions;
}

function useViewportSize() {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState<Size>({ width: 0, height: 0 });
    const lastSize = useRef(size);
    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            if (lastSize.current.width === width && lastSize.current.height === height) return;
            lastSize.current = { width, height };
            setSize(lastSize.current);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return { ref, size };
}

// The zoomed viewport is a labelled region that owns documented pan gestures and arrow keys.
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
export function AnatomyViewport({ glyph, metrics, term, description, children }: Props) {
    const { t } = useTranslation(['rooms', 'common']);
    const { ref, size } = useViewportSize();
    const [zoom, setZoom] = useState(100);
    const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
    const drag = useRef<(Point & { pointerId: number }) | null>(null);
    const pendingMove = useRef<Point>({ x: 0, y: 0 });
    const moveFrame = useRef<number | null>(null);
    const plotId = useId();
    const helpId = useId();
    const descriptionId = useId();
    const guides = [
        {
            id: 'ascender',
            y: metrics.ascent,
            label: `hhea · ${t($ => $.glyph.metrics.ascender, { ns: 'common' })}`,
        },
        {
            id: 'capheight',
            y: metrics.capHeight,
            label: t($ => $.glyph.metrics.capHeight, { ns: 'common' }),
        },
        {
            id: 'xheight',
            y: metrics.xHeight,
            label: t($ => $.glyph.metrics.xHeight, { ns: 'common' }),
        },
        { id: 'baseline', y: 0, label: t($ => $.glyph.metrics.baseline, { ns: 'common' }) },
        {
            id: 'descender',
            y: metrics.descent,
            label: `hhea · ${t($ => $.glyph.metrics.descender, { ns: 'common' })}`,
        },
    ];
    const overshoot = /[oO0]/.test(glyph.char) && glyph.bbox.minY < 0 ? glyph.bbox.minY : null;
    if (overshoot !== null)
        guides.push({
            id: 'overshoot',
            y: overshoot,
            label: t($ => $.glyph.metrics.overshoot, { ns: 'common' }),
        });
    const labels = useRef<SVGGElement>(null);
    const [labelWidth, setLabelWidth] = useState(112);
    const labelText = guides.map(guide => guide.label).join('\n');
    useLayoutEffect(() => {
        const group = labels.current;
        if (!group?.getBBox) return;
        const measure = () => setLabelWidth(Math.ceil(group.getBBox().width));
        measure();
        document.fonts?.addEventListener('loadingdone', measure);
        return () => document.fonts?.removeEventListener('loadingdone', measure);
    }, [labelText, size.width, size.height]);
    const activeGuideId = term === 'ascender' || term === 'descender' ? null : term;
    const frame = layout(
        glyph,
        size,
        zoom,
        pan,
        guides.map(guide => guide.y),
        labelWidth + (zoom > 100 ? 16 : 0)
    );
    const labelPositions = placeGuideLabels(guides, frame, size.height);
    const moveBounds = useRef({ zoom, plotWidth: frame.plotWidth, height: size.height });
    useLayoutEffect(() => {
        moveBounds.current = { zoom, plotWidth: frame.plotWidth, height: size.height };
    }, [frame.plotWidth, size.height, zoom]);

    useEffect(
        () => () => {
            if (moveFrame.current !== null) cancelAnimationFrame(moveFrame.current);
            moveFrame.current = null;
            pendingMove.current = { x: 0, y: 0 };
            drag.current = null;
        },
        []
    );

    function move(dx: number, dy: number) {
        if (dx === 0 && dy === 0) return;
        setPan(current => {
            const bounds = moveBounds.current;
            const next = clampPan(
                { x: current.x + dx, y: current.y + dy },
                bounds.zoom,
                bounds.plotWidth,
                bounds.height
            );
            return next.x === current.x && next.y === current.y ? current : next;
        });
    }

    function consumePendingMove() {
        const delta = pendingMove.current;
        pendingMove.current = { x: 0, y: 0 };
        move(delta.x, delta.y);
    }

    function cancelMoveFrame() {
        if (moveFrame.current === null) return;
        cancelAnimationFrame(moveFrame.current);
        moveFrame.current = null;
    }

    function discardPendingMove() {
        cancelMoveFrame();
        pendingMove.current = { x: 0, y: 0 };
    }

    function flushPendingMove() {
        cancelMoveFrame();
        consumePendingMove();
    }

    function schedulePendingMove() {
        if (moveFrame.current !== null) return;
        moveFrame.current = requestAnimationFrame(() => {
            moveFrame.current = null;
            consumePendingMove();
        });
    }

    function changeZoom(value: number) {
        discardPendingMove();
        const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value));
        setZoom(next);
        setPan(current => clampPan(current, next, frame.plotWidth, size.height));
    }

    function fit() {
        discardPendingMove();
        setZoom(100);
        setPan({ x: 0, y: 0 });
    }

    return (
        <div className="flex h-full min-h-0 flex-col">
            {description && (
                <p id={descriptionId} className="sr-only">
                    {description}
                </p>
            )}
            <div
                ref={ref}
                role="region"
                aria-label={t($ => $.anatomy.view.label)}
                aria-describedby={
                    [description ? descriptionId : null, zoom > 100 ? helpId : null]
                        .filter(Boolean)
                        .join(' ') || undefined
                }
                aria-keyshortcuts={
                    zoom > 100 ? 'ArrowLeft ArrowRight ArrowUp ArrowDown' : undefined
                }
                tabIndex={zoom > 100 ? 0 : undefined}
                className={`relative min-h-0 flex-1 overflow-hidden focus-visible:outline-2 focus-visible:outline-(--color-ink) focus-visible:-outline-offset-2 ${zoom > 100 ? 'cursor-grab active:cursor-grabbing' : ''}`}
                style={{
                    touchAction: zoom > 100 ? 'none' : 'pan-y',
                }}
                onPointerDown={event => {
                    if (zoom <= 100 || event.button !== 0 || drag.current) return;
                    event.preventDefault();
                    discardPendingMove();
                    event.currentTarget.focus({ preventScroll: true });
                    event.currentTarget.setPointerCapture(event.pointerId);
                    drag.current = {
                        x: event.clientX,
                        y: event.clientY,
                        pointerId: event.pointerId,
                    };
                }}
                onPointerMove={event => {
                    const current = drag.current;
                    if (!current || current.pointerId !== event.pointerId) return;
                    pendingMove.current = {
                        x: pendingMove.current.x + event.clientX - current.x,
                        y: pendingMove.current.y + event.clientY - current.y,
                    };
                    drag.current = {
                        x: event.clientX,
                        y: event.clientY,
                        pointerId: event.pointerId,
                    };
                    schedulePendingMove();
                }}
                onPointerUp={event => {
                    if (drag.current?.pointerId !== event.pointerId) return;
                    drag.current = null;
                    flushPendingMove();
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                        event.currentTarget.releasePointerCapture(event.pointerId);
                    }
                }}
                onPointerCancel={event => {
                    if (drag.current?.pointerId !== event.pointerId) return;
                    drag.current = null;
                    flushPendingMove();
                }}
                onLostPointerCapture={event => {
                    if (drag.current?.pointerId !== event.pointerId) return;
                    drag.current = null;
                    flushPendingMove();
                }}
                onKeyDown={event => {
                    const moves: Record<string, Point> = {
                        ArrowLeft: { x: -32, y: 0 },
                        ArrowRight: { x: 32, y: 0 },
                        ArrowUp: { x: 0, y: -32 },
                        ArrowDown: { x: 0, y: 32 },
                    };
                    const delta = moves[event.key];
                    if (zoom <= 100 || !delta) return;
                    event.preventDefault();
                    event.stopPropagation();
                    move(delta.x, delta.y);
                }}
            >
                {size.width > 0 && size.height > 0 && (
                    <svg
                        className="absolute inset-0 h-full w-full overflow-hidden"
                        viewBox={`0 0 ${size.width} ${size.height}`}
                        role="img"
                        aria-label={t($ => $.glyph.accessibleName, {
                            ns: 'common',
                            char: glyph.char,
                        })}
                        aria-describedby={description ? descriptionId : undefined}
                    >
                        <defs>
                            <clipPath id={plotId}>
                                <rect width={frame.plotWidth} height={size.height} />
                            </clipPath>
                        </defs>
                        {guides.map(guide => (
                            <line
                                key={guide.id}
                                x1={PADDING}
                                x2={frame.plotWidth}
                                y1={frame.y - guide.y * frame.scale}
                                y2={frame.y - guide.y * frame.scale}
                                stroke={
                                    guide.id === activeGuideId
                                        ? 'var(--color-proof)'
                                        : 'currentColor'
                                }
                                strokeWidth={guide.id === activeGuideId ? 1.5 : 1}
                                strokeDasharray={guide.id === 'overshoot' ? '3 3' : undefined}
                                opacity={guide.id === activeGuideId ? 1 : 0.48}
                            />
                        ))}
                        <g clipPath={`url(#${plotId})`}>
                            <g
                                transform={`matrix(${frame.scale} 0 0 ${-frame.scale} ${frame.x} ${frame.y})`}
                            >
                                {children}
                            </g>
                        </g>
                        <g ref={labels} textAnchor="end">
                            {guides.map(guide => (
                                <text
                                    key={guide.id}
                                    x={size.width - LABEL_GAP}
                                    y={labelPositions.get(guide.id)?.y}
                                    fontSize={12}
                                    dominantBaseline="middle"
                                    fill={
                                        guide.id === activeGuideId
                                            ? 'var(--color-proof)'
                                            : 'var(--color-ink-soft)'
                                    }
                                >
                                    <title>
                                        {guide.y} / {metrics.unitsPerEm} em ·{' '}
                                        {guide.id === 'capheight'
                                            ? metrics.capFromOs2
                                                ? 'OS/2'
                                                : 'H'
                                            : guide.id === 'xheight'
                                              ? metrics.xFromOs2
                                                  ? 'OS/2'
                                                  : 'x'
                                              : guide.id === 'overshoot'
                                                ? glyph.char
                                                : guide.id === 'baseline'
                                                  ? '0'
                                                  : 'hhea'}
                                    </title>
                                    {labelPositions.get(guide.id)?.direction}
                                    {guide.label}
                                </text>
                            ))}
                        </g>
                    </svg>
                )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-2">
                <p id={helpId} className="text-ui-caption text-(--color-ink-soft)">
                    {zoom > 100 ? t($ => $.anatomy.view.panHint) : t($ => $.anatomy.view.fitHint)}
                </p>
                <ZoomControls zoom={zoom} onZoom={changeZoom} onFit={fit} />
            </div>
        </div>
    );
}

/* oxlint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */

function ZoomControls({
    zoom,
    onZoom,
    onFit,
}: {
    zoom: number;
    onZoom: (zoom: number) => void;
    onFit: () => void;
}) {
    const { t } = useTranslation('rooms');
    const buttonClass =
        'min-h-11 min-w-11 px-3 text-ui-control transition-colors hover:bg-(--color-paper-2) disabled:cursor-default disabled:text-(--color-ink-muted) disabled:hover:bg-transparent';
    return (
        <div
            role="group"
            aria-label={t($ => $.anatomy.view.controls)}
            className="ml-auto flex items-center"
        >
            <button
                type="button"
                className={buttonClass}
                disabled={zoom <= MIN_ZOOM}
                onClick={() => onZoom(zoom - ZOOM_STEP)}
                aria-label={t($ => $.anatomy.view.zoomOut)}
            >
                −
            </button>
            <output
                aria-label={t($ => $.anatomy.view.level)}
                className="w-14 text-center text-ui-meta tabular"
            >
                {t($ => $.anatomy.view.percent, { value: zoom })}
            </output>
            <button
                type="button"
                className={buttonClass}
                disabled={zoom >= MAX_ZOOM}
                onClick={() => onZoom(zoom + ZOOM_STEP)}
                aria-label={t($ => $.anatomy.view.zoomIn)}
            >
                +
            </button>
            <button
                type="button"
                className={`${buttonClass} ml-2 border-l border-(--color-rule)`}
                onClick={onFit}
            >
                {t($ => $.anatomy.view.fit)}
            </button>
        </div>
    );
}
