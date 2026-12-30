import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { SelectionGroup } from '../components/SelectionGroup';
import {
    displayTimeline,
    layoutShiftRatio,
    recipeMetrics,
    type FontDisplayStrategy,
    type WebfontRecipeId,
} from '../lib/webfont-load';

const DISPLAYS: readonly FontDisplayStrategy[] = ['block', 'swap', 'fallback', 'optional'];
const RECIPES: readonly WebfontRecipeId[] = ['static-regular', 'static-family', 'variable'];
const PROBE = 'The quick brown fox';

export function InterfaceWebfontLab({
    display,
    recipe,
    previewFamily,
    onDisplayChange,
    onRecipeChange,
}: {
    display: FontDisplayStrategy;
    recipe: WebfontRecipeId;
    previewFamily: string;
    onDisplayChange: (value: FontDisplayStrategy) => void;
    onRecipeChange: (value: WebfontRecipeId) => void;
}) {
    const { t, i18n } = useTranslation('rooms');
    const metrics = recipeMetrics(recipe);
    const timeline = displayTimeline(display);
    const numbers = new Intl.NumberFormat(i18n.resolvedLanguage === 'en' ? 'en-GB' : 'fr-FR');
    const shift = useAdvanceMismatch(previewFamily);

    return (
        <div className="border-b border-(--color-rule) px-6 py-7 sm:px-8">
            <h2 className="text-ui-section leading-tight tracking-[-0.02em]">
                {t($ => $.interfaceLab.webfont.title)}
            </h2>
            <fieldset className="mt-6 min-w-0">
                <legend className="mb-2 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                    {t($ => $.interfaceLab.webfont.displayLabel)}
                </legend>
                <SelectionGroup
                    label={t($ => $.interfaceLab.webfont.displayLabel)}
                    selectedId={display}
                    onSelect={id => onDisplayChange(id as FontDisplayStrategy)}
                    options={DISPLAYS.map(id => ({
                        id,
                        label: t($ => $.interfaceLab.webfont.display[id]),
                    }))}
                    className="grid grid-cols-2 gap-1 sm:grid-cols-4"
                    buttonClassName={selectionClassName}
                    buttonStyle={selectionStyle}
                />
            </fieldset>
            <fieldset className="mt-6 min-w-0">
                <legend className="mb-2 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                    {t($ => $.interfaceLab.webfont.recipeLabel)}
                </legend>
                <SelectionGroup
                    label={t($ => $.interfaceLab.webfont.recipeLabel)}
                    selectedId={recipe}
                    onSelect={id => onRecipeChange(id as WebfontRecipeId)}
                    options={RECIPES.map(id => ({
                        id,
                        label: t($ => $.interfaceLab.webfont.recipe[id]),
                    }))}
                    className="grid grid-cols-3 gap-1"
                    buttonClassName={selectionClassName}
                    buttonStyle={selectionStyle}
                />
            </fieldset>
            <dl
                data-testid="webfont-metrics"
                className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 border-y border-(--color-rule) py-4 text-ui-control"
            >
                <dt className="text-(--color-ink-soft)">{t($ => $.interfaceLab.webfont.bytes)}</dt>
                <dd className="text-end tabular-nums">{numbers.format(metrics.bytes)}</dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.webfont.requests)}
                </dt>
                <dd className="text-end tabular-nums">{metrics.requests}</dd>
                <dt className="text-(--color-ink-soft)">{t($ => $.interfaceLab.webfont.foit)}</dt>
                <dd className="text-end">
                    {timeline.foit
                        ? t($ => $.interfaceLab.webfont.present)
                        : t($ => $.interfaceLab.webfont.absent)}
                </dd>
                <dt className="text-(--color-ink-soft)">{t($ => $.interfaceLab.webfont.fout)}</dt>
                <dd className="text-end">
                    {timeline.fout
                        ? t($ => $.interfaceLab.webfont.present)
                        : t($ => $.interfaceLab.webfont.absent)}
                </dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.webfont.blockPeriod)}
                </dt>
                <dd className="text-end tabular-nums">{timeline.blockMs} ms</dd>
                <dt className="text-(--color-ink-soft)">
                    {t($ => $.interfaceLab.webfont.swapPeriod)}
                </dt>
                <dd className="text-end tabular-nums">
                    {timeline.swapMs === null
                        ? t($ => $.interfaceLab.webfont.unlimited)
                        : `${timeline.swapMs} ms`}
                </dd>
                <dt className="text-(--color-ink-soft)">{t($ => $.interfaceLab.webfont.shift)}</dt>
                <dd className="text-end tabular-nums">
                    {shift === null ? '—' : `${Math.round(shift * 100)} %`}
                </dd>
            </dl>
            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {metrics.kind === 'variable'
                    ? t($ => $.interfaceLab.webfont.kindVariable)
                    : t($ => $.interfaceLab.webfont.kindStatic)}
            </p>
            <AdvanceProbe family={previewFamily} />
            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.interfaceLab.webfont.honesty)}
            </p>
        </div>
    );
}

function AdvanceProbe({ family }: { family: string }) {
    const { t } = useTranslation('rooms');
    return (
        <p
            data-testid="webfont-probe"
            className="mt-4 overflow-hidden text-ui-control leading-relaxed"
        >
            <span className="me-4 text-(--color-ink-soft)">
                {t($ => $.interfaceLab.webfont.probeFallback)}{' '}
                <span data-probe="fallback" style={{ fontFamily: 'Georgia, serif' }}>
                    {PROBE}
                </span>
            </span>
            <span>
                {t($ => $.interfaceLab.webfont.probeLoaded)}{' '}
                <span data-probe="loaded" style={{ fontFamily: family }}>
                    {PROBE}
                </span>
            </span>
        </p>
    );
}

function useAdvanceMismatch(family: string): number | null {
    const fallbackRef = useRef<HTMLSpanElement | null>(null);
    const loadedRef = useRef<HTMLSpanElement | null>(null);
    const [ratio, setRatio] = useState<number | null>(null);

    useLayoutEffect(() => {
        let cancelled = false;
        let frame = 0;
        const measure = () => {
            if (cancelled) return;
            const root = document.querySelector('[data-testid="webfont-probe"]');
            fallbackRef.current = root?.querySelector('[data-probe="fallback"]') ?? null;
            loadedRef.current = root?.querySelector('[data-probe="loaded"]') ?? null;
            const fallback = fallbackRef.current?.getBoundingClientRect().width ?? 0;
            const loaded = loadedRef.current?.getBoundingClientRect().width ?? 0;
            setRatio(fallback > 0 && loaded > 0 ? layoutShiftRatio(fallback, loaded) : null);
        };
        measure();
        const fonts = document.fonts;
        void fonts?.ready.then(() => {
            if (cancelled) return;
            measure();
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(measure);
        });
        fonts?.addEventListener('loadingdone', measure);
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            fonts?.removeEventListener('loadingdone', measure);
        };
    }, [family]);

    return ratio;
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
