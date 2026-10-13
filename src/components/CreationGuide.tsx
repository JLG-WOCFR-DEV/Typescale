import { IconButton } from './IconButton';
import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    CREATION_GUIDE_SOURCES,
    CREATION_GUIDE_STAGES,
    buildCreationGuideExport,
    isCreationGuideStageComplete,
    resolveCreationGuideCompletionMask,
    resolveCreationGuideMode,
    resolveCreationGuideStage,
    setCreationGuideStageComplete,
    type CreationGuideStageId,
} from '../data/creation-guide';
import { placeHash } from '../data/place';
import type { creationGuideFr } from '../i18n/resources/fr/creation-guide';
import { useProjectSetting } from '../lib/td-draft';
import { downloadBlob } from '../lib/zip-store';

type CreationGuideCopy = typeof creationGuideFr;

export function CreationGuide({ face, onClose }: { face: Face; onClose: () => void }) {
    const { t } = useTranslation(['rooms', 'course']);
    const copy = t($ => $.creationGuide, {
        ns: 'rooms',
        returnObjects: true,
    }) as CreationGuideCopy;
    const titleRef = useRef<HTMLHeadingElement>(null);
    const stageTitleRef = useRef<HTMLHeadingElement>(null);
    const titleId = useId();
    const modeLegendId = useId();
    const modeControlId = useId();

    const [storedMode, setStoredMode] = useProjectSetting(
        face.id,
        'creationGuide.mode',
        'discovery'
    );
    const [storedStage, setStoredStage] = useProjectSetting(
        face.id,
        'creationGuide.stage',
        'brief'
    );
    const [storedCompletionMask, setStoredCompletionMask] = useProjectSetting(
        face.id,
        'creationGuide.completedMask',
        0
    );
    const [briefObservation, setBriefObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.brief',
        ''
    );
    const [charsetObservation, setCharsetObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.charset',
        ''
    );
    const [proportionsObservation, setProportionsObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.proportions',
        ''
    );
    const [controlGlyphsObservation, setControlGlyphsObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.controlGlyphs',
        ''
    );
    const [spacingObservation, setSpacingObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.spacing',
        ''
    );
    const [remainingGlyphsObservation, setRemainingGlyphsObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.remainingGlyphs',
        ''
    );
    const [proofObservation, setProofObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.proof',
        ''
    );
    const [exportInstallObservation, setExportInstallObservation] = useProjectSetting(
        face.id,
        'creationGuide.observation.exportInstall',
        ''
    );

    const mode = resolveCreationGuideMode(storedMode);
    const stageId = resolveCreationGuideStage(storedStage);
    const completionMask = resolveCreationGuideCompletionMask(storedCompletionMask);
    const stageIndex = CREATION_GUIDE_STAGES.findIndex(stage => stage.id === stageId);
    const stage = CREATION_GUIDE_STAGES[stageIndex];
    const stageCopy = copy.stages[stageId];
    const observations: Record<CreationGuideStageId, string> = {
        brief: briefObservation,
        charset: charsetObservation,
        proportions: proportionsObservation,
        controlGlyphs: controlGlyphsObservation,
        spacing: spacingObservation,
        remainingGlyphs: remainingGlyphsObservation,
        proof: proofObservation,
        exportInstall: exportInstallObservation,
    };
    const observationSetters: Record<CreationGuideStageId, (value: string) => void> = {
        brief: setBriefObservation,
        charset: setCharsetObservation,
        proportions: setProportionsObservation,
        controlGlyphs: setControlGlyphsObservation,
        spacing: setSpacingObservation,
        remainingGlyphs: setRemainingGlyphsObservation,
        proof: setProofObservation,
        exportInstall: setExportInstallObservation,
    };
    const isComplete = isCreationGuideStageComplete(completionMask, stageId);
    const previousStageRef = useRef(stageId);

    useEffect(() => {
        if (previousStageRef.current === stageId) return;
        previousStageRef.current = stageId;
        stageTitleRef.current?.focus();
    }, [stageId]);

    useEffect(() => {
        queueMicrotask(() => titleRef.current?.focus());
    }, []);

    useEffect(() => {
        if (storedMode !== mode) setStoredMode(mode);
        if (storedStage !== stageId) setStoredStage(stageId);
        if (storedCompletionMask !== completionMask) setStoredCompletionMask(completionMask);
    }, [
        completionMask,
        mode,
        setStoredCompletionMask,
        setStoredMode,
        setStoredStage,
        stageId,
        storedCompletionMask,
        storedMode,
        storedStage,
    ]);

    function moveStage(delta: number) {
        const next = CREATION_GUIDE_STAGES[stageIndex + delta];
        if (next) setStoredStage(next.id);
    }

    function exportGuide() {
        const artifact = buildCreationGuideExport({
            faceId: face.id,
            mode,
            currentStage: stageId,
            completionMask,
            observations,
        });
        downloadBlob(
            new Blob([JSON.stringify(artifact, null, 2)], { type: 'application/json' }),
            `atelier-guide-creation-${face.id}.json`
        );
    }

    return (
        <section
            aria-labelledby={titleId}
            className="border-b border-(--color-ink) bg-(--color-paper) text-(--color-ink)"
        >
            <div className="mx-auto grid max-w-[92rem] grid-rows-[auto_1fr]">
                <header className="flex min-h-16 flex-col items-start justify-between gap-4 border-b border-(--color-rule) px-4 py-3 sm:flex-row sm:items-center sm:px-6">
                    <div className="min-w-0">
                        <h2
                            ref={titleRef}
                            id={titleId}
                            tabIndex={-1}
                            className="text-ui-section leading-tight focus:outline-none"
                        >
                            {copy.title}
                        </h2>
                    </div>
                    <IconButton type="button" onClick={onClose} icon="close" label={copy.close} />
                </header>

                <div className="grid min-h-0 lg:grid-cols-[19rem_minmax(0,1fr)]">
                    <aside className="border-b border-(--color-rule) bg-(--color-paper-2) p-4 sm:p-6 lg:border-r lg:border-b-0">
                        <p className="max-w-[48ch] text-ui-lead leading-relaxed text-(--color-ink-soft)">
                            {copy.introduction}
                        </p>

                        <fieldset className="mt-6" aria-labelledby={modeLegendId}>
                            <legend
                                id={modeLegendId}
                                className="text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase"
                            >
                                {copy.modeLabel}
                            </legend>
                            <div className="mt-2 grid gap-2">
                                {(['discovery', 'editorial'] as const).map(option => (
                                    <label
                                        key={option}
                                        htmlFor={`${modeControlId}-${option}`}
                                        aria-label={copy.modes[option].label}
                                        className="grid min-h-11 cursor-pointer grid-cols-[1.25rem_1fr] gap-x-2 border border-(--color-rule) p-3 has-checked:border-(--color-ink)"
                                    >
                                        <input
                                            id={`${modeControlId}-${option}`}
                                            type="radio"
                                            name="creation-guide-mode"
                                            value={option}
                                            checked={mode === option}
                                            onChange={() => setStoredMode(option)}
                                            className="mt-1 size-4 accent-(--color-proof-text)"
                                        />
                                        <span>
                                            <span className="block text-ui-control font-medium">
                                                {copy.modes[option].label}
                                            </span>
                                            <span className="mt-1 block text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                                {copy.modes[option].description}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <nav className="mt-6" aria-label={copy.stageNavigation}>
                            <ol className="grid gap-px border border-(--color-rule) bg-(--color-rule)">
                                {CREATION_GUIDE_STAGES.map((item, index) => {
                                    const done = isCreationGuideStageComplete(
                                        completionMask,
                                        item.id
                                    );
                                    return (
                                        <li key={item.id}>
                                            <button
                                                type="button"
                                                aria-current={
                                                    item.id === stageId ? 'step' : undefined
                                                }
                                                onClick={() => setStoredStage(item.id)}
                                                className="grid min-h-11 w-full grid-cols-[2rem_1fr] items-center bg-(--color-paper) px-3 py-2 text-left text-ui-control aria-current:bg-(--color-ink) aria-current:text-(--color-paper)"
                                            >
                                                <span className="tabular">
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <span>
                                                    {copy.stages[item.id].title}
                                                    {done ? (
                                                        <span className="block text-ui-meta opacity-75">
                                                            {copy.doneShort}
                                                        </span>
                                                    ) : null}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>
                    </aside>

                    <div className="min-h-0 p-4 sm:p-7">
                        <p className="text-ui-meta tabular text-(--color-ink-soft)">
                            {copy.step
                                .replace('{{current}}', String(stageIndex + 1))
                                .replace('{{total}}', String(CREATION_GUIDE_STAGES.length))}
                        </p>
                        <h3
                            ref={stageTitleRef}
                            tabIndex={-1}
                            className="mt-1 scroll-mt-24 text-ui-section"
                        >
                            {stageCopy.title}
                        </h3>

                        <GuideBlock title={copy.explanation}>{stageCopy.explanation}</GuideBlock>
                        <div className="mt-6 grid gap-5 sm:grid-cols-2">
                            <GuideBlock title={copy.action}>{stageCopy.action[mode]}</GuideBlock>
                            <GuideBlock title={copy.expected}>
                                {stageCopy.expected[mode]}
                            </GuideBlock>
                            <GuideBlock title={copy.commonError} accent>
                                {stageCopy.commonError}
                            </GuideBlock>
                            <GuideBlock title={copy.checkpoint}>{stageCopy.checkpoint}</GuideBlock>
                            <GuideBlock title={copy.artifact}>
                                {stageCopy.artifact[mode]}
                            </GuideBlock>
                            <div className="border-t border-(--color-rule) pt-3">
                                <a
                                    href={placeHash(stage.room, face.id)}
                                    onClick={onClose}
                                    className="inline-flex min-h-11 items-center border-b border-(--color-ink) text-ui-control font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-proof-text)"
                                >
                                    {copy.openRoom.replace(
                                        '{{room}}',
                                        t($ => $.rooms[stage.room].title, { ns: 'course' })
                                    )}
                                </a>
                            </div>
                        </div>

                        <div className="mt-8 border-y border-(--color-rule) py-5">
                            <label
                                className="block text-ui-control font-medium"
                                htmlFor="guide-note"
                            >
                                {copy.observationLabel}
                            </label>
                            <textarea
                                id="guide-note"
                                value={observations[stageId]}
                                onChange={event => observationSetters[stageId](event.target.value)}
                                maxLength={4000}
                                rows={4}
                                placeholder={copy.observationPlaceholder}
                                className="mt-2 min-h-28 w-full resize-y border border-(--color-rule) bg-(--color-paper-2) p-3 text-ui-input leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-proof-text)"
                            />
                            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-ui-control">
                                <input
                                    type="checkbox"
                                    checked={isComplete}
                                    onChange={event =>
                                        setStoredCompletionMask(
                                            setCreationGuideStageComplete(
                                                completionMask,
                                                stageId,
                                                event.target.checked
                                            )
                                        )
                                    }
                                    className="size-5 accent-(--color-proof-text)"
                                />
                                <span>{copy.completionLabel}</span>
                            </label>
                            <p className="mt-1 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {copy.completionNote}
                            </p>
                        </div>

                        {stage.sourceIds.length ? (
                            <section className="mt-7" aria-labelledby="guide-sources-title">
                                <h3
                                    id="guide-sources-title"
                                    className="text-ui-heading font-medium"
                                >
                                    {copy.sources}
                                </h3>
                                <p className="mt-2 max-w-[68ch] text-ui-control leading-relaxed text-(--color-ink-soft)">
                                    {copy.sourcesNote}
                                </p>
                                <ul className="mt-3 grid gap-2 text-ui-control">
                                    {stage.sourceIds.map(sourceId => (
                                        <li key={sourceId}>
                                            <a
                                                href={CREATION_GUIDE_SOURCES[sourceId].url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex min-h-11 items-center border-b border-(--color-rule)"
                                            >
                                                {CREATION_GUIDE_SOURCES[sourceId].label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ) : null}

                        <footer className="mt-8 flex flex-wrap items-start justify-between gap-4 border-t border-(--color-ink) pt-5">
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    disabled={stageIndex === 0}
                                    onClick={() => moveStage(-1)}
                                    className="min-h-11 border border-(--color-rule) px-4 text-ui-control disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {copy.previous}
                                </button>
                                <button
                                    type="button"
                                    disabled={stageIndex === CREATION_GUIDE_STAGES.length - 1}
                                    onClick={() => moveStage(1)}
                                    className="min-h-11 border border-(--color-rule) px-4 text-ui-control disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {copy.next}
                                </button>
                            </div>
                            <div className="max-w-[26rem]">
                                <button
                                    type="button"
                                    onClick={exportGuide}
                                    className="min-h-11 border border-(--color-ink) bg-(--color-ink) px-4 text-ui-control text-(--color-paper)"
                                >
                                    {copy.export}
                                </button>
                                <p className="mt-2 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                    {copy.exportNote}
                                </p>
                            </div>
                        </footer>
                    </div>
                </div>
            </div>
        </section>
    );
}

function GuideBlock({
    title,
    children,
    accent = false,
}: {
    title: string;
    children: string;
    accent?: boolean;
}) {
    return (
        <section className="border-t border-(--color-rule) pt-3">
            <h4
                className={`text-ui-control font-medium ${accent ? 'text-(--color-proof-text)' : 'text-(--color-ink-soft)'}`}
            >
                {title}
            </h4>
            <p className="mt-2 text-ui-lead leading-relaxed">{children}</p>
        </section>
    );
}
