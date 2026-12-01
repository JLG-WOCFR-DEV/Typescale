import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import {
    BezierGlyphEditor,
    type GlyphEdit,
    type GlyphEditMeta,
} from '../components/BezierGlyphEditor';
import { FaceLoadError } from '../components/FaceLoadError';
import { GlyphCreator, MasterRepair } from '../components/GlyphCreator';
import { GlyphStage, MetricLines } from '../components/GlyphStage';
import { ScrollableCode } from '../components/ScrollableCode';
import { VARIABLE_LAYERS, type VariableLayerId } from '../data/variable-font';
import { parseAtelierBundle } from '../lib/atelier-bundle';
import { sameStructure } from '../lib/bezier-studio';
import type { GlyphOutline, OutlineMetrics } from '../lib/font-outline';
import type { GlyphPair } from '../lib/glyph-factory';
import { svgFromClipboard } from '../lib/svg-path';
import type { TdGlyph } from '../lib/td-outline';
import type { VariableFace } from '../lib/use-variable-face';
import { mastersPairLayout, type MasterSet, type MasterSlot } from '../lib/variable-masters';
import {
    VARIABLE_INSTANCES,
    VARIABLE_WEIGHT_MAX,
    VARIABLE_WEIGHT_MIN,
    type VariableFont,
} from '../lib/variable-ttf';
import { designspaceXml } from '../lib/ufo';

export function VariableStage({
    layer,
    slot,
    editableChars,
    editChar,
    onEditChar,
    activeGlyph,
    companionGlyph,
    onEditMasterGlyph,
    creator,
    onRemoveGlyph,
    onRebuildMaster,
    onPreview,
    history,
    wght,
    onWght,
    variable,
    projectFamily,
    projectStem,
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
    slot: 'regular' | 'bold';
    editableChars: string[];
    editChar: string | null;
    onEditChar: (char: string) => void;
    activeGlyph: TdGlyph | null;
    companionGlyph: TdGlyph | null;
    onEditMasterGlyph: (edit: GlyphEdit, meta?: GlyphEditMeta) => void;
    /** Everything the « new glyph » panel needs; the room owns its state. */
    creator: {
        open: boolean;
        onOpen: (open: boolean) => void;
        char: string;
        onChar: (char: string) => void;
        reference: GlyphOutline | null;
        stem: number;
        sources: MasterSet;
        faceName: string;
        onCreate: (pair: GlyphPair) => void;
    };
    /** Absent when the last glyph is selected: a master keeps at least one. */
    onRemoveGlyph?: () => void;
    onRebuildMaster: (target: MasterSlot, recipe: 'auto' | 'copy') => void;
    onPreview: (shape: { commands: TdGlyph['commands']; advance: number } | null) => void;
    history: { canUndo: boolean; canRedo: boolean; undo: () => void; redo: () => void };
    wght: number;
    onWght: (weight: number) => void;
    variable: VariableFace | null;
    projectFamily: string;
    projectStem: string;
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
    const otherSlot: MasterSlot = slot === 'bold' ? 'regular' : 'bold';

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
            ) : layer === 'axe' && variable ? (
                <div className="space-y-6">
                    <VariableProof
                        variable={variable}
                        wght={wght}
                        text={proof}
                        className="px-2 text-[clamp(4rem,12vw,7rem)] leading-none"
                    />
                    <section aria-label={t($ => $.variableFile.instances)} className="px-2">
                        <h2 className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                            {t($ => $.variableFile.instances)}
                        </h2>
                        <ul className="m-0 mt-2 list-none divide-y divide-(--color-rule) p-0">
                            {VARIABLE_INSTANCES.map(instance => (
                                <li
                                    key={instance.weight}
                                    className="flex items-baseline gap-4 py-1.5"
                                >
                                    <span className="tabular w-28 shrink-0 font-mono text-ui-meta text-(--color-ink-soft)">
                                        {instance.name} {instance.weight}
                                    </span>
                                    <VariableProof
                                        variable={variable}
                                        wght={instance.weight}
                                        text={proof}
                                        className="min-w-0 text-[2.25rem] leading-tight wrap-anywhere"
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>
                    {liveN && metrics && (
                        <MastersStage
                            n={liveN}
                            o={liveO}
                            metrics={metrics}
                            ghostN={null}
                            ghostO={null}
                        />
                    )}
                    <VariableFileAnatomy font={variable.font} />
                </div>
            ) : layer === 'masters' && metrics && (activeGlyph || liveN) ? (
                <div className="space-y-4">
                    {editableChars.length > 0 && (
                        <div
                            role="group"
                            aria-label={t($ => $.variableRoom.controls.glyph)}
                            className="flex flex-wrap items-center gap-1.5"
                        >
                            <span className="mr-1 text-[0.78rem] font-semibold tracking-[0.12em] text-(--color-ink-muted) uppercase">
                                {t($ => $.variableRoom.controls.glyph)}
                            </span>
                            {editableChars.map(glyphChar => (
                                <button
                                    key={glyphChar}
                                    type="button"
                                    aria-pressed={!creator.open && editChar === glyphChar}
                                    onClick={() => {
                                        creator.onOpen(false);
                                        onEditChar(glyphChar);
                                    }}
                                    className={`studio-pill min-h-9 min-w-10 border px-3 text-ui-meta font-semibold ${
                                        !creator.open && editChar === glyphChar
                                            ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                                            : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink-soft)'
                                    }`}
                                >
                                    {glyphChar === ' ' ? t($ => $.glyphCreator.space) : glyphChar}
                                </button>
                            ))}
                            <button
                                type="button"
                                aria-pressed={creator.open}
                                onClick={() => creator.onOpen(!creator.open)}
                                className={`studio-pill min-h-9 border px-3 text-ui-meta font-semibold ${
                                    creator.open
                                        ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                                        : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink)'
                                }`}
                            >
                                {t($ => $.variableRoom.controls.newGlyph)}
                            </button>
                            {!creator.open && editChar && onRemoveGlyph && (
                                <button
                                    type="button"
                                    onClick={onRemoveGlyph}
                                    className="studio-pill min-h-9 px-3 text-ui-meta text-(--color-proof-text)"
                                >
                                    {t($ => $.variableRoom.controls.removeGlyph, {
                                        char:
                                            editChar === ' '
                                                ? t($ => $.glyphCreator.space)
                                                : editChar,
                                    })}
                                </button>
                            )}
                        </div>
                    )}
                    {creator.open ? (
                        <GlyphCreator
                            char={creator.char}
                            onChar={creator.onChar}
                            taken={editableChars}
                            metrics={metrics}
                            stem={creator.stem}
                            reference={creator.reference}
                            faceName={creator.faceName}
                            sources={creator.sources}
                            onCreate={creator.onCreate}
                            onCancel={() => creator.onOpen(false)}
                        />
                    ) : activeGlyph && editChar ? (
                        <BezierGlyphEditor
                            key={`${slot}:${editChar}`}
                            char={editChar}
                            commands={activeGlyph.commands}
                            advance={activeGlyph.advance}
                            metrics={metrics}
                            stem={creator.stem}
                            companion={
                                companionGlyph
                                    ? {
                                          commands: companionGlyph.commands,
                                          label:
                                              slot === 'regular'
                                                  ? t($ => $.glyphEditor.labels.boldMaster)
                                                  : t($ => $.glyphEditor.labels.regularMaster),
                                      }
                                    : null
                            }
                            history={history}
                            onChange={onEditMasterGlyph}
                            onPreview={onPreview}
                        />
                    ) : editChar ? (
                        <MasterRepair
                            char={editChar}
                            state="missing"
                            target={slot}
                            onRebuild={recipe => onRebuildMaster(slot, recipe)}
                        />
                    ) : (
                        liveN && (
                            <MastersStage
                                n={liveN}
                                o={liveO}
                                metrics={metrics}
                                ghostN={ghostN}
                                ghostO={ghostO}
                            />
                        )
                    )}
                    {!creator.open &&
                        activeGlyph &&
                        editChar &&
                        (!companionGlyph ||
                            !sameStructure(activeGlyph.commands, companionGlyph.commands)) && (
                            <MasterRepair
                                char={editChar}
                                state={companionGlyph ? 'incompatible' : 'missing'}
                                target={otherSlot}
                                onRebuild={recipe => onRebuildMaster(otherSlot, recipe)}
                            />
                        )}
                    {variable && (
                        <div className="studio-card p-4">
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                                <span className="studio-badge text-(--color-gloss)">
                                    {t($ => $.variableFile.live)}
                                </span>
                                <label className="flex items-center gap-2.5 text-[0.8rem] text-(--color-ink-soft)">
                                    <span className="tabular font-semibold tracking-[0.1em] uppercase">
                                        wght {wght}
                                    </span>
                                    <input
                                        type="range"
                                        aria-label={t($ => $.variableRoom.controls.quickWeight, {
                                            value: wght,
                                        })}
                                        min={VARIABLE_WEIGHT_MIN}
                                        max={VARIABLE_WEIGHT_MAX}
                                        step={1}
                                        value={wght}
                                        onChange={event => onWght(Number(event.target.value))}
                                        className="h-9 w-40 accent-(--color-ink)"
                                    />
                                </label>
                            </div>
                            <VariableProof
                                variable={variable}
                                wght={wght}
                                text={proof}
                                className="mt-3 text-[clamp(2.5rem,7vw,4.5rem)] leading-tight wrap-anywhere"
                            />
                            <p className="m-0 mt-2 text-ui-meta text-(--color-ink-soft)">
                                {variable.family
                                    ? t($ => $.variableFile.liveNote)
                                    : t($ => $.variableFile.unavailable)}
                            </p>
                        </div>
                    )}
                </div>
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

/** Text set in the compiled variable font at one position of its weight axis. */
function VariableProof({
    variable,
    wght,
    text,
    className,
}: {
    variable: VariableFace;
    wght: number;
    text: string;
    className: string;
}) {
    return (
        <p
            className={`m-0 ${className}`}
            style={{
                fontFamily: variable.family
                    ? `'${variable.family}', 'IBM Plex Sans', sans-serif`
                    : "'IBM Plex Sans', sans-serif",
                fontWeight: wght,
                fontVariationSettings: `'wght' ${wght}`,
            }}
        >
            {text}
        </p>
    );
}

const EXPLAINED_TABLES = ['glyf', 'gvar', 'fvar', 'HVAR', 'STAT'] as const;

/** What the compiled file actually stores: one outline, plus deltas. */
function VariableFileAnatomy({ font }: { font: VariableFont }) {
    const { t, i18n } = useTranslation('rooms');
    const number = new Intl.NumberFormat(i18n.resolvedLanguage);
    const frozen = font.glyphs.filter(glyph => glyph.issue);
    return (
        <section aria-label={t($ => $.variableFile.inside)} className="studio-card mx-2 p-4">
            <h2 className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {t($ => $.variableFile.inside)}
            </h2>
            <p className="m-0 mt-2 max-w-[60ch] text-ui-control leading-relaxed">
                {t($ => $.variableFile.insideIntro)}
            </p>
            <dl className="m-0 mt-3 grid grid-cols-[auto_auto_1fr] items-baseline gap-x-4 gap-y-1.5 text-ui-meta">
                {EXPLAINED_TABLES.map(tag => {
                    const table = font.tables.find(item => item.tag === tag);
                    if (!table) return null;
                    return (
                        <div key={tag} className="contents">
                            <dt className="font-mono font-semibold">{tag}</dt>
                            <dd className="tabular m-0 text-right font-mono text-(--color-ink-soft)">
                                {t($ => $.variableFile.tableBytes, {
                                    value: number.format(table.length),
                                })}
                            </dd>
                            <dd className="m-0 leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.variableFile.tables[tag])}
                            </dd>
                        </div>
                    );
                })}
            </dl>
            <p className="tabular m-0 mt-3 font-mono text-ui-meta text-(--color-ink-soft)">
                {t($ => $.variableFile.size, {
                    bytes: number.format(font.buffer.byteLength),
                    glyphs: number.format(font.glyphs.length),
                    points: number.format(
                        font.glyphs.reduce((sum, glyph) => sum + glyph.points, 0)
                    ),
                })}
            </p>
            {frozen.length > 0 && (
                <div className="mt-3 text-ui-meta leading-relaxed text-(--color-proof-text)">
                    <p className="m-0 font-semibold">{t($ => $.variableFile.frozenTitle)}</p>
                    <ul className="m-0 mt-1 list-none p-0">
                        {frozen.map(glyph => (
                            <li key={glyph.char}>
                                {t($ => $.variableFile.frozen[glyph.issue!], {
                                    char: glyph.char,
                                })}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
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
    onDownloadVariable,
    hasVariable,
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
    onDownloadVariable: () => void;
    hasVariable: boolean;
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
                                min={VARIABLE_WEIGHT_MIN}
                                max={VARIABLE_WEIGHT_MAX}
                                step={1}
                                value={wght}
                                onChange={event => onWght(Number(event.target.value))}
                                className="h-11 w-full"
                            />
                        </label>
                        <div className="flex gap-1">
                            <button
                                type="button"
                                onClick={onDownloadInstance}
                                disabled={!instanceCount}
                                className="min-h-11 px-4 text-ui-control"
                                style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                            >
                                {t($ => $.variableRoom.controls.instance)}
                            </button>
                            <button
                                type="button"
                                onClick={onDownloadVariable}
                                disabled={!hasVariable}
                                className="min-h-11 px-4 text-ui-control disabled:opacity-50"
                                style={{
                                    background: 'var(--color-ink)',
                                    color: 'var(--color-paper)',
                                }}
                            >
                                {t($ => $.variableRoom.controls.variableFont)}
                            </button>
                        </div>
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
                            onClick={onDownloadVariable}
                            disabled={!hasVariable}
                            className="min-h-11 px-4 text-ui-control disabled:opacity-50"
                            style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                        >
                            {t($ => $.variableRoom.controls.variableFont)}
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
