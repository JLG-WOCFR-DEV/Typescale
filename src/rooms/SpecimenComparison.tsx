import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FACES, type FaceId } from '../data/library';
import { fontCatalogueEntry, sameRenderedRegularFile } from '../data/font-catalogue';
import { useReferenceFonts } from '../lib/reference-fonts';
import { createComparisonPng } from '../lib/specimen-comparison-png';
import { createComparisonPdf } from '../lib/specimen-comparison-pdf';
import { downloadBlob } from '../lib/zip-store';
import {
    clearSpecimenComparison,
    pinSpecimen,
    retrySpecimenComparisonStorage,
    setComparisonFont,
    setComparisonSize,
    setComparisonText,
    specimenFont,
    swapSpecimenComparison,
    takeRestoredComparisonFace,
    useSpecimenComparison,
    type SpecimenFont,
    type Comparison,
} from '../lib/specimen-comparison';

const CONTROL =
    'min-h-11 border border-(--color-rule) bg-(--color-paper) px-3 py-2 text-ui-control hover:border-(--color-ink) disabled:cursor-wait disabled:opacity-50';

export function SpecimenComparison({
    faceId,
    text,
    onFace,
}: {
    faceId: FaceId;
    text: string;
    onFace?: (id: FaceId) => void;
}) {
    const { t } = useTranslation(['rooms', 'course']);
    const copy = t($ => $.specimen.comparison, { returnObjects: true });
    const { fonts, loading } = useReferenceFonts();
    const { comparison, storage, error: storageError } = useSpecimenComparison();
    const pinButton = useRef<HTMLButtonElement>(null);
    const activeFont = useMemo(() => specimenFont(faceId, fonts), [faceId, fonts]);
    const fontB = comparison?.current ?? activeFont;
    const previousActive = useRef<SpecimenFont | null>(null);
    useEffect(() => {
        if (loading || storage === 'loading') return;
        const restoredFace = takeRestoredComparisonFace();
        if (restoredFace) {
            // Do not replace the saved B bytes with a substitute while references restore.
            previousActive.current = onFace ? specimenFont(restoredFace, fonts) : activeFont;
            if (onFace && faceId !== restoredFace) onFace(restoredFace);
            return;
        }
        const previous = previousActive.current;
        previousActive.current = activeFont;
        const changed = previous
            ? previous.entry.courseFaceId !== faceId || previous.source !== activeFont.source
            : comparison && comparison.current.entry.courseFaceId !== faceId;
        if (comparison && changed) void setComparisonFont(activeFont);
    }, [activeFont, comparison, faceId, fonts, loading, onFace, storage]);
    const sameFile =
        comparison &&
        sameRenderedRegularFile(
            comparison.pinned.entry,
            fontB.entry,
            comparison.pinned.references,
            fontB.references
        );

    return (
        <section
            aria-labelledby="specimen-comparison-title"
            className="border-b border-(--color-rule)"
        >
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-8">
                <div className="max-w-xl">
                    <h2 id="specimen-comparison-title" className="text-ui-emphasis font-medium">
                        {copy.title}
                    </h2>
                    <p className="mt-1 text-ui-meta text-(--color-ink-soft)">
                        {comparison ? copy.activeHint : copy.startHint}
                    </p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                    <button
                        ref={pinButton}
                        type="button"
                        className={CONTROL}
                        disabled={loading || storage === 'loading'}
                        onClick={() => pinSpecimen(fontB, text)}
                        aria-expanded={!!comparison}
                        aria-controls={comparison ? 'specimen-comparison-content' : undefined}
                    >
                        {storage === 'loading'
                            ? copy.restoring
                            : loading
                              ? copy.loading
                              : comparison
                                ? copy.repin
                                : copy.pin}
                    </button>
                    {comparison && (
                        <button
                            type="button"
                            className={CONTROL}
                            disabled={loading || storage === 'loading'}
                            onClick={() => {
                                const nextFace = comparison.pinned.entry.courseFaceId;
                                // Follow the new B family without replacing its frozen font bytes
                                // with the current registry's reference or substitute.
                                previousActive.current = onFace
                                    ? specimenFont(nextFace, fonts)
                                    : activeFont;
                                void swapSpecimenComparison();
                                if (onFace && faceId !== nextFace) onFace(nextFace);
                            }}
                        >
                            {copy.swap}
                        </button>
                    )}
                    {comparison && <ComparisonExport comparison={comparison} format="png" />}
                    {comparison && <ComparisonExport comparison={comparison} format="pdf" />}
                    {comparison && (
                        <button
                            type="button"
                            className={CONTROL}
                            onClick={() => {
                                clearSpecimenComparison();
                                pinButton.current?.focus();
                            }}
                        >
                            {copy.clear}
                        </button>
                    )}
                </div>
            </div>
            {comparison && (
                <div id="specimen-comparison-content">
                    <div className="grid gap-5 border-y border-(--color-rule) bg-(--color-paper-2) px-5 py-5 md:grid-cols-[minmax(0,1fr)_12rem] md:px-8">
                        <div>
                            <label
                                htmlFor="specimen-comparison-text"
                                className="block text-ui-meta"
                            >
                                {copy.text}
                            </label>
                            <textarea
                                id="specimen-comparison-text"
                                value={comparison.text}
                                onChange={event => setComparisonText(event.target.value)}
                                rows={2}
                                maxLength={300}
                                className="mt-2 w-full resize-y border border-(--color-rule) bg-(--color-paper) px-3 py-3 text-ui-input"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="specimen-comparison-size"
                                className="flex justify-between text-ui-meta"
                            >
                                {copy.size}
                                <output className="tabular" htmlFor="specimen-comparison-size">
                                    {comparison.size} px
                                </output>
                            </label>
                            <input
                                id="specimen-comparison-size"
                                type="range"
                                min={16}
                                max={72}
                                value={comparison.size}
                                onChange={event => setComparisonSize(Number(event.target.value))}
                                className="mt-2 min-h-11 w-full accent-(--color-ink)"
                            />
                            <p className="text-ui-caption text-(--color-ink-soft)">
                                {copy.settings}
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr]">
                        <ComparisonColumn
                            label={copy.pinned}
                            font={comparison.pinned}
                            text={comparison.text}
                            size={comparison.size}
                        />
                        <ComparisonColumn
                            label={copy.current}
                            font={fontB}
                            text={comparison.text}
                            size={comparison.size}
                        >
                            {onFace && (
                                <div className="mt-3">
                                    <label htmlFor="specimen-comparison-face" className="sr-only">
                                        {copy.chooseB}
                                    </label>
                                    <select
                                        id="specimen-comparison-face"
                                        value={fontB.entry.courseFaceId}
                                        onChange={event => onFace(event.target.value as FaceId)}
                                        className={`${CONTROL} w-full text-ui-input`}
                                    >
                                        {FACES.map(face => {
                                            const entry =
                                                face.id === fontB.entry.courseFaceId
                                                    ? fontB.entry
                                                    : fontCatalogueEntry(
                                                          face,
                                                          fonts.filter(
                                                              font => font.slot === 'regular'
                                                          )
                                                      );
                                            const name = t($ => $.faces[face.id].name, {
                                                ns: 'course',
                                            });
                                            return (
                                                <option key={face.id} value={face.id}>
                                                    {entry.renderedFamily === face.name
                                                        ? name
                                                        : `${name} · ${entry.renderedFamily}`}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            )}
                        </ComparisonColumn>
                    </div>
                    <div className="border-t border-(--color-rule) px-5 py-4 text-ui-meta md:px-8">
                        {sameFile && (
                            <p role="status" className="mb-2">
                                {copy.sameFile}
                            </p>
                        )}
                        {!storageError && (
                            <p className="text-(--color-ink-soft)">
                                {storage === 'saving' ? copy.saving : copy.session}
                            </p>
                        )}
                    </div>
                </div>
            )}
            {!comparison && storage === 'saving' && (
                <p role="status" className="px-5 pb-4 text-ui-meta text-(--color-ink-soft) md:px-8">
                    {copy.saving}
                </p>
            )}
            {storageError && (
                <div className="flex flex-wrap items-center gap-3 border-t border-(--color-rule) px-5 py-3 text-ui-meta md:px-8">
                    <p role="alert">
                        {storageError === 'restore' ? copy.restoreError : copy.saveError}
                    </p>
                    <button
                        type="button"
                        className={CONTROL}
                        onClick={() => {
                            void retrySpecimenComparisonStorage();
                        }}
                    >
                        {storageError === 'restore' ? copy.retryRestore : copy.retryStorage}
                    </button>
                </div>
            )}
        </section>
    );
}

function ComparisonExport({
    comparison,
    format,
}: {
    comparison: Comparison;
    format: 'png' | 'pdf';
}) {
    const { t } = useTranslation(['rooms', 'course']);
    const copy = t($ => $.specimen.comparison, { returnObjects: true });
    const messages =
        format === 'pdf'
            ? {
                  button: copy.exportPdf,
                  working: copy.exportingPdf,
                  done: copy.exportedPdf,
                  error: copy.exportPdfError,
              }
            : {
                  button: copy.exportPng,
                  working: copy.exporting,
                  done: copy.exported,
                  error: copy.exportError,
              };
    const [status, setStatus] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
    const busy = useRef(false);
    async function exportComparison() {
        if (busy.current) return;
        busy.current = true;
        setStatus('working');
        const column = (font: SpecimenFont, label: string) => ({
            heading: `${label} · ${t($ => $.faces[font.entry.courseFaceId].name, { ns: 'course' })}`,
            details: `${t($ => $.specimen.comparison.rendered, { family: font.entry.renderedFamily })} · ${font.references.length ? copy.local : font.entry.relationship === 'teaching-substitute' ? copy.substitute : copy.bundled}`,
        });
        try {
            const create = format === 'pdf' ? createComparisonPdf : createComparisonPng;
            const blob = await create(comparison, {
                title: copy.title,
                settings: `${copy.size} : ${comparison.size} px · ${copy.settings}`,
                columns: [
                    column(comparison.pinned, copy.pinned),
                    column(comparison.current, copy.current),
                ],
            });
            downloadBlob(
                blob,
                `atelier-specimen-${comparison.pinned.entry.courseFaceId}-vs-${comparison.current.entry.courseFaceId}-${comparison.size}px.${format}`
            );
            setStatus('done');
        } catch {
            setStatus('error');
        } finally {
            busy.current = false;
        }
    }
    return (
        <div className="flex max-w-xs flex-col gap-2">
            <button
                type="button"
                className={CONTROL}
                disabled={status === 'working'}
                onClick={() => {
                    void exportComparison();
                }}
            >
                {status === 'working' ? messages.working : messages.button}
            </button>
            {status === 'done' && (
                <p role="status" className="text-ui-meta">
                    {messages.done}
                </p>
            )}
            {status === 'error' && (
                <p role="alert" className="text-ui-meta">
                    {messages.error}
                </p>
            )}
        </div>
    );
}

function ComparisonColumn({
    label,
    font,
    text,
    size,
    loading = false,
    children,
}: {
    label: string;
    font: SpecimenFont;
    text: string;
    size: number;
    loading?: boolean;
    children?: React.ReactNode;
}) {
    const { t } = useTranslation(['rooms', 'course']);
    const copy = t($ => $.specimen.comparison, { returnObjects: true });
    const headingId = useId();
    const entry = font.entry;
    const familyName = t($ => $.faces[entry.courseFaceId].name, { ns: 'course' });
    return (
        <section
            aria-labelledby={headingId}
            className="grid min-w-0 grid-rows-[auto_1fr] border-(--color-rule) px-5 py-6 last:border-t md:row-span-2 md:grid-rows-subgrid md:px-8 md:last:border-t-0 md:last:border-l"
        >
            <header className="pb-5">
                <h3 id={headingId} className="text-ui-control font-medium">
                    {label} · {familyName}
                </h3>
                <p className="mt-1 text-ui-meta text-(--color-ink-soft)">
                    {t($ => $.specimen.comparison.rendered, { family: entry.renderedFamily })}
                    {' · '}
                    {font.references.length
                        ? copy.local
                        : entry.relationship === 'teaching-substitute'
                          ? copy.substitute
                          : copy.bundled}
                </p>
                {children}
            </header>
            {loading ? (
                <p role="status" className="text-ui-meta">
                    {copy.loading}
                </p>
            ) : (
                <ComparisonText font={font} text={text} size={size} />
            )}
        </section>
    );
}

function ComparisonText({ font, text, size }: { font: SpecimenFont; text: string; size: number }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.specimen.comparison, { returnObjects: true });
    const id = useId();
    const family = `Atelier comparison ${id}`;
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{
        source: SpecimenFont['source'];
        attempt: number;
        ok: boolean;
    } | null>(null);
    useEffect(() => {
        let cancelled = false;
        const loaded = new FontFace(family, font.source, { style: 'normal', weight: '400' });
        void loaded
            .load()
            .then(() => {
                if (cancelled) return;
                document.fonts.add(loaded);
                setResult({ source: font.source, attempt, ok: true });
            })
            .catch(() => {
                if (!cancelled) setResult({ source: font.source, attempt, ok: false });
            });
        return () => {
            cancelled = true;
            document.fonts.delete(loaded);
        };
    }, [family, font.source, attempt]);

    if (result?.source !== font.source || result.attempt !== attempt)
        return (
            <p role="status" className="text-ui-meta">
                {copy.loading}
            </p>
        );
    if (!result.ok)
        return (
            <div>
                <p role="alert" className="text-ui-meta">
                    {copy.error}
                </p>
                <button
                    type="button"
                    className={`${CONTROL} mt-3`}
                    onClick={() => setAttempt(value => value + 1)}
                >
                    {copy.retry}
                </button>
            </div>
        );
    if (!text.trim()) return <p className="text-ui-meta text-(--color-ink-soft)">{copy.empty}</p>;
    return (
        <p
            className="min-h-36 whitespace-pre-wrap [overflow-wrap:anywhere]"
            style={{
                fontFamily: `"${family}"`,
                fontSize: size,
                lineHeight: 1.4,
                fontWeight: 400,
                fontStyle: 'normal',
                letterSpacing: 0,
                fontSynthesis: 'none',
            }}
            dir="auto"
        >
            {text}
        </p>
    );
}
