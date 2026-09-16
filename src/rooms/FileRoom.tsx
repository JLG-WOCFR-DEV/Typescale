import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { FILE_GLYPHS, FILE_LAYERS, type FileLayerId } from '../data/fichier';
import { FaceLoadError } from '../components/FaceLoadError';
import { GlyphStage } from '../components/GlyphStage';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import {
    useFaceOutline,
    type FileSheet,
    type GlyphOutline,
    type OutlineMetrics,
} from '../lib/font-outline';
import { plotBezier } from '../lib/path-geom';
import { useProjectSetting } from '../lib/td-draft';

const FRAUNCES_VAR = '"Fraunces Variable", Fraunces, Georgia, serif';
const OUTLINE_I18N_KEY = {
    quadratic: 'quadratic',
    cubic: 'cubic',
    mixed: 'mixed',
    empty: 'empty',
} as const;

export function FileRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<FileLayerId>(face.id, 'file.layer', 'contours');
    const [char, setChar] = useProjectSetting(face.id, 'file.char', 'a');
    const [opsz, setOpsz] = useProjectSetting(face.id, 'file.opsz', 72);

    const course = useFaceOutline(face.id);
    const variable = useFaceOutline('fraunces-var');

    const glyph = course.status === 'ready' ? course.face.glyph(char) : null;
    const metrics = course.status === 'ready' ? course.face.metrics : null;
    const sheet = course.status === 'ready' ? course.face.sheet : null;
    const varSheet = variable.status === 'ready' ? variable.face.sheet : null;
    const plot = useMemo(() => (glyph ? plotBezier(glyph.commands) : null), [glyph]);

    const i = FILE_LAYERS.findIndex(l => l.id === layer);
    const meta = FILE_LAYERS[i];
    const metaCopy = t($ => $.file.layers[meta.id], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    return (
        <RoomFrame face={face}>
            <RoomStage>
                <RoomHeader title={t($ => $.file.title)} label={t($ => $.file.roomLabel)} />

                {layer === 'contours' && (
                    <SelectionGroup
                        label={t($ => $.file.selectionGroups.glyphs)}
                        selectedId={char}
                        onSelect={setChar}
                        options={FILE_GLYPHS.map(g => ({
                            id: g,
                            label: g,
                            accessibleLabel: t($ => $.file.glyphLabel, { glyph: g }),
                        }))}
                        className="flex flex-wrap gap-1 px-8 pt-6"
                        buttonClassName="min-h-11 min-w-11 px-2 py-1 text-ui-glyph-lg leading-none transition-colors"
                        buttonStyle={(_, selected) => ({
                            fontFamily: face.cssFamily,
                            color: selected ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                            boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                        })}
                    />
                )}

                <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
                    {layer === 'contours' &&
                        (glyph && metrics && plot ? (
                            <BezierStage glyph={glyph} metrics={metrics} />
                        ) : course.status === 'error' ? (
                            <FaceLoadError
                                className="px-2"
                                message={t($ => $.file.status.fileError)}
                                onRetry={course.retry}
                            />
                        ) : (
                            <p className="px-2 text-ui-control text-(--color-ink-soft)">
                                {t($ => $.file.status.loading)}
                            </p>
                        ))}
                    {layer === 'tables' &&
                        (sheet ? (
                            <TableSheet sheet={sheet} glyph={glyph} plot={plot} />
                        ) : (
                            <p className="px-2 text-ui-control text-(--color-ink-soft)">
                                {t($ => $.file.status.loading)}
                            </p>
                        ))}
                    {layer === 'variable' && <VariableStage opsz={opsz} onOpsz={setOpsz} />}
                </div>

                <nav
                    className="flex border-t border-(--color-rule) px-2 py-2"
                    aria-label={t($ => $.file.layerNavigation)}
                >
                    {FILE_LAYERS.map(l => {
                        const on = l.id === layer;
                        const localized = t($ => $.file.layers[l.id], {
                            returnObjects: true,
                        });
                        return (
                            <button
                                key={l.id}
                                type="button"
                                onClick={() => setLayer(l.id)}
                                aria-current={on ? 'true' : undefined}
                                className="min-h-11 flex-1 px-3 py-2 text-left"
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

            <RoomAside>
                <div className="border-b border-(--color-rule) px-8 py-8">
                    <p className="text-ui-section leading-tight tracking-[-0.02em]">
                        {metaCopy.title}
                        <span
                            lang={glossLang}
                            className="ml-2 text-ui-control tracking-normal text-(--color-ink-soft)"
                        >
                            {metaCopy.gloss}
                        </span>
                    </p>
                    <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {metaCopy.copy}
                    </p>
                    {layer === 'contours' && plot && (
                        <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                            {t($ => $.file.summaries.plot, {
                                outline: t(
                                    $ =>
                                        $.file.outline[
                                            OUTLINE_I18N_KEY[
                                                (sheet?.outline ??
                                                    'empty') as keyof typeof OUTLINE_I18N_KEY
                                            ]
                                        ]
                                ),
                                quadratic: plot.quadratic,
                                cubic: plot.cubic,
                                lines: plot.lines,
                                char,
                            })}
                        </p>
                    )}
                    {layer === 'variable' && (
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.file.honesty)}
                        </p>
                    )}
                </div>
                <div className="flex flex-1 flex-col justify-between px-8 py-8">
                    {layer === 'variable' && varSheet ? (
                        <ul className="space-y-3">
                            {varSheet.axes.map(ax => (
                                <li key={ax.tag} className="text-ui-control leading-snug">
                                    <span className="tabular text-(--color-ink)">{ax.tag}</span>
                                    <span className="text-(--color-ink-soft)">
                                        {' '}
                                        {ax.name} · {ax.min}–{ax.max}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-ui-control leading-relaxed text-(--color-ink-soft)">
                            {sheet
                                ? t($ => $.file.summaries.file, {
                                      postscriptName: sheet.postscriptName,
                                      glyphs: sheet.numGlyphs,
                                      units: sheet.unitsPerEm,
                                  })
                                : ''}
                        </p>
                    )}
                    <p className="mt-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.file.next)}
                    </p>
                </div>
            </RoomAside>
        </RoomFrame>
    );
}

function BezierStage({ glyph, metrics }: { glyph: GlyphOutline; metrics: OutlineMetrics }) {
    const plot = plotBezier(glyph.commands);
    const r = Math.max(8, metrics.unitsPerEm * 0.012);
    const rOff = r * 0.85;

    return (
        <GlyphStage
            glyph={glyph}
            metrics={metrics}
            className="mx-auto h-[min(58vh,28rem)] w-full max-w-[40rem]"
            overlays={
                <>
                    <path
                        d={glyph.d}
                        fill="var(--color-ink)"
                        fillOpacity={0.08}
                        stroke="var(--color-ink)"
                        strokeWidth={Math.max(4, metrics.unitsPerEm * 0.006)}
                    />
                    {plot.handles.map((h, i) => (
                        <line
                            key={i}
                            x1={h.x1}
                            y1={h.y1}
                            x2={h.x2}
                            y2={h.y2}
                            stroke="var(--color-proof)"
                            strokeWidth={Math.max(2, metrics.unitsPerEm * 0.003)}
                            opacity={0.85}
                        />
                    ))}
                    {plot.offCurve.map((p, i) => (
                        <circle
                            key={`off-${i}`}
                            cx={p.x}
                            cy={p.y}
                            r={rOff}
                            fill="var(--color-paper)"
                            stroke="var(--color-proof)"
                            strokeWidth={Math.max(3, metrics.unitsPerEm * 0.004)}
                        />
                    ))}
                    {plot.onCurve.map((p, i) => (
                        <rect
                            key={`on-${i}`}
                            x={p.x - r}
                            y={p.y - r}
                            width={r * 2}
                            height={r * 2}
                            fill="var(--color-ink)"
                        />
                    ))}
                </>
            }
        />
    );
}

function TableSheet({
    sheet,
    glyph,
    plot,
}: {
    sheet: FileSheet;
    glyph: GlyphOutline | null;
    plot: ReturnType<typeof plotBezier> | null;
}) {
    const { t } = useTranslation('rooms');
    const rows = [
        {
            k: sheet.type,
            v: t($ => $.file.tables.envelope),
        },
        {
            k: sheet.outline === 'cubic' ? 'CFF' : 'glyf',
            v:
                sheet.outline === 'quadratic'
                    ? t($ => $.file.tables.quadratic)
                    : sheet.outline === 'cubic'
                      ? t($ => $.file.tables.cubic)
                      : t(
                            $ =>
                                $.file.outline[
                                    OUTLINE_I18N_KEY[sheet.outline as keyof typeof OUTLINE_I18N_KEY]
                                ]
                        ),
        },
        {
            k: 'head',
            v: t($ => $.file.tables.head, { units: sheet.unitsPerEm }),
        },
        {
            k: 'hmtx',
            v: glyph
                ? t($ => $.file.tables.hmtx, {
                      glyph: glyph.char,
                      advance: Math.round(glyph.advanceWidth),
                      left: Math.round(glyph.leftBearing),
                      right: Math.round(glyph.rightBearing),
                  })
                : t($ => $.file.tables.hmtxUnavailable),
        },
        {
            k: 'OS/2',
            v: t($ => $.file.tables.os2),
        },
        {
            k: 'GPOS / GSUB',
            v: sheet.features.length
                ? sheet.features.slice(0, 8).join(' · ')
                : t($ => $.file.tables.noFeatures),
        },
        {
            k: 'fvar',
            v: sheet.axes.length
                ? sheet.axes.map(a => a.tag).join(' · ')
                : t($ => $.file.tables.noFvar),
        },
    ];

    return (
        <div className="mx-auto w-full max-w-[38rem] px-2">
            <p className="text-[clamp(1.6rem,3vw,2.1rem)] tracking-[-0.03em]">
                {sheet.postscriptName}
            </p>
            <p className="mt-2 text-ui-control text-(--color-ink-soft)">
                {t($ => $.file.summaries.sheet, {
                    familyName: sheet.familyName,
                    glyphs: sheet.numGlyphs,
                    points: plot
                        ? t($ => $.file.summaries.points, {
                              count: plot.onCurve.length,
                          })
                        : '',
                })}
            </p>
            <dl className="mt-8 divide-y divide-(--color-rule)">
                {rows.map(row => (
                    <div key={row.k} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 py-3">
                        <dt className="text-ui-control tabular text-(--color-ink)">{row.k}</dt>
                        <dd className="text-ui-control leading-relaxed text-(--color-ink-soft)">
                            {row.v}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

function VariableStage({ opsz, onOpsz }: { opsz: number; onOpsz: (n: number) => void }) {
    const { t } = useTranslation('rooms');
    return (
        <div className="flex flex-col items-center px-2">
            <p
                className="leading-none"
                style={{
                    fontFamily: FRAUNCES_VAR,
                    fontSize: 'clamp(6rem, 18vw, 11rem)',
                    fontVariationSettings: `"opsz" ${opsz}, "wght" 400`,
                }}
            >
                a
            </p>
            <label className="mt-8 flex w-full max-w-[28rem] flex-col gap-2 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                opsz {opsz}
                <input
                    type="range"
                    min={9}
                    max={144}
                    value={opsz}
                    onChange={e => onOpsz(Number(e.target.value))}
                    className="w-full accent-(--color-ink)"
                    aria-valuemin={9}
                    aria-valuemax={144}
                    aria-valuenow={opsz}
                    aria-label={t($ => $.file.variable.opticalSize)}
                />
                <span className="flex justify-between font-normal tracking-normal normal-case">
                    <span>{t($ => $.file.variable.text)}</span>
                    <span>{t($ => $.file.variable.display)}</span>
                </span>
            </label>
        </div>
    );
}
