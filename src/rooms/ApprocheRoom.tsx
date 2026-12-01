import { KerningPractice } from './KerningPractice';
import { RoomReferences } from '../components/RoomLink';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    APPROCHE_LAYERS,
    APPROCHE_WORDS,
    controlChar,
    type ApprocheLayerId,
} from '../data/approche';
import { FaceLoadError } from '../components/FaceLoadError';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { SvgHitTarget } from '../components/SvgHitTarget';
import { useProjectSetting } from '../lib/td-draft';
import {
    counterBand,
    inkGap,
    useFaceOutline,
    type CounterBand,
    type OutlineMetrics,
    type ShapedRun,
} from '../lib/font-outline';

export function ApprocheRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<ApprocheLayerId>(face.id, 'spacing.layer', 'n');
    const [word, setWord] = useProjectSetting(face.id, 'spacing.word', APPROCHE_WORDS.n[0]);
    const [picked, setPicked] = useState<number | null>(0);

    function selectLayer(next: ApprocheLayerId) {
        setLayer(next);
        setWord(APPROCHE_WORDS[next][0]);
        setPicked(0);
    }

    const outline = useFaceOutline(face.id);
    const meta = APPROCHE_LAYERS.find(l => l.id === layer)!;
    const metaCopy = t($ => $.spacingWorkshop.layers[meta.id], {
        returnObjects: true,
    });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    const ready = outline.status === 'ready' ? outline.face : null;
    const metrics = ready?.metrics ?? null;
    const words = APPROCHE_WORDS[layer];
    const unit = controlChar(word);

    const run = useMemo(() => {
        if (!ready) return null;
        return ready.layout(word, { kern: false });
    }, [ready, word]);

    const band = useMemo(() => {
        if (!ready || !metrics) return null;
        const g = ready.glyph(unit);
        if (!g) return null;
        const cap = unit === 'H' || unit === 'O';
        const y0 = cap ? metrics.capHeight * 0.28 : metrics.xHeight * 0.35;
        const y1 = cap ? metrics.capHeight * 0.78 : metrics.xHeight * 0.75;
        return counterBand(g, y0, y1);
    }, [ready, metrics, unit]);

    const gaps = useMemo(() => {
        if (!run) return [];
        const out: { i: number; pair: string; gap: number }[] = [];
        for (let i = 0; i < run.glyphs.length - 1; i++) {
            const a = run.glyphs[i];
            const b = run.glyphs[i + 1];
            const gap = inkGap(a, b);
            if (gap == null) continue;
            out.push({ i, pair: `${a.char}–${b.char}`, gap });
        }
        return out;
    }, [run]);

    const active = gaps.find(g => g.i === picked) ?? gaps[0] ?? null;
    const unitGlyph = run?.glyphs.find(g => g.char === unit) ?? run?.glyphs[0];
    const equalChasse =
        run != null &&
        run.glyphs.length > 1 &&
        run.glyphs.every(g => Math.abs(g.advance - run.glyphs[0].advance) < 1);

    // Le blanc unit–unit vient d’une composition séparée : nonon n’a pas de paire n–n.
    const straightGap = useMemo(() => {
        if (!ready) return null;
        const r = ready.layout(`${unit}${unit}`, { kern: false });
        if (r.glyphs.length < 2) return null;
        return inkGap(r.glyphs[0], r.glyphs[1]);
    }, [ready, unit]);
    const mixed = gaps.find(g => {
        const [a, b] = g.pair.split('–');
        return a !== b;
    });
    const mixNote =
        (layer === 'preuve' || layer === 'capitale') &&
        straightGap != null &&
        mixed &&
        mixed.gap >= straightGap * 0.96
            ? {
                  pair: unit === 'H' ? 'H–O' : 'n–o',
                  reference: unit === 'H' ? 'H–H' : 'n–n',
              }
            : null;

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.spacingWorkshop.title)}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.spacingWorkshop.roomLabel)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        <div className="flex flex-wrap gap-1">
                            {words.map(w => (
                                <button
                                    key={w}
                                    type="button"
                                    onClick={() => {
                                        setWord(w);
                                        setPicked(0);
                                    }}
                                    aria-pressed={word === w}
                                    className="min-h-11 px-4 text-ui-section leading-none"
                                    style={{
                                        fontFamily: face.cssFamily,
                                        color:
                                            word === w
                                                ? 'var(--color-ink)'
                                                : 'var(--color-ink-muted)',
                                        boxShadow:
                                            word === w
                                                ? 'inset 0 -2px 0 var(--color-ink)'
                                                : undefined,
                                    }}
                                >
                                    <span lang="zxx">{w}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
                        {outline.status === 'error' && (
                            <FaceLoadError
                                className="px-2"
                                message={t($ => $.spacingWorkshop.status.fileError)}
                                onRetry={outline.retry}
                            />
                        )}
                        {outline.status === 'loading' && (
                            <p className="px-2 text-ui-control text-(--color-ink-soft)">
                                {t($ => $.spacingWorkshop.status.loading)}
                            </p>
                        )}
                        {ready && metrics && run && (
                            <RhythmStage
                                run={run}
                                metrics={metrics}
                                band={band}
                                unit={unit}
                                picked={picked}
                                onPick={setPicked}
                            />
                        )}
                    </div>

                    <nav
                        className="flex flex-wrap border-t border-(--color-rule) px-2 py-2"
                        aria-label={t($ => $.spacingWorkshop.layerNavigation)}
                    >
                        {APPROCHE_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.spacingWorkshop.layers[l.id], {
                                returnObjects: true,
                            });
                            return (
                                <button
                                    key={l.id}
                                    type="button"
                                    onClick={() => selectLayer(l.id)}
                                    aria-pressed={on}
                                    className="min-h-11 min-w-0 flex-1 basis-32 px-3 py-2 text-left break-words"
                                    style={{
                                        color: on ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                        boxShadow: on
                                            ? 'inset 0 -2px 0 var(--color-ink)'
                                            : undefined,
                                    }}
                                >
                                    <span className="block text-ui-caption tracking-[0.14em] text-(--color-gloss) uppercase">
                                        ({localized.gloss})
                                    </span>
                                    <span className="block text-ui-control">{localized.title}</span>
                                </button>
                            );
                        })}
                    </nav>
                </section>

                <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
                    <div className="border-b border-(--color-rule) px-8 py-8">
                        <p className="text-ui-section leading-tight tracking-[-0.02em]">
                            {metaCopy.title}
                            <span
                                lang={glossLang}
                                className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                            >
                                ({metaCopy.gloss})
                            </span>
                        </p>
                        <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {metaCopy.copy}
                        </p>
                        {unitGlyph?.outline && metrics && band && (
                            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-ui-control">
                                <dt className="text-(--color-ink-soft)">
                                    {t($ => $.spacingWorkshop.metrics.counter, { char: unit })}
                                </dt>
                                <dd className="tabular">
                                    {Math.round(band.width)} / {metrics.unitsPerEm}
                                </dd>
                                <dt className="text-(--color-ink-soft)">
                                    {t($ => $.spacingWorkshop.metrics.left)}
                                </dt>
                                <dd className="tabular">
                                    {Math.round(unitGlyph.outline.leftBearing)}{' '}
                                    {t($ => $.spacingWorkshop.metrics.units)}
                                </dd>
                                <dt className="text-(--color-ink-soft)">
                                    {t($ => $.spacingWorkshop.metrics.right)}
                                </dt>
                                <dd className="tabular">
                                    {Math.round(unitGlyph.outline.rightBearing)}{' '}
                                    {t($ => $.spacingWorkshop.metrics.units)}
                                </dd>
                                {active && (
                                    <>
                                        <dt className="text-(--color-ink-soft)">
                                            {t($ => $.spacingWorkshop.metrics.gap, {
                                                pair: active.pair,
                                            })}
                                        </dt>
                                        <dd className="tabular">
                                            {Math.round(active.gap)}{' '}
                                            {t($ => $.spacingWorkshop.metrics.units)}
                                        </dd>
                                    </>
                                )}
                            </dl>
                        )}
                        {band && active && (
                            <p className="mt-4 text-ui-control leading-relaxed">
                                {t(
                                    $ =>
                                        $.spacingWorkshop.calls[
                                            rhythmCallKey(band.width, active.gap)
                                        ]
                                )}
                                {band.width > 0 ? (
                                    <span className="mt-1 block tabular text-ui-meta text-(--color-ink-soft)">
                                        {t($ => $.spacingWorkshop.calls.ratio, {
                                            ratio: (active.gap / band.width).toFixed(2),
                                        })}
                                    </span>
                                ) : null}
                                {mixNote ? (
                                    <span className="mt-2 block text-(--color-ink-soft)">
                                        {t($ => $.spacingWorkshop.calls.mixed, mixNote)}
                                    </span>
                                ) : null}
                            </p>
                        )}
                        {equalChasse && (
                            <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                                {t($ => $.spacingWorkshop.calls.monospaced)}
                            </p>
                        )}
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.spacingWorkshop.honesty)}
                        </p>
                    </div>
                    <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        <RoomReferences faceId={face.id}>
                            {t($ => $.spacingWorkshop.next)}
                        </RoomReferences>
                    </p>
                </aside>
            </div>
            {!face.fixedPitch && <KerningPractice face={face} />}
        </div>
    );
}

function RhythmStage({
    run,
    metrics,
    band,
    unit,
    picked,
    onPick,
}: {
    run: ShapedRun;
    metrics: OutlineMetrics;
    band: CounterBand | null;
    unit: string;
    picked: number | null;
    onPick: (i: number) => void;
}) {
    const { t } = useTranslation('rooms');
    const pad = 80;
    const top = metrics.ascent + pad * 0.35;
    const bottom = metrics.descent - pad * 0.55;
    const left = -pad * 0.3;
    const right = run.width + pad * 0.45;
    const vb = `${left} ${-top} ${right - left} ${top - bottom}`;
    const barH = metrics.unitsPerEm * 0.028;
    const unitAt = run.glyphs.findIndex(g => g.char === unit);

    return (
        <svg
            viewBox={vb}
            className="w-full"
            overflow="visible"
            role="group"
            aria-label={t($ => $.spacingWorkshop.stage.aria)}
        >
            <g transform="scale(1,-1)">
                <line
                    x1={0}
                    x2={run.width}
                    y1={0}
                    y2={0}
                    stroke="currentColor"
                    strokeWidth={1.2}
                    opacity={0.22}
                />
                {run.glyphs.map((g, i) => (
                    <g key={`${g.char}-${g.x}`} transform={`translate(${g.x}, 0)`}>
                        {g.outline && i === unitAt && band && (
                            <rect
                                x={band.x}
                                y={band.y0}
                                width={band.width}
                                height={band.y1 - band.y0}
                                fill="var(--color-proof)"
                                opacity={0.2}
                            />
                        )}
                        {g.outline && <path d={g.outline.d} fill="currentColor" />}
                    </g>
                ))}
                {run.glyphs.slice(0, -1).map((a, i) => {
                    const b = run.glyphs[i + 1];
                    const gap = inkGap(a, b);
                    if (gap == null || !a.outline) return null;
                    const x = a.x + a.outline.bbox.maxX;
                    const on = picked === i;
                    return (
                        <g key={`gap-${a.char}-${a.x}`}>
                            <rect
                                x={x}
                                y={metrics.descent * 0.15}
                                width={Math.max(gap, 1)}
                                height={metrics.xHeight}
                                fill="currentColor"
                                opacity={on ? 0.12 : 0.05}
                            />
                            {band && (
                                <rect
                                    x={x}
                                    y={metrics.descent - barH * 2.2}
                                    width={band.width}
                                    height={barH}
                                    fill="var(--color-proof)"
                                    opacity={on ? 1 : 0.45}
                                />
                            )}
                            <SvgHitTarget
                                x={x}
                                y={metrics.descent}
                                width={Math.max(gap, metrics.unitsPerEm * 0.08)}
                                height={metrics.ascent - metrics.descent}
                                label={t($ => $.spacingWorkshop.stage.selectGap, {
                                    pair: `${a.char}–${b.char}`,
                                })}
                                selected={on}
                                onActivate={() => onPick(i)}
                            />
                        </g>
                    );
                })}
            </g>
        </svg>
    );
}

function rhythmCallKey(counter: number, gap: number) {
    const ratio = gap / counter;
    if (ratio > 1.28) return 'tooOpen' as const;
    if (ratio < 0.72) return 'tooTight' as const;
    if (ratio > 1.08) return 'wide' as const;
    if (ratio < 0.88) return 'tight' as const;
    return 'holds' as const;
}
