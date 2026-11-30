import { RoomReferences } from '../components/RoomLink';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { NEURAL_LAYERS, NEURAL_LINKS, type NeuralLayerId } from '../data/neural';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useProjectSetting } from '../lib/td-draft';

export function NeuralRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<NeuralLayerId>(face.id, 'neural.layer', 'reve');
    const meta = NEURAL_LAYERS.find(l => l.id === layer)!;
    const metaCopy = t($ => $.neural.layers[meta.id], { returnObjects: true });
    const stage = t($ => $.neural.stages[layer], { returnObjects: true });
    const comparison = t($ => $.neural.compare, { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.neural.title)}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.neural.roomLabel)}
                        </p>
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
                        <p className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                            {stage.kicker}
                        </p>
                        {layer === 'niv' ? (
                            <NivStage cssFamily={face.cssFamily} />
                        ) : (
                            <p
                                className="mt-4 max-w-[16ch] text-[clamp(2.4rem,7vw,4.6rem)] leading-[0.95] tracking-[-0.03em]"
                                style={{ fontFamily: face.cssFamily }}
                            >
                                {stage.line}
                            </p>
                        )}
                        <p className="mt-8 max-w-[36rem] text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {stage.note}
                        </p>
                        <pre
                            className="mt-10 w-full max-w-[40rem] whitespace-pre-wrap [overflow-wrap:anywhere] text-ui-meta leading-relaxed text-(--color-ink-soft)"
                            style={{
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                            }}
                        >
                            {t($ => $.neural.html[layer])}
                        </pre>
                    </div>

                    <nav
                        className="grid grid-cols-2 border-t border-(--color-rule) px-2 py-2 sm:flex"
                        aria-label={t($ => $.neural.layerNavigation)}
                    >
                        {NEURAL_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.neural.layers[l.id], {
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
                        {layer === 'niv' && (
                            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui-control">
                                {comparison.map(row => (
                                    <span key={row.dt + row.dd} className="contents">
                                        <dt className="text-(--color-ink-soft)">{row.dt}</dt>
                                        <dd>{row.dd}</dd>
                                    </span>
                                ))}
                            </dl>
                        )}
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {t($ => $.neural.honesty)}
                        </p>
                    </div>
                    <ul className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        {NEURAL_LINKS.map(source => (
                            <li key={source.id} className="mt-1 first:mt-0">
                                <a
                                    href={source.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="underline underline-offset-2"
                                >
                                    {t($ => $.neural.sources[source.id])}
                                </a>
                            </li>
                        ))}
                        <li className="mt-4">
                            <RoomReferences faceId={face.id}>
                                {t($ => $.neural.next)}
                            </RoomReferences>
                        </li>
                    </ul>
                </aside>
            </div>
        </div>
    );
}

function NivStage({ cssFamily }: { cssFamily: string }) {
    const { t, i18n } = useTranslation('rooms');
    const word = i18n.resolvedLanguage === 'en' ? 'editing' : 'édition';
    return (
        <div className="mt-6 space-y-8">
            <figure>
                <p
                    className="leading-none tracking-[-0.03em]"
                    style={{
                        fontFamily: cssFamily,
                        fontSize: 'clamp(2.4rem,7vw,4.6rem)',
                        fontWeight: 400,
                    }}
                >
                    {word}
                </p>
                <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">
                    {t($ => $.neural.captions.regular)}
                </figcaption>
            </figure>
            <figure>
                <p
                    className="leading-none tracking-[-0.03em]"
                    style={{
                        fontFamily: cssFamily,
                        fontSize: 'clamp(2.4rem,7vw,4.6rem)',
                        fontWeight: 700,
                    }}
                >
                    {word}
                </p>
                <figcaption className="mt-2 text-ui-meta text-(--color-ink-soft)">
                    {t($ => $.neural.captions.bold)}
                </figcaption>
            </figure>
        </div>
    );
}
