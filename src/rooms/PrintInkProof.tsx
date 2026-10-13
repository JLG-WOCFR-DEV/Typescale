import { useId } from 'react';
import type { Face } from '../data/library';
import { halftoneRadius, inkPlates, type PrintOptions } from '../data/printmaking';
import type { PrintmakingCopy } from '../lib/use-printmaking';

export function PrintInkProof({
    face,
    options,
    separation,
    copy,
}: {
    face: Face;
    options: PrintOptions;
    separation: string;
    copy: PrintmakingCopy;
}) {
    const id = useId();
    const maskId = `${id}-reserve`;
    const title = (
        <text x="16" y="69" fontSize="28" fontFamily={face.cssFamily}>
            {copy.sample}
        </text>
    );
    const plates = inkPlates(options.mode);
    const showBase = options.pass !== 'reprint';
    const showAdded = options.pass !== 'base' && (separation === 'all' || separation === 'reprint');
    return (
        <svg
            className="printmaking-proof"
            viewBox="0 0 148 110"
            role="img"
            aria-label={copy.canvas}
        >
            <defs>
                <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="148" height="110">
                    <rect width="148" height="110" fill="white" />
                    <g fill="black">{title}</g>
                </mask>
            </defs>
            <rect width="148" height="110" fill="white" />
            {showBase &&
                plates
                    .filter(plate => separation === 'all' || separation === plate.id)
                    .map(plate => (
                        <g
                            key={plate.id}
                            data-ink={plate.id}
                            style={{ mixBlendMode: 'multiply' }}
                            fill={plate.color}
                            transform={`translate(${plate.background > 0 || plate.id === 'k' ? 0 : options.shift} 0)`}
                        >
                            {plate.background > 0 && (
                                <rect
                                    x="10"
                                    y="36"
                                    width="128"
                                    height="38"
                                    fillOpacity={options.tone / 100}
                                    mask={options.overprint ? undefined : `url(#${maskId})`}
                                />
                            )}
                            {plate.figure > 0 && (
                                <rect
                                    x="101"
                                    y="54"
                                    width="30"
                                    height="24"
                                    fillOpacity={plate.figure}
                                />
                            )}
                            {plate.title > 0 && (
                                <g data-ink-title="true" fillOpacity={plate.title}>
                                    {title}
                                </g>
                            )}
                            {plate.body && (
                                <g fontFamily={face.cssFamily}>
                                    <text x="10" y="23" fontSize="6">
                                        {copy.sample} · Aa Bb 012345
                                    </text>
                                    <text x="10" y="84" fontSize="3.8">
                                        nnnn nonon · HHOHO · 0123456789
                                    </text>
                                </g>
                            )}
                        </g>
                    ))}
            {showAdded && options.reprintText.trim() && (
                <g data-pass="reprint" transform={`translate(${options.shift} 0)`}>
                    <foreignObject x="10" y="91" width="126" height="17">
                        <div className="printmaking-added" style={{ fontFamily: face.cssFamily }}>
                            {options.reprintText}
                        </div>
                    </foreignObject>
                </g>
            )}
        </svg>
    );
}

export function PrintHalftone({ options, copy }: { options: PrintOptions; copy: PrintmakingCopy }) {
    const patternId = useId();
    const pitch = options.pitch;
    return (
        <figure className="printmaking-halftone">
            <div>
                <p>{copy.tint}</p>
                <svg viewBox="0 0 240 72" role="img" aria-label={`${copy.tint} · ${options.tone}%`}>
                    <rect width="240" height="72" fill="white" />
                    <rect width="240" height="72" fill="black" fillOpacity={options.tone / 100} />
                </svg>
            </div>
            <div>
                <p>{copy.dots}</p>
                <svg viewBox="0 0 240 72" role="img" aria-label={`${copy.dots} · ${options.tone}%`}>
                    <defs>
                        <pattern
                            id={patternId}
                            width={pitch}
                            height={pitch}
                            patternUnits="userSpaceOnUse"
                        >
                            <circle
                                cx={pitch / 2}
                                cy={pitch / 2}
                                r={halftoneRadius(options.tone, pitch)}
                                fill="black"
                            />
                        </pattern>
                    </defs>
                    <rect width="240" height="72" fill="white" />
                    <rect width="240" height="72" fill={`url(#${patternId})`} />
                </svg>
            </div>
        </figure>
    );
}
