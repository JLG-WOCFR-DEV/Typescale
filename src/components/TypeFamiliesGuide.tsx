import { moveSelection } from './move-selection';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { FaceId } from '../data/library';

type FamilyId = 'serif' | 'sans' | 'slab' | 'mono' | 'display' | 'script';

type SubFamily = {
    nameFr: string;
    nameEn: string;
    cssFamily: string;
    faceId?: FaceId;
    sampleNoteFr: string;
    sampleNoteEn: string;
};

type FamilyDefinition = {
    id: FamilyId;
    titleFr: string;
    titleEn: string;
    badgeFr: string;
    badgeEn: string;
    cssFamily: string;
    faceId?: FaceId;
    summaryFr: string;
    summaryEn: string;
    traitsFr: string[];
    traitsEn: string[];
    useFr: string;
    useEn: string;
    avoidFr: string;
    avoidEn: string;
    subfamilies: SubFamily[];
};

const FAMILIES: readonly FamilyDefinition[] = [
    {
        id: 'serif',
        titleFr: 'Serif (avec empattements)',
        titleEn: 'Serif',
        badgeFr: 'Lecture longue · Éditorial',
        badgeEn: 'Long reading · Editorial',
        cssFamily: '"EB Garamond", Georgia, serif',
        faceId: 'garamond',
        summaryFr:
            'Les lettres portent de petits prolongements (empattements) aux extrémités des traits. Héritées de la gravure romaine et de la plume, elles créent une ligne horizontale subtile qui guide l’œil d’un mot à l’autre.',
        summaryEn:
            'Letters carry small finishing strokes (serifs) at the ends of stems. Rooted in Roman inscriptions and broad-nib calligraphy, they create a gentle horizontal flow that guides the eye across lines of text.',
        traitsFr: [
            'Empattements visibles en tête et en pied des fûts (I, H, n, p)',
            'Contraste entre pleins (traits épais) et déliés (traits fins)',
            'Axe de contraste incliné (Garalde) ou vertical (Didone)',
            'Souvent un a et un g à deux étages qui améliorent la différenciation',
        ],
        traitsEn: [
            'Visible serifs at stem ends (I, H, n, p)',
            'Stroke contrast between thick stems and thin hairlines',
            'Angled stress axis (Old Style) or vertical stress (Didone)',
            'Typically double-storey a and g for strong letter differentiation',
        ],
        useFr: 'Livres, articles longs, presse, éditions scientifiques, identités patrimoniales ou élégantes.',
        useEn: 'Books, long-form articles, journalism, editorial layouts and refined brand voices.',
        avoidFr:
            'Très petits corps d’interface (< 12 px) sur écrans basse densité, surtout avec des didones à filets très fins.',
        avoidEn:
            'Tiny UI labels (< 12 px) on low-DPI displays, especially high-contrast Didones with hairline serifs.',
        subfamilies: [
            {
                nameFr: 'Old Style / Garalde',
                nameEn: 'Old Style / Garalde',
                cssFamily: '"EB Garamond", Georgia, serif',
                faceId: 'garamond',
                sampleNoteFr: 'Contraste doux, axe incliné, empattements à congés doux.',
                sampleNoteEn: 'Moderate contrast, angled stress, softly bracketed serifs.',
            },
            {
                nameFr: 'Transitional / Réale',
                nameEn: 'Transitional',
                cssFamily: '"Libre Baskerville", Georgia, serif',
                faceId: 'baskerville',
                sampleNoteFr: 'Axe quasi vertical, contraste affirmé, grande clarté.',
                sampleNoteEn: 'Nearly vertical stress, sharper contrast, crisp structure.',
            },
            {
                nameFr: 'Didone / Moderne',
                nameEn: 'Didone / Modern',
                cssFamily: '"Bodoni Moda", Georgia, serif',
                faceId: 'didot',
                sampleNoteFr: 'Contraste extrême, empattements filiformes, effet spectaculaire.',
                sampleNoteEn: 'Extreme contrast, hairline unbracketed serifs, dramatic presence.',
            },
        ],
    },
    {
        id: 'sans',
        titleFr: 'Sans-Serif (linéales)',
        titleEn: 'Sans-Serif',
        badgeFr: 'Interfaces · Signalétique',
        badgeEn: 'UI · Wayfinding',
        cssFamily: 'Inter, system-ui, sans-serif',
        faceId: 'inter',
        summaryFr:
            'Aucune terminaison en empattement : les fûts s’arrêtent net. Les linéales offrent une silhouette directe, sobre et robuste sur écran, particulièrement efficace pour les interfaces, titres et panneaux.',
        summaryEn:
            'Clean stroke endings without serifs. Sans-serif typefaces deliver crisp silhouettes on screens, making them the workhorse for user interfaces, wayfinding and modern headlines.',
        traitsFr: [
            'Terminaisons franches sans empattement',
            'Contraste faible ou quasi uniforme entre pleins et déliés',
            'Hauteur d’x souvent généreuse pour rester lisible en petit corps',
            '4 sous-familles clés : Grotesque, Néo-grotesque, Géométrique, Humaniste',
        ],
        traitsEn: [
            'Clean stroke endings with no serifs',
            'Low or near-monolinear stroke contrast',
            'Generous x-height for crisp legibility at small UI sizes',
            '4 core branches: Grotesque, Neo-grotesque, Geometric, Humanist',
        ],
        useFr: 'Applications web et mobiles, tableaux de bord, signalétique, présentations, titres modernes.',
        useEn: 'Web and mobile apps, dashboards, wayfinding, presentations and contemporary headlines.',
        avoidFr:
            'Attention aux géométriques très fermées (o circulaire, a à un étage) dans les paragraphes très denses où I, l et 1 peuvent se confondre.',
        avoidEn:
            'Watch out for tight geometric sans in dense body copy where I, l and 1 can become ambiguous.',
        subfamilies: [
            {
                nameFr: 'Néo-grotesque',
                nameEn: 'Neo-grotesque',
                cssFamily: 'Inter, system-ui, sans-serif',
                faceId: 'inter',
                sampleNoteFr: 'Neutre, régulière, haute lisibilité UI (Inter, Helvetica).',
                sampleNoteEn: 'Neutral, disciplined, built for UI clarity (Inter, Helvetica).',
            },
            {
                nameFr: 'Humaniste',
                nameEn: 'Humanist',
                cssFamily: '"Source Sans 3", system-ui, sans-serif',
                faceId: 'gill',
                sampleNoteFr:
                    'Ouvertures larges, rythme inspiré du romain (Source Sans, Frutiger).',
                sampleNoteEn: 'Open apertures and calligraphic rhythm (Source Sans, Frutiger).',
            },
            {
                nameFr: 'Géométrique',
                nameEn: 'Geometric',
                cssFamily: 'Jost, system-ui, sans-serif',
                faceId: 'futura',
                sampleNoteFr: 'Cercles et droites pures, caractère affirmé (Futura, Jost).',
                sampleNoteEn:
                    'Pure circles and triangles, bold architectural voice (Futura, Jost).',
            },
            {
                nameFr: 'Grotesque',
                nameEn: 'Grotesque',
                cssFamily: '"Libre Franklin", system-ui, sans-serif',
                faceId: 'franklin',
                sampleNoteFr: 'Premières linéales, léger caractère expressif (Franklin Gothic).',
                sampleNoteEn: 'Early sans with subtle quirks and sturdy stems (Franklin Gothic).',
            },
        ],
    },
    {
        id: 'slab',
        titleFr: 'Slab Serif (Égyptiennes)',
        titleEn: 'Slab Serif',
        badgeFr: 'Impact · Affiches · Technique',
        badgeEn: 'Impact · Editorial · Technical',
        cssFamily: '"Roboto Slab", Georgia, serif',
        faceId: 'slab',
        summaryFr:
            'Des empattements massifs, rectangulaires (« en tablette »), presque aussi épais que les fûts. Nées pour l’affiche industrielle du XIXe siècle, elles allient la chaleur d’un serif à la solidité géométrique d’une linéale.',
        summaryEn:
            'Heavy, block-like rectangular serifs nearly as thick as the main stems. Born for 19th-century advertising posters, slab serifs blend serif warmth with sturdy geometric presence.',
        traitsFr: [
            'Empattements épais en blocs rectangulaires (E, H, I)',
            'Contraste faible entre horizontales et verticales',
            'Excellente tenue dans les titres, badges et sous-titres structurants',
        ],
        traitsEn: [
            'Thick, block-like rectangular serifs (E, H, I)',
            'Low contrast between vertical and horizontal strokes',
            'Strong authority in headings, callouts and structured subheads',
        ],
        useFr: 'Titres éditoriaux, presse magazine, documentations techniques, marques robustes et chaleureuses.',
        useEn: 'Editorial headings, magazines, technical docs and sturdy, grounded brand systems.',
        avoidFr:
            'Textes courants très serrés où les empattements massifs alourdissent le gris typographique.',
        avoidEn:
            'Tightly tracked long body copy where heavy slab terminals darken the text colour.',
        subfamilies: [
            {
                nameFr: 'Néo-égyptienne',
                nameEn: 'Neo-slab',
                cssFamily: '"Roboto Slab", Georgia, serif',
                faceId: 'slab',
                sampleNoteFr: 'Proportions modernes ouvertes, lisible en titre comme en chapô.',
                sampleNoteEn: 'Open modern proportions suited to both headlines and decks.',
            },
        ],
    },
    {
        id: 'mono',
        titleFr: 'Monospace (chasse fixe)',
        titleEn: 'Monospace',
        badgeFr: 'Code · Tableaux · Données',
        badgeEn: 'Code · Tables · Data',
        cssFamily: '"Courier Prime", ui-monospace, monospace',
        faceId: 'courier',
        summaryFr:
            'Chaque caractère occupe exactement la même largeur horizontale (chasse fixe), du i au m. Héritée de la machine à écrire et du terminal, elle permet d’aligner des colonnes verticales au caractère près.',
        summaryEn:
            'Every character occupies the exact same horizontal width, from narrow i to wide m. Inherited from typewriters and terminals, it aligns columns vertically character by character.',
        traitsFr: [
            'Chasse strictement identique pour tous les glyphes (i = m = 0)',
            'Empattements compensateurs sur i et l pour remplir la cellule',
            'Zéro barré ou ponctué et chiffres alignés en colonne',
        ],
        traitsEn: [
            'Identical advance width across every glyph (i = m = 0)',
            'Compensating serifs on narrow glyphs like i and l to fill the cell',
            'Distinctive figures and effortless vertical column alignment',
        ],
        useFr: 'Éditeurs de code, terminaux, données financières, métadonnées, étiquettes techniques, accents éditoriaux.',
        useEn: 'Code editors, terminals, financial tables, metadata badges and technical accents.',
        avoidFr:
            'Paragraphes littéraires longs : le rythme régulier ralentit la lecture en continu.',
        avoidEn: 'Long prose paragraphs where uniform glyph spacing slows continuous reading.',
        subfamilies: [
            {
                nameFr: 'Chasse fixe à empattements',
                nameEn: 'Slab monospace',
                cssFamily: '"Courier Prime", ui-monospace, monospace',
                faceId: 'courier',
                sampleNoteFr: 'Équilibre machine à écrire modernisé pour écran et scénario.',
                sampleNoteEn: 'Modernized typewriter clarity for code, scripts and metadata.',
            },
        ],
    },
    {
        id: 'display',
        titleFr: 'Display / Titrage',
        titleEn: 'Display',
        badgeFr: 'Grands corps · Expressif',
        badgeEn: 'Large sizes · Expressive',
        cssFamily: 'Fraunces, Georgia, serif',
        faceId: 'fraunces',
        summaryFr:
            'Dessinées spécifiquement pour les grands corps (≥ 24–36 px) : contrastes accentués, détails sculptés, courbes généreuses et personnalités marquées. Les fontes variables à axe optique (opsz) adaptent même le dessin à la taille.',
        summaryEn:
            'Crafted specifically for large sizes (≥ 24–36 px): heightened contrast, sculptural curves and unmistakable voice. Variable fonts with an optical size (opsz) axis even adapt their details dynamically.',
        traitsFr: [
            'Proportions et détails conçus pour briller en grand format',
            'Approches plus serrées et terminaisons expressives (gouttes, boules)',
            'Souvent accompagnées d’une linéale neutre ou d’un serif calme pour le texte courant',
        ],
        traitsEn: [
            'Details and proportions engineered to shine at hero scale',
            'Tighter spacing and expressive terminals (ball, teardrop, soft)',
            'Best paired with a calm sans or text serif for body copy',
        ],
        useFr: 'Titres d’affiches, couvertures, héros de pages d’accueil, titres de chapitres.',
        useEn: 'Posters, book covers, landing-page heroes and chapter openers.',
        avoidFr: 'Texte courant de 14–16 px ou interfaces denses où les détails se brouillent.',
        avoidEn: '14–16 px body copy or dense interfaces where expressive details clog up.',
        subfamilies: [
            {
                nameFr: 'Display optique (Variable)',
                nameEn: 'Optical Display (Variable)',
                cssFamily: 'Fraunces, Georgia, serif',
                faceId: 'fraunces',
                sampleNoteFr: 'Courbes souples et axe optique (opsz) qui s’affine en grand corps.',
                sampleNoteEn: 'Soft expressive curves with an optical size (opsz) axis.',
            },
            {
                nameFr: 'Capitale lapidaire',
                nameEn: 'Inscriptional Display',
                cssFamily: 'Cinzel, Georgia, serif',
                sampleNoteFr: 'Proportions romaines gravées pour titres monumentaux.',
                sampleNoteEn: 'Classical Roman proportions for monumental titling.',
            },
        ],
    },
    {
        id: 'script',
        titleFr: 'Script & Calligraphique',
        titleEn: 'Script & Calligraphic',
        badgeFr: 'Manuscrite · Accent ponctuel',
        badgeEn: 'Handwritten · Accent only',
        cssFamily: '"Cormorant Garamond", Georgia, serif',
        faceId: 'jenson',
        summaryFr:
            'Inspirées de l’écriture manuscrite, de la plume souple ou du pinceau : traits liés ou inclinés, rythme fluide et expressif. En typographie de livre, l’italique vraie conserve cet héritage calligraphique sans sacrifier la lisibilité.',
        summaryEn:
            'Inspired by handwriting, pointed pens and brushes: flowing strokes, rhythmic inclination and expressive entry/exit terminals. In book typography, a true italic preserves this calligraphic lineage while staying readable.',
        traitsFr: [
            'Inclinaison dynamique et construction cursive (distincte du romain penché)',
            'Traits d’entrée et de sortie qui créent un flux continu',
            'À doser avec retenue : très fort pouvoir expressif, faible vitesse de lecture en masse',
        ],
        traitsEn: [
            'Dynamic slant and cursive construction (distinct from mechanically sloped obliques)',
            'Entry and exit strokes creating continuous visual rhythm',
            'Use sparingly: high expressive voice, slower scanning in long blocks',
        ],
        useFr: 'Citations courtes, invitations, signatures, accents éditoriaux ou italiques vrais dans un texte.',
        useEn: 'Short pull quotes, invitations, editorial accents and true italics within prose.',
        avoidFr:
            'TOUT EN CAPITALES (souvent illisible en script) ou longs paragraphes d’interface.',
        avoidEn: 'ALL CAPS (almost always illegible in script) or long paragraphs of UI text.',
        subfamilies: [
            {
                nameFr: 'Italique chancellerie (exemple)',
                nameEn: 'Chancery italic (example)',
                cssFamily: '"Cormorant Garamond", Georgia, serif',
                faceId: 'jenson',
                sampleNoteFr: 'L’italique vraie d’un romain montre la filiation manuscrite.',
                sampleNoteEn: 'A true italic reveals the calligraphic ancestry of script forms.',
            },
        ],
    },
];

export function TypeFamiliesGuide({ onFace }: { onFace?: (id: FaceId) => void }) {
    const panelId = useId();
    const { i18n } = useTranslation('rooms');
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const [activeId, setActiveId] = useState<FamilyId>('serif');
    const active = FAMILIES.find(f => f.id === activeId) ?? FAMILIES[0];
    const pangram = isEn
        ? 'The quick brown fox jumps over the lazy dog.'
        : 'Portez ce vieux whisky au juge blond qui fume.';

    return (
        <section
            aria-label={
                isEn
                    ? 'Major typeface families: Serif, Sans-Serif and more'
                    : 'Les grandes familles : Serif, Sans-Serif, etc.'
            }
            className="border-b border-(--color-rule) bg-(--color-paper-2) px-5 py-8 md:px-8"
        >
            <div className="mx-auto max-w-[92rem]">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-(--color-gloss) uppercase">
                            {isEn
                                ? 'Foundations · 6 major families'
                                : 'Fondamentaux · 6 grandes familles'}
                        </p>
                        <h2 className="mt-1 text-[clamp(1.4rem,2.4vw,1.9rem)] font-medium tracking-[-0.02em]">
                            {isEn
                                ? 'Understanding Serif, Sans-Serif, Slab, Monospace, Display & Script'
                                : 'Comprendre Serif, Sans-Serif, Slab, Monospace, Display et Script'}
                        </h2>
                    </div>
                    <p className="max-w-[46ch] text-ui-meta text-(--color-ink-soft)">
                        {isEn
                            ? 'Before diving into Vox-ATypI, learn to recognize the six core typographic families by their stroke endings, contrast and ideal use.'
                            : 'Avant la classification Vox-ATypI, apprenez à reconnaître les six grandes familles à leurs empattements, leur contraste et leurs usages.'}
                    </p>
                </div>

                <div
                    role="tablist"
                    tabIndex={-1}
                    onKeyDown={moveSelection}
                    aria-label={isEn ? 'Typeface families' : 'Grandes familles de polices'}
                    className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
                >
                    {FAMILIES.map(fam => {
                        const selected = fam.id === active.id;
                        return (
                            <button
                                key={fam.id}
                                type="button"
                                role="tab"
                                id={panelId + '-' + fam.id}
                                aria-controls={panelId}
                                tabIndex={active.id === fam.id ? 0 : -1}
                                aria-selected={selected}
                                onClick={() => setActiveId(fam.id)}
                                className={`studio-card flex min-h-24 flex-col justify-between p-3.5 text-left transition-all ${
                                    selected
                                        ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                                        : 'hover:border-(--color-ink-soft)'
                                }`}
                            >
                                <span
                                    className={`text-[2.1rem] leading-none ${fam.id === 'script' ? 'italic' : ''}`}
                                    style={{ fontFamily: fam.cssFamily }}
                                    aria-hidden="true"
                                >
                                    Ag
                                </span>
                                <span className="mt-2 block">
                                    <span className="block text-ui-meta font-semibold">
                                        {isEn
                                            ? fam.titleEn.split(' ')[0]
                                            : fam.titleFr.split(' ')[0]}
                                    </span>
                                    <span
                                        className={`block text-[0.72rem] ${
                                            selected
                                                ? 'text-(--color-paper-soft)'
                                                : 'text-(--color-ink-muted)'
                                        }`}
                                    >
                                        {isEn
                                            ? fam.badgeEn.split(' · ')[0]
                                            : fam.badgeFr.split(' · ')[0]}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div
                    role="tabpanel"
                    id={panelId}
                    aria-labelledby={panelId + '-' + active.id}
                    tabIndex={0}
                    className="studio-card mt-5 grid grid-cols-1 gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"
                >
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <span className="studio-badge text-(--color-ink-soft)">
                                    {isEn ? active.badgeEn : active.badgeFr}
                                </span>
                                <h3 className="mt-2 text-ui-section font-medium tracking-[-0.02em]">
                                    {isEn ? active.titleEn : active.titleFr}
                                </h3>
                            </div>
                            {onFace && active.faceId && (
                                <button
                                    type="button"
                                    onClick={() => onFace(active.faceId!)}
                                    className="studio-pill min-h-10 border border-(--color-ink) bg-(--color-ink) px-3.5 text-ui-caption font-medium text-(--color-paper) hover:opacity-90"
                                >
                                    {isEn ? 'Use in course →' : 'Essayer dans le cours →'}
                                </button>
                            )}
                        </div>

                        <div className="mt-4 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-5">
                            <div className="flex flex-wrap items-baseline gap-6">
                                <span
                                    className={`text-[clamp(3.2rem,7vw,5.2rem)] leading-none ${active.id === 'script' ? 'italic' : ''}`}
                                    style={{ fontFamily: active.cssFamily }}
                                >
                                    Aa Gg
                                </span>
                                <span
                                    className={`text-[clamp(1.2rem,2.4vw,1.65rem)] leading-snug text-(--color-ink-soft) ${active.id === 'script' ? 'italic' : ''}`}
                                    style={{ fontFamily: active.cssFamily }}
                                >
                                    {pangram}
                                </span>
                            </div>
                        </div>

                        <p className="mt-4 max-w-[65ch] text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {isEn ? active.summaryEn : active.summaryFr}
                        </p>

                        <div className="mt-5">
                            <p className="text-[0.75rem] font-semibold tracking-[0.12em] text-(--color-ink-muted) uppercase">
                                {isEn ? 'Sub-families to compare' : 'Sous-familles à comparer'}
                            </p>
                            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                                {active.subfamilies.map(sub => (
                                    <div
                                        key={sub.nameEn}
                                        className="rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-3.5"
                                    >
                                        <div className="flex items-baseline justify-between gap-2">
                                            <span className="text-ui-caption font-semibold text-(--color-ink)">
                                                {isEn ? sub.nameEn : sub.nameFr}
                                            </span>
                                            {onFace && sub.faceId && (
                                                <button
                                                    type="button"
                                                    onClick={() => onFace(sub.faceId!)}
                                                    className="text-[0.75rem] text-(--color-gloss) underline underline-offset-4"
                                                >
                                                    {isEn ? 'Select' : 'Choisir'}
                                                </button>
                                            )}
                                        </div>
                                        <p
                                            className={`mt-1.5 text-[1.45rem] leading-tight ${active.id === 'script' ? 'italic' : ''}`}
                                            style={{ fontFamily: sub.cssFamily }}
                                        >
                                            {isEn ? 'Quick brown fox 123' : 'Renard vif & 123'}
                                        </p>
                                        <p className="mt-1 text-[0.82rem] leading-snug text-(--color-ink-soft)">
                                            {isEn ? sub.sampleNoteEn : sub.sampleNoteFr}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-5">
                        <div>
                            <p className="text-[0.75rem] font-semibold tracking-[0.12em] text-(--color-gloss) uppercase">
                                {isEn ? 'How to spot it' : 'Comment la reconnaître'}
                            </p>
                            <ul className="mt-3 space-y-2 text-ui-meta leading-relaxed text-(--color-ink)">
                                {(isEn ? active.traitsEn : active.traitsFr).map(trait => (
                                    <li key={trait} className="flex gap-2">
                                        <span
                                            aria-hidden="true"
                                            className="mt-0.5 text-(--color-proof-text)"
                                        >
                                            ◆
                                        </span>
                                        <span>{trait}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="space-y-3 border-t border-(--color-rule) pt-4">
                            <div>
                                <p className="text-[0.72rem] font-semibold tracking-[0.12em] text-(--color-gloss) uppercase">
                                    {isEn ? 'Best used for' : 'Idéal pour'}
                                </p>
                                <p className="mt-1 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                    {isEn ? active.useEn : active.useFr}
                                </p>
                            </div>
                            <div>
                                <p className="text-[0.72rem] font-semibold tracking-[0.12em] text-(--color-proof-text) uppercase">
                                    {isEn ? 'Watch out for' : 'À éviter / vigilance'}
                                </p>
                                <p className="mt-1 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                    {isEn ? active.avoidEn : active.avoidFr}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
