import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RoomReferences } from '../components/RoomLink';
import type { Face } from '../data/library';
import { useFaceOutline } from '../lib/font-outline';
import {
    findKerningValue,
    practiceToFontUnits,
    type KerningMaster,
    type KerningPairEntry,
} from '../lib/kerning';
import {
    layoutPersonalWord,
    PERSONAL_CSS_KERNING_GUARD,
    personalProofWord,
    type PersonalWordLayout,
} from '../lib/kerning-layout';
import { useProjectSetting, useTdDraft } from '../lib/td-draft';
import { ROOM_BY_ID } from './registry';
import './LessonPractice.css';

const PAIR_EXAMPLES = { AV: 'AVAL', VA: 'VALA', To: 'Total' } as const;
type DemoPairKey = keyof typeof PAIR_EXAMPLES;

function formatSigned(value: number): string {
    return value > 0 ? `+${value}` : String(value);
}

function PersonalProofSvg({
    layout,
    ascent,
    descent,
    heightPx,
    label,
}: {
    layout: PersonalWordLayout;
    ascent: number;
    descent: number;
    heightPx: number;
    label: string;
}) {
    const pad = 40;
    const width = Math.max(layout.totalWidth + pad * 2, 200);
    const height = ascent - descent + pad;
    const vb = `${-pad} ${-ascent - pad * 0.5} ${width} ${height}`;
    return (
        <svg
            viewBox={vb}
            role="img"
            aria-label={label}
            style={{ height: `${heightPx}px`, width: 'auto', maxWidth: '100%' }}
            className="block overflow-visible text-(--color-ink)"
        >
            <g transform="scale(1,-1)">
                <line
                    x1={0}
                    x2={layout.totalWidth}
                    y1={0}
                    y2={0}
                    stroke="currentColor"
                    strokeWidth={6}
                    opacity={0.18}
                />
                {layout.glyphs.map((glyph, index) => (
                    <g key={`${glyph.char}-${index}`} transform={`translate(${glyph.x}, 0)`}>
                        {glyph.d ? (
                            <path d={glyph.d} fill="currentColor" />
                        ) : (
                            <rect
                                x={20}
                                y={0}
                                width={Math.max(glyph.advance - 40, 80)}
                                height={Math.round(ascent * 0.7)}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={12}
                                strokeDasharray="24 18"
                                opacity={0.35}
                            />
                        )}
                    </g>
                ))}
            </g>
        </svg>
    );
}

export function KerningPractice({ face }: { face: Face }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.drawingPractice.kerning, { returnObjects: true });
    const [storedPair, selectPair] = useProjectSetting(face.id, 'spacing.kerning.pair', 'AV');
    const pair: DemoPairKey = storedPair === 'To' || storedPair === 'VA' ? storedPair : 'AV';
    const [storedAdjustment, setAdjustment] = useProjectSetting(
        face.id,
        `spacing.kerning.${pair}`,
        0
    );
    const adjustment = Math.max(-180, Math.min(120, Math.round(storedAdjustment)));
    const inputId = useId();
    const [first, ...rest] = PAIR_EXAMPLES[pair];

    // Personal font kerning state (distinct from course-face demo above)
    const draft = useTdDraft(face.id);
    const outline = useFaceOutline(face.id);
    const metrics = outline.status === 'ready' ? outline.face.metrics : null;
    const unitsPerEm = metrics?.unitsPerEm ?? 1000;
    const ascent = metrics?.ascent ?? 800;
    const descent = metrics ? (metrics.descent < 0 ? metrics.descent : -metrics.descent) : -200;

    const [master, setMaster] = useState<KerningMaster>('regular');
    const [selectedLeft, setSelectedLeft] = useState('A');
    const [selectedRight, setSelectedRight] = useState('V');

    const masterGlyphs = master === 'regular' ? draft.glyphs : draft.bold;
    const masterPairs = draft.kerning[master];
    const availableChars = useMemo(
        () => masterGlyphs.filter(g => g.char !== '.notdef' && g.char !== ' ').map(g => g.char),
        [masterGlyphs]
    );
    const availableSet = useMemo(() => new Set(availableChars), [availableChars]);

    const demoLeft = pair[0];
    const demoRight = pair[1];
    const demoUnits = practiceToFontUnits(adjustment, unitsPerEm);
    const demoMissing = [demoLeft, demoRight].filter(ch => !availableSet.has(ch));
    const canTransferDemo = demoMissing.length === 0 && demoUnits !== 0;

    const activeLeft = availableSet.has(selectedLeft)
        ? selectedLeft
        : (availableChars[0] ?? selectedLeft);
    const activeRight = availableSet.has(selectedRight)
        ? selectedRight
        : (availableChars[1] ?? availableChars[0] ?? selectedRight);
    const activePairText = `${activeLeft}${activeRight}`;
    const activeReverseText = `${activeRight}${activeLeft}`;
    const activeEntry: KerningPairEntry | undefined = masterPairs.find(
        item => item.left === activeLeft && item.right === activeRight
    );
    const activeValue = findKerningValue(masterPairs, activeLeft, activeRight);
    const activeLeftGlyph = masterGlyphs.find(g => g.char === activeLeft);
    const activeRightGlyph = masterGlyphs.find(g => g.char === activeRight);
    const activePairAvailable = Boolean(activeLeftGlyph && activeRightGlyph);

    const proofWord = personalProofWord(activeLeft, activeRight);
    const unkernedLayout = useMemo(
        () => layoutPersonalWord(proofWord, masterGlyphs, masterPairs, { applyKerning: false }),
        [proofWord, masterGlyphs, masterPairs]
    );
    const kernedLayout = useMemo(
        () => layoutPersonalWord(proofWord, masterGlyphs, masterPairs, { applyKerning: true }),
        [proofWord, masterGlyphs, masterPairs]
    );

    function sample(offset: number, className: string) {
        return (
            <p
                className={className}
                style={{
                    fontFamily: face.cssFamily,
                    ...PERSONAL_CSS_KERNING_GUARD,
                    whiteSpace: 'nowrap',
                }}
            >
                {first}
                <span style={{ marginInlineStart: `${offset / 1000}em` }}>{rest.join('')}</span>
            </p>
        );
    }

    function handleTransferDemo() {
        if (!canTransferDemo) return;
        // The selected pair may be another one: keep the note of the pair being replaced.
        const replaced = masterPairs.find(
            item => item.left === demoLeft && item.right === demoRight
        );
        draft.setKerningPair(master, {
            left: demoLeft,
            right: demoRight,
            value: demoUnits,
            note: replaced?.note,
            sourceFaceId: face.id,
            needsReview: true,
        });
        setSelectedLeft(demoLeft);
        setSelectedRight(demoRight);
    }

    function handlePersonalValueChange(nextValue: number) {
        if (!activePairAvailable) return;
        if (Math.round(nextValue) === 0) {
            draft.removeKerningPair(master, activeLeft, activeRight);
            return;
        }
        draft.setKerningPair(
            master,
            {
                left: activeLeft,
                right: activeRight,
                value: Math.round(nextValue),
                note: activeEntry?.note,
                sourceFaceId: activeEntry?.sourceFaceId,
                needsReview: false,
            },
            { mergeKey: `kerning:${master}:${activeLeft}:${activeRight}` }
        );
    }

    function handlePersonalNoteChange(note: string) {
        if (!activePairAvailable || activeValue === 0) return;
        draft.setKerningPair(master, {
            left: activeLeft,
            right: activeRight,
            value: activeValue,
            note,
            sourceFaceId: activeEntry?.sourceFaceId,
            needsReview: activeEntry?.needsReview,
        });
    }

    function handleMarkReviewed() {
        if (!activeEntry) return;
        draft.setKerningPair(master, {
            ...activeEntry,
            needsReview: false,
        });
    }

    const masterLabel = master === 'regular' ? copy.personal.regular : copy.personal.bold;

    return (
        <section className="lesson-practice">
            <h2>{copy.title}</h2>
            <p>{copy.intro}</p>
            <div className="lesson-controls">
                <label htmlFor={`${inputId}-pair`}>{copy.pair}</label>
                <select
                    id={`${inputId}-pair`}
                    value={pair}
                    onChange={event => selectPair(event.currentTarget.value)}
                >
                    {Object.keys(PAIR_EXAMPLES).map(option => (
                        <option key={option}>{option}</option>
                    ))}
                </select>
            </div>
            <div className="lesson-columns lesson-figure">
                <figure>
                    <figcaption>{copy.original}</figcaption>
                    {sample(0, 'lesson-example')}
                </figure>
                <figure>
                    <figcaption>{copy.adjusted}</figcaption>
                    {sample(adjustment, 'lesson-example')}
                    {sample(adjustment, 'text-ui-body')}
                </figure>
            </div>
            <label htmlFor={inputId}>{copy.adjust}</label>{' '}
            <span aria-hidden="true" className="tabular">
                {formatSigned(adjustment)}
            </span>
            <input
                id={inputId}
                className="block min-h-11 w-full max-w-sm accent-(--color-proof-text)"
                type="range"
                min={-180}
                max={120}
                step={5}
                value={adjustment}
                onChange={event => setAdjustment(event.currentTarget.valueAsNumber)}
            />
            <button type="button" onClick={() => setAdjustment(0)}>
                {copy.reset}
            </button>
            <p>{copy.feedback}</p>
            <p>{copy.output}</p>
            <div className="mt-8 border-t border-(--color-rule) pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-ui-section font-medium">{copy.personal.title}</h3>
                    <div role="group" aria-label={copy.personal.masterLabel} className="flex gap-1">
                        <button
                            type="button"
                            aria-pressed={master === 'regular'}
                            onClick={() => setMaster('regular')}
                            className="min-h-11 border border-(--color-rule) px-3 text-ui-caption"
                            style={
                                master === 'regular'
                                    ? {
                                          borderColor: 'var(--color-ink)',
                                          background: 'var(--color-ink)',
                                          color: 'var(--color-paper)',
                                      }
                                    : undefined
                            }
                        >
                            {copy.personal.regular}
                        </button>
                        <button
                            type="button"
                            aria-pressed={master === 'bold'}
                            onClick={() => setMaster('bold')}
                            className="min-h-11 border border-(--color-rule) px-3 text-ui-caption"
                            style={
                                master === 'bold'
                                    ? {
                                          borderColor: 'var(--color-ink)',
                                          background: 'var(--color-ink)',
                                          color: 'var(--color-paper)',
                                      }
                                    : undefined
                            }
                        >
                            {copy.personal.bold}
                        </button>
                    </div>
                </div>

                <p className="mt-2 text-ui-control text-(--color-ink-soft)">
                    {t($ => $.drawingPractice.kerning.personal.intro, {
                        project: draft.familyName,
                    })}
                </p>

                <div className="mt-3 border border-(--color-rule) bg-(--color-surface) p-3.5 text-ui-caption">
                    <p className="tabular text-(--color-ink)">
                        {t($ => $.drawingPractice.kerning.personal.conversion, {
                            face: face.name,
                            milli: formatSigned(adjustment),
                            upm: unitsPerEm,
                            units: formatSigned(demoUnits),
                        })}
                    </p>
                    {demoMissing.length > 0 ? (
                        <p className="mt-2 text-(--color-ink-soft)">
                            <RoomReferences faceId={face.id}>
                                {t($ => $.drawingPractice.kerning.personal.missingGlyphs, {
                                    missing: demoMissing.join(', '),
                                    room: ROOM_BY_ID.fonte.num,
                                })}
                            </RoomReferences>
                        </p>
                    ) : null}
                    <button
                        type="button"
                        disabled={!canTransferDemo}
                        onClick={handleTransferDemo}
                        className="mt-2 min-h-11 border border-(--color-ink) px-3.5 text-ui-control font-medium disabled:opacity-50"
                    >
                        {t($ => $.drawingPractice.kerning.personal.transferAction, {
                            pair,
                            units: formatSigned(demoUnits),
                        })}
                    </button>
                </div>

                {availableChars.length >= 2 && (
                    <div className="mt-4 space-y-4">
                        <div className="flex flex-wrap items-end gap-3">
                            <div>
                                <label
                                    htmlFor={`${inputId}-left`}
                                    className="block text-ui-caption text-(--color-ink-soft)"
                                >
                                    {copy.personal.pairLeft}
                                </label>
                                <select
                                    id={`${inputId}-left`}
                                    value={activeLeft}
                                    onChange={event => setSelectedLeft(event.currentTarget.value)}
                                    className="mt-1 min-h-11 border border-(--color-rule) bg-(--color-paper) px-3 text-ui-control"
                                >
                                    {availableChars.map(ch => (
                                        <option key={ch} value={ch}>
                                            {ch}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label
                                    htmlFor={`${inputId}-right`}
                                    className="block text-ui-caption text-(--color-ink-soft)"
                                >
                                    {copy.personal.pairRight}
                                </label>
                                <select
                                    id={`${inputId}-right`}
                                    value={activeRight}
                                    onChange={event => setSelectedRight(event.currentTarget.value)}
                                    className="mt-1 min-h-11 border border-(--color-rule) bg-(--color-paper) px-3 text-ui-control"
                                >
                                    {availableChars.map(ch => (
                                        <option key={ch} value={ch}>
                                            {ch}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {(['AV', 'VA', 'To'] as const).map(preset => {
                                    const pLeft = preset[0];
                                    const pRight = preset[1];
                                    const readyPreset =
                                        availableSet.has(pLeft) && availableSet.has(pRight);
                                    if (!readyPreset) return null;
                                    return (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() => {
                                                setSelectedLeft(pLeft);
                                                setSelectedRight(pRight);
                                            }}
                                            className="min-h-11 border border-(--color-rule) px-3 text-ui-caption"
                                        >
                                            {preset}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {activeEntry?.needsReview && (
                            <div
                                role="status"
                                className="flex flex-wrap items-center justify-between gap-2 border border-(--color-ink) bg-(--color-surface) px-3.5 py-2.5 text-ui-caption"
                            >
                                <span>
                                    {t($ => $.drawingPractice.kerning.personal.needsReview, {
                                        source: activeEntry.sourceFaceId ?? face.id,
                                    })}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleMarkReviewed}
                                    className="min-h-11 border border-(--color-ink) px-3 text-ui-caption font-medium"
                                >
                                    {copy.personal.markReviewed}
                                </button>
                            </div>
                        )}

                        {activePairAvailable && (
                            <>
                                <div>
                                    <label
                                        htmlFor={`${inputId}-project-kern`}
                                        className="text-ui-control"
                                    >
                                        {t($ => $.drawingPractice.kerning.personal.projectAdjust, {
                                            pair: activePairText,
                                        })}
                                    </label>{' '}
                                    <span className="tabular font-medium">
                                        {formatSigned(activeValue)} u
                                    </span>
                                    <input
                                        id={`${inputId}-project-kern`}
                                        type="range"
                                        min={-300}
                                        max={200}
                                        step={5}
                                        value={activeValue}
                                        onChange={event =>
                                            handlePersonalValueChange(
                                                event.currentTarget.valueAsNumber
                                            )
                                        }
                                        className="mt-1 block min-h-11 w-full max-w-sm accent-(--color-proof-text)"
                                    />
                                </div>

                                <div className="max-w-md">
                                    <label
                                        htmlFor={`${inputId}-note`}
                                        className="block text-ui-caption text-(--color-ink-soft)"
                                    >
                                        {copy.personal.noteLabel}
                                    </label>
                                    <input
                                        id={`${inputId}-note`}
                                        type="text"
                                        maxLength={200}
                                        disabled={activeValue === 0}
                                        value={activeEntry?.note ?? ''}
                                        placeholder={copy.personal.notePlaceholder}
                                        onChange={event =>
                                            handlePersonalNoteChange(event.currentTarget.value)
                                        }
                                        className="mt-1 min-h-11 w-full border border-(--color-rule) bg-(--color-paper) px-3 text-ui-control disabled:opacity-50"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        disabled={activeValue === 0}
                                        onClick={() =>
                                            draft.removeKerningPair(master, activeLeft, activeRight)
                                        }
                                        className="min-h-11 border border-(--color-rule) px-3 text-ui-caption disabled:opacity-50"
                                    >
                                        {copy.personal.removePair}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!draft.canUndo}
                                        onClick={() => draft.undo()}
                                        className="min-h-11 border border-(--color-rule) px-3 text-ui-caption disabled:opacity-50"
                                    >
                                        {copy.personal.undo}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!draft.canRedo}
                                        onClick={() => draft.redo()}
                                        className="min-h-11 border border-(--color-rule) px-3 text-ui-caption disabled:opacity-50"
                                    >
                                        {copy.personal.redo}
                                    </button>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div
                                        role="group"
                                        aria-label={copy.personal.proofUnkerned}
                                        className="space-y-2 border border-(--color-rule) bg-(--color-paper) p-3.5"
                                    >
                                        <p className="text-ui-caption font-medium text-(--color-ink-soft)">
                                            {copy.personal.proofUnkerned} · {proofWord}
                                        </p>
                                        <PersonalProofSvg
                                            layout={unkernedLayout}
                                            ascent={ascent}
                                            descent={descent}
                                            heightPx={48}
                                            label={`${copy.personal.proofUnkerned} (${copy.personal.sizeDisplay}) ${proofWord}`}
                                        />
                                        <PersonalProofSvg
                                            layout={unkernedLayout}
                                            ascent={ascent}
                                            descent={descent}
                                            heightPx={18}
                                            label={`${copy.personal.proofUnkerned} (${copy.personal.sizeText}) ${proofWord}`}
                                        />
                                    </div>
                                    <div
                                        role="group"
                                        aria-label={copy.personal.proofKerned}
                                        className="space-y-2 border border-(--color-ink) bg-(--color-paper) p-3.5"
                                    >
                                        <p className="text-ui-caption font-medium text-(--color-ink)">
                                            {copy.personal.proofKerned} · {proofWord} (
                                            {formatSigned(activeValue)} u)
                                        </p>
                                        <PersonalProofSvg
                                            layout={kernedLayout}
                                            ascent={ascent}
                                            descent={descent}
                                            heightPx={48}
                                            label={`${copy.personal.proofKerned} (${copy.personal.sizeDisplay}) ${proofWord}`}
                                        />
                                        <PersonalProofSvg
                                            layout={kernedLayout}
                                            ascent={ascent}
                                            descent={descent}
                                            heightPx={18}
                                            label={`${copy.personal.proofKerned} (${copy.personal.sizeText}) ${proofWord}`}
                                        />
                                    </div>
                                </div>

                                <p className="tabular text-ui-caption text-(--color-ink-soft)">
                                    {t($ => $.drawingPractice.kerning.personal.advancesIntact, {
                                        left: activeLeft,
                                        leftAdv: Math.round(activeLeftGlyph?.advance ?? 0),
                                        right: activeRight,
                                        rightAdv: Math.round(activeRightGlyph?.advance ?? 0),
                                        pair: activePairText,
                                        reverse: activeReverseText,
                                    })}
                                </p>
                            </>
                        )}
                    </div>
                )}

                <div className="mt-5">
                    <h4 className="text-ui-control font-medium">
                        {t($ => $.drawingPractice.kerning.personal.pairsTitle, {
                            master: masterLabel,
                        })}
                    </h4>
                    {masterPairs.length === 0 ? (
                        <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                            {copy.personal.pairsEmpty}
                        </p>
                    ) : (
                        <ul className="mt-2 divide-y divide-(--color-rule) border border-(--color-rule)">
                            {masterPairs.map(item => (
                                <li
                                    key={`${item.left}-${item.right}`}
                                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-ui-caption"
                                >
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedLeft(item.left);
                                                setSelectedRight(item.right);
                                            }}
                                            className="font-medium text-(--color-ink) underline"
                                        >
                                            {item.left}
                                            {item.right}
                                        </button>{' '}
                                        <span className="tabular font-medium">
                                            {formatSigned(item.value)} u
                                        </span>
                                        {item.note ? (
                                            <span className="ml-2 text-(--color-ink-soft)">
                                                — {item.note}
                                            </span>
                                        ) : null}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            draft.removeKerningPair(master, item.left, item.right)
                                        }
                                        className="min-h-11 border border-(--color-rule) px-2.5 text-ui-caption"
                                    >
                                        {copy.personal.removePair}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    <p className="mt-3 text-ui-caption text-(--color-ink-soft)">
                        {copy.personal.exportNote}
                    </p>
                </div>
            </div>
        </section>
    );
}
