import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { SvgHitTarget } from '../components/SvgHitTarget';
import {
    almostEqual,
    glyphSidebands,
    kernShift,
    kernViewBox,
    LEADING_PROOF_PX,
    leadingCollides,
    leadingLinePx,
    runViewBox,
} from '../lib/espace-metrics';
import type { LoadedFace, OutlineMetrics, ShapedGlyph, ShapedRun } from '../lib/font-outline';

export function PresetBtn({
    on,
    onClick,
    label,
}: {
    on: boolean;
    onClick: () => void;
    label: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="min-h-11 px-3 text-ui-control"
            style={{
                background: on ? 'var(--color-ink)' : undefined,
                color: on ? 'var(--color-paper)' : undefined,
                opacity: on ? 1 : 0.55,
            }}
        >
            {label}
        </button>
    );
}

export function RunStage({
    run,
    metrics,
    picked,
    onPick,
}: {
    run: ShapedRun;
    metrics: OutlineMetrics;
    picked: number | null;
    onPick: (i: number) => void;
}) {
    const { t } = useTranslation('rooms');
    const vb = runViewBox(run.width, metrics);

    return (
        <svg
            viewBox={vb}
            className="w-full"
            overflow="visible"
            role="group"
            aria-label={t($ => $.spacing.stages.runAria)}
        >
            <g transform="scale(1,-1)">
                {run.glyphs.map((g, i) => (
                    <GlyphCell
                        key={`${g.char}-${g.x}`}
                        g={g}
                        metrics={metrics}
                        active={picked === i}
                        onPick={() => onPick(i)}
                    />
                ))}
            </g>
        </svg>
    );
}

function GlyphCell({
    g,
    metrics,
    active,
    onPick,
}: {
    g: ShapedGlyph;
    metrics: OutlineMetrics;
    active: boolean;
    onPick: () => void;
}) {
    const { t } = useTranslation('rooms');
    const o = g.outline;
    const {
        height: h,
        leftW,
        rightW,
        overL,
        overR,
        hitX,
        hitWidth,
    } = glyphSidebands(o, g.advance, metrics);

    return (
        <g transform={`translate(${g.x}, 0)`}>
            {leftW > 0 && (
                <rect
                    x={0}
                    y={metrics.descent}
                    width={leftW}
                    height={h}
                    fill="currentColor"
                    opacity={active ? 0.16 : 0.07}
                />
            )}
            {rightW > 0 && (
                <rect
                    x={o ? o.bbox.maxX : g.advance}
                    y={metrics.descent}
                    width={rightW}
                    height={h}
                    fill="currentColor"
                    opacity={active ? 0.16 : 0.07}
                />
            )}
            {overL > 0 && o && (
                <rect
                    x={o.bbox.minX}
                    y={metrics.descent}
                    width={overL}
                    height={h}
                    fill="var(--color-proof)"
                    opacity={0.18}
                />
            )}
            {overR > 0 && o && (
                <rect
                    x={g.advance}
                    y={metrics.descent}
                    width={overR}
                    height={h}
                    fill="var(--color-proof)"
                    opacity={0.18}
                />
            )}
            <line
                x1={0}
                x2={0}
                y1={metrics.descent}
                y2={metrics.ascent}
                stroke="currentColor"
                strokeWidth={active ? 4 : 1.5}
                opacity={active ? 0.55 : 0.18}
            />
            {o && <path d={o.d} fill="currentColor" />}
            <SvgHitTarget
                x={hitX}
                y={metrics.descent}
                width={hitWidth}
                height={h}
                label={t($ => $.spacing.stages.selectGlyph, { char: g.char })}
                selected={active}
                onActivate={onPick}
            />
        </g>
    );
}

export function KernStage({
    raw,
    kerned,
    metrics,
    showKern,
}: {
    raw: ShapedRun;
    kerned: ShapedRun;
    metrics: OutlineMetrics;
    showKern: boolean;
}) {
    const { t } = useTranslation('rooms');
    const { first, ghost, live, showDelta } = kernShift(raw, kerned, showKern);
    const vb = kernViewBox(raw.width, kerned.width, metrics);

    return (
        <svg
            viewBox={vb}
            className="w-full max-w-[44rem]"
            overflow="visible"
            role="img"
            aria-label={t($ => $.spacing.stages.kernAria)}
        >
            <g transform="scale(1,-1)">
                {first?.outline && (
                    <g transform={`translate(${first.x}, 0)`}>
                        <path d={first.outline.d} fill="currentColor" />
                    </g>
                )}
                {ghost?.outline && (
                    <g transform={`translate(${ghost.x}, 0)`} opacity={showKern ? 0.22 : 0}>
                        <path d={ghost.outline.d} fill="currentColor" />
                    </g>
                )}
                {live?.outline && (
                    <g transform={`translate(${live.x}, 0)`}>
                        <path d={live.outline.d} fill="currentColor" />
                    </g>
                )}
                {showDelta && ghost && live && (
                    <line
                        x1={ghost.x}
                        x2={live.x}
                        y1={metrics.xHeight * 0.45}
                        y2={metrics.xHeight * 0.45}
                        stroke="var(--color-proof)"
                        strokeWidth={8}
                    />
                )}
            </g>
        </svg>
    );
}

export function LeadingStage({
    face,
    loaded,
    lineEm,
    metric,
}: {
    face: Face;
    loaded: LoadedFace;
    lineEm: number;
    metric: number;
}) {
    const { t } = useTranslation('rooms');
    const collide = leadingCollides(lineEm, loaded.metrics);
    const px = LEADING_PROOF_PX;
    const linePx = leadingLinePx(lineEm, px);
    const lines = t($ => $.spacing.stages.lines, { returnObjects: true });

    return (
        <div className="mx-auto w-full max-w-[36rem] px-2">
            <div
                className="relative"
                style={{
                    backgroundImage: `repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent ${linePx - 1}px,
            color-mix(in srgb, var(--color-ink) 22%, transparent) ${linePx - 1}px,
            color-mix(in srgb, var(--color-ink) 22%, transparent) ${linePx}px
          )`,
                }}
            >
                {lines.map(line => (
                    <p
                        key={line}
                        className="m-0"
                        style={{
                            fontFamily: face.cssFamily,
                            fontSize: px,
                            lineHeight: lineEm,
                            color: collide ? 'var(--color-proof-text)' : undefined,
                        }}
                    >
                        {line}
                    </p>
                ))}
            </div>
            <p className="mt-6 text-ui-meta text-(--color-ink-soft)">
                {t($ => $.spacing.stages.leading, {
                    size: px,
                    line: linePx.toFixed(1),
                    suffix:
                        (almostEqual(lineEm, metric) ? t($ => $.spacing.stages.metricSuffix) : '') +
                        (almostEqual(lineEm, 1.2) ? t($ => $.spacing.stages.cssSuffix) : '') +
                        (almostEqual(lineEm, 1) ? t($ => $.spacing.stages.tightSuffix) : ''),
                })}
            </p>
        </div>
    );
}
