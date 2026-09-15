import type {
    AnatomyAnnotationPrimitive,
    AnatomyAnnotationResult,
} from '../data/anatomy-annotations';

type Props = Readonly<{
    result: AnatomyAnnotationResult;
    label: string;
    description?: string;
    color?: string;
    fillOpacity?: number;
    className?: string;
}>;

/** Renders only resolved, fingerprint-verified annotation primitives. */
export function AnatomyAnnotationLayer({
    result,
    label,
    description,
    color = 'var(--color-proof)',
    fillOpacity = 0.42,
    className,
}: Props) {
    if (result.status !== 'ready') return null;
    return (
        <g
            role="group"
            aria-label={label}
            className={className}
            data-anatomy-annotation={result.key}
        >
            <title>{label}</title>
            <desc>{description ?? result.example.description}</desc>
            {result.primitives.map(primitive => (
                <AnnotationPrimitive
                    key={primitive.id}
                    primitive={primitive}
                    color={color}
                    fillOpacity={fillOpacity}
                />
            ))}
        </g>
    );
}

function AnnotationPrimitive({
    primitive,
    color,
    fillOpacity,
}: Readonly<{
    primitive: AnatomyAnnotationPrimitive;
    color: string;
    fillOpacity: number;
}>) {
    if (primitive.kind === 'shape') {
        return (
            <path
                data-anatomy-primitive="shape"
                data-anatomy-part={primitive.id}
                d={primitive.d}
                fill={color}
                fillOpacity={fillOpacity}
                fillRule={primitive.fillRule}
            />
        );
    }
    if (primitive.kind === 'segment') {
        return (
            <path
                data-anatomy-primitive="segment"
                data-anatomy-part={primitive.id}
                d={primitive.d}
                fill="none"
                stroke={color}
                strokeOpacity={0.82}
                strokeWidth={primitive.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        );
    }
    if (primitive.kind === 'guide') {
        return (
            <line
                data-anatomy-primitive="guide"
                data-anatomy-part={primitive.id}
                data-value={primitive.value}
                x1={primitive.x1}
                x2={primitive.x2}
                y1={primitive.y}
                y2={primitive.y}
                stroke={color}
                strokeWidth={2}
                strokeDasharray="12 8"
            />
        );
    }
    if (primitive.kind === 'measure') {
        return (
            <g
                data-anatomy-primitive="measure"
                data-anatomy-part={primitive.id}
                data-value={primitive.value}
            >
                <line
                    x1={primitive.from.x}
                    x2={primitive.to.x}
                    y1={primitive.from.y}
                    y2={primitive.to.y}
                    stroke={color}
                    strokeWidth={2}
                />
                <line
                    x1={primitive.from.x - 9}
                    x2={primitive.from.x + 9}
                    y1={primitive.from.y}
                    y2={primitive.from.y}
                    stroke={color}
                    strokeWidth={2}
                />
                <line
                    x1={primitive.to.x - 9}
                    x2={primitive.to.x + 9}
                    y1={primitive.to.y}
                    y2={primitive.to.y}
                    stroke={color}
                    strokeWidth={2}
                />
            </g>
        );
    }
    const x = Math.min(primitive.x1, primitive.x2);
    const y = Math.min(primitive.y1, primitive.y2);
    const width = Math.abs(primitive.x2 - primitive.x1);
    const height = Math.abs(primitive.y2 - primitive.y1);
    return (
        <rect
            data-anatomy-primitive="space"
            data-anatomy-part={primitive.id}
            data-side={primitive.side}
            data-value={primitive.value}
            data-negative={primitive.negative ? 'true' : 'false'}
            x={x}
            y={y}
            width={width}
            height={height}
            fill={color}
            fillOpacity={primitive.negative ? fillOpacity * 0.28 : fillOpacity * 0.55}
            stroke={primitive.negative ? color : 'none'}
            strokeWidth={primitive.negative ? 2 : 0}
            strokeDasharray={primitive.negative ? '10 8' : undefined}
        />
    );
}
