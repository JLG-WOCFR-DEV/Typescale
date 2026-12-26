// The named waterfall overflows horizontally; keyboard users must be able to focus and scroll it.
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */
import type { Face, FaceId, SpecimenMood } from '../data/library';
import { VOX_I18N_KEY } from '../data/library';
import { SAMPLES, WATERFALL } from '../data/samples';
import { FitHeadline } from '../components/FitHeadline';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useTranslation } from 'react-i18next';
import { useProjectSetting } from '../lib/td-draft';
import { lazy, Suspense, useState } from 'react';
import { SpecimenComparison } from './SpecimenComparison';
import '../specimen-google/specimen-google.css';

const GoogleSpecimen = lazy(() => import('../specimen-google/GoogleSpecimen'));

function GoogleSpecimenGate({
    faceId,
    sample,
    english,
}: {
    faceId: string;
    sample: string;
    english: boolean;
}) {
    const [opened, setOpened] = useState(false);
    const desktop = '__TAURI_INTERNALS__' in window;
    if (opened) {
        return (
            <Suspense
                fallback={
                    <section className="google-specimen" aria-label="Google Fonts">
                        <p role="status">
                            {english ? 'Loading online catalogue…' : 'Chargement du catalogue…'}
                        </p>
                    </section>
                }
            >
                <GoogleSpecimen initialEnabled faceId={faceId} sample={sample} />
            </Suspense>
        );
    }
    return (
        <section className="google-specimen" aria-label="Google Fonts">
            <header>
                <div>
                    <h2>Google Fonts</h2>
                    <p>
                        {english
                            ? 'Compare up to four families using your specimen text.'
                            : 'Comparez jusqu’à quatre familles sur le texte de votre spécimen.'}
                    </p>
                </div>
            </header>
            <button type="button" disabled={desktop} onClick={() => setOpened(true)}>
                {english ? 'Open online catalogue' : 'Ouvrir le catalogue en ligne'}
            </button>
            <small>
                {desktop
                    ? english
                        ? 'Online catalogue available on the website.'
                        : 'Catalogue en ligne disponible sur le site web.'
                    : english
                      ? 'Selected fonts load from Google.'
                      : 'Le navigateur contacte Google pour charger les fontes choisies.'}
            </small>
        </section>
    );
}

const MOOD: Record<
    SpecimenMood,
    { field: string; type: string; second: string; secondType: string }
> = {
    ink: {
        field: '#12110e',
        type: '#e6e3db',
        second: '#c41e3a',
        secondType: '#e6e3db',
    },
    blood: {
        field: '#c41e3a',
        type: '#f4efe6',
        second: '#12110e',
        secondType: '#e6e3db',
    },
    bauhaus: {
        field: '#c41e3a',
        type: '#f7f4ee',
        second: '#12110e',
        secondType: '#f7f4ee',
    },
    imperial: {
        field: '#1a1714',
        type: '#e8dcc8',
        second: '#5c1a1a',
        secondType: '#e8dcc8',
    },
    machine: {
        field: '#2a2a28',
        type: '#d4cfc4',
        second: '#12110e',
        secondType: '#d4cfc4',
    },
};

const VOICE_SAMPLE = SAMPLES.find(sample => sample.id === 'voix')!;

export function SpecimenRoom({ face, onFace }: { face: Face; onFace?: (id: FaceId) => void }) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const [customText, setCustomText] = useProjectSetting(face.id, 'specimen.text', '');
    const mood = MOOD[face.mood];
    const voxKey = VOX_I18N_KEY[face.vox];
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const pangrams = SAMPLES.filter(s => s.kind === 'pangram');
    const accents = SAMPLES.filter(s => s.kind === 'accents');
    const body = SAMPLES.find(s => s.id === 'body-fr')!;
    const judgment = SAMPLES.filter(s => s.kind === 'judgment');
    const primaryPhrase = isEn ? judgment[1] : judgment[0];
    const secondaryPhrase = isEn ? judgment[0] : judgment[1];
    const quickPresets = [
        {
            label: isEn ? 'Quick brown fox' : 'Whisky (FR)',
            text: isEn
                ? 'The quick brown fox jumps over the lazy dog.'
                : 'Portez ce vieux whisky au juge blond qui fume.',
        },
        {
            label: isEn ? 'French pangram' : 'Renard (EN)',
            text: isEn
                ? 'Portez ce vieux whisky au juge blond qui fume.'
                : 'The quick brown fox jumps over the lazy dog.',
        },
        {
            label: isEn ? 'Accented FR' : 'Voix ambiguë',
            text: 'Voix ambiguë d’un cœur qui au zéphyr préfère les jattes de kiwi.',
        },
        {
            label: isEn ? 'Zéphyr (FR)' : 'Vif zéphyr',
            text: 'Le vif zéphyr jubile sur les kumquats du clown gracieux.',
        },
    ];

    return (
        <div>
            <SubstituteBanner face={face} />
            <SpecimenComparison
                faceId={face.id}
                text={customText || primaryPhrase.text}
                onFace={onFace}
            />

            <section
                className="relative overflow-x-clip px-5 pt-12 pb-10 [container-type:inline-size] md:px-8 md:pt-14 md:pb-12"
                style={{ background: mood.field, color: mood.type }}
            >
                <p className="text-ui-caption tracking-[0.18em] uppercase [overflow-wrap:anywhere] md:tracking-[0.22em]">
                    {t($ => $.vox[voxKey], { ns: 'course' })} · {face.model}
                </p>
                <FitHeadline
                    text={face.name}
                    family={face.cssFamily}
                    className="mt-5 pt-[0.06em] pb-[0.18em] leading-[0.82] md:mt-6"
                />
                <p
                    className="mt-5 max-w-3xl text-[clamp(1.15rem,3.6vw,2.15rem)] leading-snug [overflow-wrap:anywhere] md:mt-6"
                    style={{ fontFamily: face.cssFamily }}
                >
                    {customText || <span lang={primaryPhrase.lang}>{primaryPhrase.text}</span>}
                </p>
            </section>

            <section className="border-b border-(--color-rule) bg-(--color-surface) px-5 py-6 md:px-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                        htmlFor="specimen-custom-text"
                        className="block text-ui-meta font-medium"
                    >
                        {t($ => $.specimen.customText, { ns: 'rooms' })}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                        {quickPresets.map(preset => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => setCustomText(preset.text)}
                                className="studio-pill min-h-9 border border-(--color-rule) bg-(--color-paper) px-2.5 text-ui-caption text-(--color-ink-soft) hover:border-(--color-ink) hover:text-(--color-ink)"
                            >
                                {preset.label}
                            </button>
                        ))}
                        {customText && (
                            <button
                                type="button"
                                onClick={() => setCustomText('')}
                                className="studio-pill min-h-9 px-2.5 text-ui-caption text-(--color-proof-text) hover:underline"
                            >
                                {isEn ? 'Reset' : 'Réinitialiser'}
                            </button>
                        )}
                    </div>
                </div>
                <textarea
                    id="specimen-custom-text"
                    value={customText}
                    rows={2}
                    maxLength={300}
                    onChange={event => setCustomText(event.target.value)}
                    aria-describedby="specimen-custom-text-hint"
                    placeholder={t($ => $.specimen.customTextPlaceholder, { ns: 'rooms' })}
                    className="mt-2.5 w-full resize-y rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) px-3.5 py-2.5 text-ui-input"
                />
                <p
                    id="specimen-custom-text-hint"
                    className="mt-2 text-ui-caption text-(--color-ink-muted)"
                >
                    {t($ => $.specimen.customTextHint, { ns: 'rooms' })}
                </p>
            </section>

            <GoogleSpecimenGate
                faceId={face.id}
                sample={customText || primaryPhrase.text}
                english={Boolean(isEn)}
            />

            <section className="grid min-h-[260px] grid-cols-1 md:grid-cols-2">
                <div
                    className="flex items-end px-5 py-10 md:px-8"
                    style={{ background: mood.second, color: mood.secondType }}
                >
                    <p
                        className="max-w-full text-[clamp(1.35rem,4.4vw,2.9rem)] leading-snug tracking-[-0.02em] [overflow-wrap:anywhere]"
                        style={{ fontFamily: face.cssFamily }}
                    >
                        <span lang={secondaryPhrase.lang}>{secondaryPhrase.text}</span>
                    </p>
                </div>
                <div className="flex items-end border-t border-(--color-rule) px-5 py-10 md:border-t-0 md:border-l md:px-8">
                    <p
                        className="max-w-full text-[clamp(1.25rem,4vw,2.6rem)] leading-snug [overflow-wrap:anywhere]"
                        style={{ fontFamily: face.cssFamily }}
                    >
                        <span lang={VOICE_SAMPLE.lang}>{VOICE_SAMPLE.text}</span>
                    </p>
                </div>
            </section>

            <section className="border-t border-(--color-rule) px-8 py-10">
                <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                    {t($ => $.specimen.judgmentPhrases, { ns: 'rooms' })}
                </p>
                <ul className="mt-6 space-y-7">
                    {pangrams.map(s => (
                        <li key={s.id}>
                            <p className="text-ui-caption tracking-[0.14em] text-(--color-ink-soft) uppercase">
                                {s.lang} · {t($ => $.specimen.samples[s.id], { ns: 'rooms' })}
                            </p>
                            <p
                                className="mt-1 text-[clamp(1.35rem,2.6vw,2rem)] leading-snug"
                                style={{ fontFamily: face.cssFamily }}
                                lang={s.lang}
                            >
                                {s.text}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="border-t border-(--color-rule) px-8 py-10">
                <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                    {t($ => $.specimen.frenchDiacritics, { ns: 'rooms' })}
                </p>
                <div className="mt-6 space-y-6">
                    {accents.map(s => (
                        <p
                            key={s.id}
                            className="text-[clamp(1.2rem,2.2vw,1.75rem)] leading-relaxed"
                            style={{ fontFamily: face.cssFamily }}
                            lang={s.lang}
                        >
                            {s.text}
                        </p>
                    ))}
                </div>
            </section>

            <section className="border-t border-(--color-rule) px-8 py-10">
                <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                    {t($ => $.specimen.waterfall, { ns: 'rooms' })}
                </p>
                <div
                    className="mt-6 overflow-x-auto"
                    data-keyboard-scope="local"
                    tabIndex={0}
                    role="region"
                    aria-label={t($ => $.specimen.waterfall, { ns: 'rooms' })}
                >
                    {WATERFALL.map(size => (
                        <p
                            key={size}
                            className="whitespace-nowrap border-b border-(--color-rule) py-1 leading-none"
                            style={{ fontFamily: face.cssFamily, fontSize: size }}
                        >
                            <span className="mr-4 inline-block w-8 font-[family-name:var(--font-ui)] text-ui-caption text-(--color-ink-soft) tabular">
                                {size}
                            </span>
                            {customText || (
                                <span lang={primaryPhrase.lang}>{primaryPhrase.text}</span>
                            )}
                        </p>
                    ))}
                </div>
            </section>

            <section className="grid grid-cols-1 border-t border-(--color-rule) md:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
                <div className="px-8 py-10">
                    <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                        {t($ => $.specimen.bodyText, { ns: 'rooms' })}
                    </p>
                    <p
                        className="mt-4 max-w-[38rem] text-ui-emphasis leading-[1.55]"
                        style={{ fontFamily: face.cssFamily }}
                        lang={body.lang}
                    >
                        {body.text}
                    </p>
                </div>
                <aside className="border-t border-(--color-rule) px-8 py-10 md:border-t-0 md:border-l">
                    <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                        {t($ => $.specimen.note, { ns: 'rooms' })}
                    </p>
                    <p className="mt-4 text-ui-control leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.faces[face.id].anecdote, { ns: 'course' })}
                    </p>
                </aside>
            </section>

            <aside className="border-t border-(--color-rule) bg-(--color-paper-2) px-8 py-8">
                <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                    {t($ => $.specimen.testWordLabel, { ns: 'rooms' })}
                </p>
                <p className="mt-3 max-w-2xl text-ui-control leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.specimen.testWordBody, { ns: 'rooms' })}
                </p>
            </aside>
        </div>
    );
}
