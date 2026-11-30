import { RoomReferences } from '../components/RoomLink';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    INK,
    INK_RGB,
    PAPER,
    PAPER_RGB,
    RASTER_GLYPHS,
    RASTER_LAYERS,
    RASTER_PX,
    type RasterLayerId,
} from '../data/raster';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import { stemWidthsAt, useFaceOutline } from '../lib/font-outline';
import { paintBitmap, rasterGlyph, thresholdBitmap } from '../lib/raster';
import { useProjectSetting } from '../lib/td-draft';
import { HintingComparison } from './HintingComparison';

const FRAUNCES_VAR = '"Fraunces Variable", Fraunces, Georgia, serif';

export function RasterRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<RasterLayerId>(face.id, 'raster.layer', 'pixels');
    const [px, setPx] = useProjectSetting<(typeof RASTER_PX)[number]>(face.id, 'raster.size', 11);
    const [char, setChar] = useProjectSetting<(typeof RASTER_GLYPHS)[number]>(
        face.id,
        'raster.char',
        'n'
    );
    const [dpr] = useState(() => window.devicePixelRatio || 1);

    const outline = useFaceOutline(face.id);
    const meta = RASTER_LAYERS.find(l => l.id === layer)!;
    const metaCopy = t($ => $.raster.layers[meta.id], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    const dark = layer !== 'opsz';

    const stem = useMemo(() => {
        if (outline.status !== 'ready') return null;
        const g = outline.face.glyph('n');
        const m = outline.face.metrics;
        if (!g) return null;
        const widths = stemWidthsAt(g, m.xHeight * 0.52);
        if (!widths.length) return null;
        return (widths[0] / m.unitsPerEm) * px;
    }, [outline, px]);

    return (
        <RoomFrame face={face}>
            <RoomStage
                style={{
                    background: dark ? '#12110e' : 'var(--color-paper)',
                    color: dark ? '#e6e3db' : 'var(--color-ink)',
                }}
            >
                <RoomHeader
                    title={t($ => $.raster.title)}
                    label={t($ => $.raster.roomLabel)}
                    labelClassName={dark ? 'text-(--color-paper-soft)' : undefined}
                />

                {layer !== 'opsz' && (
                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        <SelectionGroup
                            label={t($ => $.raster.selectionGroups.glyphs)}
                            selectedId={char}
                            onSelect={id => setChar(id as (typeof RASTER_GLYPHS)[number])}
                            options={RASTER_GLYPHS.map(g => ({
                                id: g,
                                label: g,
                                accessibleLabel: t($ => $.raster.glyphLabel, { glyph: g }),
                            }))}
                            className="flex gap-1"
                            buttonClassName="min-h-11 min-w-11 px-2 py-1 text-ui-glyph-lg leading-none"
                            buttonStyle={(_, selected) => ({
                                fontFamily: face.cssFamily,
                                color: selected
                                    ? dark
                                        ? '#e6e3db'
                                        : '#12110e'
                                    : dark
                                      ? '#b9b5ac'
                                      : '#625e56',
                                boxShadow: selected ? 'inset 0 -2px 0 currentColor' : undefined,
                            })}
                        />
                        <SelectionGroup
                            label={t($ => $.raster.selectionGroups.sizes)}
                            selectedId={String(px)}
                            onSelect={id => setPx(Number(id) as (typeof RASTER_PX)[number])}
                            options={RASTER_PX.map(n => ({
                                id: String(n),
                                label: `${n} px`,
                                accessibleLabel: t($ => $.raster.sizeLabel, { size: n }),
                            }))}
                            className="flex gap-1"
                            buttonClassName="min-h-11 px-3 py-1 text-ui-control tabular"
                            buttonStyle={(_, selected) => ({
                                background: selected ? (dark ? '#e6e3db' : '#12110e') : undefined,
                                color: selected
                                    ? dark
                                        ? '#12110e'
                                        : '#e6e3db'
                                    : dark
                                      ? '#b9b5ac'
                                      : '#625e56',
                            })}
                        />
                    </div>
                )}

                <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto px-6 py-6">
                    {layer === 'pixels' && (
                        <PixelView family={face.cssFamily} char={char} px={px} threshold={false} />
                    )}
                    {layer === 'hinting' && (
                        <div className="flex flex-wrap items-end justify-center gap-10">
                            <figure>
                                <PixelView
                                    family={face.cssFamily}
                                    char={char}
                                    px={px}
                                    threshold={false}
                                />
                                <figcaption className="mt-3 text-center text-ui-caption tracking-[0.12em] text-(--color-ink-muted) uppercase">
                                    {t($ => $.raster.labels.browser)}
                                </figcaption>
                            </figure>
                            <figure>
                                <PixelView family={face.cssFamily} char={char} px={px} threshold />
                                <figcaption className="mt-3 text-center text-ui-caption tracking-[0.12em] text-(--color-ink-muted) uppercase">
                                    {t($ => $.raster.labels.threshold)}
                                </figcaption>
                            </figure>
                        </div>
                    )}
                    {layer === 'opsz' && <OpszStage />}
                </div>

                <nav
                    className="flex flex-wrap border-t px-2 py-2"
                    style={{ borderColor: dark ? '#e6e3db33' : 'var(--color-rule)' }}
                    aria-label={t($ => $.raster.layerNavigation)}
                >
                    {RASTER_LAYERS.map(l => {
                        const on = l.id === layer;
                        const localized = t($ => $.raster.layers[l.id], {
                            returnObjects: true,
                        });
                        return (
                            <button
                                key={l.id}
                                type="button"
                                onClick={() => setLayer(l.id)}
                                aria-current={on ? 'true' : undefined}
                                className="min-h-11 min-w-0 flex-1 basis-24 px-3 py-2 text-left wrap-anywhere"
                                style={{
                                    color: on
                                        ? dark
                                            ? '#e6e3db'
                                            : '#12110e'
                                        : dark
                                          ? '#b9b5ac'
                                          : '#625e56',
                                    boxShadow: on ? 'inset 0 -2px 0 currentColor' : undefined,
                                }}
                            >
                                <span
                                    className="block text-ui-caption tracking-[0.14em] uppercase"
                                    style={{
                                        color: dark
                                            ? 'var(--color-gloss-on-dark)'
                                            : 'var(--color-gloss-on-light)',
                                    }}
                                >
                                    ({localized.gloss})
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
                            className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                        >
                            ({metaCopy.gloss})
                        </span>
                    </p>
                    <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                        {metaCopy.copy}
                    </p>
                    {layer !== 'opsz' && stem !== null && (
                        <p className="mt-4 text-ui-control text-(--color-ink)">
                            {t($ => $.raster.labels.stem, {
                                stem: stem.toFixed(2),
                                size: px,
                            })}
                        </p>
                    )}
                    <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.raster.labels.honesty, { dpr })}
                    </p>
                </div>
                <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    <RoomReferences faceId={face.id}>{t($ => $.raster.next)}</RoomReferences>
                </p>
            </RoomAside>
            {layer === 'hinting' && <HintingComparison />}
        </RoomFrame>
    );
}

function PixelView({
    family,
    char,
    px,
    threshold,
}: {
    family: string;
    char: string;
    px: number;
    threshold: boolean;
}) {
    const { t } = useTranslation('rooms');
    const ref = useRef<HTMLCanvasElement>(null);
    const [err, setErr] = useState<string | null>(null);

    useEffect(() => {
        let cancel = false;
        setErr(null);
        rasterGlyph({ cssFamily: family, char, px, paper: PAPER, ink: INK })
            .then(bmp => {
                if (cancel || !ref.current) return;
                const used = threshold ? thresholdBitmap(bmp, PAPER_RGB, INK_RGB) : bmp;
                const mag = Math.max(10, Math.min(26, Math.floor(440 / used.height)));
                paintBitmap(ref.current, used, mag);
            })
            .catch((e: unknown) => {
                if (!cancel)
                    setErr(e instanceof Error ? e.message : t($ => $.raster.labels.rasterError));
            });
        return () => {
            cancel = true;
        };
    }, [family, char, px, threshold, t]);

    return (
        <div>
            {err && (
                <p className="text-ui-control" style={{ color: '#b9b5ac' }}>
                    {err}
                </p>
            )}
            <canvas
                ref={ref}
                className="max-w-full"
                style={{ imageRendering: 'pixelated' }}
                aria-label={t($ => $.raster.labels.canvas, {
                    char,
                    size: px,
                    threshold: threshold ? t($ => $.raster.labels.thresholdSuffix) : '',
                })}
            />
        </div>
    );
}

function OpszStage() {
    return (
        <div className="flex w-full max-w-[40rem] flex-col gap-10 px-2">
            <OpszRow px={11} />
            <OpszRow px={72} />
        </div>
    );
}

function OpszRow({ px }: { px: 11 | 72 }) {
    const { t } = useTranslation('rooms');
    return (
        <div>
            <p className="mb-3 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {t($ => $.raster.labels.bodySize, { size: px })}
            </p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <figure>
                    <p
                        lang="fr"
                        className="leading-none"
                        style={{
                            fontFamily: FRAUNCES_VAR,
                            fontSize: px,
                            fontOpticalSizing: 'auto',
                            fontVariationSettings: `"wght" 400`,
                        }}
                    >
                        Portez ce vieux whisky
                    </p>
                    <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">
                        {t($ => $.raster.labels.auto, { size: px })}
                    </figcaption>
                </figure>
                <figure>
                    <p
                        lang="fr"
                        className="leading-none"
                        style={{
                            fontFamily: FRAUNCES_VAR,
                            fontSize: px,
                            fontOpticalSizing: 'none',
                            fontVariationSettings: `"opsz" 144, "wght" 400`,
                        }}
                    >
                        Portez ce vieux whisky
                    </p>
                    <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">
                        {t($ => $.raster.labels.forced)}
                    </figcaption>
                </figure>
            </div>
        </div>
    );
}
