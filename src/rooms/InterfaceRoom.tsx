import {
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type FormEvent,
    type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import type { Face } from '../data/library';
import type { FontDisplayStrategy, WebfontRecipeId } from '../lib/webfont-load';
import { InterfaceWebfontLab } from './InterfaceWebfontLab';
import './InterfaceRoom.css';

type ViewportId = 'phone' | 'tablet' | 'desktop';
type ContentId = 'standard' | 'long' | 'rtl';
type DensityId = 'comfortable' | 'compact';
type StateId = 'ready' | 'empty' | 'error';

const VIEWPORTS: ReadonlyArray<{ id: ViewportId; width: number }> = [
    { id: 'phone', width: 320 },
    { id: 'tablet', width: 720 },
    { id: 'desktop', width: 1120 },
];

const CONTENTS: readonly ContentId[] = ['standard', 'long', 'rtl'];
const DENSITIES: readonly DensityId[] = ['comfortable', 'compact'];
const STATES: readonly StateId[] = ['ready', 'empty', 'error'];

type ProductCopy = {
    navigation: string;
    currentPage: string;
    metrics: string;
    brand: string;
    eyebrow: string;
    title: string;
    intro: string;
    heroLabel: string;
    heroValue: string;
    heroContext: string;
    secondaryLabel: string;
    secondaryValue: string;
    formTitle: string;
    fieldLabel: string;
    fieldHint: string;
    placeholder: string;
    submit: string;
    submitted: string;
    tableTitle: string;
    tableCaption: string;
    itemHeader: string;
    ownerHeader: string;
    statusHeader: string;
    rows: ReadonlyArray<{ item: string; owner: string; status: string }>;
    emptyTitle: string;
    emptyBody: string;
    error: string;
};

type PreviewProperties = CSSProperties & {
    '--lab-label': string;
    '--lab-body': string;
    '--lab-title': string;
    '--lab-leading': number;
    '--lab-letter': string;
    '--lab-word': string;
    '--lab-paragraph': string;
};

export function InterfaceRoom({ face }: { face: Face }) {
    const { t } = useTranslation('rooms');
    const [viewport, setViewport] = useState<ViewportId>('desktop');
    const [content, setContent] = useState<ContentId>('standard');
    const [density, setDensity] = useState<DensityId>('comfortable');
    const [state, setState] = useState<StateId>('ready');
    const [textScale, setTextScale] = useState(100);
    const [stressSpacing, setStressSpacing] = useState(false);
    const [renderedWidth, setRenderedWidth] = useState<number | null>(null);
    const [fontDisplay, setFontDisplay] = useState<FontDisplayStrategy>('swap');
    const [webfontRecipe, setWebfontRecipe] = useState<WebfontRecipeId>('static-regular');

    const viewportWidth = VIEWPORTS.find(option => option.id === viewport)?.width ?? 320;
    const copy = productCopy(content, t);
    const isRtl = content === 'rtl';
    const compact = density === 'compact';
    const scaled = textScale / 100;
    const previewStyle = previewProperties({
        viewportWidth,
        cssFamily: face.cssFamily,
        scaled,
        stressSpacing,
        compact,
        isRtl,
    });

    return (
        <RoomFrame face={face}>
            <RoomStage className="min-w-0">
                <RoomHeader
                    title={t($ => $.interfaceLab.title)}
                    label={t($ => $.interfaceLab.roomLabel)}
                    titleClassName="max-w-[24ch]"
                />

                <div className="flex min-w-0 flex-1 items-start justify-center overflow-hidden px-4 py-8 sm:px-8">
                    <ProductPreview
                        copy={copy}
                        isRtl={isRtl}
                        compact={compact}
                        state={state}
                        stressSpacing={stressSpacing}
                        onWidthChange={setRenderedWidth}
                        style={previewStyle}
                    />
                </div>
            </RoomStage>

            <RoomAside>
                <LabControls
                    viewport={viewport}
                    content={content}
                    density={density}
                    state={state}
                    textScale={textScale}
                    stressSpacing={stressSpacing}
                    onViewportChange={setViewport}
                    onContentChange={setContent}
                    onDensityChange={setDensity}
                    onStateChange={setState}
                    onTextScaleChange={setTextScale}
                    onStressSpacingChange={setStressSpacing}
                />
                <InterfaceWebfontLab
                    display={fontDisplay}
                    recipe={webfontRecipe}
                    previewFamily={face.cssFamily}
                    onDisplayChange={setFontDisplay}
                    onRecipeChange={setWebfontRecipe}
                />
                <Diagnostics
                    face={face}
                    viewportWidth={viewportWidth}
                    renderedWidth={renderedWidth}
                    scaled={scaled}
                    stressSpacing={stressSpacing}
                    isRtl={isRtl}
                    compact={compact}
                />
            </RoomAside>
        </RoomFrame>
    );
}

function ProductPreview({
    copy,
    isRtl,
    compact,
    state,
    stressSpacing,
    onWidthChange,
    style,
}: {
    copy: ProductCopy;
    isRtl: boolean;
    compact: boolean;
    state: StateId;
    stressSpacing: boolean;
    onWidthChange: (width: number) => void;
    style: PreviewProperties;
}) {
    const previewRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const element = previewRef.current;
        if (!element || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() =>
            onWidthChange(Math.round(element.getBoundingClientRect().width))
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [onWidthChange]);

    return (
        <article
            ref={previewRef}
            data-testid="product-preview"
            data-text-spacing={stressSpacing}
            dir={isRtl ? 'rtl' : 'ltr'}
            lang={isRtl ? 'ar' : undefined}
            className="interface-product w-full min-w-0 border border-(--color-rule) bg-(--color-paper-2) text-(--color-ink) shadow-[0_12px_36px_rgba(28,27,24,0.08)] [&_.lab-paragraph]:mb-[var(--lab-paragraph)]"
            style={style}
        >
            <header
                className={`flex min-w-0 flex-wrap items-center justify-between border-b border-(--color-rule) ${compact ? 'gap-2 px-3 py-2' : 'gap-4 px-5 py-4'}`}
            >
                <p className="min-w-0 text-[length:var(--lab-body)] leading-[var(--lab-leading)] font-semibold tracking-[var(--lab-letter)] [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]">
                    {copy.brand}
                </p>
                <nav aria-label={copy.navigation}>
                    <span
                        aria-current="page"
                        className="inline-flex min-h-11 items-center border-b-2 border-(--color-proof) text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] [word-spacing:var(--lab-word)]"
                    >
                        {copy.currentPage}
                    </span>
                </nav>
            </header>

            <div className={compact ? 'p-3' : 'p-5'}>
                <p className="lab-paragraph text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [word-spacing:var(--lab-word)]">
                    {copy.eyebrow}
                </p>
                <h2 className="max-w-[19ch] text-[length:var(--lab-title)] leading-[1.08] font-semibold tracking-[-0.025em] [overflow-wrap:anywhere]">
                    {copy.title}
                </h2>
                <p className="lab-paragraph mt-3 max-w-[62ch] text-[length:var(--lab-body)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]">
                    {copy.intro}
                </p>

                <ProductMetrics copy={copy} compact={compact} />

                <div
                    className={`lab-columns grid min-w-0 ${compact ? 'gap-4 pt-4' : 'gap-6 pt-6'}`}
                >
                    <InviteForm
                        key={`${state}-${copy.title}`}
                        copy={copy}
                        hasError={state === 'error'}
                    />
                    <WorkshopList copy={copy} empty={state === 'empty'} />
                </div>
            </div>
        </article>
    );
}

function ProductMetrics({ copy, compact }: { copy: ProductCopy; compact: boolean }) {
    return (
        <section
            aria-label={copy.metrics}
            className={`lab-metrics grid min-w-0 border-y border-(--color-rule) ${compact ? 'gap-3 py-3' : 'gap-5 py-5'}`}
        >
            <div className="min-w-0">
                <p className="text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [word-spacing:var(--lab-word)]">
                    {copy.heroLabel}
                </p>
                <div className="mt-1 flex min-w-0 flex-wrap items-end gap-x-4 gap-y-2">
                    <strong className="text-[length:var(--lab-title)] leading-none font-semibold tabular-nums">
                        {copy.heroValue}
                    </strong>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 112 32"
                        className="mb-1 h-8 w-28 shrink-0 text-(--color-proof-text)"
                    >
                        <polyline
                            points="1,27 18,22 35,24 53,13 70,17 88,6 111,9"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                </div>
                <p className="mt-2 text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [word-spacing:var(--lab-word)]">
                    {copy.heroContext}
                </p>
            </div>
            <div className="lab-secondary-metric min-w-0">
                <p className="text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [word-spacing:var(--lab-word)]">
                    {copy.secondaryLabel}
                </p>
                <p className="mt-1 text-[length:var(--lab-body)] leading-[var(--lab-leading)] font-semibold tabular-nums tracking-[var(--lab-letter)] [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]">
                    {copy.secondaryValue}
                </p>
            </div>
        </section>
    );
}

function InviteForm({ copy, hasError }: { copy: ProductCopy; hasError: boolean }) {
    const [submitted, setSubmitted] = useState(false);
    const [invalid, setInvalid] = useState(false);
    const showError = hasError || invalid;
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const field = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
        const valid = field.validity.valid && !hasError;
        setInvalid(!valid);
        setSubmitted(valid);
        if (!valid) field.focus();
    }

    return (
        <form className="min-w-0" onSubmit={handleSubmit} noValidate>
            <h3 className="text-[length:var(--lab-body)] leading-[var(--lab-leading)] font-semibold tracking-[var(--lab-letter)] [word-spacing:var(--lab-word)]">
                {copy.formTitle}
            </h3>
            <label
                htmlFor="interface-lab-email"
                className="mt-4 block text-[length:var(--lab-label)] leading-[var(--lab-leading)] font-medium tracking-[var(--lab-letter)] [word-spacing:var(--lab-word)]"
            >
                {copy.fieldLabel}
            </label>
            <p
                id="interface-lab-email-hint"
                className="mt-1 text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]"
            >
                {copy.fieldHint}
            </p>
            <input
                id="interface-lab-email"
                name="email"
                type="email"
                required
                style={{ fontSize: 'var(--lab-body)' }}
                onChange={() => {
                    setInvalid(false);
                    setSubmitted(false);
                }}
                autoComplete="email"
                placeholder={copy.placeholder}
                aria-invalid={showError || undefined}
                aria-describedby={`interface-lab-email-hint${showError ? ' interface-lab-email-error' : ''}`}
                className="mt-3 min-h-11 w-full min-w-0 border border-(--color-rule) bg-(--color-paper) px-3 text-[length:var(--lab-body)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] outline-none [word-spacing:var(--lab-word)] focus:border-(--color-ink) focus:ring-2 focus:ring-(--color-ink) focus:ring-offset-2 focus:ring-offset-(--color-paper-2)"
            />
            {showError && (
                <p
                    id="interface-lab-email-error"
                    role="alert"
                    className="mt-2 border-s-2 border-(--color-proof) ps-2 text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-proof-text) [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]"
                >
                    {copy.error}
                </p>
            )}
            <button
                type="submit"
                className="mt-4 min-h-11 max-w-full bg-(--color-ink) px-4 text-[length:var(--lab-label)] leading-[var(--lab-leading)] font-semibold tracking-[var(--lab-letter)] text-(--color-paper) [overflow-wrap:anywhere] [word-spacing:var(--lab-word)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-ink)"
            >
                {copy.submit}
            </button>
            <p
                aria-live="polite"
                className="mt-2 min-h-[1.5em] text-[length:var(--lab-label)] leading-[var(--lab-leading)] text-(--color-ink-soft)"
            >
                {submitted ? copy.submitted : ''}
            </p>
        </form>
    );
}

function WorkshopList({ copy, empty }: { copy: ProductCopy; empty: boolean }) {
    return (
        <section className="min-w-0" aria-labelledby="interface-table-title">
            <h3
                id="interface-table-title"
                className="text-[length:var(--lab-body)] leading-[var(--lab-leading)] font-semibold tracking-[var(--lab-letter)] [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]"
            >
                {copy.tableTitle}
            </h3>
            {empty ? (
                <div
                    role="status"
                    className="mt-4 border border-dashed border-(--color-rule) px-4 py-8 text-center"
                >
                    <span
                        aria-hidden="true"
                        className="mx-auto block h-8 w-8 border border-(--color-rule) [box-shadow:8px_8px_0_var(--color-paper),8px_8px_0_1px_var(--color-rule)]"
                    />
                    <p className="mt-5 text-[length:var(--lab-body)] leading-[var(--lab-leading)] font-semibold tracking-[var(--lab-letter)] [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]">
                        {copy.emptyTitle}
                    </p>
                    <p className="mt-2 text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] text-(--color-ink-soft) [overflow-wrap:anywhere] [word-spacing:var(--lab-word)]">
                        {copy.emptyBody}
                    </p>
                </div>
            ) : (
                <WorkshopTable copy={copy} />
            )}
        </section>
    );
}

// A named scroll region needs a tab stop for native keyboard panning.
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */
function WorkshopTable({ copy }: { copy: ProductCopy }) {
    return (
        <div
            data-testid="product-table-scroller"
            tabIndex={0}
            role="region"
            aria-label={copy.tableCaption}
            data-keyboard-scope="local"
            className="mt-4 max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2"
        >
            <table className="w-full min-w-[34rem] border-collapse text-[length:var(--lab-label)] leading-[var(--lab-leading)] tracking-[var(--lab-letter)] [word-spacing:var(--lab-word)]">
                <caption className="sr-only">{copy.tableCaption}</caption>
                <thead>
                    <tr className="border-y border-(--color-rule) text-(--color-ink-soft)">
                        <th scope="col" className="px-3 py-3 text-start font-medium">
                            {copy.itemHeader}
                        </th>
                        <th scope="col" className="px-3 py-3 text-start font-medium">
                            {copy.ownerHeader}
                        </th>
                        <th scope="col" className="px-3 py-3 text-end font-medium">
                            {copy.statusHeader}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {copy.rows.map(row => (
                        <tr
                            key={`${row.item}-${row.owner}`}
                            className="border-b border-(--color-rule) hover:bg-(--color-paper)"
                        >
                            <th
                                scope="row"
                                className="max-w-[20rem] px-3 py-3 text-start font-medium [overflow-wrap:anywhere]"
                            >
                                {row.item}
                            </th>
                            <td className="px-3 py-3 [overflow-wrap:anywhere]">{row.owner}</td>
                            <td className="px-3 py-3 text-end whitespace-nowrap tabular-nums">
                                <span
                                    aria-hidden="true"
                                    className="me-2 inline-block h-2 w-2 bg-(--color-proof)"
                                />
                                {row.status}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/* oxlint-enable jsx-a11y/no-noninteractive-tabindex */

type LabControlsProps = {
    viewport: ViewportId;
    content: ContentId;
    density: DensityId;
    state: StateId;
    textScale: number;
    stressSpacing: boolean;
    onViewportChange: (value: ViewportId) => void;
    onContentChange: (value: ContentId) => void;
    onDensityChange: (value: DensityId) => void;
    onStateChange: (value: StateId) => void;
    onTextScaleChange: (value: number) => void;
    onStressSpacingChange: (value: boolean) => void;
};

function LabControls(props: LabControlsProps) {
    const { t } = useTranslation('rooms');

    return (
        <div className="border-b border-(--color-rule) px-6 py-7 sm:px-8">
            <h2 className="text-ui-section leading-tight tracking-[-0.02em]">
                {t($ => $.interfaceLab.controlsTitle)}
            </h2>
            <ControlGroup label={t($ => $.interfaceLab.viewport.label)}>
                <SelectionGroup
                    label={t($ => $.interfaceLab.viewport.label)}
                    selectedId={props.viewport}
                    onSelect={id => props.onViewportChange(id as ViewportId)}
                    options={VIEWPORTS.map(option => ({
                        id: option.id,
                        label: t($ => $.interfaceLab.viewport[option.id]),
                        accessibleLabel: `${t($ => $.interfaceLab.viewport[option.id])} · ${option.width} px`,
                    }))}
                    className="grid grid-cols-3 gap-1"
                    buttonClassName={selectionClassName}
                    buttonStyle={selectionStyle}
                />
            </ControlGroup>
            <ControlGroup label={t($ => $.interfaceLab.content.label)}>
                <SelectionGroup
                    label={t($ => $.interfaceLab.content.label)}
                    selectedId={props.content}
                    onSelect={id => props.onContentChange(id as ContentId)}
                    options={CONTENTS.map(id => ({
                        id,
                        label: t($ => $.interfaceLab.content[id]),
                    }))}
                    className="grid grid-cols-3 gap-1"
                    buttonClassName={selectionClassName}
                    buttonStyle={selectionStyle}
                />
            </ControlGroup>
            <ControlGroup label={t($ => $.interfaceLab.density.label)}>
                <SelectionGroup
                    label={t($ => $.interfaceLab.density.label)}
                    selectedId={props.density}
                    onSelect={id => props.onDensityChange(id as DensityId)}
                    options={DENSITIES.map(id => ({
                        id,
                        label: t($ => $.interfaceLab.density[id]),
                    }))}
                    className="grid grid-cols-2 gap-1"
                    buttonClassName={selectionClassName}
                    buttonStyle={selectionStyle}
                />
            </ControlGroup>
            <ControlGroup label={t($ => $.interfaceLab.state.label)}>
                <SelectionGroup
                    label={t($ => $.interfaceLab.state.label)}
                    selectedId={props.state}
                    onSelect={id => props.onStateChange(id as StateId)}
                    options={STATES.map(id => ({
                        id,
                        label: t($ => $.interfaceLab.state[id]),
                    }))}
                    className="grid grid-cols-3 gap-1"
                    buttonClassName={selectionClassName}
                    buttonStyle={selectionStyle}
                />
            </ControlGroup>
            <div className="mt-6 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                <div className="flex items-center justify-between gap-4">
                    <label htmlFor="interface-lab-text-scale">
                        {t($ => $.interfaceLab.textScale)}
                    </label>
                    <output
                        htmlFor="interface-lab-text-scale"
                        className="tabular-nums text-(--color-ink)"
                    >
                        {props.textScale} %
                    </output>
                </div>
                <input
                    id="interface-lab-text-scale"
                    type="range"
                    min={100}
                    max={200}
                    step={10}
                    value={props.textScale}
                    onChange={event => props.onTextScaleChange(Number(event.target.value))}
                    className="mt-3 min-h-11 w-full accent-(--color-ink)"
                    aria-label={t($ => $.interfaceLab.textScaleLabel)}
                />
            </div>
            <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-ui-control leading-relaxed">
                <input
                    type="checkbox"
                    checked={props.stressSpacing}
                    onChange={event => props.onStressSpacingChange(event.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 accent-(--color-ink)"
                />
                <span>{t($ => $.interfaceLab.spacingStress)}</span>
            </label>
        </div>
    );
}

function Diagnostics({
    face,
    viewportWidth,
    renderedWidth,
    scaled,
    stressSpacing,
    isRtl,
    compact,
}: {
    face: Face;
    viewportWidth: number;
    renderedWidth: number | null;
    scaled: number;
    stressSpacing: boolean;
    isRtl: boolean;
    compact: boolean;
}) {
    const { t } = useTranslation('rooms');

    return (
        <div className="px-6 py-7 sm:px-8">
            <h2 className="text-ui-section leading-tight tracking-[-0.02em]">
                {t($ => $.interfaceLab.diagnostics.title)}
            </h2>
            <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 border-y border-(--color-rule) py-4 text-ui-control">
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.viewport)}
                </dt>
                <dd className="text-end tabular-nums">{viewportWidth} px</dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.renderedWidth)}
                </dt>
                <dd className="text-end tabular-nums">
                    {renderedWidth === null ? '—' : `${renderedWidth} px`}
                </dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.body)}
                </dt>
                <dd className="text-end tabular-nums">{Math.round(16 * scaled)} px</dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.direction)}
                </dt>
                <dd className="text-end">{isRtl ? 'RTL' : 'LTR'}</dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.spacing)}
                </dt>
                <dd className="text-end">
                    {stressSpacing
                        ? t($ => $.interfaceLab.diagnostics.active)
                        : t($ => $.interfaceLab.diagnostics.inactive)}
                </dd>
            </dl>
            {isRtl && (
                <p className="mt-4 border-s-2 border-(--color-proof) ps-3 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.rtlFallback, { family: face.name })}
                </p>
            )}
            {compact && scaled >= 1.8 && (
                <p className="mt-4 border-s-2 border-(--color-proof) ps-3 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.diagnostics.densityWarning)}
                </p>
            )}
            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.interfaceLab.diagnostics.honesty)}
            </p>
            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.interfaceLab.diagnostics.next)}
            </p>
        </div>
    );
}

function previewProperties({
    viewportWidth,
    cssFamily,
    scaled,
    stressSpacing,
    compact,
    isRtl,
}: {
    viewportWidth: number;
    cssFamily: string;
    scaled: number;
    stressSpacing: boolean;
    compact: boolean;
    isRtl: boolean;
}): PreviewProperties {
    const appliesLatinSpacing = stressSpacing && !isRtl;
    return {
        maxWidth: `${viewportWidth}px`,
        fontFamily: cssFamily,
        '--lab-label': `${14 * scaled}px`,
        '--lab-body': `${16 * scaled}px`,
        '--lab-title': `${32 * scaled}px`,
        '--lab-leading': stressSpacing ? 1.5 : compact ? 1.35 : 1.5,
        '--lab-letter': appliesLatinSpacing ? '0.12em' : 'normal',
        '--lab-word': appliesLatinSpacing ? '0.16em' : 'normal',
        '--lab-paragraph': stressSpacing ? '2em' : compact ? '0.5em' : '0.75em',
    };
}

function ControlGroup({ label, children }: { label: string; children: ReactNode }) {
    return (
        <fieldset className="mt-6 min-w-0">
            <legend className="mb-2 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {label}
            </legend>
            {children}
        </fieldset>
    );
}

function selectionClassName(_: unknown, selected: boolean): string {
    return `min-h-11 min-w-0 px-2 py-2 text-ui-control [overflow-wrap:anywhere] ${
        selected ? '' : 'text-(--color-ink-soft)'
    }`;
}

function selectionStyle(_: unknown, selected: boolean): CSSProperties {
    return {
        background: selected ? 'var(--color-ink)' : undefined,
        color: selected ? 'var(--color-paper)' : undefined,
    };
}

function productCopy(
    content: ContentId,
    t: ReturnType<typeof useTranslation<'rooms'>>['t']
): ProductCopy {
    const common =
        content === 'rtl'
            ? {
                  navigation: t($ => $.interfaceLab.product.rtlCommon.navigation),
                  currentPage: t($ => $.interfaceLab.product.rtlCommon.currentPage),
                  metrics: t($ => $.interfaceLab.product.rtlCommon.metrics),
                  submitted: t($ => $.interfaceLab.product.rtlCommon.submitted),
                  itemHeader: t($ => $.interfaceLab.product.rtlCommon.itemHeader),
                  ownerHeader: t($ => $.interfaceLab.product.rtlCommon.ownerHeader),
                  statusHeader: t($ => $.interfaceLab.product.rtlCommon.statusHeader),
                  emptyTitle: t($ => $.interfaceLab.product.rtlCommon.emptyTitle),
                  emptyBody: t($ => $.interfaceLab.product.rtlCommon.emptyBody),
                  error: t($ => $.interfaceLab.product.rtlCommon.error),
              }
            : {
                  navigation: t($ => $.interfaceLab.previewNavigation),
                  currentPage: t($ => $.interfaceLab.previewCurrentPage),
                  metrics: t($ => $.interfaceLab.metricsLabel),
                  submitted: t($ => $.interfaceLab.product.submitted),
                  itemHeader: t($ => $.interfaceLab.product.itemHeader),
                  ownerHeader: t($ => $.interfaceLab.product.ownerHeader),
                  statusHeader: t($ => $.interfaceLab.product.statusHeader),
                  emptyTitle: t($ => $.interfaceLab.product.emptyTitle),
                  emptyBody: t($ => $.interfaceLab.product.emptyBody),
                  error: t($ => $.interfaceLab.product.error),
              };

    const variants = {
        standard: {
            brand: t($ => $.interfaceLab.product.standard.brand),
            eyebrow: t($ => $.interfaceLab.product.standard.eyebrow),
            title: t($ => $.interfaceLab.product.standard.title),
            intro: t($ => $.interfaceLab.product.standard.intro),
            heroLabel: t($ => $.interfaceLab.product.standard.heroLabel),
            heroValue: t($ => $.interfaceLab.product.standard.heroValue),
            heroContext: t($ => $.interfaceLab.product.standard.heroContext),
            secondaryLabel: t($ => $.interfaceLab.product.standard.secondaryLabel),
            secondaryValue: t($ => $.interfaceLab.product.standard.secondaryValue),
            formTitle: t($ => $.interfaceLab.product.standard.formTitle),
            fieldLabel: t($ => $.interfaceLab.product.standard.fieldLabel),
            fieldHint: t($ => $.interfaceLab.product.standard.fieldHint),
            placeholder: t($ => $.interfaceLab.product.standard.placeholder),
            submit: t($ => $.interfaceLab.product.standard.submit),
            tableTitle: t($ => $.interfaceLab.product.standard.tableTitle),
            tableCaption: t($ => $.interfaceLab.product.standard.tableCaption),
            rows: [1, 2, 3].map(index => ({
                item: t($ => $.interfaceLab.product.standard.rows[index as 1 | 2 | 3].item),
                owner: t($ => $.interfaceLab.product.standard.rows[index as 1 | 2 | 3].owner),
                status: t($ => $.interfaceLab.product.standard.rows[index as 1 | 2 | 3].status),
            })),
            ...common,
        },
        long: {
            brand: t($ => $.interfaceLab.product.long.brand),
            eyebrow: t($ => $.interfaceLab.product.long.eyebrow),
            title: t($ => $.interfaceLab.product.long.title),
            intro: t($ => $.interfaceLab.product.long.intro),
            heroLabel: t($ => $.interfaceLab.product.long.heroLabel),
            heroValue: t($ => $.interfaceLab.product.long.heroValue),
            heroContext: t($ => $.interfaceLab.product.long.heroContext),
            secondaryLabel: t($ => $.interfaceLab.product.long.secondaryLabel),
            secondaryValue: t($ => $.interfaceLab.product.long.secondaryValue),
            formTitle: t($ => $.interfaceLab.product.long.formTitle),
            fieldLabel: t($ => $.interfaceLab.product.long.fieldLabel),
            fieldHint: t($ => $.interfaceLab.product.long.fieldHint),
            placeholder: t($ => $.interfaceLab.product.long.placeholder),
            submit: t($ => $.interfaceLab.product.long.submit),
            tableTitle: t($ => $.interfaceLab.product.long.tableTitle),
            tableCaption: t($ => $.interfaceLab.product.long.tableCaption),
            rows: [1, 2, 3].map(index => ({
                item: t($ => $.interfaceLab.product.long.rows[index as 1 | 2 | 3].item),
                owner: t($ => $.interfaceLab.product.long.rows[index as 1 | 2 | 3].owner),
                status: t($ => $.interfaceLab.product.long.rows[index as 1 | 2 | 3].status),
            })),
            ...common,
        },
        rtl: {
            brand: t($ => $.interfaceLab.product.rtl.brand),
            eyebrow: t($ => $.interfaceLab.product.rtl.eyebrow),
            title: t($ => $.interfaceLab.product.rtl.title),
            intro: t($ => $.interfaceLab.product.rtl.intro),
            heroLabel: t($ => $.interfaceLab.product.rtl.heroLabel),
            heroValue: t($ => $.interfaceLab.product.rtl.heroValue),
            heroContext: t($ => $.interfaceLab.product.rtl.heroContext),
            secondaryLabel: t($ => $.interfaceLab.product.rtl.secondaryLabel),
            secondaryValue: t($ => $.interfaceLab.product.rtl.secondaryValue),
            formTitle: t($ => $.interfaceLab.product.rtl.formTitle),
            fieldLabel: t($ => $.interfaceLab.product.rtl.fieldLabel),
            fieldHint: t($ => $.interfaceLab.product.rtl.fieldHint),
            placeholder: t($ => $.interfaceLab.product.rtl.placeholder),
            submit: t($ => $.interfaceLab.product.rtl.submit),
            tableTitle: t($ => $.interfaceLab.product.rtl.tableTitle),
            tableCaption: t($ => $.interfaceLab.product.rtl.tableCaption),
            rows: [1, 2, 3].map(index => ({
                item: t($ => $.interfaceLab.product.rtl.rows[index as 1 | 2 | 3].item),
                owner: t($ => $.interfaceLab.product.rtl.rows[index as 1 | 2 | 3].owner),
                status: t($ => $.interfaceLab.product.rtl.rows[index as 1 | 2 | 3].status),
            })),
            ...common,
        },
    } satisfies Record<ContentId, ProductCopy>;

    return variants[content];
}
