import { ShapingPractice } from './ShapingPractice';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SubstituteBanner } from '../components/SubstituteBanner';
import type { Face } from '../data/library';
import { SHAPING_TRACES } from '../data/shaping-traces';
import type { ShapingTraceCase, ShapingTraceFont } from '../data/shaping-traces.types';
import { analyzeText, codePointsOf, type TextCodePoint } from '../lib/text-pipeline';
import { EncodingJourney } from './EncodingJourney';

const SHAPING_SAMPLES = [
    { id: 'nfc', text: 'café cafe\u0301' },
    { id: 'ligature', text: 'office' },
    { id: 'arabic', text: 'العربية' },
    { id: 'devanagari', text: 'नमस्ते' },
    { id: 'bidi', text: 'abc العربية 123' },
    { id: 'emoji', text: 'A 👩‍🔬 famille 👨‍👩‍👧‍👦' },
] as const;

export function ShapingRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [text, setText] = useState<string>(SHAPING_SAMPLES[0].text);
    const locale = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'fr';
    const pipeline = useMemo(() => analyzeText(text, locale), [locale, text]);
    const trace = SHAPING_TRACES.cases.find(candidate => candidate.text === pipeline.input);
    const traceFont = trace
        ? SHAPING_TRACES.fonts.find(font => font.id === trace.fontId)
        : undefined;

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
                <section className="min-w-0 px-5 py-8 md:px-8" aria-labelledby="shaping-room-title">
                    <header className="flex items-baseline justify-between gap-5">
                        <div>
                            <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                                {t($ => $.shaping.roomLabel)}
                            </p>
                            <h1
                                id="shaping-room-title"
                                className="mt-2 max-w-[20ch] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] tracking-[-0.03em]"
                            >
                                {t($ => $.shaping.title)}
                            </h1>
                        </div>
                    </header>
                    <ShapingPractice en={locale === 'en'} />

                    <section className="mt-8" aria-labelledby="shaping-input-title">
                        <h2 id="shaping-input-title" className="text-ui-section font-medium">
                            {t($ => $.shaping.inputTitle)}
                        </h2>
                        <label htmlFor="shaping-text" className="mt-4 block text-ui-control">
                            {t($ => $.shaping.inputLabel)}
                        </label>
                        <textarea
                            id="shaping-text"
                            value={text}
                            rows={3}
                            aria-describedby="shaping-text-help"
                            onChange={event =>
                                setText(Array.from(event.target.value).slice(0, 120).join(''))
                            }
                            className="mt-2 min-h-28 w-full resize-y border border-(--color-rule) bg-transparent p-4 text-ui-input leading-relaxed outline-none focus-visible:border-(--color-ink) md:text-ui-body"
                        />
                        <p
                            id="shaping-text-help"
                            className="mt-2 text-ui-meta text-(--color-ink-soft)"
                        >
                            {t($ => $.shaping.inputHelp)}
                        </p>
                        <div
                            className="mt-4 flex flex-wrap gap-2"
                            role="group"
                            aria-label={t($ => $.shaping.samplesLabel)}
                        >
                            {SHAPING_SAMPLES.map(sample => (
                                <button
                                    key={sample.id}
                                    type="button"
                                    aria-pressed={text === sample.text}
                                    onClick={() => setText(sample.text)}
                                    className="min-h-11 border border-(--color-rule) px-3 text-ui-control aria-pressed:border-(--color-ink) aria-pressed:bg-(--color-ink) aria-pressed:text-(--color-paper)"
                                >
                                    {t($ => $.shaping.samples[sample.id])}
                                </button>
                            ))}
                        </div>
                        <p className="sr-only" role="status" aria-live="polite">
                            {t($ => $.shaping.status, {
                                codePoints: pipeline.codePoints.length,
                                graphemes: pipeline.graphemes.length,
                                runs: pipeline.runs.length,
                            })}
                        </p>
                    </section>

                    <ol className="mt-10 space-y-4">
                        <PipelineStep number="1" title={t($ => $.shaping.steps.codePoints.title)}>
                            <p className="text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.steps.codePoints.note)}
                            </p>
                            <CodePointList
                                points={pipeline.codePoints}
                                empty={t($ => $.shaping.empty)}
                            />
                        </PipelineStep>

                        <PipelineStep
                            number="2"
                            title={t($ => $.shaping.steps.normalization.title)}
                        >
                            <p className="text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.steps.normalization.note)}
                            </p>
                            <div className="mt-4 grid gap-3 md:grid-cols-2">
                                <NormalizationCard label="NFC" text={pipeline.nfc} />
                                <NormalizationCard label="NFD" text={pipeline.nfd} />
                            </div>
                        </PipelineStep>

                        <PipelineStep number="3" title={t($ => $.shaping.steps.graphemes.title)}>
                            <p className="text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.steps.graphemes.note)}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {pipeline.graphemes.length ? (
                                    pipeline.graphemes.map((grapheme, index) => (
                                        <div
                                            key={`${grapheme.segment}-${index}`}
                                            className="min-w-16 border border-(--color-rule) px-3 py-2 text-center"
                                        >
                                            <bdi className="block text-ui-section">
                                                {grapheme.segment}
                                            </bdi>
                                            <span className="mt-1 block font-[ui-monospace,monospace] text-ui-micro text-(--color-ink-soft)">
                                                {grapheme.codePoints
                                                    .map(point => point.hex)
                                                    .join(' + ')}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-ui-meta text-(--color-ink-soft)">
                                        {t($ => $.shaping.empty)}
                                    </p>
                                )}
                            </div>
                        </PipelineStep>

                        <PipelineStep number="4" title={t($ => $.shaping.steps.runs.title)}>
                            <p className="text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.steps.runs.note)}
                            </p>
                            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                {pipeline.runs.length ? (
                                    pipeline.runs.map((run, index) => (
                                        <div
                                            key={`${run.script}-${index}`}
                                            className="border border-(--color-rule) p-3"
                                        >
                                            <bdi
                                                dir={run.direction}
                                                className="block text-ui-section"
                                            >
                                                {run.text
                                                    .replaceAll(' ', '␠')
                                                    .replaceAll('\n', '↵')}
                                            </bdi>
                                            <p className="mt-2 text-ui-meta text-(--color-ink-soft)">
                                                {t($ => $.shaping.scripts[run.script])} ·{' '}
                                                <span className="font-[ui-monospace,monospace] uppercase">
                                                    {run.direction}
                                                </span>
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-ui-meta text-(--color-ink-soft)">
                                        {t($ => $.shaping.empty)}
                                    </p>
                                )}
                            </div>
                        </PipelineStep>

                        <PipelineStep number="5" title={t($ => $.shaping.steps.shaping.title)}>
                            <p className="text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.steps.shaping.note)}
                            </p>
                            <h3 className="mt-8 text-ui-control font-medium">
                                {t($ => $.shaping.trace.browserTitle)}
                            </h3>
                            <p className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.trace.browserNote, { family: face.name })}
                            </p>
                            <p
                                className="mt-4 break-words text-[clamp(2rem,7vw,4.5rem)] leading-[1.15]"
                                style={{ fontFamily: face.cssFamily }}
                            >
                                <bdi>{pipeline.input || '—'}</bdi>
                            </p>
                        </PipelineStep>
                    </ol>
                </section>

                <aside className="border-t border-(--color-rule) px-6 py-8 xl:border-t-0 xl:border-l xl:px-8">
                    <h2 className="text-ui-section font-medium">{t($ => $.shaping.aside.title)}</h2>
                    <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.shaping.aside.body)}
                    </p>
                    <details className="mt-6">
                        <summary className="cursor-pointer py-2 font-medium">
                            {locale === 'en'
                                ? 'How this example was made'
                                : 'Comment cet exemple a été produit'}
                        </summary>
                        {trace && traceFont ? (
                            <HarfBuzzTrace trace={trace} font={traceFont} />
                        ) : (
                            <p className="mt-4 border-l-2 border-(--color-rule) pl-4 text-ui-control leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.shaping.trace.unavailable)}
                            </p>
                        )}
                        <p className="mt-6 border-l-2 border-(--color-proof) pl-4 text-ui-control leading-relaxed text-(--color-proof-text)">
                            {t($ => $.shaping.aside.honesty, {
                                version: SHAPING_TRACES.generator.version,
                            })}
                        </p>
                        <dl className="mt-8 space-y-4 text-ui-control">
                            <div>
                                <dt className="text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase">
                                    {t($ => $.shaping.aside.segmentation)}
                                </dt>
                                <dd className="mt-1">
                                    {pipeline.segmentation === 'intl-segmenter'
                                        ? t($ => $.shaping.aside.intl)
                                        : t($ => $.shaping.aside.fallback)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase">
                                    {t($ => $.shaping.aside.nextTitle)}
                                </dt>
                                <dd className="mt-1 leading-relaxed">
                                    {t($ => $.shaping.aside.next)}
                                </dd>
                            </div>
                        </dl>
                    </details>
                </aside>
            </div>
            <EncodingJourney face={face} />
        </div>
    );
}

function PipelineStep({
    number,
    title,
    children,
}: {
    number: string;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <li className="grid gap-4 border-t border-(--color-rule) pt-5 md:grid-cols-[3rem_minmax(0,1fr)]">
            <span aria-hidden="true" className="tabular text-ui-caption text-(--color-proof-text)">
                {number}
            </span>
            <section className="min-w-0">
                <h2 className="text-ui-section font-medium">{title}</h2>
                <div className="mt-2 min-w-0">{children}</div>
            </section>
        </li>
    );
}

function CodePointList({ points, empty }: { points: TextCodePoint[]; empty: string }) {
    if (!points.length) return <p className="mt-4 text-ui-meta text-(--color-ink-soft)">{empty}</p>;
    return (
        <div className="mt-4 flex flex-wrap gap-2">
            {points.map((point, index) => (
                <span
                    key={`${point.hex}-${index}`}
                    className="inline-flex min-h-11 items-center gap-2 border border-(--color-rule) px-3"
                >
                    <bdi className="text-ui-section">{point.label}</bdi>
                    <span className="font-[ui-monospace,monospace] text-ui-micro text-(--color-ink-soft)">
                        {point.hex}
                    </span>
                </span>
            ))}
        </div>
    );
}

function NormalizationCard({ label, text }: { label: string; text: string }) {
    return (
        <div className="border border-(--color-rule) p-3">
            <p className="text-ui-caption font-medium tracking-[0.12em] text-(--color-ink-soft) uppercase">
                {label}
            </p>
            <bdi className="mt-2 block text-ui-section">{text || '—'}</bdi>
            <p className="mt-2 font-[ui-monospace,monospace] text-ui-micro leading-relaxed text-(--color-ink-soft)">
                {codePointsOf(text)
                    .map(point => point.hex)
                    .join(' + ') || '—'}
            </p>
        </div>
    );
}

function HarfBuzzTrace({ trace, font }: { trace: ShapingTraceCase; font: ShapingTraceFont }) {
    const { t } = useTranslation('rooms');
    return (
        <section className="mt-5 border border-(--color-rule) p-4" aria-labelledby="hb-trace-title">
            <h3 id="hb-trace-title" className="text-ui-control font-medium">
                {t($ => $.shaping.trace.title)}
            </h3>
            <p className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.shaping.trace.summary, {
                    version: SHAPING_TRACES.generator.version,
                    family: font.family,
                    packageVersion: font.packageVersion,
                    license: font.license,
                    direction: trace.direction.toUpperCase(),
                    script: trace.script,
                    language: trace.language,
                })}
            </p>
            <p className="mt-2 text-ui-micro leading-relaxed text-(--color-ink-soft)">
                {t($ => $.shaping.trace.clusterNote)}
            </p>
            <div className="mt-4 max-w-full overflow-x-auto">
                <table className="w-full min-w-[32rem] border-collapse text-left text-ui-micro tabular-nums">
                    <caption className="sr-only">{t($ => $.shaping.trace.tableCaption)}</caption>
                    <thead>
                        <tr className="border-b border-(--color-rule)">
                            <th scope="col" className="px-2 py-2 font-medium">
                                #
                            </th>
                            <th scope="col" className="px-2 py-2 font-medium">
                                GID
                            </th>
                            <th scope="col" className="px-2 py-2 font-medium">
                                {t($ => $.shaping.trace.cluster)}
                            </th>
                            <th scope="col" className="px-2 py-2 font-medium">
                                {t($ => $.shaping.trace.advance)}
                            </th>
                            <th scope="col" className="px-2 py-2 font-medium">
                                {t($ => $.shaping.trace.offset)}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {trace.glyphs.map((glyph, index) => (
                            <tr
                                key={`${glyph.gid}-${glyph.cluster}-${index}`}
                                className="border-b border-(--color-rule)/60 last:border-b-0"
                            >
                                <th
                                    scope="row"
                                    className="px-2 py-2 font-normal text-(--color-ink-soft)"
                                >
                                    {index + 1}
                                </th>
                                <td className="px-2 py-2 font-[ui-monospace,monospace]">
                                    {glyph.gid}
                                </td>
                                <td className="px-2 py-2 font-[ui-monospace,monospace]">
                                    {glyph.cluster}
                                </td>
                                <td className="px-2 py-2 font-[ui-monospace,monospace]">
                                    {glyph.xAdvance} / {glyph.yAdvance}
                                </td>
                                <td className="px-2 py-2 font-[ui-monospace,monospace]">
                                    {glyph.xOffset} / {glyph.yOffset}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
