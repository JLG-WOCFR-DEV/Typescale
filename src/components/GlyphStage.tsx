import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';

type Props = {
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
    pad?: number;
    children?: ReactNode;
    overlays?: ReactNode;
    className?: string;
};

export function GlyphStage({ glyph, metrics, pad = 90, children, overlays, className }: Props) {
    const { t } = useTranslation('common');
    const left = Math.min(0, glyph.bbox.minX) - pad;
    const right = Math.max(glyph.advanceWidth, glyph.bbox.maxX) + pad + 120;
    const top = Math.max(glyph.bbox.maxY, metrics.capHeight) + pad * 0.45;
    const bottom = Math.min(glyph.bbox.minY, metrics.descent, 0) - pad * 0.35;
    const vb = `${left} ${-top} ${right - left} ${top - bottom}`;

    return (
        <svg
            viewBox={vb}
            className={className}
            overflow="visible"
            role="img"
            aria-label={t($ => $.glyph.accessibleName, { char: glyph.char })}
        >
            {children}
            <g transform="scale(1,-1)">{overlays}</g>
        </svg>
    );
}

export function MetricLines({
    glyph,
    metrics,
    active,
}: {
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
    active?: string | null;
}) {
    const { t } = useTranslation('common');
    const x1 = Math.min(0, glyph.bbox.minX) - 40;
    const x2 = Math.max(glyph.advanceWidth, glyph.bbox.maxX) + 40;
    const lines = [
        { id: 'ascender', y: -metrics.ascent, label: t($ => $.glyph.metrics.ascender) },
        { id: 'capheight', y: -metrics.capHeight, label: t($ => $.glyph.metrics.capHeight) },
        { id: 'xheight', y: -metrics.xHeight, label: t($ => $.glyph.metrics.xHeight) },
        { id: 'baseline', y: 0, label: t($ => $.glyph.metrics.baseline) },
        { id: 'descender', y: -metrics.descent, label: t($ => $.glyph.metrics.descender) },
    ];
    return (
        <g>
            {lines.map(ln => {
                const on = active === ln.id;
                return (
                    <g key={ln.id}>
                        <line
                            x1={x1}
                            x2={x2}
                            y1={ln.y}
                            y2={ln.y}
                            stroke={on ? 'var(--color-proof)' : 'currentColor'}
                            strokeWidth={on ? 3 : ln.id === 'baseline' ? 2 : 1}
                            opacity={on ? 1 : ln.id === 'baseline' ? 0.45 : 0.22}
                        />
                        <text
                            x={x2 + 8}
                            y={ln.y}
                            fill={on ? 'var(--color-proof)' : 'currentColor'}
                            fontSize={36}
                            fontFamily="IBM Plex Sans, sans-serif"
                            dominantBaseline="middle"
                            opacity={on ? 1 : 0.55}
                        >
                            {ln.label}
                        </text>
                    </g>
                );
            })}
        </g>
    );
}
