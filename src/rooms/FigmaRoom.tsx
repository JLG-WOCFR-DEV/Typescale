import { FigmaConstruction } from './FigmaConstruction';
import { RoomReferences } from '../components/RoomLink';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { FIGMA_LAYERS, type FigmaLayerId } from '../data/figma';
import {
    CHARSET_BY_CHAR,
    type CharsetGroupId,
    groupsWithStart,
    specForChar,
} from '../data/charset-fr';
import { ordreFor, startChars } from '../data/td-ordre';
import { FaceLoadError } from '../components/FaceLoadError';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { CharsetPicker } from '../components/CharsetPicker';
import { TdOrdreBlock, TdWord } from '../components/TdOrdreBlock';
import { GlyphStage, MetricLines } from '../components/GlyphStage';
import {
    findStems,
    stemWidthsAt,
    useFaceOutline,
    type GlyphOutline,
    type OutlineMetrics,
} from '../lib/font-outline';
import { cadranRecipe } from '../lib/figma-svg';
import { figmaGrid, resolveTemplateGlyph } from '../lib/figma-grid';
import { templateSvg } from '../lib/figma-template';
import { buildFigmaPage, pageGlyphs } from '../lib/figma-page';
import { type WorkshopArtifactLocale, type WorkshopExportLocale } from '../data/seance';
import { downloadBlob, zipStore } from '../lib/zip-store';
import { workshopHumanArtifactFiles } from '../lib/workshop-artifacts';
import { useProjectSetting } from '../lib/td-draft';

export function FigmaRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation(['course', 'rooms', 'exports']);
    const [layer, setLayer] = useProjectSetting<FigmaLayerId>(face.id, 'figma.layer', 'cadran');
    const [group, setGroup] = useProjectSetting<CharsetGroupId>(face.id, 'figma.group', 'noyau');
    const [char, setChar] = useProjectSetting(face.id, 'figma.char', startChars(face)[0] ?? 'n');
    const [copied, setCopied] = useState<'idle' | 'ok' | 'err'>('idle');
    const copyTimer = useRef<number | null>(null);
    useEffect(
        () => () => {
            if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
        },
        []
    );
    const [exportChoice, setExportChoice] = useState<WorkshopExportLocale | null>(null);
    const ordre = ordreFor(face);
    const steps = startChars(face);
    const groups = groupsWithStart(steps);

    const outline = useFaceOutline(face.id);
    const ready = outline.status === 'ready' ? outline.face : null;
    const spec = specForChar(char);
    const glyph = ready ? resolveTemplateGlyph(ready, spec) : null;
    const metrics = ready?.metrics ?? null;
    const grid = metrics ? figmaGrid(metrics) : null;
    const orderCopy = t($ => $.fonte.orders[face.id], {
        ns: 'rooms',
        returnObjects: true,
    });
    const interfaceLocale: WorkshopArtifactLocale = i18n.resolvedLanguage === 'en' ? 'en' : 'fr';
    const exportLocale = exportChoice ?? interfaceLocale;
    const recipe = glyph && metrics ? cadranRecipe(metrics, glyph) : null;
    const family = face.cssFamily.split(',')[0].replace(/"/g, '');

    const svg = glyph && metrics ? templateSvg(metrics, glyph, { family, char }) : null;

    async function copy() {
        if (!svg) return;
        try {
            await navigator.clipboard.writeText(svg);
            setCopied('ok');
            if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
            copyTimer.current = window.setTimeout(() => {
                copyTimer.current = null;
                setCopied('idle');
            }, 2200);
        } catch {
            setCopied('err');
        }
    }

    function downloadSvg() {
        if (!svg) return;
        downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${spec.file}.svg`);
    }

    function downloadJeu() {
        if (!ready) return;
        const page = buildFigmaPage(ready, { familyName: family, faceId: face.id });
        downloadBlob(
            new Blob([JSON.stringify(page)], { type: 'application/json' }),
            'atelier-figma.json'
        );
    }

    function downloadKit() {
        if (!ready) return;
        const page = buildFigmaPage(ready, { familyName: family, faceId: face.id });
        downloadBlob(
            zipStore([
                ...workshopHumanArtifactFiles(face, ordre, page, exportLocale, artifactOptionsFor),
                { name: 'atelier-figma.json', text: JSON.stringify(page) },
            ]),
            exportLocale === 'bilingual'
                ? `kit-td-bilingue-${face.id}.zip`
                : `kit-td-${face.id}.zip`
        );
    }

    function downloadPack() {
        if (!ready || !metrics) return;
        const page = buildFigmaPage(ready, { familyName: family, faceId: face.id });
        const files = [
            ...workshopHumanArtifactFiles(face, ordre, page, exportLocale, artifactOptionsFor),
            {
                name: 'atelier-figma.json',
                text: JSON.stringify(page),
            },
            ...pageGlyphs(ready, family),
        ];
        downloadBlob(
            zipStore(files),
            exportLocale === 'bilingual'
                ? `jeu-fr-bilingual-${face.id}.zip`
                : exportLocale === 'en'
                  ? `french-character-set-${face.id}.zip`
                  : `jeu-fr-${face.id}.zip`
        );
    }

    function artifactOptionsFor(locale: WorkshopArtifactLocale) {
        const courseT = i18n.getFixedT(locale, 'course');
        const roomsT = i18n.getFixedT(locale, 'rooms');
        return {
            locale,
            faceName: courseT($ => $.faces[face.id].name),
            substituteNote: courseT($ => $.faces[face.id].substituteNote),
            orderCopy: roomsT($ => $.fonte.orders[face.id], {
                returnObjects: true,
            }),
        } as const;
    }

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.figmaRoom.title, { ns: 'rooms' })}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.figmaRoom.roomLabel, { ns: 'rooms' })}
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 px-8 pt-6">
                        <CharsetPicker
                            cssFamily={face.cssFamily}
                            group={group}
                            char={char}
                            onGroup={setGroup}
                            onChar={setChar}
                            groups={groups}
                            steps={steps}
                        />
                        {(layer === 'calques' || layer === 'exporter') && (
                            <div className="flex flex-wrap gap-1">
                                <label
                                    className="flex min-h-11 items-center gap-2 px-3 text-ui-meta"
                                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                                >
                                    <span>{t($ => $.localePicker.label, { ns: 'exports' })}</span>
                                    <select
                                        value={exportLocale}
                                        onChange={event =>
                                            setExportChoice(
                                                event.target.value as WorkshopExportLocale
                                            )
                                        }
                                        className="bg-transparent text-ui-input md:text-ui-control"
                                    >
                                        <option value="fr">
                                            {t($ => $.localePicker.fr, { ns: 'exports' })}
                                        </option>
                                        <option value="en">
                                            {t($ => $.localePicker.en, { ns: 'exports' })}
                                        </option>
                                        <option value="bilingual">
                                            {t($ => $.localePicker.bilingual, { ns: 'exports' })}
                                        </option>
                                    </select>
                                </label>
                                <button
                                    type="button"
                                    onClick={copy}
                                    className="min-h-11 px-4 text-ui-control"
                                    style={{
                                        background: 'var(--color-ink)',
                                        color: 'var(--color-paper)',
                                    }}
                                >
                                    {copied === 'ok'
                                        ? t($ => $.figmaRoom.controls.copied, { ns: 'rooms' })
                                        : copied === 'err'
                                          ? t($ => $.figmaRoom.controls.clipboardDenied, {
                                                ns: 'rooms',
                                            })
                                          : t($ => $.figmaRoom.controls.copySvg, { ns: 'rooms' })}
                                </button>
                                <button
                                    type="button"
                                    onClick={downloadSvg}
                                    className="min-h-11 px-4 text-ui-control"
                                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                                >
                                    SVG
                                </button>
                                <button
                                    type="button"
                                    onClick={downloadKit}
                                    className="min-h-11 px-4 text-ui-control"
                                    style={
                                        layer === 'exporter'
                                            ? {
                                                  background: 'var(--color-ink)',
                                                  color: 'var(--color-paper)',
                                              }
                                            : { boxShadow: 'inset 0 0 0 1px var(--color-rule)' }
                                    }
                                >
                                    {t($ => $.figmaRoom.controls.kit, { ns: 'rooms' })}
                                </button>
                                <button
                                    type="button"
                                    onClick={downloadJeu}
                                    className="min-h-11 px-4 text-ui-control"
                                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                                >
                                    {t($ => $.figmaRoom.controls.charset, { ns: 'rooms' })}
                                </button>
                                <button
                                    type="button"
                                    onClick={downloadPack}
                                    className="min-h-11 px-4 text-ui-control"
                                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                                >
                                    {t($ => $.figmaRoom.controls.pack, { ns: 'rooms' })}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
                        {outline.status === 'error' && (
                            <FaceLoadError
                                className="px-2"
                                message={t($ => $.figmaRoom.status.fileError, { ns: 'rooms' })}
                                onRetry={outline.retry}
                            />
                        )}
                        {outline.status === 'loading' && (
                            <p className="px-2 text-ui-control text-(--color-ink-soft)">
                                {t($ => $.figmaRoom.status.loading, { ns: 'rooms' })}
                            </p>
                        )}
                        {glyph && metrics && grid && (
                            <div>
                                <CadranStage
                                    glyph={glyph}
                                    metrics={metrics}
                                    unit={grid.unit}
                                    overshoot={grid.overshoot}
                                    showGrid={layer === 'cadran'}
                                    showBlock={layer === 'calques' && char === 'n'}
                                />
                                <TdWord
                                    word={ordre.word}
                                    cssFamily={face.cssFamily}
                                    note={orderCopy.wordNote}
                                />
                            </div>
                        )}
                    </div>

                    <nav
                        className="flex flex-wrap border-t border-(--color-rule) px-2 py-2"
                        aria-label={t($ => $.figmaRoom.layerNavigation, { ns: 'rooms' })}
                    >
                        {FIGMA_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.figmaRoom.layers[l.id], {
                                ns: 'rooms',
                                returnObjects: true,
                            });
                            return (
                                <button
                                    key={l.id}
                                    type="button"
                                    onClick={() => setLayer(l.id)}
                                    aria-current={on ? 'true' : undefined}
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

                <FigmaAside face={face} layer={layer} char={char} recipe={recipe} grid={grid} />
            </div>
            <FigmaConstruction faceId={face.id} en={interfaceLocale === 'en'} />
        </div>
    );
}

function FigmaAside({
    face,
    layer,
    char,
    recipe,
    grid,
}: {
    face: Face;
    layer: FigmaLayerId;
    char: string;
    recipe: ReturnType<typeof cadranRecipe> | null;
    grid: ReturnType<typeof figmaGrid> | null;
}) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const ordre = ordreFor(face);
    const metaCopy = t($ => $.figmaRoom.layers[layer], {
        ns: 'rooms',
        returnObjects: true,
    });
    const orderCopy = t($ => $.fonte.orders[face.id], {
        ns: 'rooms',
        returnObjects: true,
    });
    const faceName = t($ => $.faces[face.id].name, { ns: 'course' });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    return (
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
                <TdOrdreBlock ordre={ordre} char={char} faceName={faceName} copy={orderCopy} />
                {recipe && grid && (
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-ui-control">
                        <dt className="text-(--color-ink-soft)">UPM</dt>
                        <dd className="tabular">{recipe.upm}</dd>
                        <dt className="text-(--color-ink-soft)">
                            {t($ => $.figmaRoom.metrics.frame, { ns: 'rooms' })}
                        </dt>
                        <dd className="tabular">
                            {Math.round(recipe.advance)} × {recipe.body}
                        </dd>
                        <dt className="text-(--color-ink-soft)">
                            {t($ => $.figmaRoom.metrics.grid, { ns: 'rooms' })}
                        </dt>
                        <dd className="tabular">{grid.unit} px</dd>
                        <dt className="text-(--color-ink-soft)">Overshoot</dt>
                        <dd className="tabular">{grid.overshoot} px</dd>
                        <dt className="text-(--color-ink-soft)">
                            {t($ => $.figmaRoom.metrics.baseline, { ns: 'rooms' })}
                        </dt>
                        <dd className="tabular">y = {recipe.baselineY} px</dd>
                        <dt className="text-(--color-ink-soft)">x / cap</dt>
                        <dd className="tabular">
                            {recipe.xHeight} / {recipe.cap}
                        </dd>
                        <dt className="text-(--color-ink-soft)">
                            {t($ => $.figmaRoom.metrics.bearings, { ns: 'rooms' })}
                        </dt>
                        <dd className="tabular">
                            {Math.round(recipe.leftBearing)} · {Math.round(recipe.rightBearing)}
                        </dd>
                    </dl>
                )}
                {layer === 'cadran' && grid && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        {t($ => $.figmaRoom.details.grid, {
                            ns: 'rooms',
                            unit: grid.unit,
                        })}
                    </p>
                )}
                {layer === 'calques' && (
                    <p className="mt-4 text-ui-control text-(--color-ink)">
                        {t($ => $.figmaRoom.details.topology, { ns: 'rooms' })}
                    </p>
                )}
                {!CHARSET_BY_CHAR.has(char) && char !== 'n' && (
                    <p className="mt-4 text-ui-control text-(--color-proof-text)">
                        {t($ => $.figmaRoom.details.outsideCharset, { ns: 'rooms' })}
                    </p>
                )}
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.figmaRoom.details.honesty, { ns: 'rooms' })}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                <RoomReferences faceId={face.id}>
                    {t($ => $.figmaRoom.details.next, { ns: 'rooms' })}
                </RoomReferences>
            </p>
        </aside>
    );
}

function CadranStage({
    glyph,
    metrics,
    unit,
    overshoot,
    showGrid,
    showBlock,
}: {
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
    unit: number;
    overshoot: number;
    showGrid: boolean;
    showBlock: boolean;
}) {
    const { t } = useTranslation('rooms');
    const x2 = glyph.advanceWidth;

    return (
        <GlyphStage
            glyph={glyph}
            metrics={metrics}
            className="mx-auto h-[min(58vh,28rem)] w-full max-w-[40rem]"
        >
            {showGrid && (
                <UnitGrid glyph={glyph} metrics={metrics} unit={unit} overshoot={overshoot} />
            )}
            <MetricLines glyph={glyph} metrics={metrics} />
            <line
                x1={0}
                x2={0}
                y1={-metrics.ascent}
                y2={-metrics.descent}
                stroke="currentColor"
                strokeWidth={2}
                opacity={0.28}
            />
            <line
                x1={x2}
                x2={x2}
                y1={-metrics.ascent}
                y2={-metrics.descent}
                stroke="currentColor"
                strokeWidth={2}
                opacity={0.28}
            />
            <g transform="scale(1,-1)">
                {glyph.d ? <path d={glyph.d} fill="currentColor" fillOpacity={0.1} /> : null}
                {showBlock && <BlockN glyph={glyph} metrics={metrics} />}
            </g>
            <text
                x={Math.min(0, glyph.bbox.minX) - 40}
                y={12}
                fill="currentColor"
                fontSize={32}
                fontFamily="IBM Plex Sans, sans-serif"
                opacity={0.4}
            >
                0
            </text>
            <text
                x={Math.max(x2, glyph.bbox.maxX) + 16}
                y={12}
                fill="currentColor"
                fontSize={32}
                fontFamily="IBM Plex Sans, sans-serif"
                opacity={0.4}
            >
                {t($ => $.figmaRoom.metrics.advance)}
            </text>
        </GlyphStage>
    );
}

function UnitGrid({
    glyph,
    metrics,
    unit,
    overshoot,
}: {
    glyph: GlyphOutline;
    metrics: OutlineMetrics;
    unit: number;
    overshoot: number;
}) {
    const w = glyph.advanceWidth;
    const top = metrics.ascent;
    const bot = metrics.descent;
    const verts: number[] = [];
    const hors: number[] = [];
    for (let x = unit; x < w; x += unit) verts.push(x);
    for (let y = unit; y < top; y += unit) hors.push(y);
    for (let y = -unit; y > bot; y -= unit) hors.push(y);
    const sw = Math.max(2, metrics.unitsPerEm * 0.002);

    return (
        <g stroke="currentColor" strokeWidth={sw} fill="none">
            {verts.map(x => (
                <line key={`v${x}`} x1={x} x2={x} y1={-top} y2={-bot} opacity={0.08} />
            ))}
            {hors.map(y => (
                <line key={`h${y}`} x1={0} x2={w} y1={-y} y2={-y} opacity={0.08} />
            ))}
            {[metrics.capHeight + overshoot, metrics.xHeight + overshoot, -overshoot].map(y => (
                <line
                    key={`os${y}`}
                    x1={0}
                    x2={w}
                    y1={-y}
                    y2={-y}
                    stroke="var(--color-proof)"
                    strokeDasharray={`${unit * 0.2} ${unit * 0.3}`}
                    opacity={0.45}
                />
            ))}
        </g>
    );
}

function BlockN({ glyph, metrics }: { glyph: GlyphOutline; metrics: OutlineMetrics }) {
    const y = metrics.xHeight * 0.52;
    const widths = stemWidthsAt(glyph, y);
    const stems = findStems(glyph, metrics.xHeight * 0.35, metrics.xHeight * 0.75);
    if (stems.length < 2 || widths.length < 1) return null;
    const w0 = widths[0];
    const w1 = widths[1] ?? widths[0];
    const c0 = (stems[0].minX + stems[0].maxX) / 2;
    const c1 = (stems[1].minX + stems[1].maxX) / 2;
    const l0 = c0 - w0 / 2;
    const r0 = c0 + w0 / 2;
    const l1 = c1 - w1 / 2;
    const h = metrics.xHeight;
    const sw = Math.max(6, metrics.unitsPerEm * 0.008);

    return (
        <g fill="none" stroke="var(--color-proof)" strokeWidth={sw}>
            <rect x={l0} y={0} width={w0} height={h} />
            <rect x={l1} y={0} width={w1} height={h} />
            <path d={`M${r0} ${h} Q${(r0 + l1) / 2} ${h + w0 * 0.85} ${l1} ${h}`} />
        </g>
    );
}
