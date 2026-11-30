import { UiIcon } from '../components/UiIcon';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FACES, type Face, type FaceId } from '../data/library';
import {
    DEFAULT_PAIRING_RECIPE_ID,
    PAIRING_RECIPES,
    PAIR_LAYERS,
    availableWeights,
    defaultPairingAdjustments,
    pairingChoiceCss,
    pairingCatalogueOptions,
    pairingRecipe,
    type PairLayerId,
    type PairingBrief,
    type PairingChoiceReport,
} from '../data/appariement';
import { fontCatalogueEntry, sameRenderedRegularFile } from '../data/font-catalogue';
import { useProjectSetting } from '../lib/td-draft';
import { downloadBlob } from '../lib/zip-store';
import { referenceFace, useReferenceFonts } from '../lib/reference-fonts';
import { useFaceOutline } from '../lib/font-outline';
import { FaceLoadError } from '../components/FaceLoadError';
import { PairingApplications } from '../components/PairingApplications';

const asLayer = (value: string): PairLayerId =>
    PAIR_LAYERS.some(layer => layer.id === value) ? (value as PairLayerId) : 'recettes';
const asBrief = (value: string): PairingBrief | 'all' =>
    value === 'long-read' || value === 'table' || value === 'display' ? value : 'all';
const asWeight = (value: number, available: readonly (400 | 700)[]): 400 | 700 =>
    available.includes(value as 400 | 700) ? (value as 400 | 700) : available[0];
const faceRecord = (id: FaceId) => FACES.find(face => face.id === id)!;
const asFaceId = (value: string, fallback: FaceId): FaceId =>
    FACES.some(face => face.id === value) ? (value as FaceId) : fallback;
const bounded = (value: number, fallback: number, min: number, max: number) =>
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function PairingWorkshop({ face }: { face: Face }) {
    const { t } = useTranslation('rooms');
    const workshop = t($ => $.pairingWorkshop, { returnObjects: true });
    const references = useReferenceFonts();
    const [storedLayer, setLayer] = useProjectSetting(face.id, 'pairing.layer', 'recettes');
    const [storedRecipeId, setRecipeId] = useProjectSetting(
        face.id,
        'pairing.recipe',
        DEFAULT_PAIRING_RECIPE_ID
    );
    const [storedBrief, setBrief] = useProjectSetting(face.id, 'pairing.brief', 'all');
    const recipe = pairingRecipe(storedRecipeId);
    const defaults = defaultPairingAdjustments(recipe);
    // Read older projects without rewriting their stored choices or history.
    const [legacyPartner] = useProjectSetting(face.id, 'pairing.partner', '');
    const [legacySwapped] = useProjectSetting(face.id, 'pairing.swapped', false);
    const [legacyMatchX] = useProjectSetting(face.id, 'pairing.matchX', false);
    const validLegacyPartner = FACES.find(item => item.id === legacyPartner)?.id;
    const initialTitleFace = validLegacyPartner
        ? legacySwapped
            ? face.id
            : validLegacyPartner
        : recipe.title.faceId;
    const initialBodyFace = validLegacyPartner
        ? legacySwapped
            ? validLegacyPartner
            : face.id
        : recipe.body.faceId;
    const [storedTitleFaceId, setTitleFaceId] = useProjectSetting(
        face.id,
        'pairing.titleFace',
        initialTitleFace
    );
    const [storedBodyFaceId, setBodyFaceId] = useProjectSetting(
        face.id,
        'pairing.bodyFace',
        initialBodyFace
    );
    const [titleSize, setTitleSize] = useProjectSetting(
        face.id,
        'pairing.titleSize',
        defaults.titleSize
    );
    const [bodySize, setBodySize] = useProjectSetting(
        face.id,
        'pairing.bodySize',
        defaults.bodySize
    );
    const [bodyLeading, setBodyLeading] = useProjectSetting(
        face.id,
        'pairing.bodyLeading',
        defaults.bodyLeading
    );
    const [titleWeightRaw, setTitleWeight] = useProjectSetting(
        face.id,
        'pairing.titleWeight',
        defaults.titleWeight
    );
    const [bodyWeightRaw, setBodyWeight] = useProjectSetting(
        face.id,
        'pairing.bodyWeight',
        defaults.bodyWeight
    );
    const [comparisonRaw, setComparison] = useProjectSetting(
        face.id,
        'pairing.comparison',
        validLegacyPartner && legacyMatchX ? 'x-height' : 'same-size'
    );
    const layer = asLayer(storedLayer);
    const brief = asBrief(storedBrief);
    const comparison = comparisonRaw === 'x-height' ? 'x-height' : 'same-size';
    const titleFaceId = asFaceId(storedTitleFaceId, recipe.title.faceId);
    const bodyFaceId = asFaceId(storedBodyFaceId, recipe.body.faceId);
    const titleReferences = references.fonts.filter(font => font.faceId === titleFaceId);
    const bodyReferences = references.fonts.filter(font => font.faceId === bodyFaceId);
    const titleFace = referenceFace(faceRecord(titleFaceId), titleReferences);
    const bodyFace = referenceFace(faceRecord(bodyFaceId), bodyReferences);
    const titleEntry = fontCatalogueEntry(faceRecord(titleFaceId), titleReferences);
    const bodyEntry = fontCatalogueEntry(faceRecord(bodyFaceId), bodyReferences);
    const titleWeights = titleEntry.cuts
        .filter(cut => cut.style === 'normal')
        .map(cut => cut.weight)
        .filter((weight, index, list) => list.indexOf(weight) === index);
    const bodyWeights = bodyEntry.cuts
        .filter(cut => cut.style === 'normal')
        .map(cut => cut.weight)
        .filter((weight, index, list) => list.indexOf(weight) === index);
    const titleWeight = asWeight(
        titleWeightRaw,
        titleWeights.length ? titleWeights : availableWeights(titleFaceId)
    );
    const bodyWeight = asWeight(
        bodyWeightRaw,
        bodyWeights.length ? bodyWeights : availableWeights(bodyFaceId)
    );
    const safeTitleSize = bounded(titleSize, defaults.titleSize, 28, 72);
    const safeBodySize = bounded(bodySize, defaults.bodySize, 16, 28);
    const safeBodyLeading = bounded(bodyLeading, defaults.bodyLeading, 1.2, 1.9);
    const recipesCopy = workshop.recipes;
    const copy = recipesCopy[recipe.id as keyof typeof recipesCopy];
    const filtered =
        brief === 'all'
            ? PAIRING_RECIPES
            : PAIRING_RECIPES.filter(item => item.briefs.includes(brief));
    const sameFile = sameRenderedRegularFile(
        titleEntry,
        bodyEntry,
        titleReferences,
        bodyReferences
    );
    const titleOutline = useFaceOutline(titleFaceId);
    const bodyOutline = useFaceOutline(bodyFaceId);
    const metricsReady =
        titleOutline.status === 'ready' &&
        bodyOutline.status === 'ready' &&
        Number.isFinite(titleOutline.face.metrics.xHeight) &&
        titleOutline.face.metrics.xHeight > 0 &&
        Number.isFinite(titleOutline.face.metrics.unitsPerEm) &&
        titleOutline.face.metrics.unitsPerEm > 0 &&
        Number.isFinite(bodyOutline.face.metrics.xHeight) &&
        bodyOutline.face.metrics.xHeight > 0 &&
        Number.isFinite(bodyOutline.face.metrics.unitsPerEm) &&
        bodyOutline.face.metrics.unitsPerEm > 0;
    const activeComparison = metricsReady ? comparison : 'same-size';
    const xRatio = useMemo(() => {
        if (titleOutline.status !== 'ready' || bodyOutline.status !== 'ready') return 1;
        const titleX = titleOutline.face.metrics.xHeight / titleOutline.face.metrics.unitsPerEm;
        const bodyX = bodyOutline.face.metrics.xHeight / bodyOutline.face.metrics.unitsPerEm;
        return titleX > 0 && bodyX > 0 ? titleX / bodyX : 1;
    }, [bodyOutline, titleOutline]);

    const chooseRecipe = (id: string) => {
        const next = pairingRecipe(id);
        const settings = defaultPairingAdjustments(next);
        setRecipeId(next.id);
        setTitleFaceId(next.title.faceId);
        setBodyFaceId(next.body.faceId);
        setTitleSize(settings.titleSize);
        setBodySize(settings.bodySize);
        setBodyLeading(settings.bodyLeading);
        setTitleWeight(settings.titleWeight);
        setBodyWeight(settings.bodyWeight);
    };

    const report = (): PairingChoiceReport => ({
        format: 'atelier-pairing-choice-v1',
        recipeId: recipe.id,
        title: {
            family: titleEntry.renderedFamily,
            courseFaceId: titleFaceId,
            sizePx: safeTitleSize,
            weight: titleWeight,
            lineHeight: recipe.title.lineHeight,
        },
        body: {
            family: bodyEntry.renderedFamily,
            courseFaceId: bodyFaceId,
            sizePx: safeBodySize,
            weight: bodyWeight,
            lineHeight: safeBodyLeading,
        },
        comparison: activeComparison,
        rationale: copy.compare,
        limits: copy.limits,
        alternative: copy.alternative,
        source: recipe.source,
    });
    const exportReport = () =>
        downloadBlob(
            new Blob([`${JSON.stringify(report(), null, 2)}\n`], { type: 'application/json' }),
            `atelier-pairing-${recipe.id}.json`
        );
    const exportCss = () =>
        downloadBlob(
            new Blob([pairingChoiceCss(report())], { type: 'text/css' }),
            `atelier-pairing-${recipe.id}.css`
        );

    return (
        <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
            <div className="min-w-0">
                <header className="border-b border-(--color-rule) px-5 py-8 md:px-8">
                    <p className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                        {workshop.roomLabel}
                    </p>
                    <h1 className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                        {workshop.title}
                    </h1>
                    <p className="mt-4 max-w-[65ch] text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {workshop.intro}
                    </p>
                </header>
                <nav
                    className="flex overflow-x-auto border-b border-(--color-rule)"
                    aria-label={workshop.roomLabel}
                >
                    {PAIR_LAYERS.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={layer === item.id ? 'page' : undefined}
                            onClick={() => setLayer(item.id)}
                            className={`min-h-11 shrink-0 border-b-2 px-4 text-ui-control ${layer === item.id ? 'border-(--color-ink)' : 'border-transparent'}`}
                        >
                            {workshop.layers[item.id]}
                        </button>
                    ))}
                </nav>
                {layer === 'recettes' ? (
                    <section className="px-5 py-6 md:px-8" aria-labelledby="pair-recipes-title">
                        <h2 id="pair-recipes-title" className="sr-only">
                            {workshop.layers.recettes}
                        </h2>
                        <div
                            className="mb-5 flex flex-wrap gap-1"
                            role="group"
                            aria-label={workshop.controls.recipe}
                        >
                            {(['all', 'long-read', 'table', 'display'] as const).map(id => (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={brief === id}
                                    onClick={() => setBrief(id)}
                                    className="min-h-11 border border-(--color-rule) px-3 text-ui-control"
                                    style={{
                                        background: brief === id ? 'var(--color-ink)' : undefined,
                                        color: brief === id ? 'var(--color-paper)' : undefined,
                                    }}
                                >
                                    {id === 'all'
                                        ? workshop.briefs.all
                                        : id === 'long-read'
                                          ? workshop.briefs.longRead
                                          : id === 'table'
                                            ? workshop.briefs.table
                                            : workshop.briefs.display}
                                </button>
                            ))}
                        </div>
                        <ul className="grid gap-3 md:grid-cols-2">
                            {filtered.map(item => {
                                const itemCopy = recipesCopy[item.id as keyof typeof recipesCopy];
                                const cardTitleFace = faceRecord(item.title.faceId);
                                const cardBodyFace = faceRecord(item.body.faceId);
                                const selected = item.id === recipe.id;
                                return (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            onClick={() => chooseRecipe(item.id)}
                                            aria-pressed={selected}
                                            className={`studio-card min-h-11 w-full p-5 text-left transition-all ${
                                                selected
                                                    ? 'border-(--color-proof) ring-1 ring-(--color-proof)'
                                                    : 'hover:border-(--color-ink)'
                                            }`}
                                        >
                                            <span className="flex items-center justify-between gap-2">
                                                <span className="studio-badge text-(--color-ink-soft)">
                                                    {item.kind === 'candidate'
                                                        ? workshop.kinds.candidate
                                                        : item.kind === 'single-family'
                                                          ? workshop.kinds.singleFamily
                                                          : workshop.kinds.twoSerif}
                                                </span>
                                                <span className="text-[0.75rem] font-medium text-(--color-ink-muted)">
                                                    {selected ? '●' : ''}
                                                </span>
                                            </span>
                                            <strong className="mt-3 block text-ui-title font-semibold text-(--color-ink)">
                                                {itemCopy.name}
                                            </strong>
                                            <span
                                                aria-hidden="true"
                                                className="mt-3 block rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-3"
                                            >
                                                <span
                                                    className="block text-[1.45rem] leading-tight tracking-[-0.02em] text-(--color-ink)"
                                                    style={{
                                                        fontFamily: cardTitleFace.cssFamily,
                                                        fontWeight: item.title.weight,
                                                    }}
                                                >
                                                    Aa · Contraste & rythme
                                                </span>
                                                <span
                                                    className="mt-1 block text-[0.86rem] leading-snug text-(--color-ink-soft)"
                                                    style={{
                                                        fontFamily: cardBodyFace.cssFamily,
                                                        fontWeight: item.body.weight,
                                                    }}
                                                >
                                                    Portez ce vieux whisky au juge blond qui fume.
                                                </span>
                                            </span>
                                            <span className="mt-3 block text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                                {itemCopy.usage}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ) : (
                    <ComparisonStage
                        layer={layer}
                        titleFace={titleFace}
                        bodyFace={bodyFace}
                        titleSize={safeTitleSize}
                        titleLeading={recipe.title.lineHeight}
                        bodySize={safeBodySize}
                        bodyLeading={safeBodyLeading}
                        titleWeight={titleWeight}
                        bodyWeight={bodyWeight}
                        swappedTitleWeight={asWeight(titleWeight, bodyWeights)}
                        swappedBodyWeight={asWeight(bodyWeight, titleWeights)}
                        comparison={activeComparison}
                        xRatio={xRatio}
                        titleItalic={titleEntry.cuts.some(cut => cut.slot === 'italic')}
                        bodyItalic={bodyEntry.cuts.some(cut => cut.slot === 'italic')}
                    />
                )}
                <PairingApplications
                    titleFace={titleFace}
                    bodyFace={bodyFace}
                    titleSize={safeTitleSize}
                    titleLeading={recipe.title.lineHeight}
                    bodySize={safeBodySize}
                    bodyLeading={safeBodyLeading}
                    titleWeight={titleWeight}
                    bodyWeight={bodyWeight}
                />
            </div>
            <aside className="border-t border-(--color-rule) lg:border-t-0 lg:border-l">
                <div className="border-b border-(--color-rule) px-5 py-6 md:px-8">
                    <p className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                        {workshop.labels.rendered}
                    </p>
                    <h2 className="mt-2 text-ui-section leading-tight">
                        {titleEntry.renderedFamily} + {bodyEntry.renderedFamily}
                    </h2>
                    {references.fonts.some(
                        font => font.faceId === titleFaceId || font.faceId === bodyFaceId
                    ) && (
                        <p className="mt-3 text-ui-body leading-relaxed text-(--color-proof-text)">
                            {workshop.localOverride}
                        </p>
                    )}
                    {(titleFaceId !== recipe.title.faceId || bodyFaceId !== recipe.body.faceId) && (
                        <p className="mt-3 text-ui-body leading-relaxed text-(--color-proof-text)">
                            {workshop.recipeOverride}
                        </p>
                    )}
                    {sameFile && (
                        <p className="mt-3 text-ui-body leading-relaxed">{workshop.sameFile}</p>
                    )}
                </div>
                <dl className="grid gap-4 px-5 py-6 text-ui-body md:px-8">
                    <Detail label={workshop.labels.usage} value={copy.usage} />
                    <Detail label={workshop.labels.audience} value={copy.audience} />
                    <Detail label={workshop.labels.support} value={copy.support} />
                    <Detail label={workshop.labels.compare} value={copy.compare} />
                    <Detail label={workshop.labels.limits} value={copy.limits} />
                    <Detail label={workshop.labels.alternative} value={copy.alternative} />
                    <Detail label={workshop.labels.example} value={copy.example} />
                </dl>
                <fieldset className="border-y border-(--color-rule) px-5 py-6 md:px-8">
                    <legend className="text-ui-title">{workshop.layers.voix}</legend>
                    <FamilySelect
                        label={workshop.controls.titleFamily}
                        value={titleFaceId}
                        references={references.fonts}
                        onChange={setTitleFaceId}
                    />
                    <FamilySelect
                        label={workshop.controls.bodyFamily}
                        value={bodyFaceId}
                        references={references.fonts}
                        onChange={setBodyFaceId}
                    />
                    <button
                        type="button"
                        className="mt-3 min-h-11 w-full border border-(--color-ink) px-3 text-ui-control"
                        onClick={() => {
                            setTitleFaceId(bodyFaceId);
                            setBodyFaceId(titleFaceId);
                            setTitleWeight(bodyWeight);
                            setBodyWeight(titleWeight);
                        }}
                    >
                        {workshop.controls.swap}
                    </button>
                    <Range
                        label={workshop.controls.titleSize}
                        value={safeTitleSize}
                        min={28}
                        max={72}
                        step={1}
                        onChange={setTitleSize}
                    />
                    <Range
                        label={workshop.controls.bodySize}
                        value={safeBodySize}
                        min={16}
                        max={28}
                        step={1}
                        onChange={setBodySize}
                    />
                    <Range
                        label={workshop.controls.bodyLeading}
                        value={safeBodyLeading}
                        min={1.2}
                        max={1.9}
                        step={0.05}
                        onChange={setBodyLeading}
                    />
                    <SelectWeight
                        label={workshop.controls.titleWeight}
                        value={titleWeight}
                        weights={titleWeights}
                        onChange={setTitleWeight}
                    />
                    <SelectWeight
                        label={workshop.controls.bodyWeight}
                        value={bodyWeight}
                        weights={bodyWeights}
                        onChange={setBodyWeight}
                    />
                </fieldset>
                <fieldset className="px-5 py-6 md:px-8">
                    <legend className="text-ui-title">{workshop.layers.xheight}</legend>
                    <label className="mt-3 flex min-h-11 items-center gap-3 text-ui-body">
                        <input
                            type="radio"
                            name="pair-comparison"
                            checked={activeComparison === 'same-size'}
                            onChange={() => setComparison('same-size')}
                        />
                        {workshop.controls.sameSize}
                    </label>
                    <label className="flex min-h-11 items-center gap-3 text-ui-body">
                        <input
                            type="radio"
                            name="pair-comparison"
                            checked={activeComparison === 'x-height'}
                            disabled={!metricsReady}
                            onChange={() => setComparison('x-height')}
                        />
                        {workshop.controls.xHeight}
                    </label>
                    {!metricsReady &&
                        (titleOutline.status === 'error' ? (
                            <FaceLoadError
                                message={workshop.metricsError}
                                onRetry={titleOutline.retry}
                            />
                        ) : bodyOutline.status === 'error' ? (
                            <FaceLoadError
                                message={workshop.metricsError}
                                onRetry={bodyOutline.retry}
                            />
                        ) : (
                            <p className="mt-2 text-ui-body text-(--color-ink-soft)" role="status">
                                {workshop.metricsLoading}
                            </p>
                        ))}
                    <p className="mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {workshop.scaleCopy}
                    </p>
                </fieldset>
                <div className="border-t border-(--color-rule) px-5 py-6 md:px-8">
                    <p className="text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase">
                        {workshop.labels.source}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        <a
                            className="underline underline-offset-4"
                            href={recipe.source.url}
                            target="_blank"
                            rel="noreferrer"
                        >
                            {recipe.source.label}
                        </a>
                        . {workshop.sourceStatus}
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-1 border-t border-(--color-rule) p-5 md:p-8">
                    <button
                        type="button"
                        onClick={exportReport}
                        className="min-h-11 border border-(--color-ink) px-3 text-ui-control"
                    >
                        <span className="action-with-icon">
                            <UiIcon name="download" />
                            {workshop.controls.exportReport}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={exportCss}
                        className="min-h-11 bg-(--color-ink) px-3 text-ui-control text-(--color-paper)"
                    >
                        <span className="action-with-icon">
                            <UiIcon name="download" />
                            {workshop.controls.exportCss}
                        </span>
                    </button>
                    <p
                        className="col-span-2 mt-2 text-ui-body leading-relaxed text-(--color-ink-soft)"
                        role="status"
                    >
                        {workshop.exportStatus}
                    </p>
                </div>
            </aside>
        </div>
    );
}

function ComparisonStage({
    layer,
    titleFace,
    bodyFace,
    titleSize,
    titleLeading,
    bodySize,
    bodyLeading,
    titleWeight,
    bodyWeight,
    swappedTitleWeight,
    swappedBodyWeight,
    comparison,
    xRatio,
    titleItalic,
    bodyItalic,
}: {
    layer: PairLayerId;
    titleFace: Face;
    bodyFace: Face;
    titleSize: number;
    titleLeading: number;
    bodySize: number;
    bodyLeading: number;
    titleWeight: number;
    bodyWeight: number;
    swappedTitleWeight: number;
    swappedBodyWeight: number;
    comparison: 'same-size' | 'x-height';
    xRatio: number;
    titleItalic: boolean;
    bodyItalic: boolean;
}) {
    const { t } = useTranslation('rooms');
    const workshop = t($ => $.pairingWorkshop, { returnObjects: true });
    const secondTitleSize = comparison === 'x-height' ? titleSize * xRatio : titleSize;
    const secondBodySize = comparison === 'x-height' ? bodySize / xRatio : bodySize;
    if (layer === 'pieges')
        return (
            <section className="px-5 py-10 md:px-8">
                <h2 className="text-ui-section">{workshop.layers.pieges}</h2>
                <p className="mt-4 max-w-[65ch] text-ui-body leading-relaxed">
                    {workshop.limitsCopy}
                </p>
            </section>
        );
    return (
        <section className="px-5 py-8 md:px-8" aria-label={workshop.comparison.caption}>
            <p className="mb-5 text-ui-body text-(--color-ink-soft)">
                {workshop.comparison.caption}
            </p>
            <div className="grid gap-px bg-(--color-rule) md:grid-cols-2">
                <Proof
                    label="A"
                    titleFace={titleFace}
                    bodyFace={bodyFace}
                    titleSize={titleSize}
                    titleLeading={titleLeading}
                    bodySize={bodySize}
                    bodyLeading={bodyLeading}
                    titleWeight={titleWeight}
                    bodyWeight={bodyWeight}
                    italic={bodyItalic}
                />
                <Proof
                    label="B"
                    titleFace={bodyFace}
                    bodyFace={titleFace}
                    titleSize={secondTitleSize}
                    titleLeading={titleLeading}
                    bodySize={secondBodySize}
                    bodyLeading={bodyLeading}
                    titleWeight={swappedTitleWeight}
                    bodyWeight={swappedBodyWeight}
                    italic={titleItalic}
                />
            </div>
        </section>
    );
}

function Proof({
    label,
    titleFace,
    bodyFace,
    titleSize,
    titleLeading,
    bodySize,
    bodyLeading,
    titleWeight,
    bodyWeight,
    italic,
}: {
    label: string;
    titleFace: Face;
    bodyFace: Face;
    titleSize: number;
    titleLeading: number;
    bodySize: number;
    bodyLeading: number;
    titleWeight: number;
    bodyWeight: number;
    italic: boolean;
}) {
    const { t } = useTranslation('rooms');
    const workshop = t($ => $.pairingWorkshop, { returnObjects: true });
    return (
        <article className="min-w-0 bg-(--color-paper) p-5 md:p-7">
            <p className="mb-5 text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase">
                {label} ·{' '}
                {titleFace.renderedFamily ?? titleFace.cssFamily.split(',')[0].replaceAll('"', '')}{' '}
                → {bodyFace.renderedFamily ?? bodyFace.cssFamily.split(',')[0].replaceAll('"', '')}
            </p>
            <h2
                style={{
                    fontFamily: titleFace.cssFamily,
                    fontSize: titleSize,
                    lineHeight: titleLeading,
                    fontWeight: titleWeight,
                    overflowWrap: 'anywhere',
                }}
                className="max-w-[14ch] tracking-[-0.03em]"
            >
                {workshop.comparison.title}
            </h2>
            <p
                style={{
                    fontFamily: bodyFace.cssFamily,
                    fontSize: bodySize,
                    lineHeight: bodyLeading,
                    fontWeight: bodyWeight,
                }}
                className="mt-6 max-w-[36rem]"
            >
                {workshop.comparison.body}
            </p>
            {italic && (
                <p className="mt-4 text-ui-body">
                    <em style={{ fontFamily: bodyFace.cssFamily }}>{workshop.italicProof}</em>
                </p>
            )}
        </article>
    );
}
function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-ui-caption tracking-[0.12em] text-(--color-ink-soft) uppercase">
                {label}
            </dt>
            <dd className="mt-1 leading-relaxed">{value}</dd>
        </div>
    );
}
function Range({
    label,
    value,
    min,
    max,
    step,
    onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}) {
    return (
        <label className="mt-4 block text-ui-body">
            <span className="sr-only">{label}</span>
            <span className="flex justify-between gap-3" aria-hidden="true">
                <span>{label}</span>
                <output>{value}</output>
            </span>
            <input
                className="mt-2 min-h-11 w-full"
                type="range"
                aria-label={label}
                value={value}
                min={min}
                max={max}
                step={step}
                onChange={event => onChange(Number(event.target.value))}
            />
        </label>
    );
}
function SelectWeight({
    label,
    value,
    weights,
    onChange,
}: {
    label: string;
    value: number;
    weights: readonly number[];
    onChange: (value: number) => void;
}) {
    return (
        <label className="mt-4 block text-ui-body">
            {label}
            <select
                className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent text-ui-input"
                value={value}
                onChange={event => onChange(Number(event.target.value))}
            >
                {weights.map(weight => (
                    <option key={weight} value={weight}>
                        {weight}
                    </option>
                ))}
            </select>
        </label>
    );
}
function FamilySelect({
    label,
    value,
    references,
    onChange,
}: {
    label: string;
    value: FaceId;
    references: ReturnType<typeof useReferenceFonts>['fonts'];
    onChange: (value: FaceId) => void;
}) {
    const entries = FACES.map(face => fontCatalogueEntry(face, references));
    const options = pairingCatalogueOptions(entries, value, references);
    return (
        <label className="mt-4 block text-ui-body">
            {label}
            <select
                className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent text-ui-input"
                value={value}
                onChange={event => onChange(event.target.value as FaceId)}
            >
                {options.map(entry => {
                    return (
                        <option key={entry.courseFaceId} value={entry.courseFaceId}>
                            {entry.renderedFamily}
                        </option>
                    );
                })}
            </select>
        </label>
    );
}
