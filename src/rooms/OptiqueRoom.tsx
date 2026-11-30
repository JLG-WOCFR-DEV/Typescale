import { OpticalPractice } from './OpticalPractice';
import { RoomReferences } from '../components/RoomLink';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { FRAUNCES_VAR, OPTIQUE_LAYERS, type OptiqueLayerId } from '../data/optique';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useProjectSetting } from '../lib/td-draft';
import { ScrollableCode } from '../components/ScrollableCode';

export function OptiqueRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<OptiqueLayerId>(face.id, 'optical.layer', 'zoom');
    const meta = OPTIQUE_LAYERS.find(l => l.id === layer)!;
    const metaCopy = t($ => $.optical.layers[meta.id], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.optical.title)}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.optical.roomLabel)}
                        </p>
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
                        {layer === 'zoom' && <ZoomStage cssFamily={face.cssFamily} />}
                        {layer === 'paire' && <PaireStage />}
                        {layer === 'approche' && <NnnnStage />}
                        <ScrollableCode
                            className="mx-auto mt-10 w-full max-w-[40rem] overflow-x-auto text-ui-meta leading-relaxed text-(--color-ink-soft)"
                            style={{
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                            }}
                        >
                            {layer === 'zoom'
                                ? t($ => $.optical.zoomCode)
                                : t($ => $.optical.opszCode)}
                        </ScrollableCode>
                    </div>

                    <nav
                        className="grid grid-cols-2 border-t border-(--color-rule) px-2 py-2 sm:flex"
                        aria-label={t($ => $.optical.layerNavigation)}
                    >
                        {OPTIQUE_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.optical.layers[l.id], {
                                returnObjects: true,
                            });
                            return (
                                <button
                                    key={l.id}
                                    type="button"
                                    onClick={() => setLayer(l.id)}
                                    aria-current={on ? 'true' : undefined}
                                    className="min-h-11 min-w-0 px-3 py-2 text-left sm:flex-1"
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
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.optical.honesty)}
                        </p>
                    </div>
                    <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        <RoomReferences faceId={face.id}>{t($ => $.optical.next)}</RoomReferences>
                    </p>
                </aside>
            </div>
            <OpticalPractice en={glossLang === 'fr'} />
        </div>
    );
}

function ZoomStage({ cssFamily }: { cssFamily: string }) {
    const { t, i18n } = useTranslation('rooms');
    const word = i18n.resolvedLanguage === 'en' ? 'editing' : 'édition';
    return (
        <div className="mx-auto w-full max-w-[44rem] space-y-10">
            <figure>
                <p className="leading-none" style={{ fontFamily: cssFamily, fontSize: 12 }}>
                    {word}
                </p>
                <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">
                    {t($ => $.optical.captions.small)}
                </figcaption>
            </figure>
            <figure>
                <p className="leading-none" style={{ fontFamily: cssFamily, fontSize: 72 }}>
                    {word}
                </p>
                <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">
                    {t($ => $.optical.captions.large)}
                </figcaption>
            </figure>
        </div>
    );
}

function PaireStage() {
    const { t, i18n } = useTranslation('rooms');
    const word = i18n.resolvedLanguage === 'en' ? 'editing' : 'édition';
    return (
        <div className="mx-auto grid w-full max-w-[44rem] gap-10 sm:grid-cols-2">
            <OpszFigure opsz={9} word={word} label={t($ => $.optical.captions.text)} />
            <OpszFigure opsz={144} word={word} label={t($ => $.optical.captions.display)} />
        </div>
    );
}

function NnnnStage() {
    const { t } = useTranslation('rooms');
    return (
        <div className="mx-auto w-full max-w-[44rem] space-y-10">
            <OpszFigure opsz={9} word="nnnn" label={t($ => $.optical.captions.textSpacing)} />
            <OpszFigure opsz={144} word="nnnn" label={t($ => $.optical.captions.displaySpacing)} />
        </div>
    );
}

function OpszFigure({
    opsz,
    word = 'édition',
    label,
}: {
    opsz: number;
    word?: string;
    label: string;
}) {
    return (
        <figure>
            <p
                className="leading-none"
                style={{
                    fontFamily: FRAUNCES_VAR,
                    fontSize: 72,
                    fontOpticalSizing: 'none',
                    fontVariationSettings: `"opsz" ${opsz}, "wght" 400`,
                }}
            >
                {word}
            </p>
            <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">{label}</figcaption>
        </figure>
    );
}
