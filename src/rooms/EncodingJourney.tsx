import { useMemo } from 'react';
import { FontTables } from '../components/FontTables';
import { useTranslation } from 'react-i18next';
import {
    ENCODING_JOURNEY_CASES,
    ENCODING_STANDARDS,
    encodingJourneyCase,
} from '../data/encoding-journey';
import type { Face } from '../data/library';
import { SHAPING_TRACES } from '../data/shaping-traces';
import { formatUtf16, formatUtf8, inspectEncoding } from '../lib/encoding-bytes';
import { useFaceOutline, type LoadedFace } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';
import { analyzeText } from '../lib/text-pipeline';

export function EncodingJourney({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [storedCaseId, setCaseId] = useProjectSetting(
        face.id,
        'shaping.encodingJourney.case',
        'normalization'
    );
    const item = encodingJourneyCase(storedCaseId);
    const locale = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'fr';
    const pipeline = useMemo(() => analyzeText(item.text, locale), [item.text, locale]);
    const encoding = useMemo(() => inspectEncoding(item.text), [item.text]);
    const outline = useFaceOutline(face.id);
    const trace = item.traceCaseId
        ? SHAPING_TRACES.cases.find(candidate => candidate.id === item.traceCaseId)
        : undefined;
    const traceFont = trace
        ? SHAPING_TRACES.fonts.find(candidate => candidate.id === trace.fontId)
        : undefined;

    return (
        <section
            className="border-t border-(--color-rule) px-5 py-10 md:px-8"
            aria-labelledby="encoding-journey-title"
        >
            <div className="mx-auto max-w-[86rem]">
                <header className="max-w-3xl">
                    <h2 id="encoding-journey-title" className="text-[clamp(1.5rem,3vw,2.25rem)]">
                        {t($ => $.encodingJourney.title)}
                    </h2>
                    <p className="mt-3 text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.encodingJourney.intro)}
                    </p>
                </header>

                <div
                    className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5"
                    role="group"
                    aria-label={t($ => $.encodingJourney.casesLabel)}
                >
                    {ENCODING_JOURNEY_CASES.map(candidate => (
                        <button
                            key={candidate.id}
                            type="button"
                            aria-pressed={candidate.id === item.id}
                            onClick={() => setCaseId(candidate.id)}
                            className="min-h-11 border border-(--color-rule) px-3 py-2 text-left text-ui-control aria-pressed:border-(--color-ink) aria-pressed:bg-(--color-ink) aria-pressed:text-(--color-paper)"
                        >
                            {t($ => $.encodingJourney.cases[candidate.id].title)}
                        </button>
                    ))}
                </div>
                <p className="mt-3 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.encodingJourney.cases[item.id].question)}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <JourneyCard title={t($ => $.encodingJourney.sections.string)}>
                        <Fact label={t($ => $.encodingJourney.labels.input)} value={item.text} />
                        <Fact label={t($ => $.encodingJourney.labels.nfc)} value={pipeline.nfc} />
                        <Fact label={t($ => $.encodingJourney.labels.nfd)} value={pipeline.nfd} />
                        <div className="mt-4 flex flex-wrap gap-2">
                            {pipeline.codePoints.map((point, index) => (
                                <span
                                    key={`${point.hex}-${index}`}
                                    className="border border-(--color-rule) px-2 py-1 font-[ui-monospace,monospace] text-ui-control"
                                >
                                    {point.label} {point.hex}
                                </span>
                            ))}
                        </div>
                        <Fact
                            label={t($ => $.encodingJourney.labels.graphemes)}
                            value={pipeline.graphemes
                                .map(
                                    grapheme =>
                                        `${grapheme.segment} [${grapheme.codePoints.map(point => point.hex).join(' + ')}]`
                                )
                                .join(' · ')}
                        />
                        <Fact
                            label={t($ => $.encodingJourney.labels.segmentation)}
                            value={t(
                                $ =>
                                    $.encodingJourney.segmentation[
                                        pipeline.segmentation === 'intl-segmenter'
                                            ? 'intl'
                                            : 'fallback'
                                    ]
                            )}
                        />
                    </JourneyCard>

                    <JourneyCard title={t($ => $.encodingJourney.sections.encoding)}>
                        <ByteLine
                            label={t($ => $.encodingJourney.labels.utf8)}
                            value={formatUtf8(encoding.utf8)}
                        />
                        <ByteLine
                            label={t($ => $.encodingJourney.labels.utf16)}
                            value={formatUtf16(encoding.utf16)}
                        />
                        <p className="mt-5 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.encodingJourney.unicodeVersion)}
                        </p>
                    </JourneyCard>

                    <JourneyCard title={t($ => $.encodingJourney.sections.cmap)}>
                        {outline.status === 'loading' ? (
                            <p className="text-ui-body">{t($ => $.encodingJourney.loading)}</p>
                        ) : outline.status === 'error' ? (
                            <div role="alert">
                                <p className="text-ui-body leading-relaxed">
                                    {t($ => $.encodingJourney.error, { message: outline.message })}
                                </p>
                                <button
                                    type="button"
                                    onClick={outline.retry}
                                    className="mt-4 min-h-11 border border-(--color-ink) px-4 text-ui-control"
                                >
                                    {t($ => $.encodingJourney.retry)}
                                </button>
                            </div>
                        ) : (
                            <NominalCoverage face={outline.face} text={item.text} />
                        )}
                        <p className="mt-5 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.encodingJourney.cmapNote)}
                        </p>
                    </JourneyCard>

                    <JourneyCard title={t($ => $.encodingJourney.sections.tables)}>
                        {outline.status === 'ready' ? (
                            <>
                                <FileFacts face={outline.face} features={item.declaredFeatures} />
                                <FontTables tables={outline.face.sheet.tables} />
                            </>
                        ) : (
                            <p className="text-ui-body text-(--color-ink-soft)">
                                {outline.status === 'error'
                                    ? t($ => $.encodingJourney.metadataUnavailable)
                                    : t($ => $.encodingJourney.loading)}
                            </p>
                        )}
                        <Fact
                            label={t($ => $.encodingJourney.labels.tablesToInspect)}
                            value={item.tablesToInspect.join(' · ')}
                        />
                        {item.id === 'naming' && (
                            <p className="mt-5 text-ui-body leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.encodingJourney.nameLimit)}
                            </p>
                        )}
                    </JourneyCard>

                    <JourneyCard title={t($ => $.encodingJourney.sections.shaping)} wide>
                        <h4 className="text-ui-control font-medium">
                            {t($ => $.encodingJourney.labels.frozenTrace)}
                        </h4>
                        {trace && traceFont ? (
                            <div className="mt-2">
                                <p className="break-words text-ui-body leading-relaxed">
                                    {t($ => $.encodingJourney.trace.summary, {
                                        version: SHAPING_TRACES.generator.version,
                                        family: traceFont.family,
                                        packageVersion: traceFont.packageVersion,
                                        hash: traceFont.sourceSha256,
                                    })}
                                </p>
                                <p className="mt-2 text-ui-body">
                                    {t($ => $.encodingJourney.trace.result, {
                                        inputCount: Array.from(trace.text).length,
                                        glyphCount: trace.glyphs.length,
                                    })}
                                </p>
                            </div>
                        ) : (
                            <p className="mt-2 text-ui-body">
                                {t($ => $.encodingJourney.trace.absent)}
                            </p>
                        )}
                        <p className="mt-3 border-l-2 border-(--color-proof) pl-4 text-ui-body leading-relaxed text-(--color-proof-text)">
                            {t($ => $.encodingJourney.trace.separate)}
                        </p>
                        {item.id === 'kerning' && outline.status === 'ready' && (
                            <KerningObservation face={outline.face} />
                        )}
                        <h4 className="mt-7 text-ui-control font-medium">
                            {t($ => $.encodingJourney.labels.browserRender)}
                        </h4>
                        <p
                            className="mt-3 break-words text-[clamp(2rem,9vw,5rem)] leading-[1.1]"
                            style={{ fontFamily: face.cssFamily }}
                        >
                            <bdi>{item.text}</bdi>
                        </p>
                        <p className="mt-3 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.encodingJourney.renderNote)}
                        </p>
                    </JourneyCard>
                </div>

                <section
                    className="mt-8 border-t border-(--color-rule) pt-6"
                    aria-labelledby="encoding-sources-title"
                >
                    <h3 id="encoding-sources-title" className="text-ui-section font-medium">
                        {t($ => $.encodingJourney.sections.sources)}
                    </h3>
                    <ul className="mt-3 grid gap-2 md:grid-cols-2">
                        {ENCODING_STANDARDS.map(source => (
                            <li key={source.id}>
                                <a
                                    href={source.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex min-h-11 items-center text-ui-body underline decoration-(--color-rule) underline-offset-4 hover:decoration-(--color-ink)"
                                >
                                    {source.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-ui-control text-(--color-ink-soft)">
                        {t($ => $.encodingJourney.sourceAccess)}
                    </p>
                </section>
            </div>
        </section>
    );
}

function JourneyCard({
    title,
    wide = false,
    children,
}: {
    title: string;
    wide?: boolean;
    children: React.ReactNode;
}) {
    return (
        <section
            className={`min-w-0 border border-(--color-rule) p-4 md:p-6 ${wide ? 'xl:col-span-2' : ''}`}
        >
            <h3 className="text-ui-section font-medium">{title}</h3>
            <div className="mt-4">{children}</div>
        </section>
    );
}

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <div className="mt-3 first:mt-0">
            <p className="text-ui-control font-medium">{label}</p>
            <p className="mt-1 break-words text-ui-body leading-relaxed">{value || '—'}</p>
        </div>
    );
}

function ByteLine({ label, value }: { label: string; value: string }) {
    return (
        <div className="mt-4 first:mt-0">
            <p className="text-ui-control font-medium">{label}</p>
            <div
                className="mt-2 max-w-full overflow-x-auto border border-(--color-rule) p-3"
                role="region"
                aria-label={label}
            >
                <code className="whitespace-nowrap text-ui-body">{value}</code>
            </div>
        </div>
    );
}

function NominalCoverage({ face, text }: { face: LoadedFace; text: string }) {
    const { t } = useTranslation('rooms');
    return (
        <ul className="space-y-2">
            {Array.from(text).map((char, index) => {
                const point = inspectEncoding(char).codePoints[0];
                const present = face.hasGlyph(char);
                const nominal = present ? face.sheet.nominalGlyphs?.[char] : undefined;
                return (
                    <li
                        key={`${point.hex}-${index}`}
                        className="flex flex-wrap items-baseline justify-between gap-2 border-b border-(--color-rule) py-2 text-ui-body"
                    >
                        <span className="font-[ui-monospace,monospace]">
                            {char === ' ' ? '␠' : char} · {point.hex}
                        </span>
                        <span>
                            {t($ => $.encodingJourney.labels[present ? 'present' : 'missing'])}
                            {nominal && (
                                <span className="mt-1 block break-words">
                                    {t($ => $.encodingJourney.nominalGlyph, {
                                        id: nominal.id,
                                        name: nominal.name ?? t($ => $.encodingJourney.unknown),
                                    })}
                                </span>
                            )}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

function FileFacts({ face, features }: { face: LoadedFace; features: readonly string[] }) {
    const { t } = useTranslation('rooms');
    const format =
        face.sheet.outline === 'quadratic'
            ? t($ => $.encodingJourney.format.quadratic, { container: face.sheet.type })
            : face.sheet.outline === 'cubic'
              ? t($ => $.encodingJourney.format.cubic, { container: face.sheet.type })
              : t($ => $.encodingJourney.format.other, {
                    container: face.sheet.type,
                    outline: face.sheet.outline,
                });
    return (
        <>
            <Fact label={t($ => $.encodingJourney.labels.format)} value={format} />
            <p className="mt-3 text-ui-body leading-relaxed text-(--color-ink-soft)">
                {t($ => $.encodingJourney.format.sfnt)}
            </p>
            {face.sheet.type === 'WOFF2' && (
                <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.encodingJourney.format.woff2)}
                </p>
            )}
            <Fact
                label={t($ => $.encodingJourney.labels.names)}
                value={t($ => $.encodingJourney.names, {
                    family: face.sheet.familyName,
                    postscript: face.sheet.postscriptName,
                })}
            />
            <Fact
                label={t($ => $.encodingJourney.labels.styleVersion)}
                value={t($ => $.encodingJourney.styleVersion, {
                    style: face.sheet.nameRecords?.subfamily ?? t($ => $.encodingJourney.unknown),
                    version: face.sheet.nameRecords?.version ?? t($ => $.encodingJourney.unknown),
                })}
            />
            <Fact
                label={t($ => $.encodingJourney.labels.metrics)}
                value={t($ => $.encodingJourney.metrics, {
                    glyphs: face.sheet.numGlyphs,
                    units: face.sheet.unitsPerEm,
                    ascent: face.metrics.ascent,
                    descent: face.metrics.descent,
                })}
            />
            <p className="mt-4 text-ui-control font-medium">
                {t($ => $.encodingJourney.labels.declaredFeatures)}
            </p>
            {features.length ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                    {features.map(tag => (
                        <li
                            key={tag}
                            className="border border-(--color-rule) px-2 py-1 text-ui-control"
                        >
                            {t(
                                $ =>
                                    $.encodingJourney.labels[
                                        face.sheet.features.includes(tag)
                                            ? 'announced'
                                            : 'notAnnounced'
                                    ],
                                { tag }
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-2 text-ui-body text-(--color-ink-soft)">
                    {t($ => $.encodingJourney.labels.noFeature)}
                </p>
            )}
        </>
    );
}

function KerningObservation({ face }: { face: LoadedFace }) {
    const { t } = useTranslation('rooms');
    const off = face.layout('AV', { kern: false }).width;
    const on = face.layout('AV', { kern: true }).width;
    const delta = on - off;
    return (
        <div className="mt-7 border-t border-(--color-rule) pt-5">
            <h4 className="text-ui-control font-medium">
                {t($ => $.encodingJourney.labels.currentObservation)}
            </h4>
            <p className="mt-2 text-ui-body leading-relaxed">
                {delta === 0
                    ? t($ => $.encodingJourney.kerning.unavailable)
                    : t($ => $.encodingJourney.kerning.result, { off, on, delta })}
            </p>
            <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                {t($ => $.encodingJourney.kerning.scope)}
            </p>
        </div>
    );
}
