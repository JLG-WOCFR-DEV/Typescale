import { useState, type ReactNode } from 'react';
import { FontTables } from './FontTables';
import { useTranslation } from 'react-i18next';
import {
    codePointRanges,
    formatCodePoint,
    formatCodePointRange,
    nominalCoverage,
} from '../data/file-capabilities';
import { useFaceOutline, type FileSheet } from '../lib/font-outline';
import { referenceFileId, type ReferenceSlot } from '../lib/reference-fonts';

const MAX_VISIBLE_RANGES = 8;

export function FileCapabilities({ faceId, slot }: { faceId: string; slot: ReferenceSlot }) {
    const { t } = useTranslation('common');
    const copy = t($ => $.fileCapabilities, { returnObjects: true });
    const state = useFaceOutline(referenceFileId(faceId, slot));
    const [query, setQuery] = useState<string>(copy.querySample);

    return (
        <section
            className="mt-6 border-t border-(--color-rule) pt-6"
            aria-labelledby="file-capabilities-title"
        >
            <h3 id="file-capabilities-title" className="text-ui-body font-medium">
                {copy.title}
            </h3>
            <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                {t($ => $.fileCapabilities.intro, {
                    style: t($ => $.referenceFonts.slots[slot]),
                })}
            </p>
            {state.status === 'loading' && (
                <p role="status" className="mt-4 text-ui-body">
                    {copy.loading}
                </p>
            )}
            {state.status === 'error' && (
                <div className="mt-4">
                    <p role="alert" className="text-ui-body text-(--color-proof-text)">
                        {state.reason === 'missing-file'
                            ? t($ => $.fileCapabilities.missingStyle, {
                                  style: t($ => $.referenceFonts.slots[slot]),
                              })
                            : t($ => $.fileCapabilities.error, { message: state.message })}
                    </p>
                    {state.reason !== 'missing-file' && (
                        <button
                            type="button"
                            onClick={state.retry}
                            className="mt-3 min-h-11 border border-(--color-rule) px-3 text-ui-control"
                        >
                            {copy.retry}
                        </button>
                    )}
                </div>
            )}
            {state.status === 'ready' && (
                <CapabilitiesDetails
                    sheet={state.face.sheet}
                    query={query}
                    onQueryChange={setQuery}
                />
            )}
        </section>
    );
}

function CapabilitiesDetails({
    sheet,
    query,
    onQueryChange,
}: {
    sheet: FileSheet;
    query: string;
    onQueryChange: (value: string) => void;
}) {
    const { t } = useTranslation('common');
    const copy = t($ => $.fileCapabilities, { returnObjects: true });
    const names = sheet.nameRecords;
    const codePoints = sheet.codePoints;
    const ranges = codePoints ? codePointRanges(codePoints) : [];
    const visibleRanges = ranges.slice(0, MAX_VISIBLE_RANGES).map(formatCodePointRange);
    const remainingRanges = Math.max(0, ranges.length - visibleRanges.length);
    const queried = codePoints ? nominalCoverage(query, codePoints) : null;
    const joinCodePoints = (values: readonly number[]) =>
        values.length ? values.map(formatCodePoint).join(' · ') : copy.codePointsNone;

    return (
        <div className="mt-5 space-y-6">
            <FontTables tables={sheet.tables} />
            <FactSection title={copy.labels.names}>
                <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[9rem_1fr]">
                    <Fact label={copy.labels.family} value={names?.family ?? sheet.familyName} />
                    <Fact label={copy.labels.subfamily} value={names?.subfamily ?? copy.unknown} />
                    <Fact label={copy.labels.full} value={names?.full ?? copy.unknown} />
                    <Fact
                        label={copy.labels.postScript}
                        value={names?.postScript ?? sheet.postscriptName}
                    />
                    <Fact label={copy.labels.version} value={names?.version ?? copy.unknown} />
                </dl>
            </FactSection>

            <FactSection title={copy.labels.style}>
                <p className="text-ui-body">
                    {copy.labels.italicAngle}: {sheet.italicAngle ?? copy.unknown}
                </p>
                <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.styleScope}
                </p>
            </FactSection>

            <FactSection title={copy.labels.axes}>
                {sheet.axes.length ? (
                    <ul className="space-y-1 text-ui-body">
                        {sheet.axes.map(axis => (
                            <li key={axis.tag}>{t($ => $.fileCapabilities.axis, axis)}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-ui-body">{copy.axesNone}</p>
                )}
            </FactSection>

            <FactSection title={copy.labels.features}>
                {sheet.features.length ? (
                    <p className="break-words font-mono text-ui-body">
                        {sheet.features.join(' · ')}
                    </p>
                ) : (
                    <p className="text-ui-body">{copy.featuresNone}</p>
                )}
                <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.featuresScope}
                </p>
            </FactSection>

            <FactSection title={copy.labels.coverage}>
                <p className="text-ui-body leading-relaxed">
                    {codePoints
                        ? t($ => $.fileCapabilities.coverage, {
                              count: new Set(codePoints).size,
                              ranges: visibleRanges.join(' · '),
                          })
                        : copy.unknown}
                    {remainingRanges > 0 && (
                        <span>
                            {' · '}
                            {t($ => $.fileCapabilities.coverageMore, {
                                count: remainingRanges,
                            })}
                        </span>
                    )}
                </p>
                <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.coverageScope}
                </p>
                <label className="mt-4 block text-ui-body">
                    {copy.labels.query}
                    <input
                        type="text"
                        value={query}
                        onChange={event => onQueryChange(event.target.value)}
                        className="mt-2 min-h-11 w-full border border-(--color-rule) bg-transparent px-3 text-ui-input"
                    />
                </label>
                {queried && query ? (
                    <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-[9rem_1fr]">
                        <Fact label={copy.labels.mapped} value={joinCodePoints(queried.mapped)} />
                        <Fact label={copy.labels.missing} value={joinCodePoints(queried.missing)} />
                    </dl>
                ) : (
                    <p className="mt-3 text-ui-body text-(--color-ink-soft)">{copy.queryEmpty}</p>
                )}
            </FactSection>

            <FactSection title={copy.labels.license}>
                <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[9rem_1fr]">
                    <Fact label={copy.labels.license} value={names?.license ?? copy.unknown} />
                    <Fact
                        label={copy.labels.licenseUrl}
                        value={names?.licenseUrl ?? copy.unknown}
                    />
                    <Fact label={copy.labels.copyright} value={names?.copyright ?? copy.unknown} />
                </dl>
                <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.licenseScope}
                </p>
            </FactSection>
        </div>
    );
}

function FactSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h4 className="mb-2 text-ui-body font-medium">{title}</h4>
            {children}
        </section>
    );
}

function Fact({ label, value }: { label: string; value: string | number }) {
    return (
        <>
            <dt className="text-ui-body text-(--color-ink-soft)">{label}</dt>
            <dd className="min-w-0 break-words text-ui-body">{value}</dd>
        </>
    );
}
