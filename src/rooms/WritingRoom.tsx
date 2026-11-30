import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { WritingStudy } from './WritingStudy';
import { ERAS, type Era, type EraId } from '../data/writing';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useProjectSetting } from '../lib/td-draft';

const JENSON = '"Cormorant Garamond", Georgia, serif';
const CINZEL = 'Cinzel, "Times New Roman", serif';

export function WritingRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const [eraId, setEraId] = useProjectSetting<EraId>(face.id, 'writing.era', 'pierre');
    const era = ERAS.find(e => e.id === eraId)!;
    const localizedEra = t($ => $.writing.eras[era.id], {
        ns: 'rooms',
        returnObjects: true,
    });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';
    const i = ERAS.findIndex(e => e.id === eraId);

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) {
                return;
            }
            if (
                e.target instanceof Element &&
                e.target.closest(
                    "input, textarea, select, button, a[href], [contenteditable='true'], [role='slider']"
                )
            ) {
                return;
            }
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                setEraId(ERAS[Math.min(ERAS.length - 1, i + 1)].id);
            }
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setEraId(ERAS[Math.max(0, i - 1)].id);
            }
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [i, setEraId]);

    const sansBreak =
        face.vox.startsWith('lineale') || face.vox === 'mono' || face.vox === 'mecane';

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section
                    className="relative flex min-h-[70vh] flex-col"
                    style={{ background: era.field, color: era.ink }}
                >
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="text-[clamp(1.75rem,3vw,2.35rem)] tracking-[-0.03em]">
                            {t($ => $.writing.title, { ns: 'rooms' })}
                        </h1>
                        <p
                            className="text-ui-caption tracking-[0.16em] uppercase"
                            style={{
                                color: `color-mix(in srgb, ${era.ink} 72%, ${era.field})`,
                            }}
                        >
                            {t($ => $.writing.roomLabel, { ns: 'rooms' })}
                        </p>
                    </div>

                    <div className="flex min-h-0 flex-1 items-center justify-center px-6 py-4">
                        <div key={era.id} className="era-swap w-full max-w-[52rem]">
                            <EraGlyph era={era} face={face} />
                        </div>
                    </div>

                    <nav
                        className="flex flex-wrap gap-0 border-t px-2 py-2"
                        style={{ borderColor: `${era.ink}33` }}
                        aria-label={t($ => $.writing.eraNavigation, { ns: 'rooms' })}
                    >
                        {ERAS.map(e => {
                            const on = e.id === era.id;
                            const localized = t($ => $.writing.eras[e.id], {
                                ns: 'rooms',
                                returnObjects: true,
                            });
                            return (
                                <button
                                    key={e.id}
                                    type="button"
                                    onClick={() => setEraId(e.id)}
                                    aria-pressed={on}
                                    className="min-h-11 flex-1 px-2 py-2 text-left"
                                    style={{
                                        color: on
                                            ? era.ink
                                            : `color-mix(in srgb, ${era.ink} 72%, ${era.field})`,
                                        boxShadow: on ? `inset 0 -2px 0 ${era.ink}` : undefined,
                                    }}
                                >
                                    <span className="block text-ui-caption tracking-[0.14em] uppercase tabular">
                                        {localized.year}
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
                            {localizedEra.title}
                            <span
                                lang={glossLang}
                                className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                            >
                                ({localizedEra.gloss})
                            </span>
                        </p>
                        <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {localizedEra.body}
                        </p>
                        <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {localizedEra.honesty}
                        </p>
                        {era.source && (
                            <a
                                href={era.source.href}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-block text-ui-meta underline underline-offset-4"
                            >
                                {t($ => $.writing.source, {
                                    ns: 'rooms',
                                    label: t($ => $.writing.eras.caroline.sourceLabel, {
                                        ns: 'rooms',
                                    }),
                                })}
                            </a>
                        )}
                        {era.id === 'romain' && sansBreak && (
                            <p className="mt-4 text-ui-control leading-relaxed">
                                {t($ => $.writing.sansBreak, {
                                    ns: 'rooms',
                                    faceName: t($ => $.faces[face.id].name, { ns: 'course' }),
                                })}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-8 py-8">
                        <div>
                            <p className="text-ui-body leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.writing.alphabetBody, { ns: 'rooms' })}
                            </p>
                            <div className="mt-8 flex items-baseline gap-8">
                                <p
                                    className="text-[clamp(3.5rem,8vw,5.5rem)] leading-none"
                                    style={{ fontFamily: CINZEL }}
                                >
                                    A
                                </p>
                                <p
                                    className="text-[clamp(3.5rem,8vw,5.5rem)] leading-none"
                                    style={{ fontFamily: face.cssFamily }}
                                >
                                    a
                                </p>
                            </div>
                            <p className="mt-2 text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                                {t($ => $.writing.stoneHand, { ns: 'rooms' })}
                            </p>
                        </div>
                        <p className="mt-8 text-ui-meta text-(--color-ink-soft)">
                            {t($ => $.writing.keyboardHint, {
                                ns: 'rooms',
                                current: i + 1,
                                total: ERAS.length,
                            })}
                        </p>
                    </div>
                </aside>
            </div>
            <WritingStudy key={eraId} era={eraId} en={glossLang === 'fr'} />
        </div>
    );
}

function EraGlyph({ era, face }: { era: Era; face: Face }) {
    if (era.kind === 'cinzel') {
        return (
            <p
                className="text-center text-[clamp(5.5rem,16vw,11rem)] leading-[0.8] tracking-[0.08em]"
                style={{ fontFamily: CINZEL, fontWeight: 700 }}
            >
                {era.glyph}
            </p>
        );
    }
    if (era.kind === 'jenson') {
        return (
            <p
                className="text-center text-[clamp(5.5rem,16vw,11rem)] leading-[0.8]"
                style={{ fontFamily: JENSON }}
            >
                {era.glyph}
            </p>
        );
    }
    if (era.kind === 'course') {
        return (
            <p
                className="text-center text-[clamp(5.5rem,16vw,11rem)] leading-[0.8]"
                style={{ fontFamily: face.cssFamily }}
            >
                {era.glyph}
            </p>
        );
    }
    if (era.kind === 'caroline') {
        return <CarolineReference muted={`color-mix(in srgb, ${era.ink} 72%, ${era.field})`} />;
    }
    return (
        <div className="mx-auto aspect-[5/6] h-[min(48vh,24rem)] w-auto max-w-[22rem]">
            {era.kind === 'uncial' && <UncialA />}
            {era.kind === 'textura' && <TexturaA />}
        </div>
    );
}

function CarolineReference({ muted }: { muted: string }) {
    const { t } = useTranslation('rooms');
    return (
        <div
            className="mx-auto grid w-full max-w-[32rem] grid-cols-2 border border-current text-center"
            aria-label={t($ => $.writing.caroline.ariaLabel)}
        >
            <div className="border-r border-current px-5 py-10">
                <p className="text-[clamp(2rem,7vw,4.5rem)] leading-none">Corbie</p>
                <p className="mt-4 text-ui-meta tracking-[0.15em] uppercase">772–781</p>
                <p className="mt-2 text-ui-control" style={{ color: muted }}>
                    {t($ => $.writing.caroline.corbie)}
                </p>
            </div>
            <div className="px-5 py-10">
                <p className="text-[clamp(2rem,7vw,4.5rem)] leading-none">Tours</p>
                <p className="mt-4 text-ui-meta tracking-[0.15em] uppercase">796–845</p>
                <p className="mt-2 text-ui-control" style={{ color: muted }}>
                    {t($ => $.writing.caroline.tours)}
                </p>
            </div>
            <p
                className="col-span-2 border-t border-current px-5 py-4 text-ui-meta"
                style={{ color: muted }}
            >
                {t($ => $.writing.caroline.noFacsimile)}
            </p>
        </div>
    );
}

function UncialA() {
    return (
        <svg viewBox="0 0 100 120" className="h-full w-full overflow-visible" aria-hidden>
            <path
                d="M20 108 C16 72 22 32 50 18 C78 32 84 72 80 108"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
            />
            <path
                d="M32 70 L68 70"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
            />
        </svg>
    );
}

function TexturaA() {
    return (
        <svg viewBox="0 0 100 120" className="h-full w-full" aria-hidden>
            <path fill="currentColor" d="M18 28 L30 16 L38 16 L26 28 L26 100 L14 112 L14 40 Z" />
            <path fill="currentColor" d="M62 28 L74 16 L82 16 L70 28 L70 100 L58 112 L58 40 Z" />
            <path fill="currentColor" d="M26 48 L70 36 L70 48 L26 60 Z" />
            <path fill="currentColor" d="M26 88 L70 76 L70 88 L26 100 Z" />
        </svg>
    );
}
