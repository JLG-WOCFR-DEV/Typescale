import { moveSelection } from './move-selection';
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { downloadBlob } from '../lib/zip-store';

type RatioPreset = {
    id: string;
    value: number;
    nameFr: string;
    nameEn: string;
    categoryFr: string;
    categoryEn: string;
    whenFr: string;
    whenEn: string;
    watchFr: string;
    watchEn: string;
};

const RATIO_PRESETS: readonly RatioPreset[] = [
    {
        id: 'minor-second',
        value: 1.067,
        nameFr: 'Seconde mineure',
        nameEn: 'Minor Second',
        categoryFr: 'Très serré · UI dense',
        categoryEn: 'Very tight · Dense UI',
        whenFr: 'Idéal pour les interfaces ultra-denses (tableaux financiers, outils pro, écrans mobiles exigus) où la hiérarchie repose surtout sur la graisse et la couleur.',
        whenEn: 'Ideal for ultra-dense interfaces (dashboards, trading tools, compact mobile apps) where hierarchy relies on weight and color rather than huge size jumps.',
        watchFr:
            'Contraste très faible : compensez avec des graisses franches (600–700) et des espacements clairs.',
        watchEn:
            'Subtle size steps: pair with clear weight contrast (600–700) and generous whitespace.',
    },
    {
        id: 'major-second',
        value: 1.125,
        nameFr: 'Seconde majeure',
        nameEn: 'Major Second',
        categoryFr: 'Compact · Mobile & Apps',
        categoryEn: 'Compact · Mobile & Apps',
        whenFr: 'Parfait pour les applications web/mobiles et documentations : les titres restent maîtrisés sans casser les grilles étroites.',
        whenEn: 'Great for web/mobile apps and documentation: headings stay disciplined without overflowing narrow columns.',
        watchFr: 'Peut manquer d’impact sur une page vitrine ou sur grand écran desktop.',
        watchEn: 'Can feel understated on wide desktop marketing or editorial hero pages.',
    },
    {
        id: 'minor-third',
        value: 1.2,
        nameFr: 'Tierce mineure',
        nameEn: 'Minor Third',
        categoryFr: 'Polyvalent · Produit & SaaS',
        categoryEn: 'Versatile · Product & SaaS',
        whenFr: 'L’un des ratios les plus fiables pour les produits numériques, design systems et sites de contenu : hiérarchie lisible à chaque niveau.',
        whenEn: 'One of the most dependable ratios for digital products, design systems and content sites: distinct steps without giant display leaps.',
        watchFr:
            'Excellent compromis entre desktop et mobile sans devoir recalculer deux échelles.',
        watchEn:
            'Works cleanly across desktop and mobile without requiring drastically separate scales.',
    },
    {
        id: 'major-third',
        value: 1.25,
        nameFr: 'Tierce majeure',
        nameEn: 'Major Third',
        categoryFr: 'Équilibré · Web & Éditorial',
        categoryEn: 'Balanced · Web & Editorial',
        whenFr: 'Le grand classique du web moderne (blogs, guides, sites éditoriaux, SaaS) : H1 est ~3× plus grand que le corps de base à 5 paliers.',
        whenEn: 'The modern web sweet spot for blogs, editorial sites and SaaS marketing: strong rhythm with approachable heading sizes.',
        watchFr: 'Sur mobile (< 400 px), réduisez d’un palier le Display/H1 ou utilisez clamp().',
        watchEn:
            'On small mobile screens (< 400 px), step Display/H1 down one notch or use fluid clamp().',
    },
    {
        id: 'perfect-fourth',
        value: 1.333,
        nameFr: 'Quarte juste',
        nameEn: 'Perfect Fourth',
        categoryFr: 'Affirmé · Magazine & Vitrine',
        categoryEn: 'Expressive · Magazine & Brand',
        whenFr: 'Très apprécié en presse digitale et sites vitrines : l’écart entre corps et titre crée immédiatement un point d’entrée visuel fort.',
        whenEn: 'Popular for editorial magazines and brand storytelling: clear dramatic separation between headlines and body copy.',
        watchFr:
            'Les titres H1/Display dépassent vite 55–75 px : resserrez l’interlignage (~1.05) et l’approche (−0.03em).',
        watchEn:
            'H1/Display quickly climb past 55–75 px: tighten line-height (~1.05) and tracking (−0.03em).',
    },
    {
        id: 'augmented-fourth',
        value: 1.414,
        nameFr: 'Quarte augmentée (√2)',
        nameEn: 'Augmented Fourth (√2)',
        categoryFr: 'Harmonique · Format ISO/A4',
        categoryEn: 'Harmonic · ISO/A4 proportion',
        whenFr: 'Proportion exacte des feuilles A4/A5 (√2) : deux paliers doublent exactement la taille (×2). Très logique en édition imprimée et affiches.',
        whenEn: 'Exact proportion of ISO A4/A5 paper (√2): every two steps double the font size cleanly. Crisp for print systems and posters.',
        watchFr:
            'Réservez les paliers supérieurs (H1/Display) à des titres très courts (2 à 5 mots).',
        watchEn: 'Keep Display and H1 concise (2–5 words) to avoid awkward multi-line wrapping.',
    },
    {
        id: 'perfect-fifth',
        value: 1.5,
        nameFr: 'Quinte juste',
        nameEn: 'Perfect Fifth',
        categoryFr: 'Théâtral · Affiche & Hero',
        categoryEn: 'Dramatic · Posters & Heroes',
        whenFr: 'Contraste puissant inspiré de la typographie classique (échelle de Bringhurst) : parfait pour portfolios, galeries et pages d’impact.',
        whenEn: 'Bold classical contrast: ideal for portfolios, museum exhibitions and high-impact editorial openers.',
        watchFr:
            'Évitez d’empiler plus de 4 paliers sur la même page : sautez des niveaux plutôt que d’encombrer.',
        watchEn: 'Use 3–4 clear levels on screen rather than stacking every intermediate heading.',
    },
    {
        id: 'golden-ratio',
        value: 1.618,
        nameFr: 'Nombre d’or (φ)',
        nameEn: 'Golden Ratio (φ)',
        categoryFr: 'Monumental · Édition & Art',
        categoryEn: 'Monumental · Art & Print',
        whenFr: 'Sauts très spectaculaires entre titre monumental et texte courant : idéal pour les couvertures, affiches ou livres d’art.',
        whenEn: 'Monumental jumps between sculptural display titles and quiet body text—best for posters, covers and art books.',
        watchFr:
            'Trop extrême pour une interface applicative ; privilégiez 1.200–1.250 pour les UI.',
        watchEn: 'Too extreme for product UIs; drop to 1.200–1.250 for application interfaces.',
    },
];

type ScaleStepSpec = {
    id: string;
    token: string;
    roleFr: string;
    roleEn: string;
    power: number;
    lineHeight: number;
    trackingEm: number;
    weightMode: 'heading' | 'medium' | 'body' | 'caps';
    usageFr: string;
    usageEn: string;
};

const SCALE_STEPS: readonly ScaleStepSpec[] = [
    {
        id: 'display',
        token: '--text-display',
        roleFr: 'Display / Héro',
        roleEn: 'Display / Hero',
        power: 5,
        lineHeight: 1.04,
        trackingEm: -0.035,
        weightMode: 'heading',
        usageFr: 'Titre d’ouverture, couverture, affiche (2–5 mots)',
        usageEn: 'Hero opener, cover, poster (2–5 words)',
    },
    {
        id: 'h1',
        token: '--text-h1',
        roleFr: 'Titre H1',
        roleEn: 'Heading 1',
        power: 4,
        lineHeight: 1.08,
        trackingEm: -0.03,
        weightMode: 'heading',
        usageFr: 'Titre principal de page ou d’article',
        usageEn: 'Primary page or article title',
    },
    {
        id: 'h2',
        token: '--text-h2',
        roleFr: 'Titre H2',
        roleEn: 'Heading 2',
        power: 3,
        lineHeight: 1.15,
        trackingEm: -0.02,
        weightMode: 'heading',
        usageFr: 'Grandes sections et têtes de chapitre',
        usageEn: 'Major section and chapter headings',
    },
    {
        id: 'h3',
        token: '--text-h3',
        roleFr: 'Titre H3',
        roleEn: 'Heading 3',
        power: 2,
        lineHeight: 1.24,
        trackingEm: -0.012,
        weightMode: 'heading',
        usageFr: 'Sous-sections, cartes mises en avant',
        usageEn: 'Sub-sections and featured card titles',
    },
    {
        id: 'h4',
        token: '--text-h4',
        roleFr: 'Chapô / H4',
        roleEn: 'Subtitle / H4',
        power: 1,
        lineHeight: 1.35,
        trackingEm: -0.005,
        weightMode: 'medium',
        usageFr: 'Chapô éditorial, sous-titre, titre de carte',
        usageEn: 'Article deck, lead-in subtitle, card header',
    },
    {
        id: 'body',
        token: '--text-body',
        roleFr: 'Corps (Base)',
        roleEn: 'Body (Base)',
        power: 0,
        lineHeight: 1.55,
        trackingEm: 0,
        weightMode: 'body',
        usageFr: 'Paragraphes de lecture courante (45–75 caractères/ligne)',
        usageEn: 'Primary reading prose (45–75 characters per line)',
    },
    {
        id: 'small',
        token: '--text-sm',
        roleFr: 'Secondaire / Légende',
        roleEn: 'Caption / Secondary',
        power: -1,
        lineHeight: 1.45,
        trackingEm: 0.015,
        weightMode: 'body',
        usageFr: 'Légendes, notes de marge, métadonnées de tableau',
        usageEn: 'Captions, helper copy, footnotes and table metadata',
    },
    {
        id: 'overline',
        token: '--text-overline',
        roleFr: 'Surtitre / Overline',
        roleEn: 'Overline / Label',
        power: -1.5,
        lineHeight: 1.35,
        trackingEm: 0.12,
        weightMode: 'caps',
        usageFr: 'Étiquettes en capitales espacées, catégories, badges',
        usageEn: 'Tracked uppercase eyebrow labels, categories and badges',
    },
];

type StudioTab = 'scale' | 'table' | 'preview';

export function TypeScaleStudio({ face }: { face: Face }) {
    const panelId = useId();
    const { i18n } = useTranslation('rooms');
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const [basePx, setBasePx] = useState(16);
    const [ratioValue, setRatioValue] = useState(1.25);
    const [headingWeight, setHeadingWeight] = useState<400 | 600 | 700>(600);
    const [unit, setUnit] = useState<'both' | 'px' | 'rem'>('both');
    const [tab, setTab] = useState<StudioTab>('scale');
    const [sample, setSample] = useState('');
    const [copied, setCopied] = useState(false);
    const copyTimer = useRef<number | null>(null);

    useEffect(
        () => () => {
            if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
        },
        []
    );

    const activePreset =
        RATIO_PRESETS.find(preset => Math.abs(preset.value - ratioValue) < 0.004) ?? null;

    const previewText =
        sample.trim() ||
        (isEn
            ? 'The quick brown fox jumps over the lazy dog.'
            : 'Portez ce vieux whisky au juge blond qui fume.');

    const computedSteps = useMemo(() => {
        return SCALE_STEPS.map(step => {
            const rawPx = basePx * Math.pow(ratioValue, step.power);
            // Clamp tiny overlines to stay legible (>= 11px) and cap extreme display sizes cleanly.
            const px = Math.min(160, Math.max(11, Math.round(rawPx * 10) / 10));
            const rem = Math.round((px / 16) * 1000) / 1000;
            const weight =
                step.weightMode === 'heading'
                    ? headingWeight
                    : step.weightMode === 'medium'
                      ? Math.min(headingWeight, 500)
                      : step.weightMode === 'caps'
                        ? 600
                        : 400;
            return { ...step, px, rem, weight };
        });
    }, [basePx, headingWeight, ratioValue]);

    const cssOutput = useMemo(() => {
        const family = face.renderedFamily ?? face.name;
        const vars = computedSteps
            .map(
                step =>
                    `  ${step.token}: ${step.rem}rem; /* ${step.px}px · lh ${step.lineHeight} · ls ${step.trackingEm}em */`
            )
            .join('\n');
        const rules = computedSteps
            .map(step => {
                const upper = step.weightMode === 'caps' ? '\n  text-transform: uppercase;' : '';
                return `.type-${step.id} {\n  font-family: var(--font-display);\n  font-size: var(${step.token});\n  line-height: ${step.lineHeight};\n  letter-spacing: ${step.trackingEm}em;\n  font-weight: ${step.weight};${upper}\n}`;
            })
            .join('\n\n');
        return `/* Atelier Type Scale · base ${basePx}px · ratio ${ratioValue} */\n:root {\n  --font-display: ${JSON.stringify(family)}, system-ui, sans-serif;\n${vars}\n}\n\n${rules}\n`;
    }, [basePx, computedSteps, face.name, face.renderedFamily, ratioValue]);

    async function copyCss() {
        try {
            await navigator.clipboard.writeText(cssOutput);
            setCopied(true);
            if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
            copyTimer.current = window.setTimeout(() => {
                copyTimer.current = null;
                setCopied(false);
            }, 2000);
        } catch {
            /* clipboard unavailable */
        }
    }

    function exportCssFile() {
        downloadBlob(
            new Blob([cssOutput], { type: 'text/css' }),
            `atelier-typescale-${basePx}px-${String(ratioValue).replace('.', '_')}.css`
        );
    }

    const fmtSize = (px: number, rem: number) => {
        if (unit === 'px') return `${px.toFixed(1).replace(/\.0$/, '')} px`;
        if (unit === 'rem') return `${rem.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} rem`;
        return `${px.toFixed(1).replace(/\.0$/, '')} px · ${rem.toFixed(2)} rem`;
    };

    const stepMap = Object.fromEntries(computedSteps.map(s => [s.id, s]));

    return (
        <section
            aria-label={isEn ? 'Modular Type Scale Studio' : 'Générateur d’échelle typographique'}
            className="border-t border-(--color-rule) bg-(--color-paper-2) px-5 py-9 md:px-8"
        >
            <div className="mx-auto max-w-[92rem]">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-(--color-gloss) uppercase">
                            {isEn
                                ? 'Type Scale Studio · Typescale × Material × Baseline'
                                : 'Studio Type Scale · Typescale × Material × Baseline'}
                        </p>
                        <h2 className="mt-1 text-[clamp(1.45rem,2.5vw,2rem)] font-medium tracking-[-0.02em]">
                            {isEn
                                ? 'Build and understand a complete modular type scale'
                                : 'Construire et comprendre une échelle typographique complète'}
                        </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => void copyCss()}
                            className="studio-pill min-h-11 border border-(--color-ink) bg-(--color-surface) px-4 text-ui-caption font-semibold text-(--color-ink) hover:bg-(--color-ink) hover:text-(--color-paper)"
                        >
                            {copied
                                ? isEn
                                    ? 'CSS copied ✓'
                                    : 'CSS copié ✓'
                                : isEn
                                  ? 'Copy CSS variables'
                                  : 'Copier les variables CSS'}
                        </button>
                        <button
                            type="button"
                            onClick={exportCssFile}
                            className="studio-pill min-h-11 bg-(--color-ink) px-4 text-ui-caption font-semibold text-(--color-paper)"
                        >
                            {isEn ? 'Download .css' : 'Télécharger .css'}
                        </button>
                    </div>
                </div>

                {/* Controls panel */}
                <div className="studio-card mt-6 grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <label
                            htmlFor="ts-base-size"
                            className="flex min-h-5 items-center justify-between text-[0.78rem] font-semibold tracking-[0.1em] text-(--color-ink-soft) uppercase"
                        >
                            <span>{isEn ? 'Base size' : 'Corps de base'}</span>
                            <output className="tabular text-(--color-ink)">{basePx} px</output>
                        </label>
                        <input
                            id="ts-base-size"
                            type="range"
                            min={12}
                            max={24}
                            step={1}
                            value={basePx}
                            onChange={e => setBasePx(Number(e.target.value))}
                            className="mt-2 block h-11 w-full accent-(--color-ink)"
                        />
                        <div className="mt-2 flex gap-1">
                            {[14, 16, 18, 20].map(size => (
                                <button
                                    key={size}
                                    type="button"
                                    onClick={() => setBasePx(size)}
                                    className={`studio-pill h-8 flex-1 text-[0.78rem] font-medium tabular ${
                                        basePx === size
                                            ? 'bg-(--color-ink) text-(--color-paper)'
                                            : 'border border-(--color-rule) bg-(--color-paper) text-(--color-ink-soft)'
                                    }`}
                                >
                                    {size}px
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="ts-ratio-select"
                            className="flex min-h-5 items-center justify-between text-[0.78rem] font-semibold tracking-[0.1em] text-(--color-ink-soft) uppercase"
                        >
                            <span>{isEn ? 'Modular ratio' : 'Rapport d’échelle'}</span>
                            <span className="tabular text-(--color-gloss)">×{ratioValue}</span>
                        </label>
                        <select
                            id="ts-ratio-select"
                            value={activePreset ? String(activePreset.value) : 'custom'}
                            onChange={e => {
                                const val = Number(e.target.value);
                                if (Number.isFinite(val)) setRatioValue(val);
                            }}
                            className="mt-2 h-11 w-full rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) px-3 text-ui-meta"
                        >
                            {RATIO_PRESETS.map(preset => (
                                <option key={preset.id} value={preset.value}>
                                    {preset.value} — {isEn ? preset.nameEn : preset.nameFr}
                                </option>
                            ))}
                            {!activePreset && (
                                <option value="custom">
                                    {ratioValue} — {isEn ? 'Custom' : 'Personnalisé'}
                                </option>
                            )}
                        </select>
                        <input
                            type="range"
                            aria-label={isEn ? 'Fine-tune ratio' : 'Ajuster le ratio'}
                            min={1.05}
                            max={1.7}
                            step={0.005}
                            value={ratioValue}
                            onChange={e => setRatioValue(Number(e.target.value))}
                            className="mt-2 block h-8 w-full accent-(--color-ink)"
                        />
                    </div>

                    <div>
                        <p className="flex min-h-5 items-center text-[0.78rem] font-semibold tracking-[0.1em] text-(--color-ink-soft) uppercase">
                            {isEn ? 'Heading weight & units' : 'Graisse titres & unités'}
                        </p>
                        <div className="mt-2 flex gap-1">
                            {([400, 600, 700] as const).map(w => (
                                <button
                                    key={w}
                                    type="button"
                                    onClick={() => setHeadingWeight(w)}
                                    className={`studio-pill h-11 flex-1 text-[0.82rem] font-medium tabular ${
                                        headingWeight === w
                                            ? 'bg-(--color-ink) text-(--color-paper)'
                                            : 'border border-(--color-rule) bg-(--color-paper) text-(--color-ink-soft)'
                                    }`}
                                >
                                    {w}
                                </button>
                            ))}
                        </div>
                        <div className="mt-2 flex gap-1">
                            {(['both', 'px', 'rem'] as const).map(u => (
                                <button
                                    key={u}
                                    type="button"
                                    onClick={() => setUnit(u)}
                                    className={`studio-pill h-8 flex-1 text-[0.78rem] font-medium ${
                                        unit === u
                                            ? 'bg-(--color-gloss) text-(--color-paper)'
                                            : 'border border-(--color-rule) bg-(--color-paper) text-(--color-ink-soft)'
                                    }`}
                                >
                                    {u === 'both' ? 'px + rem' : u}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="ts-preview-text"
                            className="flex min-h-5 items-center text-[0.78rem] font-semibold tracking-[0.1em] text-(--color-ink-soft) uppercase"
                        >
                            {isEn ? 'Preview sentence' : 'Phrase d’aperçu'}
                        </label>
                        <input
                            id="ts-preview-text"
                            type="text"
                            value={sample}
                            maxLength={140}
                            onChange={e => setSample(e.target.value)}
                            placeholder={
                                isEn
                                    ? 'The quick brown fox jumps over the lazy dog.'
                                    : 'Portez ce vieux whisky au juge blond qui fume.'
                            }
                            className="mt-2 h-11 w-full rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) px-3 text-ui-meta"
                        />
                        <p className="mt-2 flex min-h-8 items-center text-[0.78rem] text-(--color-ink-muted)">
                            {isEn
                                ? `Active face: ${face.renderedFamily ?? face.name}`
                                : `Police active : ${face.renderedFamily ?? face.name}`}
                        </p>
                    </div>
                </div>

                {/* Pedagogical explanation banner */}
                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="studio-card p-5 lg:col-span-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="studio-badge text-(--color-gloss)">
                                {activePreset
                                    ? isEn
                                        ? activePreset.categoryEn
                                        : activePreset.categoryFr
                                    : isEn
                                      ? 'Custom ratio'
                                      : 'Rapport personnalisé'}
                            </span>
                            <h3 className="text-ui-heading font-semibold">
                                {activePreset
                                    ? `${isEn ? activePreset.nameEn : activePreset.nameFr} (×${activePreset.value})`
                                    : `×${ratioValue}`}
                            </h3>
                        </div>
                        <p className="mt-2.5 text-ui-body leading-relaxed text-(--color-ink-soft)">
                            {activePreset
                                ? isEn
                                    ? activePreset.whenEn
                                    : activePreset.whenFr
                                : isEn
                                  ? 'Each step multiplies the previous size by your custom ratio: base × rⁿ.'
                                  : 'Chaque palier multiplie le précédent par votre ratio personnalisé : base × rⁿ.'}
                        </p>
                        {activePreset && (
                            <p className="mt-2 text-ui-meta text-(--color-proof-text)">
                                <strong>{isEn ? 'Watch out: ' : 'Point d’attention : '}</strong>
                                {isEn ? activePreset.watchEn : activePreset.watchFr}
                            </p>
                        )}
                    </div>

                    <div className="studio-card p-5">
                        <p className="text-[0.75rem] font-semibold tracking-[0.12em] text-(--color-gloss) uppercase">
                            {isEn
                                ? '3 Rules of a Great Type Scale'
                                : '3 règles d’une bonne échelle'}
                        </p>
                        <ul className="mt-2.5 space-y-2 text-[0.86rem] leading-snug text-(--color-ink-soft)">
                            <li>
                                <strong className="text-(--color-ink)">1. </strong>
                                {isEn
                                    ? 'Formula: size = base × ratioⁿ gives visual harmony across every heading.'
                                    : 'Formule base × ratioⁿ : des paliers harmonieux plutôt que des tailles au hasard.'}
                            </li>
                            <li>
                                <strong className="text-(--color-ink)">2. </strong>
                                {isEn
                                    ? 'Larger text needs tighter line-height (1.05–1.15) and negative tracking (−0.03em).'
                                    : 'Plus le corps est grand, plus l’interlignage (1.05–1.15) et l’approche (−0.03em) se resserrent.'}
                            </li>
                            <li>
                                <strong className="text-(--color-ink)">3. </strong>
                                {isEn
                                    ? 'Small labels & overlines need positive tracking (+0.02 to +0.12em) to breathe.'
                                    : 'À l’inverse, les petits corps et surtitres en capitales s’ouvrent (+0.02 à +0.12em) pour respirer.'}
                            </li>
                        </ul>
                    </div>
                </div>

                {/* View switcher */}
                <div
                    role="tablist"
                    tabIndex={-1}
                    onKeyDown={moveSelection}
                    aria-label={isEn ? 'Type scale views' : 'Vues de l’échelle'}
                    className="mt-6 flex flex-wrap gap-1.5"
                >
                    {(
                        [
                            { id: 'scale', fr: 'Échelle visuelle (Typescale)', en: 'Visual Scale' },
                            {
                                id: 'table',
                                fr: 'Table de spécification (Material)',
                                en: 'Spec Table (Material)',
                            },
                            {
                                id: 'preview',
                                fr: 'Application sur page réelle',
                                en: 'Real Page Application',
                            },
                        ] as const
                    ).map(item => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            id={panelId + '-' + item.id}
                            aria-controls={panelId}
                            tabIndex={tab === item.id ? 0 : -1}
                            aria-selected={tab === item.id}
                            onClick={() => setTab(item.id)}
                            className={`studio-pill min-h-11 border px-4 text-ui-meta font-medium ${
                                tab === item.id
                                    ? 'border-(--color-ink) bg-(--color-ink) text-(--color-paper)'
                                    : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink-soft) hover:border-(--color-ink)'
                            }`}
                        >
                            {isEn ? item.en : item.fr}
                        </button>
                    ))}
                </div>

                <div
                    role="tabpanel"
                    id={panelId}
                    aria-labelledby={panelId + '-' + tab}
                    tabIndex={0}
                >
                    {/* Visual Scale tab */}
                    {tab === 'scale' && (
                        <div className="studio-card mt-4 divide-y divide-(--color-rule) overflow-hidden">
                            {computedSteps.map(step => (
                                <div
                                    key={step.id}
                                    className="grid grid-cols-1 gap-3 px-5 py-4 md:grid-cols-[15rem_minmax(0,1fr)] md:items-baseline"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-[0.78rem] font-semibold text-(--color-gloss)">
                                                {step.id.toUpperCase()}
                                            </span>
                                            <span className="text-ui-caption font-medium text-(--color-ink)">
                                                {isEn ? step.roleEn : step.roleFr}
                                            </span>
                                        </div>
                                        <p className="mt-1 tabular text-[0.8rem] text-(--color-ink-muted)">
                                            {fmtSize(step.px, step.rem)} · lh {step.lineHeight} · ls{' '}
                                            {step.trackingEm > 0 ? '+' : ''}
                                            {step.trackingEm}em
                                        </p>
                                    </div>
                                    <div
                                        className="min-w-0 overflow-x-auto"
                                        role="region"
                                        aria-label={isEn ? step.roleEn : step.roleFr}
                                        tabIndex={0}
                                    >
                                        <p
                                            className="m-0 whitespace-nowrap"
                                            style={{
                                                fontFamily: face.cssFamily,
                                                fontSize: `${step.px}px`,
                                                lineHeight: step.lineHeight,
                                                letterSpacing: `${step.trackingEm}em`,
                                                fontWeight: step.weight,
                                                textTransform:
                                                    step.weightMode === 'caps'
                                                        ? 'uppercase'
                                                        : undefined,
                                            }}
                                        >
                                            {previewText}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Material-style Specification Table tab */}
                    {tab === 'table' && (
                        <div
                            className="studio-card mt-4 overflow-x-auto"
                            role="region"
                            aria-label={
                                isEn ? 'Type scale specification table' : 'Table de spécification'
                            }
                            tabIndex={0}
                        >
                            <table className="w-full min-w-[700px] border-collapse text-left text-ui-meta">
                                <thead>
                                    <tr className="border-b border-(--color-rule) bg-(--color-paper) text-[0.75rem] tracking-[0.1em] text-(--color-ink-muted) uppercase">
                                        <th className="px-4 py-3">{isEn ? 'Role' : 'Rôle'}</th>
                                        <th className="px-4 py-3">CSS Token</th>
                                        <th className="px-4 py-3">{isEn ? 'Size' : 'Taille'}</th>
                                        <th className="px-4 py-3">Line-height</th>
                                        <th className="px-4 py-3">Tracking</th>
                                        <th className="px-4 py-3">{isEn ? 'Weight' : 'Graisse'}</th>
                                        <th className="px-4 py-3">
                                            {isEn ? 'Usage' : 'Usage typique'}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-(--color-rule)">
                                    {computedSteps.map(step => (
                                        <tr key={step.id} className="hover:bg-(--color-paper)">
                                            <td className="px-4 py-3 font-medium text-(--color-ink)">
                                                {isEn ? step.roleEn : step.roleFr}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[0.82rem] text-(--color-gloss)">
                                                {step.token}
                                            </td>
                                            <td className="px-4 py-3 tabular">
                                                {step.px}px / {step.rem}rem
                                            </td>
                                            <td className="px-4 py-3 tabular">{step.lineHeight}</td>
                                            <td className="px-4 py-3 tabular">
                                                {step.trackingEm > 0 ? '+' : ''}
                                                {step.trackingEm}em
                                            </td>
                                            <td className="px-4 py-3 tabular">{step.weight}</td>
                                            <td className="px-4 py-3 text-(--color-ink-soft)">
                                                {isEn ? step.usageEn : step.usageFr}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Live realistic application preview tab */}
                    {tab === 'preview' && (
                        <div className="studio-card mt-4 grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
                            <article style={{ fontFamily: face.cssFamily }}>
                                <p
                                    className="m-0 text-(--color-proof-text)"
                                    style={{
                                        fontSize: `${stepMap.overline.px}px`,
                                        lineHeight: stepMap.overline.lineHeight,
                                        letterSpacing: `${stepMap.overline.trackingEm}em`,
                                        fontWeight: stepMap.overline.weight,
                                        textTransform: 'uppercase',
                                    }}
                                >
                                    {isEn
                                        ? 'Editorial Specimen · Ratio ×'
                                        : 'Spécimen éditorial · Ratio ×'}
                                    {ratioValue}
                                </p>
                                <h3
                                    className="m-0 mt-3 max-w-[18ch]"
                                    style={{
                                        fontSize: `${Math.min(stepMap.h1.px, 76)}px`,
                                        lineHeight: stepMap.h1.lineHeight,
                                        letterSpacing: `${stepMap.h1.trackingEm}em`,
                                        fontWeight: stepMap.h1.weight,
                                    }}
                                >
                                    {isEn
                                        ? 'Hierarchy turns text into architecture'
                                        : 'La hiérarchie transforme un texte en architecture'}
                                </h3>
                                <p
                                    className="m-0 mt-4 max-w-[46ch] text-(--color-ink-soft)"
                                    style={{
                                        fontSize: `${stepMap.h4.px}px`,
                                        lineHeight: stepMap.h4.lineHeight,
                                        letterSpacing: `${stepMap.h4.trackingEm}em`,
                                        fontWeight: stepMap.h4.weight,
                                    }}
                                >
                                    {previewText}
                                </p>
                                <p
                                    className="m-0 mt-5 max-w-[60ch]"
                                    style={{
                                        fontSize: `${stepMap.body.px}px`,
                                        lineHeight: stepMap.body.lineHeight,
                                        letterSpacing: `${stepMap.body.trackingEm}em`,
                                        fontWeight: stepMap.body.weight,
                                    }}
                                >
                                    {isEn
                                        ? 'When every heading size derives from one consistent ratio, readers immediately recognize what introduces a page, what starts a section, and where continuous reading begins—without fighting competing sizes.'
                                        : 'Lorsque chaque niveau de titre découle d’un même rapport modulaire, le lecteur identifie instantanément ce qui ouvre la page, ce qui découpe une section et où commence la lecture courante, sans jamais hésiter.'}
                                </p>
                            </article>

                            <aside
                                className="flex flex-col justify-between gap-4 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-5"
                                style={{ fontFamily: face.cssFamily }}
                            >
                                <div>
                                    <p
                                        className="m-0 text-(--color-gloss)"
                                        style={{
                                            fontSize: `${stepMap.overline.px}px`,
                                            letterSpacing: `${stepMap.overline.trackingEm}em`,
                                            fontWeight: stepMap.overline.weight,
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        {isEn ? 'Scale card' : 'Carte d’interface'}
                                    </p>
                                    <h4
                                        className="m-0 mt-2"
                                        style={{
                                            fontSize: `${stepMap.h3.px}px`,
                                            lineHeight: stepMap.h3.lineHeight,
                                            letterSpacing: `${stepMap.h3.trackingEm}em`,
                                            fontWeight: stepMap.h3.weight,
                                        }}
                                    >
                                        {isEn ? 'Modular rhythm' : 'Rythme modulaire'}
                                    </h4>
                                    <p
                                        className="m-0 mt-2 text-(--color-ink-soft)"
                                        style={{
                                            fontSize: `${stepMap.body.px}px`,
                                            lineHeight: stepMap.body.lineHeight,
                                        }}
                                    >
                                        {isEn
                                            ? 'Adjust the base size and ratio above to test how this card breathes alongside the main article.'
                                            : 'Faites varier le corps de base et le ratio ci-dessus pour observer comment cette carte respire face à l’article.'}
                                    </p>
                                </div>
                                <p
                                    className="m-0 border-t border-(--color-rule) pt-3 text-(--color-ink-muted)"
                                    style={{
                                        fontSize: `${stepMap.small.px}px`,
                                        lineHeight: stepMap.small.lineHeight,
                                        letterSpacing: `${stepMap.small.trackingEm}em`,
                                    }}
                                >
                                    {isEn
                                        ? `Base ${basePx}px · H1 ${stepMap.h1.px}px · Body ${stepMap.body.px}px · Caption ${stepMap.small.px}px`
                                        : `Base ${basePx}px · H1 ${stepMap.h1.px}px · Corps ${stepMap.body.px}px · Légende ${stepMap.small.px}px`}
                                </p>
                            </aside>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
