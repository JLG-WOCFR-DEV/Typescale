import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnatomyAnnotationLayer } from '../components/AnatomyAnnotationLayer';
import { AnatomyViewport } from '../components/AnatomyViewport';
import {
    ANATOMY_CHAPTERS,
    ANATOMY_MODES,
    ANATOMY_SOURCES,
    ANATOMY_TERMS,
    type AnatomyExample,
    type AnatomyExampleId,
    type AnatomyModeId,
    type AnatomyTerm,
    type AnatomyTermId,
} from '../data/anatomy';
import { resolveAnatomyAnnotation } from '../data/anatomy-annotations';
import { FACES, type Face, type FaceId } from '../data/library';
import {
    anatomyFamilyLabel,
    exploreFaceIds,
    formatAnatomyMetric,
    studyExamplesFor,
} from '../lib/anatomy-selection';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { referenceFace } from '../lib/reference-fonts';

export type AnatomyTermCopy = {
    title: string;
    gloss: string;
    definition: string;
    examples: string;
    exampleNotes: Record<AnatomyExampleId, string>;
};

export function AnatomyModeSwitch({
    mode,
    groupId,
    onMode,
}: {
    mode: AnatomyModeId;
    groupId: string;
    onMode: (mode: AnatomyModeId) => void;
}) {
    const { t } = useTranslation('rooms');
    return (
        <fieldset className="min-w-0">
            <legend className="sr-only">{t($ => $.anatomy.modeNavigation)}</legend>
            <div className="flex gap-1 border border-(--color-rule) p-1">
                {ANATOMY_MODES.map(item => {
                    const copy = t($ => $.anatomy.modes[item.id], {
                        returnObjects: true,
                    }) as { label: string; description: string };
                    return (
                        <label
                            key={item.id}
                            className="min-w-0 cursor-pointer"
                            aria-label={copy.label}
                        >
                            <input
                                className="peer sr-only"
                                type="radio"
                                name={groupId}
                                value={item.id}
                                checked={mode === item.id}
                                onChange={() => onMode(item.id)}
                            />
                            <span
                                className={`block min-h-11 px-4 py-2 text-ui-control leading-tight peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-proof) ${
                                    mode === item.id
                                        ? 'bg-(--color-ink) text-(--color-paper)'
                                        : 'text-(--color-ink-soft) hover:bg-(--color-paper-2) hover:text-(--color-ink)'
                                }`}
                            >
                                <strong className="font-medium">{copy.label}</strong>
                                <span
                                    className={`mt-0.5 hidden max-w-48 text-ui-caption xl:block ${
                                        mode === item.id
                                            ? 'text-(--color-paper-soft)'
                                            : 'text-(--color-ink-muted)'
                                    }`}
                                >
                                    {copy.description}
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

export function TermSummary({
    active,
    activeCopy,
    glossLang,
    current,
    total,
    mode,
    previous,
    next,
    onTerm,
}: {
    active: AnatomyTerm;
    activeCopy: AnatomyTermCopy;
    glossLang: string;
    current: number;
    total: number;
    mode: AnatomyModeId;
    previous: AnatomyTermId | null;
    next: AnatomyTermId | null;
    onTerm: (term: AnatomyTermId) => void;
}) {
    const { t } = useTranslation('rooms');
    const chapter = t($ => $.anatomy.chapters[active.chapterId], {
        returnObjects: true,
    }) as { label: string; description: string };
    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-ui-caption tracking-[0.12em] text-(--color-proof-text) uppercase">
                    {chapter.label}
                </p>
                {mode === 'learn' && (
                    <p className="text-ui-caption text-(--color-ink-soft) tabular">
                        {t($ => $.anatomy.progress, { current, total })}
                    </p>
                )}
            </div>
            <h2 className="mt-2 text-[clamp(1.45rem,3vw,1.8rem)] leading-tight tracking-[-0.02em]">
                {activeCopy.title}
                <span
                    lang={glossLang}
                    className="ml-2 text-ui-control font-normal tracking-normal text-(--color-gloss)"
                >
                    ({activeCopy.gloss})
                </span>
            </h2>
            <p className="mt-2 max-w-[65ch] text-ui-lead leading-relaxed text-(--color-ink-soft)">
                {activeCopy.definition}
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-ui-caption leading-relaxed">
                <p className="text-(--color-ink-soft)">{t($ => $.anatomy.examples.sources)}</p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                    {active.sources.map(id => {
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
            {mode === 'learn' && (
                <div className="mt-3 flex items-center justify-between border-t border-(--color-rule) pt-2">
                    <button
                        type="button"
                        disabled={!previous}
                        onClick={() => previous && onTerm(previous)}
                        className="min-h-11 px-2 text-ui-meta underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-(--color-ink-muted) disabled:no-underline"
                    >
                        ← {t($ => $.anatomy.previousTerm)}
                    </button>
                    <button
                        type="button"
                        disabled={!next}
                        onClick={() => next && onTerm(next)}
                        className="min-h-11 px-2 text-ui-meta underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-(--color-ink-muted) disabled:no-underline"
                    >
                        {t($ => $.anatomy.nextTerm)} →
                    </button>
                </div>
            )}
        </div>
    );
}

export function StudyExamples({
    active,
    activeCopy,
    selected,
    onSelect,
}: {
    active: AnatomyTerm;
    activeCopy: AnatomyTermCopy;
    selected: AnatomyExample;
    onSelect: (example: AnatomyExample) => void;
}) {
    const { t } = useTranslation('rooms');
    const groupId = useId();
    const studyExamples = studyExamplesFor(active);
    const hasReferences = studyExamples.some(
        example => referenceFace(FACES.find(item => item.id === example.faceId)!).reference?.length
    );
    return (
        <fieldset className="min-w-0 shrink-0 px-4 pt-4 sm:px-8">
            <legend className="text-ui-meta text-(--color-ink-soft)">
                {t($ => $.anatomy.examples.chooseStudy)}
            </legend>
            {hasReferences && (
                <p className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.anatomy.examples.verifiedFiles)}
                </p>
            )}
            <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-2">
                {studyExamples.map(example => {
                    const exampleFace = FACES.find(item => item.id === example.faceId)!;
                    const role = t($ => $.anatomy.exampleRoles[example.role], {
                        returnObjects: true,
                    }) as { label: string };
                    const roleLabel =
                        example.role === 'variant'
                            ? `${role.label} ${example.id === 'variantA' ? 1 : 2}`
                            : role.label;
                    const on = selected.id === example.id;
                    return (
                        <label
                            key={example.id}
                            className="min-w-0 cursor-pointer"
                            aria-label={roleLabel}
                        >
                            <input
                                className="peer sr-only"
                                type="radio"
                                name={groupId}
                                value={example.id}
                                checked={on}
                                onChange={() => onSelect(example)}
                            />
                            <span
                                className={`flex h-full min-h-24 flex-col gap-2 border px-3 py-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-proof) ${
                                    on
                                        ? 'border-(--color-ink) bg-(--color-paper-2)'
                                        : 'border-(--color-rule) hover:border-(--color-ink-soft)'
                                }`}
                            >
                                <span
                                    className="text-center text-ui-display leading-none"
                                    style={{ fontFamily: exampleFace.cssFamily }}
                                    aria-hidden="true"
                                >
                                    {example.char}
                                </span>
                                <strong className="text-ui-caption font-medium tracking-[0.08em] text-(--color-proof-text) uppercase">
                                    {roleLabel}
                                </strong>
                                <span className="text-ui-meta leading-tight">
                                    {anatomyFamilyLabel(exampleFace)}
                                </span>
                                <span className="text-ui-control leading-relaxed text-(--color-ink-soft)">
                                    {activeCopy.exampleNotes[example.explanationKey]}
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

export function ExploreControls({
    face,
    active,
    activeCopy,
    char,
    faceId,
    onChar,
    onFace,
}: {
    face: Face;
    active: AnatomyTerm;
    activeCopy: AnatomyTermCopy;
    char: string;
    faceId: FaceId;
    onChar: (char: string) => void;
    onFace: (faceId: FaceId) => void;
}) {
    const { t } = useTranslation('rooms');
    const glyphGroup = useId();
    const faceGroup = useId();
    const candidateIds = exploreFaceIds(face.id, active);
    const candidateFaces = candidateIds
        .map(id => FACES.find(item => item.id === id))
        .filter((item): item is Face => Boolean(item))
        .map(item => referenceFace(item));
    const currentFace = referenceFace(FACES.find(item => item.id === faceId) ?? face);

    return (
        <div className="shrink-0 px-4 pt-4 sm:px-8">
            <div className="grid gap-4 xl:grid-cols-[auto_1fr]">
                <fieldset>
                    <legend className="text-ui-meta text-(--color-ink-soft)">
                        {t($ => $.anatomy.examples.glyphs)}
                    </legend>
                    <div className="mt-1 flex flex-wrap gap-1">
                        {active.glyphs.split(/\s+/).map(item => (
                            <label key={item} className="cursor-pointer">
                                <input
                                    className="peer sr-only"
                                    type="radio"
                                    name={glyphGroup}
                                    checked={char === item}
                                    onChange={() => onChar(item)}
                                />
                                <span
                                    className={`flex min-h-11 min-w-11 items-center justify-center px-2 text-ui-glyph-md leading-none peer-focus-visible:outline-2 peer-focus-visible:outline-(--color-proof) ${
                                        char === item
                                            ? 'bg-(--color-ink) text-(--color-paper)'
                                            : 'text-(--color-ink-soft) hover:bg-(--color-paper-2)'
                                    }`}
                                    style={{ fontFamily: currentFace.cssFamily }}
                                >
                                    {item}
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <fieldset>
                    <legend className="text-ui-meta text-(--color-ink-soft)">
                        {t($ => $.anatomy.examples.compare)}
                    </legend>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {candidateFaces.map(item => (
                            <label
                                key={item.id}
                                className="cursor-pointer"
                                aria-label={
                                    item.id === face.id
                                        ? `${anatomyFamilyLabel(item)} · ${t($ => $.anatomy.examples.projectFace)}`
                                        : anatomyFamilyLabel(item)
                                }
                            >
                                <input
                                    className="peer sr-only"
                                    type="radio"
                                    name={faceGroup}
                                    checked={faceId === item.id}
                                    onChange={() => onFace(item.id)}
                                />
                                <span
                                    className={`flex min-h-11 items-center gap-2 border-b-2 px-2 py-1 peer-focus-visible:outline-2 peer-focus-visible:outline-(--color-proof) ${
                                        faceId === item.id
                                            ? 'border-(--color-ink)'
                                            : 'border-transparent hover:bg-(--color-paper-2)'
                                    }`}
                                >
                                    <span
                                        className="text-ui-glyph-sm leading-none"
                                        style={{ fontFamily: item.cssFamily }}
                                        aria-hidden="true"
                                    >
                                        {char}
                                    </span>
                                    <span className="max-w-28 text-ui-caption leading-snug">
                                        {item.id === face.id
                                            ? `${anatomyFamilyLabel(item)} · ${t($ => $.anatomy.examples.projectFace)}`
                                            : anatomyFamilyLabel(item)}
                                    </span>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            </div>
            <p className="mt-3 max-w-[65ch] text-ui-lead leading-relaxed text-(--color-ink-soft)">
                {activeCopy.examples}
            </p>
        </div>
    );
}

export function AnnotationStatus({ ready, family }: { ready: boolean; family: string }) {
    const { t } = useTranslation('rooms');
    return (
        <p
            className={`flex min-h-6 items-center gap-2 px-1 text-ui-meta ${ready ? 'text-(--color-proof-text)' : 'text-(--color-ink-soft)'}`}
            role="status"
            data-annotation-status={ready ? 'ready' : 'unavailable'}
        >
            <span
                className={`inline-block size-2 rounded-full ${ready ? 'bg-(--color-proof)' : 'border border-(--color-ink-soft)'}`}
                aria-hidden="true"
            />
            {ready
                ? t($ => $.anatomy.annotation.exact, { family })
                : t($ => $.anatomy.annotation.unavailable, { family })}
        </p>
    );
}

export function TermNavigation({
    term,
    glossLang,
    onTerm,
}: {
    term: AnatomyTermId;
    glossLang: string;
    onTerm: (term: AnatomyTermId) => void;
}) {
    const { t } = useTranslation('rooms');
    const groupId = useId();
    const navRef = useRef<HTMLElement>(null);
    const activeRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        const nav = navRef.current;
        const item = activeRef.current?.closest('label');
        if (!nav || !(item instanceof HTMLElement)) return;
        const top = item.offsetTop;
        const bottom = top + item.offsetHeight;
        if (top < nav.scrollTop) nav.scrollTop = top;
        else if (bottom > nav.scrollTop + nav.clientHeight) {
            nav.scrollTop = bottom - nav.clientHeight;
        }
    }, [term]);
    return (
        <nav ref={navRef} className="py-3" aria-label={t($ => $.anatomy.termNavigation)}>
            {ANATOMY_CHAPTERS.map(chapter => {
                const copy = t($ => $.anatomy.chapters[chapter.id], {
                    returnObjects: true,
                }) as { label: string; description: string };
                return (
                    <fieldset key={chapter.id} className="mb-4">
                        <legend className="px-4 py-2 text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase sm:px-8">
                            {copy.label}
                        </legend>
                        {chapter.termIds.map(termId => {
                            const item = ANATOMY_TERMS.find(candidate => candidate.id === termId)!;
                            const localized = t($ => $.anatomy.terms[item.id], {
                                returnObjects: true,
                            }) as AnatomyTermCopy;
                            const on = item.id === term;
                            return (
                                <label
                                    key={item.id}
                                    className="block cursor-pointer"
                                    aria-label={`${localized.title} ${localized.gloss}`}
                                >
                                    <input
                                        className="peer sr-only"
                                        type="radio"
                                        name={groupId}
                                        checked={on}
                                        ref={on ? activeRef : undefined}
                                        onChange={() => onTerm(item.id)}
                                    />
                                    <span
                                        className={`flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-(--color-proof) sm:px-8 ${
                                            on
                                                ? 'bg-(--color-ink) text-(--color-paper)'
                                                : 'text-(--color-ink-soft) hover:bg-(--color-paper-2) hover:text-(--color-ink)'
                                        }`}
                                    >
                                        <span className="text-ui-control">{localized.title}</span>
                                        <span
                                            lang={glossLang}
                                            className={`text-ui-meta ${on ? 'text-(--color-gloss-inverted)' : 'text-(--color-gloss)'}`}
                                        >
                                            ({localized.gloss})
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </fieldset>
                );
            })}
        </nav>
    );
}

export function GlyphCanvas({
    glyph,
    metrics,
    term,
    annotation,
    label,
    description,
    showAllGuides,
}: {
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
    term: AnatomyTermId;
    annotation: ReturnType<typeof resolveAnatomyAnnotation>;
    label: string;
    description: string;
    showAllGuides: boolean;
}) {
    return (
        <AnatomyViewport
            glyph={glyph}
            metrics={metrics}
            term={term}
            description={`${label}. ${description}`}
            showAllGuides={showAllGuides}
        >
            <path
                d={glyph.d}
                fill="var(--color-ink)"
                fillOpacity={0.18}
                fillRule="nonzero"
                stroke="var(--color-ink)"
                strokeWidth={14}
            />
            <AnatomyAnnotationLayer result={annotation} label={label} description={description} />
        </AnatomyViewport>
    );
}

export function MetricsTable({ glyph, metrics }: { glyph: GlyphOutline; metrics: OutlineMetrics }) {
    const { t } = useTranslation('rooms');
    return (
        <dl className="grid shrink-0 grid-cols-2 gap-x-8 gap-y-2 border-t border-(--color-rule) px-4 py-4 text-ui-meta sm:grid-cols-4 sm:px-8">
            <Metric label="UPM" value={metrics.unitsPerEm} />
            <Metric label={t($ => $.anatomy.metrics.advance)} value={glyph.advanceWidth} />
            <Metric
                label={t($ => $.anatomy.metrics.leftBearing)}
                value={glyph.leftBearing}
                signed
            />
            <Metric
                label={t($ => $.anatomy.metrics.rightBearing)}
                value={glyph.rightBearing}
                signed
            />
            <Metric label="hhea asc." value={metrics.ascent} />
            <Metric label="hhea desc." value={metrics.descent} />
            <Metric label={metrics.capFromOs2 ? 'OS/2 cap' : 'H bbox'} value={metrics.capHeight} />
            <Metric label={metrics.xFromOs2 ? 'OS/2 x' : 'x bbox'} value={metrics.xHeight} />
        </dl>
    );
}

function Metric({
    label,
    value,
    signed = false,
}: {
    label: string;
    value: number;
    signed?: boolean;
}) {
    const displayed = formatAnatomyMetric(value, signed);
    return (
        <div className="flex items-baseline justify-between gap-2">
            <dt className="text-(--color-ink-soft)">{label}</dt>
            <dd className="tabular text-(--color-ink)">{displayed}</dd>
        </div>
    );
}
