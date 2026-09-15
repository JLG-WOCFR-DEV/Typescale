import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { ESPACE_LAYERS, ESPACE_PAIRS, ESPACE_WORDS, type EspaceLayerId } from '../data/espace';
import { FaceLoadError } from '../components/FaceLoadError';
import { RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { EspaceAside } from './EspaceAside';
import { KernStage, LeadingStage, PresetBtn, RunStage } from './EspaceStages';
import { almostEqual, effectiveLeading, formatEm, pairSpacing } from '../lib/espace-metrics';
import { metricLineEm, useFaceOutline } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

export function EspaceRoom({ face }: { face: Face }) {
    const { t } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<EspaceLayerId>(face.id, 'space.layer', 'approche');
    const [word, setWord] = useProjectSetting<(typeof ESPACE_WORDS)[number]>(
        face.id,
        'space.word',
        'Hamburgevons'
    );
    const [customWord, setCustomWord] = useProjectSetting(face.id, 'space.customText', '');
    const [tracking, setTracking] = useProjectSetting(face.id, 'space.tracking', 0);
    const [picked, setPicked] = useState<number | null>(null);
    const [pair, setPair] = useProjectSetting<(typeof ESPACE_PAIRS)[number]>(
        face.id,
        'space.pair',
        'AV'
    );
    const [kernOn, setKernOn] = useProjectSetting(face.id, 'space.kerning', true);
    const [lineEm, setLineEm] = useProjectSetting(face.id, 'space.leading', 0);

    const outline = useFaceOutline(face.id);
    const ready = outline.status === 'ready' ? outline.face : null;
    const metrics = ready?.metrics ?? null;
    const hasKern = !!ready?.sheet.features.includes('kern');
    const metric = metrics ? metricLineEm(metrics) : 1.2;
    const leading = effectiveLeading(lineEm, metric);
    const activeWord = customWord.trim() || word;

    const run = useMemo(() => {
        if (!ready || layer !== 'approche') return null;
        return ready.layout(activeWord, { kern: false, trackingEm: tracking });
    }, [ready, layer, activeWord, tracking]);

    const rawPair = useMemo(() => {
        if (!ready || layer !== 'crenage') return null;
        return ready.layout(pair, { kern: false });
    }, [ready, layer, pair]);

    const kernPair = useMemo(() => {
        if (!ready || layer !== 'crenage') return null;
        return ready.layout(pair, { kern: true });
    }, [ready, layer, pair]);

    const selected = run && picked !== null ? (run.glyphs[picked] ?? null) : null;
    const spacing = rawPair && kernPair ? pairSpacing(rawPair, kernPair) : null;

    return (
        <RoomFrame face={face}>
            <RoomStage>
                <RoomHeader title={t($ => $.spacing.title)} label={t($ => $.spacing.roomLabel)} />

                {layer === 'approche' && (
                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        <div className="flex flex-wrap gap-1">
                            {ESPACE_WORDS.map(w => (
                                <button
                                    key={w}
                                    type="button"
                                    onClick={() => {
                                        setWord(w);
                                        setCustomWord('');
                                        setPicked(null);
                                    }}
                                    aria-pressed={!customWord && word === w}
                                    className="min-h-11 px-3 py-1 text-ui-control"
                                    style={{
                                        fontFamily: face.cssFamily,
                                        color:
                                            !customWord && word === w
                                                ? 'var(--color-ink)'
                                                : 'var(--color-ink-muted)',
                                        boxShadow:
                                            !customWord && word === w
                                                ? 'inset 0 -2px 0 var(--color-ink)'
                                                : undefined,
                                    }}
                                >
                                    <span lang={w === 'Hamburgevons' ? 'zxx' : undefined}>{w}</span>
                                </button>
                            ))}
                        </div>
                        <label className="flex min-w-[14rem] flex-1 flex-col gap-1 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                            {t($ => $.spacing.controls.customText)}
                            <input
                                type="text"
                                value={customWord}
                                maxLength={80}
                                onChange={event => {
                                    setCustomWord(event.target.value);
                                    setPicked(null);
                                }}
                                placeholder={t($ => $.spacing.controls.customTextPlaceholder)}
                                className="min-h-11 border border-(--color-rule) bg-(--color-paper) px-3 text-ui-input font-normal tracking-normal normal-case md:text-ui-control"
                                style={{ fontFamily: face.cssFamily }}
                            />
                        </label>
                        <label className="flex min-w-[12rem] flex-col gap-1 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                            {t($ => $.spacing.controls.tracking, {
                                value: formatEm(tracking),
                            })}
                            <input
                                type="range"
                                min={-0.06}
                                max={0.16}
                                step={0.01}
                                value={tracking}
                                onChange={e => setTracking(Number(e.target.value))}
                                className="w-full accent-(--color-ink)"
                                aria-label={t($ => $.spacing.controls.trackingLabel)}
                            />
                        </label>
                    </div>
                )}

                {layer === 'crenage' && (
                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        <div className="flex gap-1">
                            {ESPACE_PAIRS.map(p => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => setPair(p)}
                                    aria-pressed={pair === p}
                                    className="min-w-11 px-3 py-1 text-ui-glyph-sm leading-none"
                                    style={{
                                        fontFamily: face.cssFamily,
                                        color:
                                            pair === p
                                                ? 'var(--color-ink)'
                                                : 'var(--color-ink-muted)',
                                        boxShadow:
                                            pair === p
                                                ? 'inset 0 -2px 0 var(--color-ink)'
                                                : undefined,
                                    }}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => setKernOn(v => !v)}
                            disabled={!hasKern}
                            className="min-h-11 px-4 text-ui-control disabled:cursor-not-allowed disabled:text-(--color-ink-muted)"
                            style={{
                                background: kernOn && hasKern ? 'var(--color-ink)' : undefined,
                                color: kernOn && hasKern ? 'var(--color-paper)' : undefined,
                                boxShadow:
                                    kernOn && hasKern
                                        ? undefined
                                        : 'inset 0 0 0 1px var(--color-rule)',
                            }}
                            aria-pressed={kernOn && hasKern}
                        >
                            {hasKern
                                ? kernOn
                                    ? t($ => $.spacing.controls.kernOn)
                                    : t($ => $.spacing.controls.kernOff)
                                : t($ => $.spacing.controls.noKern)}
                        </button>
                    </div>
                )}

                {layer === 'interligne' && metrics && (
                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        <label className="flex min-w-[16rem] flex-1 flex-col gap-1 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                            {t($ => $.spacing.controls.leading, {
                                value: leading.toFixed(3),
                            })}
                            <input
                                type="range"
                                min={0.9}
                                max={1.8}
                                step={0.01}
                                value={leading}
                                onChange={e => setLineEm(Number(e.target.value))}
                                className="w-full accent-(--color-ink)"
                                aria-label={t($ => $.spacing.controls.leadingLabel)}
                            />
                        </label>
                        <div className="flex gap-1">
                            <PresetBtn
                                on={almostEqual(leading, 1)}
                                onClick={() => setLineEm(1)}
                                label="1.00"
                            />
                            <PresetBtn
                                on={almostEqual(leading, 1.2)}
                                onClick={() => setLineEm(1.2)}
                                label="1.20 CSS"
                            />
                            <PresetBtn
                                on={almostEqual(leading, metric)}
                                onClick={() => setLineEm(metric)}
                                label={t($ => $.spacing.controls.metric)}
                            />
                        </div>
                    </div>
                )}

                <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
                    {outline.status === 'error' && (
                        <FaceLoadError
                            className="px-2"
                            message={t($ => $.spacing.status.fileError)}
                            onRetry={outline.retry}
                        />
                    )}
                    {outline.status === 'loading' && (
                        <p className="px-2 text-ui-control text-(--color-ink-soft)">
                            {t($ => $.spacing.status.loading)}
                        </p>
                    )}
                    {ready && metrics && layer === 'approche' && run && (
                        <RunStage run={run} metrics={metrics} picked={picked} onPick={setPicked} />
                    )}
                    {ready && metrics && layer === 'crenage' && rawPair && kernPair && (
                        <KernStage
                            raw={rawPair}
                            kerned={kernPair}
                            metrics={metrics}
                            showKern={kernOn && hasKern}
                        />
                    )}
                    {ready && metrics && layer === 'interligne' && (
                        <LeadingStage face={face} loaded={ready} lineEm={leading} metric={metric} />
                    )}
                </div>

                <nav
                    className="grid grid-cols-2 border-t border-(--color-rule) px-2 py-2 sm:flex"
                    aria-label={t($ => $.spacing.layerNavigation)}
                >
                    {ESPACE_LAYERS.map(l => {
                        const on = l.id === layer;
                        const localized = t($ => $.spacing.layers[l.id], {
                            returnObjects: true,
                        });
                        return (
                            <button
                                key={l.id}
                                type="button"
                                onClick={() => setLayer(l.id)}
                                aria-pressed={on}
                                className="min-h-11 min-w-0 px-3 py-2 text-left sm:flex-1"
                                style={{
                                    color: on ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                    boxShadow: on ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                                }}
                            >
                                <span className="block text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                                    {localized.gloss}
                                </span>
                                <span className="block text-ui-control">{localized.title}</span>
                            </button>
                        );
                    })}
                </nav>
            </RoomStage>

            <EspaceAside
                layer={layer}
                selected={selected}
                metrics={metrics}
                tracking={tracking}
                hasKern={hasKern}
                pair={pair}
                pairDelta={spacing?.pairDelta ?? 0}
                gapRaw={spacing?.gapRaw ?? null}
                gapKern={spacing?.gapKern ?? null}
                metric={metric}
                leading={leading}
            />
        </RoomFrame>
    );
}
