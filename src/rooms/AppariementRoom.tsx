import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FACES, VOX_I18N_KEY, type Face } from '../data/library';
import {
    PAIR_LAYERS,
    PAIR_SUGGEST,
    PAIR_TRAPS,
    defaultPartnerId,
    faceById,
    sameFontFile,
    type PairLayerId,
} from '../data/appariement';
import { FaceLoadError } from '../components/FaceLoadError';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useFaceOutline, type LoadedFace, type OutlineMetrics } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

const X_CSS = 72;
const PAIR_TRAP_I18N_KEY = {
    fichier: 'fichier',
    cousins: 'cousins',
    corps: 'corps',
} as const;

export function AppariementRoom({ face }: { face: Face }) {
    const { t } = useTranslation(['course', 'rooms']);
    const [layer, setLayer] = useProjectSetting<PairLayerId>(face.id, 'pairing.layer', 'voix');
    const [partnerId, setPartnerId] = useProjectSetting(
        face.id,
        'pairing.partner',
        defaultPartnerId(face)
    );
    const [swapped, setSwapped] = useProjectSetting(face.id, 'pairing.swapped', false);
    const [matchX, setMatchX] = useProjectSetting(face.id, 'pairing.matchX', false);
    const [trapId, setTrapId] = useProjectSetting(face.id, 'pairing.trap', PAIR_TRAPS[0].id);

    const partner = faceById(partnerId);
    const titre = swapped ? face : partner;
    const labeur = swapped ? partner : face;
    const trap = PAIR_TRAPS.find(t => t.id === trapId)!;
    const trapCopy = t(
        $ => $.pairing.traps[PAIR_TRAP_I18N_KEY[trap.id as keyof typeof PAIR_TRAP_I18N_KEY]],
        { ns: 'rooms', returnObjects: true }
    );
    const trapTitre = faceById(trap.titreId);
    const trapLabeur = faceById(trap.labeurId);
    const faceName = t($ => $.faces[face.id].name, { ns: 'course' });
    const partnerName = t($ => $.faces[partner.id].name, { ns: 'course' });

    const outlineA = useFaceOutline(face.id);
    const outlineB = useFaceOutline(partnerId);
    const readyA = outlineA.status === 'ready' ? outlineA.face : null;
    const readyB = outlineB.status === 'ready' ? outlineB.face : null;

    const same = sameFontFile(face.id, partnerId);
    const sameRole = face.id === partnerId;

    const xStats = useMemo(() => {
        if (!readyA || !readyB) return null;
        return {
            a: xEm(readyA.metrics),
            b: xEm(readyB.metrics),
            matched: X_CSS * (xEm(readyA.metrics) / xEm(readyB.metrics)),
        };
    }, [readyA, readyB]);

    return (
        <div>
            {layer !== 'pieges' && <SubstituteBanner face={face} />}
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.pairing.title, { ns: 'rooms' })}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.pairing.roomLabel, { ns: 'rooms' })}
                        </p>
                    </div>

                    {layer === 'voix' && (
                        <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                            <div className="flex flex-wrap gap-1">
                                {PAIR_SUGGEST.flatMap(id => {
                                    if (id === face.id) return [];
                                    const f = faceById(id);
                                    return [
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => setPartnerId(id)}
                                            className="min-h-11 px-3 text-ui-control"
                                            style={{
                                                background:
                                                    partnerId === id
                                                        ? 'var(--color-ink)'
                                                        : undefined,
                                                color:
                                                    partnerId === id
                                                        ? 'var(--color-paper)'
                                                        : undefined,
                                                opacity: partnerId === id ? 1 : 0.5,
                                            }}
                                        >
                                            {t($ => $.faces[f.id].name, { ns: 'course' })}
                                        </button>,
                                    ];
                                })}
                                <select
                                    id="pair-partner"
                                    value={partnerId}
                                    onChange={e => setPartnerId(e.target.value)}
                                    aria-label={t($ => $.pairing.controls.partner, { ns: 'rooms' })}
                                    className="min-h-11 border-0 border-b border-(--color-ink) bg-transparent px-2 text-ui-input outline-none md:text-ui-control"
                                >
                                    {FACES.flatMap(f =>
                                        f.id === face.id
                                            ? []
                                            : [
                                                  <option key={f.id} value={f.id}>
                                                      {t($ => $.faces[f.id].name, { ns: 'course' })}
                                                      {f.substitute
                                                          ? ` · ${t(
                                                                $ =>
                                                                    $.pairing.controls
                                                                        .substituteAbbr,
                                                                {
                                                                    ns: 'rooms',
                                                                }
                                                            )}`
                                                          : ''}
                                                  </option>,
                                              ]
                                    )}
                                </select>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSwapped(v => !v)}
                                className="min-h-11 px-4 text-ui-control"
                                style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                            >
                                {t($ => $.pairing.controls.swap, { ns: 'rooms' })}
                            </button>
                        </div>
                    )}

                    {layer === 'xheight' && (
                        <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                            <p className="text-ui-control text-(--color-ink-soft)">
                                {t($ => $.pairing.controls.sizePair, {
                                    ns: 'rooms',
                                    faceA: faceName,
                                    sizeA: X_CSS,
                                    faceB: partnerName,
                                    sizeB: matchX && xStats ? xStats.matched.toFixed(1) : X_CSS,
                                })}
                            </p>
                            <button
                                type="button"
                                onClick={() => setMatchX(v => !v)}
                                className="min-h-11 px-4 text-ui-control"
                                style={{
                                    background: matchX ? 'var(--color-ink)' : undefined,
                                    color: matchX ? 'var(--color-paper)' : undefined,
                                    boxShadow: matchX
                                        ? undefined
                                        : 'inset 0 0 0 1px var(--color-rule)',
                                }}
                                aria-pressed={matchX}
                            >
                                {matchX
                                    ? t($ => $.pairing.controls.matched, { ns: 'rooms' })
                                    : t($ => $.pairing.controls.sameSize, { ns: 'rooms' })}
                            </button>
                        </div>
                    )}

                    {layer === 'pieges' && (
                        <div className="flex flex-wrap gap-1 px-8 pt-6">
                            {PAIR_TRAPS.map(trapOption => (
                                <button
                                    key={trapOption.id}
                                    type="button"
                                    onClick={() => setTrapId(trapOption.id)}
                                    className="min-h-11 px-4 text-ui-control"
                                    style={{
                                        background:
                                            trapId === trapOption.id
                                                ? 'var(--color-ink)'
                                                : undefined,
                                        color:
                                            trapId === trapOption.id
                                                ? 'var(--color-paper)'
                                                : undefined,
                                        opacity: trapId === trapOption.id ? 1 : 0.5,
                                    }}
                                >
                                    {t(
                                        $ =>
                                            $.pairing.traps[
                                                PAIR_TRAP_I18N_KEY[
                                                    trapOption.id as keyof typeof PAIR_TRAP_I18N_KEY
                                                ]
                                            ].title,
                                        { ns: 'rooms' }
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
                        {layer === 'voix' && <VoicePage titre={titre} labeur={labeur} />}
                        {layer === 'xheight' &&
                            (readyA && readyB ? (
                                <XHeightStage
                                    a={readyA}
                                    b={readyB}
                                    nameA={faceName}
                                    nameB={partnerName}
                                    match={matchX}
                                />
                            ) : outlineA.status === 'error' ? (
                                <FaceLoadError
                                    message={t($ => $.pairing.status.fileError, {
                                        ns: 'rooms',
                                    })}
                                    onRetry={outlineA.retry}
                                />
                            ) : outlineB.status === 'error' ? (
                                <FaceLoadError
                                    message={t($ => $.pairing.status.fileError, {
                                        ns: 'rooms',
                                    })}
                                    onRetry={outlineB.retry}
                                />
                            ) : (
                                <p className="text-ui-control text-(--color-ink-soft)">
                                    {t($ => $.pairing.status.loading, { ns: 'rooms' })}
                                </p>
                            ))}
                        {layer === 'pieges' && (
                            <VoicePage
                                titre={trapTitre}
                                labeur={trapLabeur}
                                labeurPx={trap.labeurPx}
                            />
                        )}
                    </div>

                    <nav
                        className="flex border-t border-(--color-rule) px-2 py-2"
                        aria-label={t($ => $.pairing.layerNavigation, { ns: 'rooms' })}
                    >
                        {PAIR_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.pairing.layers[l.id], {
                                ns: 'rooms',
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
                                        opacity: on ? 1 : 0.45,
                                        boxShadow: on
                                            ? 'inset 0 -2px 0 var(--color-ink)'
                                            : undefined,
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
                </section>

                <PairingAside
                    face={face}
                    partner={partner}
                    titre={titre}
                    labeur={labeur}
                    layer={layer}
                    sameRole={sameRole}
                    same={same}
                    xStats={xStats}
                    trapVerdict={
                        trapTitre.reference || trapLabeur.reference
                            ? t($ => $.pairing.details.localReference, { ns: 'rooms' })
                            : trapCopy.verdict
                    }
                />
            </div>
        </div>
    );
}

function PairingAside({
    face,
    partner,
    titre,
    labeur,
    layer,
    sameRole,
    same,
    xStats,
    trapVerdict,
}: {
    face: Face;
    partner: Face;
    titre: Face;
    labeur: Face;
    layer: PairLayerId;
    sameRole: boolean;
    same: boolean;
    xStats: { a: number; b: number; matched: number } | null;
    trapVerdict: string;
}) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const metaCopy = t($ => $.pairing.layers[layer], {
        ns: 'rooms',
        returnObjects: true,
    });
    const faceName = t($ => $.faces[face.id].name, { ns: 'course' });
    const partnerName = t($ => $.faces[partner.id].name, { ns: 'course' });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    return (
        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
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
                {layer === 'voix' && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                        {t($ => $.pairing.details.voices, {
                            ns: 'rooms',
                            title: t($ => $.faces[titre.id].name, { ns: 'course' }),
                            titleClass: t($ => $.vox[VOX_I18N_KEY[titre.vox]], {
                                ns: 'course',
                            }),
                            body: t($ => $.faces[labeur.id].name, { ns: 'course' }),
                            bodyClass: t($ => $.vox[VOX_I18N_KEY[labeur.vox]], {
                                ns: 'course',
                            }),
                            note: sameRole
                                ? t($ => $.pairing.details.oneFace, { ns: 'rooms' })
                                : same
                                  ? t($ => $.pairing.details.sameFile, { ns: 'rooms' })
                                  : '',
                            substitute: partner.substitute
                                ? t($ => $.pairing.details.substitute, {
                                      ns: 'rooms',
                                      face: partnerName,
                                      cssFamily: partner.cssFamily.split(',')[0].replace(/"/g, ''),
                                  })
                                : '',
                        })}
                    </p>
                )}
                {layer === 'xheight' && xStats && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                        {t($ => $.pairing.details.xheight, {
                            ns: 'rooms',
                            faceA: faceName,
                            xA: xStats.a.toFixed(3),
                            faceB: partnerName,
                            xB: xStats.b.toFixed(3),
                            matched: xStats.matched.toFixed(1),
                            base: X_CSS,
                            sameFile: same
                                ? t($ => $.pairing.details.sameFileRatio, { ns: 'rooms' })
                                : t($ => $.pairing.details.period, { ns: 'rooms' }),
                        })}
                    </p>
                )}
                {layer === 'pieges' && (
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink)">
                        {trapVerdict}
                    </p>
                )}
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.pairing.details.honesty, { ns: 'rooms' })}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.pairing.details.next, { ns: 'rooms' })}
            </p>
        </aside>
    );
}

function VoicePage({
    titre,
    labeur,
    labeurPx = 15,
}: {
    titre: Face;
    labeur: Face;
    labeurPx?: number;
}) {
    const { t } = useTranslation(['course', 'rooms']);
    const titleName = t($ => $.faces[titre.id].name, { ns: 'course' });
    const bodyName = t($ => $.faces[labeur.id].name, { ns: 'course' });
    const substitute = t($ => $.pairing.controls.substituteAbbr, { ns: 'rooms' });
    return (
        <article className="mx-auto w-full max-w-[36rem]">
            <p className="mb-3 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {t($ => $.pairing.page.pairing, {
                    ns: 'rooms',
                    title: titleName,
                    titleSubstitute: titre.substitute ? ` · ${substitute}` : '',
                    body: bodyName,
                    bodySubstitute: labeur.substitute ? ` · ${substitute}` : '',
                })}
            </p>
            <h2
                className="m-0 max-w-[14ch] text-[clamp(2.4rem,6vw,3.6rem)] leading-[1.02] tracking-[-0.03em]"
                style={{ fontFamily: titre.cssFamily, fontWeight: 400 }}
            >
                {t($ => $.pairing.page.title, { ns: 'rooms' })}
            </h2>
            <p
                className="m-0 mt-[1.35em] max-w-[38rem]"
                style={{
                    fontFamily: labeur.cssFamily,
                    fontSize: labeurPx,
                    lineHeight: 1.45,
                    color: labeurPx <= 11 ? 'var(--color-proof-text)' : undefined,
                }}
            >
                {t($ => $.pairing.page.body, { ns: 'rooms' })}
            </p>
        </article>
    );
}

function XHeightStage({
    a,
    b,
    nameA,
    nameB,
    match,
}: {
    a: LoadedFace;
    b: LoadedFace;
    nameA: string;
    nameB: string;
    match: boolean;
}) {
    const { t } = useTranslation('rooms');
    const ga = a.glyph('n');
    const gb = b.glyph('n');
    if (!ga || !gb) {
        return (
            <p className="text-ui-control text-(--color-ink-soft)">
                {t($ => $.pairing.status.noGlyph)}
            </p>
        );
    }
    const cssA = X_CSS;
    const cssB = match ? X_CSS * (xEm(a.metrics) / xEm(b.metrics)) : X_CSS;
    const sA = cssA / a.metrics.unitsPerEm;
    const sB = cssB / b.metrics.unitsPerEm;
    const xA = a.metrics.xHeight * sA;
    const xB = b.metrics.xHeight * sB;
    const gap = 36;
    const wA = ga.advanceWidth * sA;
    const wB = gb.advanceWidth * sB;
    const width = wA + gap + wB;
    const top = Math.max(a.metrics.ascent * sA, b.metrics.ascent * sB) + 16;
    const bottom = Math.min(a.metrics.descent * sA, b.metrics.descent * sB) - 28;
    const vb = `${-8} ${-top} ${width + 16} ${top - bottom}`;

    return (
        <div className="mx-auto w-full max-w-[40rem]">
            <svg
                viewBox={vb}
                className="w-full"
                overflow="visible"
                role="img"
                aria-label={t($ => $.pairing.details.xheightAria, {
                    faceA: nameA,
                    faceB: nameB,
                    mode: match
                        ? t($ => $.pairing.details.aligned)
                        : t($ => $.pairing.details.cssSize),
                })}
            >
                <g transform="scale(1,-1)">
                    <g transform={`scale(${sA})`}>
                        <path d={ga.d} fill="currentColor" />
                    </g>
                    <g transform={`translate(${wA + gap}, 0) scale(${sB})`}>
                        <path d={gb.d} fill="currentColor" />
                    </g>
                    <line
                        x1={-8}
                        x2={width + 8}
                        y1={xA}
                        y2={xA}
                        stroke="var(--color-proof)"
                        strokeWidth={1.5}
                    />
                    {!match && Math.abs(xB - xA) > 0.6 && (
                        <line
                            x1={wA + gap - 8}
                            x2={width + 8}
                            y1={xB}
                            y2={xB}
                            stroke="var(--color-proof)"
                            strokeWidth={1.5}
                            opacity={0.35}
                        />
                    )}
                </g>
                <text
                    x={0}
                    y={-bottom - 8}
                    fill="currentColor"
                    fontSize={11}
                    fontFamily="IBM Plex Sans, sans-serif"
                    opacity={0.55}
                >
                    {nameA}
                </text>
                <text
                    x={wA + gap}
                    y={-bottom - 8}
                    fill="currentColor"
                    fontSize={11}
                    fontFamily="IBM Plex Sans, sans-serif"
                    opacity={0.55}
                >
                    {nameB}
                </text>
            </svg>
        </div>
    );
}

function xEm(m: OutlineMetrics): number {
    return m.xHeight / m.unitsPerEm;
}
