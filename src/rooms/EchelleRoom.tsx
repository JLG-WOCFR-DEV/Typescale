import { RoomReferences } from '../components/RoomLink';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    ECHELLE_BASES,
    ECHELLE_CH,
    ECHELLE_LAYERS,
    ECHELLE_MODES,
    ECHELLE_RATIOS,
    scaleSizes,
    type EchelleLayerId,
    type RoleMode,
} from '../data/echelle';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import { TypeScaleStudio } from '../components/TypeScaleStudio';
import { metricLineEm, useFaceOutline, type LoadedFace } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

const ECHELLE_RATIO_I18N_KEY = {
    seconde: 'seconde',
    'tierce-m': 'tierceM',
    tierce: 'tierceMajor',
    quarte: 'quarte',
    quinte: 'quinte',
    or: 'or',
} as const;

export function EchelleRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<EchelleLayerId>(face.id, 'scale.layer', 'roles');
    const [mode, setMode] = useProjectSetting<RoleMode>(face.id, 'scale.mode', 'plat');
    const [ratioId, setRatioId] = useProjectSetting<(typeof ECHELLE_RATIOS)[number]['id']>(
        face.id,
        'scale.ratio',
        'quinte'
    );
    const [base, setBase] = useProjectSetting<(typeof ECHELLE_BASES)[number]>(
        face.id,
        'scale.base',
        12
    );
    const [ch, setCh] = useProjectSetting(face.id, 'scale.measure', 66);

    const outline = useFaceOutline(face.id);
    const ready = outline.status === 'ready' ? outline.face : null;
    const meta = ECHELLE_LAYERS.find(l => l.id === layer)!;
    const metaCopy = t($ => $.scale.layers[meta.id], { returnObjects: true });
    const ratio = ECHELLE_RATIOS.find(r => r.id === ratioId)!;
    const ratioCopy = t($ => $.scale.ratios[ECHELLE_RATIO_I18N_KEY[ratio.id]], {
        returnObjects: true,
    });
    const modeCopy = t($ => $.scale.modes[mode], { returnObjects: true });
    const bodySample = t($ => $.scale.page.body);
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    const sizes = scaleSizes(base, ratio.value);
    const metric = ready ? metricLineEm(ready.metrics) : 1.3;
    const page = pageStyle(layer === 'roles' ? mode : 'roles', sizes, metric);
    const stats = useMemo(
        () => (ready ? measureStats(ready, bodySample, ch) : null),
        [ready, bodySample, ch]
    );

    return (
        <div>
            <RoomFrame face={face}>
                <RoomStage>
                    <RoomHeader
                        title={t($ => $.scale.title)}
                        label={t($ => $.scale.roomLabel)}
                        titleClassName="max-w-[22ch]"
                    />

                    {layer === 'roles' && (
                        <SelectionGroup
                            label={t($ => $.scale.controls.modeOptions)}
                            selectedId={mode}
                            onSelect={id => setMode(id as RoleMode)}
                            options={ECHELLE_MODES.map(m => ({
                                id: m.id,
                                label: t($ => $.scale.modes[m.id].title),
                            }))}
                            className="flex flex-wrap gap-1 px-8 pt-6"
                            buttonClassName="min-h-11 px-4 text-ui-control"
                            buttonStyle={(_, selected) => ({
                                background: selected ? 'var(--color-ink)' : undefined,
                                color: selected ? 'var(--color-paper)' : 'var(--color-ink-soft)',
                            })}
                        />
                    )}

                    {layer === 'rapport' && (
                        <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                            <SelectionGroup
                                label={t($ => $.scale.controls.ratioOptions)}
                                selectedId={ratioId}
                                onSelect={id =>
                                    setRatioId(id as (typeof ECHELLE_RATIOS)[number]['id'])
                                }
                                options={ECHELLE_RATIOS.map(r => ({
                                    id: r.id,
                                    accessibleLabel: `${t(
                                        $ => $.scale.ratios[ECHELLE_RATIO_I18N_KEY[r.id]].title
                                    )} · ${r.value}`,
                                    label: (
                                        <>
                                            {t(
                                                $ =>
                                                    $.scale.ratios[ECHELLE_RATIO_I18N_KEY[r.id]]
                                                        .title
                                            )}
                                            <span className="ml-2 tabular text-(--color-ink-muted) group-aria-checked:text-(--color-paper-soft)">
                                                {r.value}
                                            </span>
                                        </>
                                    ),
                                }))}
                                className="flex flex-wrap gap-1"
                                buttonClassName="group min-h-11 px-3 text-ui-control"
                                buttonStyle={(_, selected) => ({
                                    background: selected ? 'var(--color-ink)' : undefined,
                                    color: selected
                                        ? 'var(--color-paper)'
                                        : 'var(--color-ink-soft)',
                                })}
                            />
                            <SelectionGroup
                                label={t($ => $.scale.controls.baseOptions)}
                                selectedId={String(base)}
                                onSelect={id =>
                                    setBase(Number(id) as (typeof ECHELLE_BASES)[number])
                                }
                                options={ECHELLE_BASES.map(n => ({
                                    id: String(n),
                                    label: `${n} px`,
                                }))}
                                className="flex gap-1"
                                buttonClassName="min-h-11 px-3 text-ui-control tabular"
                                buttonStyle={(_, selected) => ({
                                    background: selected ? 'var(--color-ink)' : undefined,
                                    color: selected
                                        ? 'var(--color-paper)'
                                        : 'var(--color-ink-soft)',
                                })}
                            />
                        </div>
                    )}

                    {layer === 'mesure' && (
                        <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                            <label className="flex min-w-[16rem] flex-1 flex-col gap-1 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                                {t($ => $.scale.controls.measure, { value: ch })}
                                <input
                                    type="range"
                                    min={40}
                                    max={100}
                                    step={1}
                                    value={ch}
                                    onChange={e => setCh(Number(e.target.value))}
                                    className="w-full accent-(--color-ink)"
                                    aria-label={t($ => $.scale.controls.measureLabel)}
                                />
                            </label>
                            <SelectionGroup
                                label={t($ => $.scale.controls.measureOptions)}
                                selectedId={String(ch)}
                                onSelect={id => setCh(Number(id))}
                                options={ECHELLE_CH.map(n => ({ id: String(n), label: n }))}
                                className="flex gap-1"
                                buttonClassName="min-h-11 px-3 text-ui-control tabular"
                                buttonStyle={(_, selected) => ({
                                    background: selected ? 'var(--color-ink)' : undefined,
                                    color: selected
                                        ? 'var(--color-paper)'
                                        : 'var(--color-ink-soft)',
                                })}
                            />
                        </div>
                    )}

                    <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
                        <PageStage
                            face={face}
                            page={page}
                            measureCh={layer === 'mesure' ? ch : null}
                            tooWide={layer === 'mesure' && ch >= 85}
                        />
                    </div>

                    <nav
                        className="flex flex-wrap border-t border-(--color-rule) px-2 py-2"
                        aria-label={t($ => $.scale.layerNavigation)}
                    >
                        {ECHELLE_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.scale.layers[l.id], {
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
                        {layer === 'roles' && (
                            <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                                {modeCopy.detail}
                            </p>
                        )}
                        {layer === 'rapport' && (
                            <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                                {t($ => $.scale.details.ratio, {
                                    title: ratioCopy.title,
                                    gloss: ratioCopy.gloss,
                                    value: ratio.value,
                                    sizes: `${fmtPx(sizes.labeur)} / ${fmtPx(sizes.chapo)} / ${fmtPx(sizes.titre)}`,
                                })}
                            </p>
                        )}
                        {layer === 'mesure' && stats && (
                            <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                                {t($ => $.scale.details.measure, {
                                    zero: stats.zeroEm.toFixed(3),
                                    mean: stats.meanEm.toFixed(3),
                                    ch,
                                    signs: stats.signesInCh.toFixed(0),
                                    for66: stats.chFor66.toFixed(0),
                                })}
                            </p>
                        )}
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.scale.details.honesty)}
                        </p>
                    </div>
                    <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        <RoomReferences faceId={face.id}>
                            {t($ => $.scale.details.next)}
                        </RoomReferences>
                    </p>
                </RoomAside>
            </RoomFrame>
            <TypeScaleStudio face={face} />
        </div>
    );
}

type PageStyle = {
    titre: { size: number; tracking: number; leading: number };
    chapo: { size: number; tracking: number; leading: number };
    labeur: { size: number; tracking: number; leading: number };
};

function pageStyle(
    mode: RoleMode,
    sizes: ReturnType<typeof scaleSizes>,
    metric: number
): PageStyle {
    if (mode === 'plat') {
        const one = {
            size: sizes.labeur,
            tracking: 0,
            leading: metric,
        };
        return { titre: one, chapo: one, labeur: one };
    }
    if (mode === 'zoom') {
        const lead = 1.2;
        return {
            titre: { size: sizes.titre, tracking: 0, leading: lead },
            chapo: { size: sizes.chapo, tracking: 0, leading: lead },
            labeur: { size: sizes.labeur, tracking: 0, leading: lead },
        };
    }
    return {
        titre: { size: sizes.titre, tracking: -0.03, leading: 1.02 },
        chapo: { size: sizes.chapo, tracking: -0.012, leading: 1.22 },
        labeur: { size: sizes.labeur, tracking: 0, leading: metric },
    };
}

function PageStage({
    face,
    page,
    measureCh,
    tooWide,
}: {
    face: Face;
    page: PageStyle;
    measureCh: number | null;
    tooWide: boolean;
}) {
    const { t } = useTranslation('rooms');
    const family = { fontFamily: face.cssFamily };
    return (
        <article
            className="echelle-page mx-auto w-full"
            style={{
                maxWidth: measureCh ? undefined : '36rem',
            }}
        >
            <h2
                className="m-0 max-w-[16ch]"
                style={{
                    ...family,
                    fontSize: page.titre.size,
                    letterSpacing: `${page.titre.tracking}em`,
                    lineHeight: page.titre.leading,
                    fontWeight: 400,
                }}
            >
                {t($ => $.scale.page.title)}
            </h2>
            <p
                className="m-0 mt-[0.8em]"
                style={{
                    ...family,
                    fontSize: page.chapo.size,
                    letterSpacing: `${page.chapo.tracking}em`,
                    lineHeight: page.chapo.leading,
                }}
            >
                {t($ => $.scale.page.deck)}
            </p>
            <p
                className="m-0 mt-[1.4em]"
                style={{
                    ...family,
                    fontSize: page.labeur.size,
                    letterSpacing: `${page.labeur.tracking}em`,
                    lineHeight: page.labeur.leading,
                    maxWidth: measureCh ? `${measureCh}ch` : undefined,
                    color: tooWide ? 'var(--color-proof-text)' : undefined,
                    boxShadow: measureCh !== null ? 'inset -1px 0 0 var(--color-proof)' : undefined,
                }}
            >
                {t($ => $.scale.page.body)}
            </p>
        </article>
    );
}

function measureStats(face: LoadedFace, sample: string, ch: number) {
    const upm = face.metrics.unitsPerEm > 0 ? face.metrics.unitsPerEm : 1000;
    const zero = face.advance('0') || upm * 0.5;
    const chars = Array.from(sample);
    const rawMean = chars.reduce((s, c) => s + face.advance(c), 0) / Math.max(chars.length, 1);
    const mean = rawMean > 0 ? rawMean : zero;
    return {
        zeroEm: zero / upm,
        meanEm: mean / upm,
        signesInCh: (ch * zero) / mean,
        chFor66: (66 * mean) / zero,
    };
}

function fmtPx(n: number): string {
    const r = Math.round(n * 10) / 10;
    return `${Number.isInteger(r) ? r.toFixed(0) : r.toFixed(1)} px`;
}
