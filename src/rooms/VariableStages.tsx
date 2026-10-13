import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { FaceLoadError } from '../components/FaceLoadError';
import { GlyphStage, MetricLines } from '../components/GlyphStage';
import { ScrollableCode } from '../components/ScrollableCode';
import { VARIABLE_LAYERS, type VariableLayerId } from '../data/variable-font';
import { parseAtelierBundle } from '../lib/atelier-bundle';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import { svgFromClipboard } from '../lib/svg-path';
import { mastersPairLayout } from '../lib/variable-masters';
import { liveFontFaceCss } from '../lib/webfont-face';
import { designspaceXml } from '../lib/ufo';

export function VariableStage({
    layer,
    projectFamily,
    projectStem,
    fontUrl,
    proof,
    liveN,
    liveO,
    metrics,
    ghostN,
    ghostO,
    outlineStatus,
    onRetryOutline,
    onIngest,
}: {
    layer: VariableLayerId;
    projectFamily: string;
    projectStem: string;
    fontUrl: string | null;
    proof: string;
    liveN: GlyphOutline | null;
    liveO: GlyphOutline | null;
    metrics: OutlineMetrics | null;
    ghostN: GlyphOutline | null;
    ghostO: GlyphOutline | null;
    outlineStatus: 'loading' | 'ready' | 'error';
    onRetryOutline?: () => void;
    onIngest: (text: string) => void;
}) {
    const { t } = useTranslation('rooms');

    return (
        <div
            className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4"
            onPaste={event => {
                const text = event.clipboardData.getData('text/plain');
                if (parseAtelierBundle(text)) {
                    event.preventDefault();
                    onIngest(text);
                    return;
                }
                const svg = svgFromClipboard(event.nativeEvent);
                if (!svg) return;
                event.preventDefault();
                onIngest(svg);
            }}
        >
            {outlineStatus === 'error' && onRetryOutline && (
                <FaceLoadError
                    className="px-2"
                    message={t($ => $.variableRoom.status.fileError)}
                    onRetry={onRetryOutline}
                />
            )}
            {layer === 'fontmake' ? (
                <ScrollableCode className="overflow-auto px-2 font-[ui-monospace,monospace] text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {designspaceXml(projectFamily, projectStem)}
                </ScrollableCode>
            ) : layer === 'axe' && fontUrl ? (
                <div>
                    <style>{liveFontFaceCss('Atelier TD VF Live', fontUrl)}</style>
                    <p
                        className="px-2 text-[clamp(4rem,12vw,7rem)] leading-none"
                        style={{ fontFamily: "'Atelier TD VF Live', IBM Plex Sans, sans-serif" }}
                    >
                        {proof}
                    </p>
                    {liveN && metrics && (
                        <MastersStage
                            n={liveN}
                            o={liveO}
                            metrics={metrics}
                            ghostN={null}
                            ghostO={null}
                        />
                    )}
                </div>
            ) : liveN && metrics ? (
                <MastersStage
                    n={liveN}
                    o={liveO}
                    metrics={metrics}
                    ghostN={ghostN}
                    ghostO={ghostO}
                />
            ) : (
                <p className="px-2 text-ui-control text-(--color-ink-soft)">
                    {outlineStatus === 'loading'
                        ? t($ => $.variableRoom.status.loading)
                        : t($ => $.variableRoom.status.noMaster)}
                </p>
            )}
        </div>
    );
}

function MastersStage({
    n,
    o,
    metrics,
    ghostN,
    ghostO,
}: {
    n: GlyphOutline;
    o: GlyphOutline | null;
    metrics: OutlineMetrics;
    ghostN: GlyphOutline | null;
    ghostO: GlyphOutline | null;
}) {
    const { span, strokeWidth: sw, oOffset } = mastersPairLayout(n, o, metrics.unitsPerEm);

    return (
        <GlyphStage
            glyph={span}
            metrics={metrics}
            className="mx-auto h-[min(42vh,22rem)] w-full max-w-[44rem]"
        >
            <MetricLines glyph={span} metrics={metrics} />
            <g transform="scale(1,-1)">
                {ghostN && (
                    <path
                        d={ghostN.d}
                        fill="none"
                        stroke="var(--color-proof)"
                        strokeWidth={sw}
                        opacity={0.7}
                    />
                )}
                <path d={n.d} fill="currentColor" fillOpacity={0.92} />
                {o && (
                    <g transform={`translate(${oOffset} 0)`}>
                        {ghostO && (
                            <path
                                d={ghostO.d}
                                fill="none"
                                stroke="var(--color-proof)"
                                strokeWidth={sw}
                                opacity={0.7}
                            />
                        )}
                        <path d={o.d} fill="currentColor" fillOpacity={0.92} />
                    </g>
                )}
            </g>
        </GlyphStage>
    );
}

export function VariableControls({
    layer,
    slot,
    onSlot,
    wght,
    onWght,
    copied,
    onCopyCommand,
    onDownloadPackage,
    hasMasters,
    onDownloadInstance,
    instanceCount,
    fileRef,
    onImport,
    showReset,
    onReset,
}: {
    layer: VariableLayerId;
    slot: 'regular' | 'bold';
    onSlot: (slot: 'regular' | 'bold') => void;
    wght: number;
    onWght: (weight: number) => void;
    copied: boolean;
    onCopyCommand: () => Promise<void>;
    onDownloadPackage: () => void;
    hasMasters: boolean;
    onDownloadInstance: () => void;
    instanceCount: number;
    fileRef: RefObject<HTMLInputElement | null>;
    onImport: (file: File) => Promise<void>;
    showReset: boolean;
    onReset: () => void;
}) {
    const { t } = useTranslation('rooms');
    return (
        <>
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                {layer === 'masters' && (
                    <div className="flex gap-1">
                        {(['regular', 'bold'] as const).map(item => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => onSlot(item)}
                                aria-pressed={slot === item}
                                className="min-h-11 px-4 text-ui-control"
                                style={{
                                    boxShadow:
                                        slot === item
                                            ? 'inset 0 -2px 0 var(--color-ink)'
                                            : undefined,
                                    color:
                                        slot === item
                                            ? 'var(--color-ink)'
                                            : 'var(--color-ink-muted)',
                                }}
                            >
                                {item === 'regular'
                                    ? t($ => $.variableRoom.controls.regular)
                                    : t($ => $.variableRoom.controls.bold)}
                            </button>
                        ))}
                    </div>
                )}
                {layer === 'axe' && (
                    <>
                        <label className="flex min-w-[16rem] flex-1 items-center gap-4">
                            <span className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                                {t($ => $.variableRoom.controls.weight, { value: wght })}
                            </span>
                            <input
                                type="range"
                                min={400}
                                max={700}
                                step={1}
                                value={wght}
                                onChange={event => onWght(Number(event.target.value))}
                                className="h-11 w-full"
                            />
                        </label>
                        <button
                            type="button"
                            onClick={onDownloadInstance}
                            disabled={!instanceCount}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ background: 'var(--color-ink)', color: 'var(--color-paper)' }}
                        >
                            {t($ => $.variableRoom.controls.instance)}
                        </button>
                    </>
                )}
                {layer === 'fontmake' && (
                    <div className="flex gap-1">
                        <button
                            type="button"
                            onClick={() => void onCopyCommand()}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                        >
                            {copied
                                ? t($ => $.variableRoom.controls.copied)
                                : t($ => $.variableRoom.controls.copyFontmake)}
                        </button>
                        <button
                            type="button"
                            onClick={onDownloadPackage}
                            disabled={!hasMasters}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ background: 'var(--color-ink)', color: 'var(--color-paper)' }}
                        >
                            {t($ => $.variableRoom.controls.package)}
                        </button>
                    </div>
                )}
                {layer === 'masters' && (
                    <div className="flex gap-1">
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                        >
                            {t($ => $.variableRoom.controls.import)}
                        </button>
                        {showReset && (
                            <button
                                type="button"
                                onClick={onReset}
                                className="min-h-11 px-4 text-ui-control text-(--color-proof-text)"
                            >
                                {t($ => $.variableRoom.controls.reset)}
                            </button>
                        )}
                    </div>
                )}
            </div>
            <input
                ref={fileRef}
                type="file"
                accept=".svg,.json,image/svg+xml,application/json"
                className="hidden"
                onChange={event => {
                    const file = event.target.files?.[0];
                    if (file) void onImport(file);
                    event.target.value = '';
                }}
            />
        </>
    );
}

export function VariableLayerNav({
    layer,
    onLayer,
}: {
    layer: VariableLayerId;
    onLayer: (layer: VariableLayerId) => void;
}) {
    const { t } = useTranslation('rooms');
    return (
        <nav
            className="flex flex-wrap border-t border-(--color-rule) px-2 py-2"
            aria-label={t($ => $.variableRoom.layerNavigation)}
        >
            {VARIABLE_LAYERS.map(item => {
                const active = item.id === layer;
                const localized = t($ => $.variableRoom.layers[item.id], {
                    returnObjects: true,
                });
                return (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onLayer(item.id)}
                        aria-pressed={active}
                        className="min-h-11 min-w-0 flex-1 basis-32 px-3 py-2 text-left break-words"
                        style={{
                            color: active ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                            boxShadow: active ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                        }}
                    >
                        {localized.gloss !== localized.title && (
                            <span className="block text-ui-caption tracking-[0.14em] text-(--color-gloss) uppercase">
                                ({localized.gloss})
                            </span>
                        )}
                        <span className="block text-ui-control">{localized.title}</span>
                    </button>
                );
            })}
        </nav>
    );
}
