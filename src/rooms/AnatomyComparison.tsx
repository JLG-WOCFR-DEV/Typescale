import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaceLoadError } from '../components/FaceLoadError';
import {
    ANATOMY_COMPARISON_STUDIES,
    type AnatomyComparisonScale,
    type AnatomyComparisonStudy,
    type AnatomyComparisonStudyId,
} from '../data/anatomy-comparisons';
import { ANATOMY_SOURCES } from '../data/anatomy';
import { FACES, type FaceId } from '../data/library';
import { anatomyFamilyLabel } from '../lib/anatomy-selection';
import { useFaceOutline, type FaceState, type LoadedFace } from '../lib/font-outline';
import type { anatomyComparisonsFr } from '../i18n/resources/fr/anatomy-comparisons';

type ComparisonCopy = typeof anatomyComparisonsFr;

function displayedFamily(faceId: FaceId, copy: ComparisonCopy, style?: 'italic'): string {
    const family = anatomyFamilyLabel(FACES.find(face => face.id === faceId)!);
    return style ? `${family} · ${copy.italic}` : family;
}

function studyLabel(copy: ComparisonCopy, study: AnatomyComparisonStudy): string {
    return copy.studies[study.id].label;
}

export function AnatomyComparison({
    study,
    onStudy,
}: {
    study: AnatomyComparisonStudy;
    onStudy: (id: AnatomyComparisonStudyId) => void;
}) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.anatomyComparisons, {
        returnObjects: true,
    }) as ComparisonCopy;
    const selectId = useId();
    const scaleId = useId();
    const [requestedScale, setRequestedScale] = useState<AnatomyComparisonScale | 'recommended'>(
        'recommended'
    );
    const scale = requestedScale === 'recommended' ? study.scale : requestedScale;
    const studyCopy = copy.studies[study.id];
    const leftOutline = useFaceOutline(
        `bundled:${study.leftFaceId}${study.leftStyle ? '-italic' : ''}`
    );
    const rightOutline = useFaceOutline(
        `bundled:${study.rightFaceId}${study.rightStyle ? '-italic' : ''}`
    );
    const factors =
        leftOutline.status === 'ready' && rightOutline.status === 'ready'
            ? comparisonFactors(leftOutline.face, rightOutline.face, study.char, scale)
            : null;
    const effectiveScale =
        leftOutline.status === 'ready' && rightOutline.status === 'ready'
            ? resolveComparisonScale(leftOutline.face, rightOutline.face, scale)
            : scale;

    return (
        <section
            className="border-t border-(--color-rule) px-4 py-8 sm:px-8"
            aria-labelledby="anatomy-comparison-title"
        >
            <div className="grid gap-6 xl:grid-cols-[minmax(16rem,0.7fr)_minmax(0,1.3fr)]">
                <div>
                    <p className="text-ui-caption tracking-[0.14em] text-(--color-proof-text) uppercase">
                        {copy.corpus
                            .replace('{{studies}}', String(ANATOMY_COMPARISON_STUDIES.length))
                            .replace(
                                '{{families}}',
                                String(
                                    new Set(
                                        ANATOMY_COMPARISON_STUDIES.flatMap(item => [
                                            item.leftFaceId,
                                            item.rightFaceId,
                                        ])
                                    ).size
                                )
                            )}
                    </p>
                    <h2
                        id="anatomy-comparison-title"
                        className="mt-2 text-ui-section tracking-[-0.02em]"
                    >
                        {copy.title}
                    </h2>
                    <p className="mt-3 max-w-[65ch] text-ui-lead leading-relaxed text-(--color-ink-soft)">
                        {copy.introduction}
                    </p>
                    <label
                        htmlFor={selectId}
                        className="mt-6 block text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase"
                    >
                        {copy.studyLabel}
                    </label>
                    <select
                        id={selectId}
                        value={study.id}
                        onChange={event => onStudy(event.target.value as AnatomyComparisonStudyId)}
                        className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent py-2 text-ui-input"
                    >
                        {ANATOMY_COMPARISON_STUDIES.map(item => (
                            <option key={item.id} value={item.id}>
                                {studyLabel(copy, item)} ·{' '}
                                {displayedFamily(item.leftFaceId, copy, item.leftStyle)} /{' '}
                                {displayedFamily(item.rightFaceId, copy, item.rightStyle)}
                            </option>
                        ))}
                    </select>
                    <label htmlFor={scaleId} className="mt-4 block text-ui-meta">
                        {copy.scaleLabel}
                    </label>
                    <select
                        id={scaleId}
                        value={requestedScale}
                        onChange={event =>
                            setRequestedScale(
                                event.target.value as AnatomyComparisonScale | 'recommended'
                            )
                        }
                        className="mt-1 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent py-2 text-ui-input"
                    >
                        <option value="recommended">
                            {copy.recommendedScale} · {copy.scales[study.scale]}
                        </option>
                        <option value="equalEm">{copy.scales.equalEm}</option>
                        <option value="equalXHeight">{copy.scales.equalXHeight}</option>
                        <option value="equalCapHeight">{copy.scales.equalCapHeight}</option>
                    </select>
                    {effectiveScale !== scale && (
                        <p
                            className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)"
                            role="status"
                        >
                            {copy.heightFallback}
                        </p>
                    )}
                    <div className="mt-5 border-l-2 border-(--color-proof) pl-4">
                        <h3 className="text-ui-caption font-medium tracking-[0.12em] text-(--color-proof-text) uppercase">
                            {copy.observation}
                        </h3>
                        <p className="mt-2 text-ui-lead leading-relaxed">{studyCopy.prompt}</p>
                    </div>
                    <div className="mt-5 text-ui-meta leading-relaxed">
                        <p className="text-(--color-ink-soft)">{copy.sources}</p>
                        <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                            {study.sourceIds.map(id => {
                                const source = ANATOMY_SOURCES[id];
                                return (
                                    <li key={id}>
                                        <a
                                            href={source.url}
                                            hrefLang={source.lang}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="underline underline-offset-4"
                                        >
                                            {source.label}
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                <div className="grid min-w-0 gap-3 md:grid-cols-2">
                    <ComparisonFace
                        faceId={study.leftFaceId}
                        style={study.leftStyle}
                        characters={study.char}
                        outline={leftOutline}
                        factor={factors?.[0]}
                        copy={copy}
                    />
                    <ComparisonFace
                        faceId={study.rightFaceId}
                        style={study.rightStyle}
                        characters={study.char}
                        outline={rightOutline}
                        factor={factors?.[1]}
                        copy={copy}
                    />
                </div>
            </div>
        </section>
    );
}

function ComparisonFace({
    faceId,
    style,
    characters,
    outline,
    factor,
    copy,
}: {
    faceId: FaceId;
    style?: 'italic';
    characters: string;
    outline: FaceState;
    factor: number | undefined;
    copy: ComparisonCopy;
}) {
    const family = displayedFamily(faceId, copy, style);

    return (
        <article className="flex min-h-[25rem] min-w-0 flex-col border border-(--color-rule) bg-(--color-paper-2)">
            <header className="border-b border-(--color-rule) px-4 py-3">
                <h3 className="text-ui-heading font-medium">{family}</h3>
                <p className="mt-1 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {style ? copy.bundledItalicFile : copy.bundledFile}
                </p>
            </header>
            <div className="flex min-h-72 flex-1 items-stretch justify-stretch p-3">
                {outline.status === 'loading' ? (
                    <p className="m-auto text-ui-control text-(--color-ink-soft)" role="status">
                        {copy.loading}
                    </p>
                ) : outline.status === 'error' ? (
                    <FaceLoadError
                        className="m-auto px-4"
                        message={copy.fileError}
                        onRetry={outline.retry}
                    />
                ) : !hasEveryGlyph(outline.face, characters) ? (
                    <p
                        className="m-auto max-w-xs text-ui-control leading-relaxed text-(--color-ink-soft)"
                        role="status"
                    >
                        {copy.missingGlyph
                            .replace('{{family}}', family)
                            .replace('{{characters}}', characters)}
                    </p>
                ) : factor === undefined ? (
                    <p className="m-auto text-ui-control text-(--color-ink-soft)" role="status">
                        {copy.loading}
                    </p>
                ) : (
                    <ComparisonOutline
                        face={outline.face}
                        characters={characters}
                        factor={factor}
                        label={copy.outlineLabel
                            .replace('{{characters}}', characters)
                            .replace('{{family}}', family)}
                    />
                )}
            </div>
        </article>
    );
}

function hasEveryGlyph(face: LoadedFace, characters: string): boolean {
    return [...characters].every(
        character => face.hasGlyph?.(character) ?? Boolean(face.glyph(character))
    );
}

function ComparisonOutline({
    face,
    characters,
    factor,
    label,
}: {
    face: LoadedFace;
    characters: string;
    factor: number;
    label: string;
}) {
    const run = face.layout(characters, { kern: false });
    const bounds = comparisonBounds(face, characters);
    const originX = (1200 - (bounds.maxX - bounds.minX) * factor) / 2 - bounds.minX * factor;
    const baselineY = 820;

    return (
        <svg
            viewBox="0 0 1200 1100"
            role="img"
            aria-label={label}
            className="h-full min-h-72 w-full"
            preserveAspectRatio="xMidYMid meet"
        >
            <line
                x1="32"
                x2="1168"
                y1={baselineY}
                y2={baselineY}
                stroke="var(--color-rule)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
            />
            {run.glyphs.map((glyph, index) =>
                glyph.outline ? (
                    <path
                        key={`${glyph.char}-${index}`}
                        d={glyph.outline.d}
                        fill="var(--color-ink)"
                        fillRule="nonzero"
                        transform={`matrix(${factor} 0 0 ${-factor} ${originX + glyph.x * factor} ${baselineY})`}
                    />
                ) : null
            )}
        </svg>
    );
}

export function comparisonScale(face: LoadedFace, scale: AnatomyComparisonScale): number {
    if (scale === 'equalXHeight' && face.metrics.xHeight > 0) {
        return 420 / face.metrics.xHeight;
    }
    if (scale === 'equalCapHeight' && face.metrics.capHeight > 0) {
        return 660 / face.metrics.capHeight;
    }
    return 760 / face.metrics.unitsPerEm;
}

export function comparisonFactors(
    left: LoadedFace,
    right: LoadedFace,
    characters: string,
    scale: AnatomyComparisonScale
): readonly [number, number] {
    const effectiveScale = resolveComparisonScale(left, right, scale);
    const leftFactor = comparisonScale(left, effectiveScale);
    const rightFactor = comparisonScale(right, effectiveScale);
    const bounds = [comparisonBounds(left, characters), comparisonBounds(right, characters)];
    const factors = [leftFactor, rightFactor];
    const sharedFit = Math.min(
        1,
        ...bounds.flatMap((box, index) => [
            1080 / Math.max(1, (box.maxX - box.minX) * factors[index]),
            780 / Math.max(1, box.maxY * factors[index]),
            240 / Math.max(1, -box.minY * factors[index]),
        ])
    );
    return [leftFactor * sharedFit, rightFactor * sharedFit];
}

export function resolveComparisonScale(
    left: LoadedFace,
    right: LoadedFace,
    requested: AnatomyComparisonScale
): AnatomyComparisonScale {
    if (requested === 'equalXHeight' && (left.metrics.xHeight <= 0 || right.metrics.xHeight <= 0)) {
        return 'equalEm';
    }
    if (
        requested === 'equalCapHeight' &&
        (left.metrics.capHeight <= 0 || right.metrics.capHeight <= 0)
    ) {
        return 'equalEm';
    }
    return requested;
}

function comparisonBounds(face: LoadedFace, characters: string) {
    const run = face.layout(characters, { kern: false });
    const visible = run.glyphs.filter(item => item.outline);
    return {
        minX: Math.min(0, ...visible.map(item => item.x + item.outline!.bbox.minX)),
        maxX: Math.max(run.width, ...visible.map(item => item.x + item.outline!.bbox.maxX)),
        minY: Math.min(0, ...visible.map(item => item.outline!.bbox.minY)),
        maxY: Math.max(0, ...visible.map(item => item.outline!.bbox.maxY)),
    };
}
