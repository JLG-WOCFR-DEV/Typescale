import { useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { editablePoints, moveBezierPoint, type EditablePoint } from '../lib/bezier-edit';
import { contourToSvg, plotBezier } from '../lib/path-geom';
import './FileLab.css';

// This two-dimensional SVG editor has no native HTML equivalent. Its focusable
// drawing supports arrow keys; the adjacent select and X/Y inputs offer the full
// editing operation with native controls, without trapping screen-reader navigation.
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
export function BezierEditor({ glyph, metrics }: { glyph: GlyphOutline; metrics: OutlineMetrics }) {
    const { t } = useTranslation('rooms');
    const helpId = useId();
    const [commands, setCommands] = useState(glyph.commands);
    const [selected, setSelected] = useState(0);
    const [showOriginal, setShowOriginal] = useState(true);
    const drag = useRef<{ point: EditablePoint; pointer: number; dx: number; dy: number } | null>(
        null
    );
    const points = useMemo(() => editablePoints(commands), [commands]);
    const point = points[selected];
    const plot = useMemo(() => plotBezier(commands), [commands]);
    const pathD = useMemo(() => contourToSvg(commands), [commands]);
    const originalD = useMemo(() => contourToSvg(glyph.commands), [glyph.commands]);
    const changed = pathD !== originalD;
    const pad = metrics.unitsPerEm * 0.2;
    const left = Math.min(0, glyph.bbox.minX) - pad;
    const right = Math.max(glyph.advanceWidth, glyph.bbox.maxX) + pad;
    const top = Math.max(metrics.capHeight, glyph.bbox.maxY) + pad;
    const bottom = Math.min(0, glyph.bbox.minY) - pad;
    const radius = metrics.unitsPerEm * 0.01;

    const move = (target: EditablePoint, x: number, y: number) => {
        setCommands(previous =>
            moveBezierPoint(
                previous,
                target,
                Math.max(left + radius, Math.min(right - radius, x)),
                Math.max(bottom + radius, Math.min(top - radius, y))
            )
        );
    };
    const position = (event: PointerEvent<SVGSVGElement>) => {
        const matrix = event.currentTarget.getScreenCTM();
        if (!matrix) return null;
        const scale = Math.hypot(matrix.a, matrix.b);
        if (!Number.isFinite(scale) || scale <= 0) return null;
        try {
            const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
            return { x: p.x, y: -p.y, scale };
        } catch {
            return null;
        }
    };
    const pointLabel = (p: EditablePoint, index: number) =>
        t($ => $.file.editor.point, { kind: t($ => $.file.editor[p.kind]), index: index + 1 });

    return (
        <div className="file-editor">
            <div className="file-lab-toolbar">
                <p id={helpId} className="text-ui-control text-(--color-ink-soft)">
                    {t($ => $.file.editor.instruction)}
                </p>
                <button
                    type="button"
                    className="file-lab-button"
                    disabled={!changed}
                    onClick={() => {
                        setCommands(glyph.commands);
                        drag.current = null;
                    }}
                >
                    {t($ => $.file.editor.reset)}
                </button>
            </div>
            <svg
                viewBox={`${left} ${-top} ${right - left} ${top - bottom}`}
                className="file-editor-canvas"
                role="group"
                tabIndex={0}
                aria-label={t($ => $.file.editor.canvas, { char: glyph.char })}
                aria-describedby={`${helpId} ${helpId}-keyboard`}
                onPointerDown={event => {
                    if (event.button !== 0 || drag.current) return;
                    const p = position(event);
                    if (!p) return;
                    let nearest = -1;
                    let distance = 22 / p.scale;
                    points.forEach((candidate, index) => {
                        const d = Math.hypot(candidate.x - p.x, candidate.y - p.y);
                        if (d < distance) {
                            nearest = index;
                            distance = d;
                        }
                    });
                    if (nearest < 0) return;
                    event.preventDefault();
                    event.currentTarget.focus();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setSelected(nearest);
                    drag.current = {
                        point: points[nearest],
                        pointer: event.pointerId,
                        dx: points[nearest].x - p.x,
                        dy: points[nearest].y - p.y,
                    };
                }}
                onPointerMove={event => {
                    const active = drag.current;
                    if (!active || active.pointer !== event.pointerId) return;
                    const p = position(event);
                    if (p) move(active.point, p.x + active.dx, p.y + active.dy);
                }}
                onPointerUp={event => {
                    if (drag.current?.pointer !== event.pointerId) return;
                    drag.current = null;
                    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
                        event.currentTarget.releasePointerCapture(event.pointerId);
                    }
                }}
                onPointerCancel={() => {
                    drag.current = null;
                }}
                onLostPointerCapture={() => {
                    drag.current = null;
                }}
                onKeyDown={event => {
                    if (
                        !point ||
                        !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
                    )
                        return;
                    event.preventDefault();
                    event.stopPropagation();
                    const step = event.shiftKey ? 10 : 1;
                    move(
                        point,
                        point.x +
                            (event.key === 'ArrowRight'
                                ? step
                                : event.key === 'ArrowLeft'
                                  ? -step
                                  : 0),
                        point.y +
                            (event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0)
                    );
                }}
            >
                <g transform="scale(1,-1)" aria-hidden="true">
                    {showOriginal && changed && (
                        <path
                            d={glyph.d}
                            fill="none"
                            stroke="var(--color-ink-muted)"
                            strokeDasharray="5 5"
                            strokeWidth={1}
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                    <path
                        data-testid="editable-outline"
                        d={pathD}
                        fill="var(--color-ink)"
                        fillOpacity={0.08}
                        stroke="var(--color-ink)"
                        strokeWidth={2}
                        vectorEffect="non-scaling-stroke"
                    />
                    {plot.handles.map((h, index) => (
                        <line
                            key={index}
                            {...h}
                            stroke="var(--color-proof)"
                            strokeWidth={1}
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                    {points.map((p, index) =>
                        p.kind === 'handle' ? (
                            <circle
                                key={index}
                                cx={p.x}
                                cy={p.y}
                                r={radius}
                                fill="var(--color-paper)"
                                stroke="var(--color-proof)"
                                strokeWidth={1.5}
                                vectorEffect="non-scaling-stroke"
                            />
                        ) : (
                            <rect
                                key={index}
                                x={p.x - radius}
                                y={p.y - radius}
                                width={radius * 2}
                                height={radius * 2}
                                fill="var(--color-ink)"
                            />
                        )
                    )}
                    {point && (
                        <circle
                            cx={point.x}
                            cy={point.y}
                            r={radius * 2.3}
                            fill="none"
                            stroke="var(--color-proof)"
                            strokeWidth={1.5}
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                </g>
            </svg>
            {point && (
                <div className="file-point-controls">
                    <label className="file-point-picker">
                        {t($ => $.file.editor.selection)}
                        <select
                            value={selected}
                            onChange={event => setSelected(Number(event.target.value))}
                        >
                            {points.map((p, index) => (
                                <option key={index} value={index}>
                                    {pointLabel(p, index)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        X
                        <input
                            type="number"
                            aria-label={t($ => $.file.editor.x)}
                            value={Math.round(point.x)}
                            min={Math.ceil(left + radius)}
                            max={Math.floor(right - radius)}
                            step={1}
                            onChange={event => move(point, event.target.valueAsNumber, point.y)}
                        />
                    </label>
                    <label>
                        Y
                        <input
                            type="number"
                            aria-label={t($ => $.file.editor.y)}
                            value={Math.round(point.y)}
                            min={Math.ceil(bottom + radius)}
                            max={Math.floor(top - radius)}
                            step={1}
                            onChange={event => move(point, point.x, event.target.valueAsNumber)}
                        />
                    </label>
                </div>
            )}
            <div className="file-lab-toolbar mt-4">
                <label className="flex min-h-11 items-center gap-2 text-ui-meta">
                    <input
                        type="checkbox"
                        checked={showOriginal}
                        onChange={event => setShowOriginal(event.target.checked)}
                    />
                    {t($ => $.file.editor.original)}
                </label>
                <span className="text-ui-meta text-(--color-ink-muted)">
                    {t($ => $.file.editor.legend)}
                </span>
            </div>
            <p className="text-ui-meta text-(--color-ink-soft)">{t($ => $.file.editor.keyboard)}</p>
            <p className="mt-2 text-ui-meta text-(--color-ink-muted)">
                {t($ => $.file.editor.local)}
            </p>
        </div>
    );
}

/* oxlint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
