import { moveSelection } from './move-selection';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face, VoxClass } from '../data/library';

type ApplicationId = 'editorial' | 'landing' | 'dashboard' | 'poster';

function familyCategory(vox: VoxClass): 'serif' | 'sans' | 'slab' | 'mono' {
    if (vox === 'mono') return 'mono';
    if (vox === 'mecane') return 'slab';
    if (vox.startsWith('lineale')) return 'sans';
    return 'serif';
}

function pairingPrinciple(
    titleVox: VoxClass,
    bodyVox: VoxClass,
    sameFamily: boolean,
    isEn: boolean
): { badge: string; explanation: string } {
    if (sameFamily) {
        return isEn
            ? {
                  badge: 'Single-family harmony',
                  explanation:
                      'Using one family across headings and body guarantees unified proportions and x-height. Create hierarchy with strong size jumps, weight contrast (400 vs 700) and tighter display tracking.',
              }
            : {
                  badge: 'Harmonie mono-famille',
                  explanation:
                      'Garder une seule famille pour les titres et le texte garantit une unité parfaite des proportions. La hiérarchie repose alors sur le corps, la graisse (400 vs 700) et le resserrement des titres.',
              };
    }
    const tCat = familyCategory(titleVox);
    const bCat = familyCategory(bodyVox);
    if (tCat === 'serif' && bCat === 'sans') {
        return isEn
            ? {
                  badge: 'Expressive Serif + Clean Sans (Fontpair classic)',
                  explanation:
                      'A classic editorial contrast (like Gloock + Inter): sculptural serifs bring voice and authority to headlines, while a clean sans keeps UI labels and paragraphs crisp on screen.',
              }
            : {
                  badge: 'Serif expressif + Sans-serif lisible (classique Fontpair)',
                  explanation:
                      'Un contraste éditorial très efficace (façon Gloock + Inter) : les empattements donnent du caractère aux titres, tandis que la linéale rend le texte d’écran limpide et moderne.',
              };
    }
    if (tCat === 'sans' && bCat === 'serif') {
        return isEn
            ? {
                  badge: 'Structured Sans + Warm Serif (Editorial classic)',
                  explanation:
                      'Inspired by Epilogue + Baskervville: geometric or neo-grotesque headings anchor navigation and structure, while an old-style or transitional serif makes long-form reading effortless.',
              }
            : {
                  badge: 'Sans structurant + Serif de lecture (classique éditorial)',
                  explanation:
                      'Dans l’esprit d’Epilogue + Baskervville : une linéale nette structure les titres et repères, tandis qu’un serif confortable porte la lecture longue sans fatigue.',
              };
    }
    if (tCat === 'mono' || bCat === 'mono') {
        return isEn
            ? {
                  badge: 'Technical Monospace + Proportional Pair',
                  explanation:
                      'Inspired by Space Mono + Work Sans: fixed-pitch characters bring technical precision and editorial edge, balanced by a proportional companion for smooth prose.',
              }
            : {
                  badge: 'Chasse fixe technique + Proportionnelle',
                  explanation:
                      'Dans l’esprit de Space Mono + Work Sans : la chasse fixe apporte une signature technique et précise, équilibrée par une police proportionnelle pour la fluidité de lecture.',
              };
    }
    return isEn
        ? {
              badge: 'Contrasting Voices',
              explanation:
                  'Pairing two distinct faces works best when their roles stay strictly separated: strong contrast in weight, scale and texture avoids visual hesitation.',
          }
        : {
              badge: 'Contraste de deux voix',
              explanation:
                  'Associer deux familles proches demande un contraste net de corps, de graisse ou de texture afin que chaque rôle reste immédiatement reconnaissable.',
          };
}

export function PairingApplications({
    titleFace,
    bodyFace,
    titleSize,
    titleLeading,
    bodySize,
    bodyLeading,
    titleWeight,
    bodyWeight,
}: {
    titleFace: Face;
    bodyFace: Face;
    titleSize: number;
    titleLeading: number;
    bodySize: number;
    bodyLeading: number;
    titleWeight: number;
    bodyWeight: number;
}) {
    const panelId = useId();
    const { i18n } = useTranslation('rooms');
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const [app, setApp] = useState<ApplicationId>('editorial');
    const [customHeadline, setCustomHeadline] = useState('');

    const titleFamilyName = titleFace.renderedFamily ?? titleFace.name;
    const bodyFamilyName = bodyFace.renderedFamily ?? bodyFace.name;
    const principle = pairingPrinciple(
        titleFace.vox,
        bodyFace.vox,
        titleFace.id === bodyFace.id,
        Boolean(isEn)
    );

    const headline =
        customHeadline.trim() ||
        (isEn ? 'The craft of clear letterforms' : 'L’art de la lisibilité et du contraste');
    const pangram = isEn
        ? 'The quick brown fox jumps over the lazy dog.'
        : 'Portez ce vieux whisky au juge blond qui fume.';

    const titleStyle = {
        fontFamily: titleFace.cssFamily,
        fontWeight: titleWeight,
        lineHeight: titleLeading,
    };
    const bodyStyle = {
        fontFamily: bodyFace.cssFamily,
        fontWeight: bodyWeight,
        fontSize: `${Math.min(20, Math.max(14, bodySize))}px`,
        lineHeight: bodyLeading,
    };

    const tabs: readonly { id: ApplicationId; fr: string; en: string }[] = [
        { id: 'editorial', fr: 'Article éditorial', en: 'Editorial Article' },
        { id: 'landing', fr: 'Page produit / Hero', en: 'Landing Hero' },
        { id: 'dashboard', fr: 'Interface / Dashboard', en: 'App Dashboard' },
        { id: 'poster', fr: 'Affiche / Exposition', en: 'Exhibition Poster' },
    ];

    return (
        <section
            aria-label={
                isEn
                    ? 'Real-world font pairing applications'
                    : 'Applications concrètes de l’appariement'
            }
            className="border-t border-(--color-rule) bg-(--color-paper-2) px-5 py-8 md:px-8"
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-(--color-gloss) uppercase">
                        {isEn ? 'Live Application · Fontpair style' : 'Mise en situation réelle'}
                    </p>
                    <h2 className="mt-1 text-[clamp(1.35rem,2.3vw,1.8rem)] font-medium tracking-[-0.02em]">
                        {titleFamilyName} + {bodyFamilyName}
                    </h2>
                </div>
                <div
                    className="flex flex-wrap gap-1.5"
                    role="tablist"
                    tabIndex={-1}
                    onKeyDown={moveSelection}
                    aria-label={isEn ? 'Pairing applications' : 'Applications de la paire'}
                >
                    {tabs.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            id={panelId + '-' + item.id}
                            aria-controls={panelId}
                            tabIndex={app === item.id ? 0 : -1}
                            aria-selected={app === item.id}
                            onClick={() => setApp(item.id)}
                            className={`studio-pill min-h-10 border px-3.5 text-ui-caption font-medium ${
                                app === item.id
                                    ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                                    : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink-soft) hover:border-(--color-ink)'
                            }`}
                        >
                            {isEn ? item.en : item.fr}
                        </button>
                    ))}
                </div>
            </div>

            {/* Why this pairing works */}
            <div className="studio-card mt-4 flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0 flex-1">
                    <span className="studio-badge text-(--color-gloss)">{principle.badge}</span>
                    <p className="mt-2 max-w-[70ch] text-ui-meta leading-relaxed text-(--color-ink-soft)">
                        {principle.explanation}
                    </p>
                </div>
                <div className="min-w-[14rem]">
                    <label
                        htmlFor="pair-live-headline"
                        className="block text-[0.72rem] font-semibold tracking-[0.12em] text-(--color-ink-muted) uppercase"
                    >
                        {isEn ? 'Test your own headline' : 'Tester votre titre'}
                    </label>
                    <input
                        id="pair-live-headline"
                        type="text"
                        value={customHeadline}
                        maxLength={80}
                        onChange={e => setCustomHeadline(e.target.value)}
                        placeholder={headline}
                        className="mt-1 min-h-10 w-full rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) px-3 text-ui-meta"
                    />
                </div>
            </div>

            {/* Concrete application mockup */}
            <div
                role="tabpanel"
                id={panelId}
                aria-labelledby={panelId + '-' + app}
                tabIndex={0}
                className="studio-card mt-5 overflow-hidden"
            >
                {app === 'editorial' && (
                    <article className="bg-(--color-surface) p-6 sm:p-10">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--color-rule) pb-3 text-[0.78rem] tracking-[0.14em] text-(--color-ink-muted) uppercase">
                            <span>
                                {isEn
                                    ? 'ISSUE 04 · TYPOGRAPHY REVIEW'
                                    : 'CAHIER N° 04 · REVUE TYPOGRAPHIQUE'}
                            </span>
                            <span>
                                {titleFamilyName} / {bodyFamilyName}
                            </span>
                        </div>
                        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
                            <div>
                                <h3
                                    className="m-0 tracking-[-0.025em]"
                                    style={{
                                        ...titleStyle,
                                        fontSize: `${Math.min(54, Math.max(30, titleSize))}px`,
                                    }}
                                >
                                    {headline}
                                </h3>
                                <p
                                    className="mt-4 text-(--color-ink-soft)"
                                    style={{
                                        ...bodyStyle,
                                        fontSize: `${Math.min(22, bodySize + 2)}px`,
                                    }}
                                >
                                    {pangram}
                                </p>
                                <div
                                    className="mt-6 space-y-4 text-(--color-ink)"
                                    style={bodyStyle}
                                >
                                    <p className="m-0">
                                        {isEn
                                            ? 'A strong pairing separates display character from reading comfort. The headline sets the voice and draws the reader into the column; the body face disappears quietly so meaning takes center stage.'
                                            : 'Un bon appariement sépare le caractère du titre et le confort de lecture. Le titre donne le ton et ouvre la page ; la police de labeur s’efface ensuite pour laisser toute la place au sens.'}
                                    </p>
                                    <p className="m-0">
                                        {isEn
                                            ? 'Notice how proportions, counter openness and line-height work together across paragraphs, pull quotes and captions.'
                                            : 'Observez comment les proportions, l’ouverture des contreformes et l’interlignage dialoguent entre paragraphes, exergue et légendes.'}
                                    </p>
                                </div>
                            </div>
                            <aside className="flex flex-col justify-between gap-6 border-t border-(--color-rule) pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                                <blockquote
                                    className="m-0 border-l-2 border-(--color-proof) pl-4 text-(--color-ink)"
                                    style={{
                                        ...titleStyle,
                                        fontSize: `${Math.min(28, Math.max(20, Math.round(titleSize * 0.52)))}px`,
                                        lineHeight: 1.25,
                                    }}
                                >
                                    {isEn
                                        ? '“Contrast creates hierarchy; shared proportion creates harmony.”'
                                        : '« Le contraste crée la hiérarchie ; la proportion partagée crée l’harmonie. »'}
                                </blockquote>
                                <div className="rounded-[var(--radius-sm)] bg-(--color-paper) p-4">
                                    <p className="m-0 text-[0.72rem] font-semibold tracking-[0.12em] text-(--color-gloss) uppercase">
                                        {isEn ? 'Active specs' : 'Réglages actifs'}
                                    </p>
                                    <p className="mt-1.5 tabular text-[0.84rem] text-(--color-ink-soft)">
                                        {isEn ? 'Heading' : 'Titre'} : {titleFamilyName} ·{' '}
                                        {titleSize}px / {titleWeight}
                                        <br />
                                        {isEn ? 'Body' : 'Texte'} : {bodyFamilyName} · {bodySize}px
                                        / {bodyLeading}
                                    </p>
                                </div>
                            </aside>
                        </div>
                    </article>
                )}

                {app === 'landing' && (
                    <div className="bg-(--color-surface) p-6 sm:p-10">
                        <div className="flex items-center justify-between border-b border-(--color-rule) pb-4">
                            <span
                                className="text-[1.15rem] font-semibold"
                                style={{ fontFamily: titleFace.cssFamily }}
                            >
                                Atelier.
                            </span>
                            <div
                                className="flex items-center gap-5 text-[0.88rem] text-(--color-ink-soft)"
                                style={{ fontFamily: bodyFace.cssFamily }}
                            >
                                <span>{isEn ? 'Curriculum' : 'Parcours'}</span>
                                <span>{isEn ? 'Foundry' : 'Fonderie'}</span>
                                <span className="rounded-[var(--radius-sm)] bg-(--color-ink) px-3 py-1.5 text-(--color-paper)">
                                    {isEn ? 'Start free' : 'Commencer'}
                                </span>
                            </div>
                        </div>
                        <div className="mx-auto max-w-2xl py-10 text-center">
                            <span className="studio-badge text-(--color-gloss)">
                                {isEn
                                    ? 'Design System · Live Preview'
                                    : 'Design System · Aperçu réel'}
                            </span>
                            <h3
                                className="m-0 mt-4 tracking-[-0.03em]"
                                style={{
                                    ...titleStyle,
                                    fontSize: `${Math.min(56, Math.max(32, titleSize))}px`,
                                }}
                            >
                                {headline}
                            </h3>
                            <p
                                className="mx-auto mt-4 max-w-[48ch] text-(--color-ink-soft)"
                                style={bodyStyle}
                            >
                                {pangram}
                            </p>
                            <div
                                className="mt-6 flex flex-wrap justify-center gap-3"
                                style={{ fontFamily: bodyFace.cssFamily }}
                            >
                                <span className="rounded-[var(--radius-sm)] bg-(--color-ink) px-5 py-2.5 text-[0.95rem] font-medium text-(--color-paper)">
                                    {isEn ? 'Explore specimens' : 'Explorer les spécimens'}
                                </span>
                                <span className="rounded-[var(--radius-sm)] border border-(--color-rule) px-5 py-2.5 text-[0.95rem] font-medium text-(--color-ink)">
                                    {isEn ? 'Export tokens' : 'Exporter le CSS'}
                                </span>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 border-t border-(--color-rule) pt-6 md:grid-cols-3">
                            {[
                                {
                                    t: isEn ? 'Visual contrast' : 'Contraste visuel',
                                    b: isEn
                                        ? 'Headings immediately anchor each feature block.'
                                        : 'Les titres ancrent immédiatement chaque bloc fonctionnel.',
                                },
                                {
                                    t: isEn ? 'Effortless scanning' : 'Lecture fluide',
                                    b: isEn
                                        ? 'Body copy stays balanced across narrow card widths.'
                                        : 'Le texte courant reste régulier dans les colonnes étroites.',
                                },
                                {
                                    t: isEn ? 'Consistent tokens' : 'Tokens cohérents',
                                    b: isEn
                                        ? 'Export ready-to-use CSS variables with one click.'
                                        : 'Exportez directement les variables CSS prêtes pour la prod.',
                                },
                            ].map(card => (
                                <div
                                    key={card.t}
                                    className="rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-4"
                                >
                                    <h4
                                        className="m-0 text-[1.15rem]"
                                        style={{
                                            fontFamily: titleFace.cssFamily,
                                            fontWeight: titleWeight,
                                        }}
                                    >
                                        {card.t}
                                    </h4>
                                    <p
                                        className="m-0 mt-2 text-(--color-ink-soft)"
                                        style={{
                                            ...bodyStyle,
                                            fontSize: `${Math.max(14, bodySize - 2)}px`,
                                        }}
                                    >
                                        {card.b}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {app === 'dashboard' && (
                    <div className="bg-(--color-paper) p-6 sm:p-8">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3
                                className="m-0 text-[1.6rem] tracking-[-0.02em]"
                                style={{
                                    fontFamily: titleFace.cssFamily,
                                    fontWeight: titleWeight,
                                }}
                            >
                                {isEn
                                    ? 'Foundry Production Overview'
                                    : 'Tableau de suivi · Fonderie'}
                            </h3>
                            <span
                                className="text-[0.85rem] text-(--color-ink-muted)"
                                style={{ fontFamily: bodyFace.cssFamily }}
                            >
                                {titleFamilyName} + {bodyFamilyName}
                            </span>
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {[
                                {
                                    label: isEn ? 'Glyphs drawn' : 'Glyphes dessinés',
                                    value: '184',
                                    delta: '+12',
                                },
                                {
                                    label: isEn ? 'Kerning pairs' : 'Paires de crénage',
                                    value: '1 240',
                                    delta: '98 %',
                                },
                                {
                                    label: isEn ? 'Variable axes' : 'Axes variables',
                                    value: 'wght · opsz',
                                    delta: 'OK',
                                },
                            ].map(kpi => (
                                <div
                                    key={kpi.label}
                                    className="rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-surface) p-4"
                                >
                                    <p
                                        className="m-0 text-[0.8rem] text-(--color-ink-muted)"
                                        style={{ fontFamily: bodyFace.cssFamily }}
                                    >
                                        {kpi.label}
                                    </p>
                                    <div className="mt-2 flex items-baseline justify-between">
                                        <span
                                            className="tabular text-[1.75rem]"
                                            style={{
                                                fontFamily: titleFace.cssFamily,
                                                fontWeight: titleWeight,
                                            }}
                                        >
                                            {kpi.value}
                                        </span>
                                        <span className="studio-badge text-(--color-gloss)">
                                            {kpi.delta}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div
                            className="mt-4 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-surface) p-4"
                            style={{
                                ...bodyStyle,
                                fontSize: `${Math.max(14, bodySize - 2)}px`,
                            }}
                        >
                            <p className="m-0 text-(--color-ink-soft)">{pangram}</p>
                        </div>
                    </div>
                )}

                {app === 'poster' && (
                    <div
                        className="p-8 sm:p-12"
                        style={{ background: '#161513', color: '#f6f2ea' }}
                    >
                        <div className="flex items-center justify-between border-b border-white/20 pb-3 text-[0.78rem] tracking-[0.18em] uppercase">
                            <span>
                                {isEn ? 'PARIS · TYPE SYMPOSIUM' : 'PARIS · RENCONTRES TYPO'}
                            </span>
                            <span>2026</span>
                        </div>
                        <h3
                            className="m-0 mt-8 max-w-[12ch] tracking-[-0.03em]"
                            style={{
                                ...titleStyle,
                                fontSize: `${Math.min(68, Math.max(38, Math.round(titleSize * 1.15)))}px`,
                            }}
                        >
                            {headline}
                        </h3>
                        <p
                            className="mt-6 max-w-[44ch] opacity-85"
                            style={{
                                ...bodyStyle,
                                fontSize: `${Math.min(20, bodySize)}px`,
                            }}
                        >
                            {pangram}
                        </p>
                        <div
                            className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-4 text-[0.85rem] opacity-80"
                            style={{ fontFamily: bodyFace.cssFamily }}
                        >
                            <span>
                                {titleFamilyName} × {bodyFamilyName}
                            </span>
                            <span>
                                {isEn
                                    ? 'Open admission · Workshop & Foundry'
                                    : 'Entrée libre · Atelier & Fonderie'}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
