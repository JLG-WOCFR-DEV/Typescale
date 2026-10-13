import { UiIcon } from '../components/UiIcon';
import { useId, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    COMPOSITION_EXERCISES,
    COMPOSITION_EXERCISE_SOURCES,
    FEATURE_TAGS,
    buildCompositionExerciseExport,
    featureAvailability,
    microtypePair,
    resolveCompositionExerciseId,
    resolveCompositionFeature,
    resolvePageColumns,
    resolveParagraphVariant,
    resolveReadingSize,
    type CompositionExerciseId,
    type CompositionFeatureId,
    type PageColumns,
    type ParagraphVariant,
    type ReadingSize,
} from '../data/composition-exercises';
import type { LangId } from '../data/composition';
import type { LoadedFace } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';
import { MAX_TEXT_SETTING_LENGTH } from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';
import type { compositionExercisesFr } from '../i18n/resources/fr/composition-exercises';

type ExerciseCopy = typeof compositionExercisesFr;

export function CompositionExercises({ face, ready }: { face: Face; ready: LoadedFace | null }) {
    const { t, i18n } = useTranslation('rooms');
    const copy = t($ => $.compositionExercises, { returnObjects: true }) as ExerciseCopy;
    const [storedExercise, setStoredExercise] = useProjectSetting(
        face.id,
        'composition.exercise',
        'microtype'
    );
    const [storedMicroLanguage, setMicroLanguage] = useProjectSetting(
        face.id,
        'composition.exercise.micro.language',
        'fr'
    );
    const [storedFeature, setStoredFeature] = useProjectSetting(
        face.id,
        'composition.exercise.features.tag',
        'tnum'
    );
    const [storedParagraph, setStoredParagraph] = useProjectSetting(
        face.id,
        'composition.exercise.paragraph.variant',
        'justify'
    );
    const [storedColumns, setStoredColumns] = useProjectSetting(
        face.id,
        'composition.exercise.page.columns',
        2
    );
    const [storedReadingSize, setStoredReadingSize] = useProjectSetting(
        face.id,
        'composition.exercise.reading.size',
        20
    );
    const [microObservation, setMicroObservation] = useProjectSetting(
        face.id,
        'composition.exercise.microtype.observation',
        ''
    );
    const [featureObservation, setFeatureObservation] = useProjectSetting(
        face.id,
        'composition.exercise.features.observation',
        ''
    );
    const [paragraphObservation, setParagraphObservation] = useProjectSetting(
        face.id,
        'composition.exercise.paragraph.observation',
        ''
    );
    const [pageObservation, setPageObservation] = useProjectSetting(
        face.id,
        'composition.exercise.page.observation',
        ''
    );
    const [readingObservation, setReadingObservation] = useProjectSetting(
        face.id,
        'composition.exercise.reading.observation',
        ''
    );

    const exerciseId = resolveCompositionExerciseId(storedExercise);
    const microLanguage: LangId = storedMicroLanguage === 'en' ? 'en' : 'fr';
    const feature = resolveCompositionFeature(storedFeature);
    const paragraph = resolveParagraphVariant(storedParagraph);
    const columns = resolvePageColumns(storedColumns);
    const readingSize = resolveReadingSize(storedReadingSize);
    const exercise = COMPOSITION_EXERCISES.find(item => item.id === exerciseId)!;
    const observationById: Record<CompositionExerciseId, string> = {
        microtype: microObservation,
        features: featureObservation,
        paragraph: paragraphObservation,
        page: pageObservation,
        reading: readingObservation,
    };
    const observationSetterById: Record<CompositionExerciseId, (value: string) => void> = {
        microtype: setMicroObservation,
        features: setFeatureObservation,
        paragraph: setParagraphObservation,
        page: setPageObservation,
        reading: setReadingObservation,
    };
    const currentCopy = copy.exercises[exerciseId];
    const proof = exerciseProof({
        exerciseId,
        copy,
        microLanguage,
        feature,
        paragraph,
        columns,
        readingSize,
        uiLanguage: i18n.resolvedLanguage === 'en' ? 'en' : 'fr',
    });
    const selectId = useId();
    const observationId = useId();

    function exportProof() {
        const artifact = buildCompositionExerciseExport({
            exerciseId,
            a: proof.a,
            b: proof.b,
            parameters: proof.parameters,
            observation: observationById[exerciseId],
        });
        downloadBlob(
            new Blob([JSON.stringify(artifact, null, 2)], { type: 'application/json' }),
            `atelier-composition-${exerciseId}.json`
        );
    }

    return (
        <section
            className="border-t border-(--color-rule) px-4 py-10 sm:px-8"
            aria-labelledby="composition-exercises-title"
        >
            <p className="text-ui-caption tracking-[0.14em] text-(--color-proof-text) uppercase">
                {copy.eyebrow}
            </p>
            <h2 id="composition-exercises-title" className="mt-2 text-ui-section">
                {copy.title}
            </h2>
            <p className="mt-3 max-w-[65ch] text-ui-lead leading-relaxed text-(--color-ink-soft)">
                {copy.introduction}
            </p>

            <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(15rem,0.55fr)_minmax(0,1.45fr)]">
                <div>
                    <label
                        htmlFor={selectId}
                        className="text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase"
                    >
                        {copy.exerciseLabel}
                    </label>
                    <select
                        id={selectId}
                        value={exerciseId}
                        onChange={event => setStoredExercise(event.target.value)}
                        className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent py-2 text-ui-input"
                    >
                        {COMPOSITION_EXERCISES.map(item => (
                            <option key={item.id} value={item.id}>
                                {copy.exercises[item.id].title}
                            </option>
                        ))}
                    </select>
                    <h3 className="mt-6 text-ui-heading font-medium">{currentCopy.title}</h3>
                    <p className="mt-2 text-ui-control text-(--color-proof-text)">
                        {currentCopy.variable}
                    </p>
                    <p className="mt-3 text-ui-lead leading-relaxed text-(--color-ink-soft)">
                        {currentCopy.guidance}
                    </p>

                    <ExerciseControl
                        exerciseId={exerciseId}
                        copy={copy}
                        microLanguage={microLanguage}
                        onMicroLanguage={setMicroLanguage}
                        feature={feature}
                        onFeature={setStoredFeature}
                        paragraph={paragraph}
                        onParagraph={setStoredParagraph}
                        columns={columns}
                        onColumns={setStoredColumns}
                        readingSize={readingSize}
                        onReadingSize={setStoredReadingSize}
                    />

                    {exerciseId === 'features' && (
                        <FeatureStatus copy={copy} feature={feature} ready={ready} />
                    )}
                </div>

                <div className="min-w-0">
                    <div className="grid min-w-0 gap-3 md:grid-cols-2">
                        <ProofPanel
                            label={copy.comparisonA}
                            text={proof.a}
                            face={face}
                            style={proof.styleA}
                            lang={proof.lang}
                            columns={proof.columnsA}
                        />
                        <ProofPanel
                            label={copy.comparisonB}
                            text={proof.b}
                            face={face}
                            style={proof.styleB}
                            lang={proof.lang}
                            columns={proof.columnsB}
                        />
                    </div>

                    <label
                        htmlFor={observationId}
                        className="mt-6 block text-ui-control font-medium"
                    >
                        {copy.observationLabel}
                    </label>
                    <textarea
                        id={observationId}
                        value={observationById[exerciseId]}
                        onChange={event => observationSetterById[exerciseId](event.target.value)}
                        placeholder={copy.observationPlaceholder}
                        rows={4}
                        maxLength={MAX_TEXT_SETTING_LENGTH}
                        aria-describedby={`${observationId}-count`}
                        className="mt-2 w-full resize-y border border-(--color-rule) bg-transparent p-3 text-ui-input leading-relaxed"
                    />
                    <p
                        id={`${observationId}-count`}
                        className="mt-2 text-ui-caption text-(--color-ink-soft)"
                    >
                        {t($ => $.compositionExercises.observationCount, {
                            count: observationById[exerciseId].length,
                            max: MAX_TEXT_SETTING_LENGTH,
                        })}
                    </p>
                    <button
                        type="button"
                        onClick={exportProof}
                        className="mt-3 min-h-11 border border-(--color-ink) px-4 text-ui-control"
                    >
                        <span className="action-with-icon">
                            <UiIcon name="download" />
                            {copy.export}
                        </span>
                    </button>
                </div>
            </div>

            <div className="mt-8 border-t border-(--color-rule) pt-5">
                <h3 className="text-ui-heading font-medium">{copy.sources}</h3>
                <p className="mt-2 max-w-[65ch] text-ui-control leading-relaxed text-(--color-ink-soft)">
                    {copy.sourcesNote}
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-ui-control">
                    {exercise.sourceIds.map(id => {
                        const source = COMPOSITION_EXERCISE_SOURCES[id];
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
        </section>
    );
}

function ExerciseControl({
    exerciseId,
    copy,
    microLanguage,
    onMicroLanguage,
    feature,
    onFeature,
    paragraph,
    onParagraph,
    columns,
    onColumns,
    readingSize,
    onReadingSize,
}: {
    exerciseId: CompositionExerciseId;
    copy: ExerciseCopy;
    microLanguage: LangId;
    onMicroLanguage: (value: string) => void;
    feature: CompositionFeatureId;
    onFeature: (value: string) => void;
    paragraph: ParagraphVariant;
    onParagraph: (value: string) => void;
    columns: PageColumns;
    onColumns: (value: number) => void;
    readingSize: ReadingSize;
    onReadingSize: (value: number) => void;
}) {
    if (exerciseId === 'microtype') {
        return (
            <SelectControl
                label={copy.exercises.microtype.control}
                value={microLanguage}
                onChange={onMicroLanguage}
                options={[
                    ['fr', copy.exercises.microtype.options.fr],
                    ['en', copy.exercises.microtype.options.en],
                ]}
            />
        );
    }
    if (exerciseId === 'features') {
        return (
            <SelectControl
                label={copy.exercises.features.control}
                value={feature}
                onChange={onFeature}
                options={(Object.keys(FEATURE_TAGS) as CompositionFeatureId[]).map(id => [
                    id,
                    copy.exercises.features.options[id],
                ])}
            />
        );
    }
    if (exerciseId === 'paragraph') {
        return (
            <SelectControl
                label={copy.exercises.paragraph.control}
                value={paragraph}
                onChange={onParagraph}
                options={[
                    ['justify', copy.exercises.paragraph.options.justify],
                    ['hyphenate', copy.exercises.paragraph.options.hyphenate],
                ]}
            />
        );
    }
    if (exerciseId === 'page') {
        return (
            <SelectControl
                label={copy.exercises.page.control}
                value={String(columns)}
                onChange={value => onColumns(Number(value))}
                options={[
                    ['1', copy.exercises.page.options.one],
                    ['2', copy.exercises.page.options.two],
                ]}
            />
        );
    }
    return (
        <SelectControl
            label={copy.exercises.reading.control}
            value={String(readingSize)}
            onChange={value => onReadingSize(Number(value))}
            options={([16, 20, 24] as const).map(value => [
                String(value),
                copy.exercises.reading.options[`px${value}`],
            ])}
        />
    );
}

function SelectControl({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: ReadonlyArray<readonly [string, string]>;
}) {
    const id = useId();
    return (
        <div className="mt-5">
            <label htmlFor={id} className="block text-ui-control font-medium">
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={event => onChange(event.target.value)}
                className="mt-2 min-h-11 w-full border border-(--color-rule) bg-transparent px-3 text-ui-input"
            >
                {options.map(([optionValue, optionLabel]) => (
                    <option key={optionValue} value={optionValue}>
                        {optionLabel}
                    </option>
                ))}
            </select>
        </div>
    );
}

function FeatureStatus({
    copy,
    feature,
    ready,
}: {
    copy: ExerciseCopy;
    feature: CompositionFeatureId;
    ready: LoadedFace | null;
}) {
    const status = featureAvailability(feature, ready?.sheet.features ?? null);
    const text = copy.featureStatus[status].replace('{{tag}}', FEATURE_TAGS[feature]);
    return (
        <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)" role="status">
            {text}
        </p>
    );
}

type Proof = {
    a: string;
    b: string;
    parameters: Record<string, string | number | boolean>;
    lang?: string;
    styleA?: CSSProperties;
    styleB?: CSSProperties;
    columnsA?: PageColumns;
    columnsB?: PageColumns;
};

function exerciseProof({
    exerciseId,
    copy,
    microLanguage,
    feature,
    paragraph,
    columns,
    readingSize,
    uiLanguage,
}: {
    exerciseId: CompositionExerciseId;
    copy: ExerciseCopy;
    microLanguage: LangId;
    feature: CompositionFeatureId;
    paragraph: ParagraphVariant;
    columns: PageColumns;
    readingSize: ReadingSize;
    uiLanguage: 'fr' | 'en';
}): Proof {
    if (exerciseId === 'microtype') {
        const pair = microtypePair(microLanguage);
        return {
            a: pair.before,
            b: pair.after,
            lang: microLanguage,
            parameters: { convention: microLanguage, html: pair.html },
        };
    }
    if (exerciseId === 'features') {
        const text = copy.exercises.features.sample;
        return {
            a: text,
            b: text,
            styleB: { fontFeatureSettings: `"${FEATURE_TAGS[feature]}" 1` },
            parameters: { feature: FEATURE_TAGS[feature], cssRequested: true },
        };
    }
    if (exerciseId === 'paragraph') {
        const text = copy.exercises.paragraph.sample;
        return {
            a: text,
            b: text,
            lang: uiLanguage,
            styleA: { textAlign: 'left', hyphens: 'none' },
            styleB:
                paragraph === 'justify'
                    ? { textAlign: 'justify', hyphens: 'none' }
                    : { textAlign: 'left', hyphens: 'auto' },
            parameters: { treatment: paragraph, browserHyphenation: paragraph === 'hyphenate' },
        };
    }
    if (exerciseId === 'page') {
        const text = copy.exercises.page.sample;
        return {
            a: text,
            b: text,
            columnsA: 1,
            columnsB: columns,
            parameters: { columns, overallWidthConstant: true },
        };
    }
    const text = copy.exercises.reading.sample;
    return {
        a: text,
        b: text,
        styleA: { fontSize: '16px' },
        styleB: { fontSize: `${readingSize}px` },
        parameters: { referenceSizePx: 16, comparisonSizePx: readingSize },
    };
}

function ProofPanel({
    label,
    text,
    face,
    style,
    lang,
    columns = 1,
}: {
    label: string;
    text: string;
    face: Face;
    style?: CSSProperties;
    lang?: string;
    columns?: PageColumns;
}) {
    return (
        <article className="min-w-0 border border-(--color-rule) bg-(--color-paper-2) p-4">
            <h3 className="text-ui-caption font-medium tracking-[0.12em] text-(--color-ink-soft) uppercase">
                {label}
            </h3>
            <p
                className="mt-4 min-h-64 text-ui-lead leading-[1.55] [overflow-wrap:anywhere]"
                lang={lang}
                style={{
                    fontFamily: face.cssFamily,
                    columnCount: columns,
                    columnGap: '1.5rem',
                    ...style,
                }}
            >
                {text}
            </p>
        </article>
    );
}
