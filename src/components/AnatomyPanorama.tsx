import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AnatomyTermId } from '../data/anatomy';
import { useFaceOutline } from '../lib/font-outline';

type PanoramaFaceId = 'garamond' | 'baskerville' | 'didot' | 'helvetica';

type CalloutSpec = {
    id: string;
    num: number;
    glyphIndex: number;
    /** Normalized position within glyph bbox (0..1) */
    rx: number;
    ry: number;
    /** Whether the label pin sits above or below the word */
    side: 'top' | 'bottom';
    /** Vertical lane offset (0 or 1) to prevent overlaps */
    lane: 0 | 1;
    termId?: AnatomyTermId;
    titleFr: string;
    titleEn: string;
    descFr: string;
    descEn: string;
    tipFr: string;
    tipEn: string;
};

const WORD = 'Typographie';

const PANORAMA_FACES: readonly { id: PanoramaFaceId; label: string }[] = [
    { id: 'garamond', label: 'EB Garamond (Serif)' },
    { id: 'baskerville', label: 'Libre Baskerville (Réale)' },
    { id: 'didot', label: 'Bodoni Moda (Didone)' },
    { id: 'helvetica', label: 'Inter (Sans-Serif)' },
];

const CALLOUTS: readonly CalloutSpec[] = [
    {
        id: 'capheight',
        num: 1,
        glyphIndex: 0, // T
        rx: 0.22,
        ry: 0.98,
        side: 'top',
        lane: 0,
        termId: 'capheight',
        titleFr: 'Hauteur de capitale',
        titleEn: 'Cap height',
        descFr: 'Ligne supérieure des capitales plates (H, T, E). Elle est souvent légèrement inférieure à la ligne des hampes (h, d, l).',
        descEn: 'Top alignment line of flat capitals (H, T, E), often slightly lower than lowercase ascenders.',
        tipFr: 'Un écart net entre hauteur de capitale et hampes évite que les majuscules ne paraissent trop lourdes dans un paragraphe.',
        tipEn: 'Keeping cap height slightly below ascenders prevents capital letters from visually overpowering lowercase text.',
    },
    {
        id: 'serif',
        num: 2,
        glyphIndex: 0, // T
        rx: 0.5,
        ry: 0.04,
        side: 'bottom',
        lane: 0,
        termId: 'serif',
        titleFr: 'Empattement & congé',
        titleEn: 'Serif & bracket',
        descFr: 'Petit prolongement terminal au pied du fût, relié au trait par une courbe douce appelée congé (bracket). Absent sur les linéales.',
        descEn: 'Finishing foot stroke at the end of a stem, joined by a curved bracket in Old Style faces. Absent in sans-serifs.',
        tipFr: 'Comparez EB Garamond (congé doux), Bodoni (filet fin) et Inter (aucun empattement) ci-dessus.',
        tipEn: 'Switch between EB Garamond (bracketed), Bodoni (hairline) and Inter (none) above to compare.',
    },
    {
        id: 'descender',
        num: 3,
        glyphIndex: 1, // y
        rx: 0.35,
        ry: 0.08,
        side: 'bottom',
        lane: 1,
        termId: 'descender',
        titleFr: 'Jambage (descendante)',
        titleEn: 'Descender',
        descFr: 'Partie d’une minuscule qui plonge sous la ligne de base (p, q, y, g, j).',
        descEn: 'Portion of a lowercase letter that drops below the baseline (p, q, y, g, j).',
        tipFr: 'Des jambages longs demandent un interlignage plus généreux pour ne pas heurter les hampes de la ligne suivante.',
        tipEn: 'Long descenders require generous line-height so they never collide with ascenders on the line below.',
    },
    {
        id: 'stem',
        num: 4,
        glyphIndex: 2, // p
        rx: 0.22,
        ry: 0.68,
        side: 'top',
        lane: 1,
        termId: 'stem',
        titleFr: 'Aste / Fût',
        titleEn: 'Stem',
        descFr: 'Trait vertical ou diagonal principal qui porte toute la structure et la graisse de la lettre.',
        descEn: 'Primary vertical or diagonal structural stroke carrying the weight of the letterform.',
        tipFr: 'En dessin de fonte, l’épaisseur du fût du n et du H sert d’étalon pour tout l’alphabet.',
        tipEn: 'In type design, stem width on n and H acts as the master thickness benchmark for the entire font.',
    },
    {
        id: 'bowl',
        num: 5,
        glyphIndex: 2, // p
        rx: 0.85,
        ry: 0.65,
        side: 'top',
        lane: 0,
        termId: 'bowl',
        titleFr: 'Panse',
        titleEn: 'Bowl',
        descFr: 'Trait courbe fermé qui enveloppe une contreforme dans p, b, d, o, B ou g.',
        descEn: 'Fully enclosed curved stroke surrounding a counter in p, b, d, o, B or g.',
        tipFr: 'Une panse légèrement plus épaisse que le fût au point le plus large compense l’illusion d’amincissement des courbes.',
        tipEn: 'Curves are drawn slightly thicker than straight stems at their widest point to look optically equal.',
    },
    {
        id: 'counter',
        num: 6,
        glyphIndex: 3, // o
        rx: 0.5,
        ry: 0.5,
        side: 'bottom',
        lane: 0,
        termId: 'counter',
        titleFr: 'Contrepoinçon (contreforme)',
        titleEn: 'Counter',
        descFr: 'Espace blanc intérieur, fermé (o, p, d) ou ouvert (c, e, n). C’est lui qui fait respirer le mot.',
        descEn: 'Interior negative space, closed (o, p, d) or open (c, e, n). Counters drive legibility.',
        tipFr: 'Les contreformes ouvertes et spacieuses résistent beaucoup mieux aux petits corps et aux écrans.',
        tipEn: 'Generous, open counters stay crisp and legible at small sizes and low resolutions.',
    },
    {
        id: 'overshoot',
        num: 7,
        glyphIndex: 3, // o
        rx: 0.5,
        ry: 0.99,
        side: 'top',
        lane: 1,
        termId: 'xheight',
        titleFr: 'Dépassement optique',
        titleEn: 'Overshoot',
        descFr: 'Les formes rondes (o, e, c) et pointues (A, V) dépassent légèrement la ligne de base et la hauteur d’x (1–3 %) pour paraître alignées.',
        descEn: 'Round (o, e, c) and pointed (A, V) forms extend slightly past the baseline and x-height (1–3%) to appear optically aligned.',
        tipFr: 'Sans dépassement optique, un o exactement calé sur la hauteur du x paraîtrait visuellement plus petit !',
        tipEn: 'Without overshoot, a mathematically aligned o would look noticeably smaller than a flat x.',
    },
    {
        id: 'ear',
        num: 8,
        glyphIndex: 4, // g
        rx: 0.88,
        ry: 0.92,
        side: 'top',
        lane: 0,
        termId: 'ear',
        titleFr: 'Oreille',
        titleEn: 'Ear',
        descFr: 'Petit appendice en haut à droite de la panse du g à deux étages (présent sur la plupart des serifs).',
        descEn: 'Small decorative stroke projecting from the top-right bowl of a double-storey g.',
        tipFr: 'Passez sur Inter ci-dessus : son g à un étage n’a ni oreille ni boucle fermée.',
        tipEn: 'Switch to Inter above: its single-storey g drops both the ear and the lower loop.',
    },
    {
        id: 'loop',
        num: 9,
        glyphIndex: 4, // g
        rx: 0.5,
        ry: 0.16,
        side: 'bottom',
        lane: 1,
        termId: 'loop',
        titleFr: 'Boucle & liaison',
        titleEn: 'Loop & link',
        descFr: 'Lobe inférieur du g à deux étages, rattaché à la panse supérieure par un fin trait de liaison (link).',
        descEn: 'Lower bowl of a double-storey g, joined to the upper bowl by a short connecting stroke called the link.',
        tipFr: 'C’est l’un des signes les plus personnels d’une police : chaque dessinateur y imprime sa signature.',
        tipEn: 'The double-storey g is a typeface’s fingerprint—no two designers balance its loop and link the same way.',
    },
    {
        id: 'terminal',
        num: 10,
        glyphIndex: 5, // r
        rx: 0.85,
        ry: 0.86,
        side: 'top',
        lane: 1,
        termId: 'terminal',
        titleFr: 'Terminaison',
        titleEn: 'Terminal',
        descFr: 'Extrémité libre d’un trait sans empattement : en goutte (Garamond), en boule (Bodoni) ou coupée net (Inter).',
        descEn: 'End of a stroke without a serif: teardrop (Garamond), ball (Bodoni) or sheared straight (Inter).',
        tipFr: 'La forme des terminaisons donne immédiatement le ton : organique, géométrique ou mécanique.',
        tipEn: 'Terminals immediately set a typeface’s personality—calligraphic, sculptural or technical.',
    },
    {
        id: 'aperture',
        num: 11,
        glyphIndex: 6, // a
        rx: 0.25,
        ry: 0.62,
        side: 'bottom',
        lane: 0,
        termId: 'aperture',
        titleFr: 'Ouverture',
        titleEn: 'Aperture',
        descFr: 'Espace d’entrée entre une contreforme ouverte et l’extérieur (dans a, c, e, s).',
        descEn: 'Opening between an open counter and the outside space (in a, c, e, s).',
        tipFr: 'Des ouvertures larges (polices humanistes) évitent de confondre c, e et o à petite taille.',
        tipEn: 'Wide apertures (humanist faces) prevent c, e and o from blurring into each other at small sizes.',
    },
    {
        id: 'ascender',
        num: 12,
        glyphIndex: 8, // h
        rx: 0.2,
        ry: 0.92,
        side: 'top',
        lane: 0,
        termId: 'ascender',
        titleFr: 'Hampe (ascendante)',
        titleEn: 'Ascender',
        descFr: 'Partie d’une minuscule qui s’élève au-dessus de la hauteur d’x (b, d, f, h, k, l).',
        descEn: 'Vertical stroke of a lowercase letter rising above the x-height (b, d, f, h, k, l).',
        tipFr: 'Les hampes créent la silhouette supérieure des mots (bouma), essentielle à la reconnaissance rapide.',
        tipEn: 'Ascenders sculpt the upper word silhouette, helping readers recognize whole words at a glance.',
    },
    {
        id: 'shoulder',
        num: 13,
        glyphIndex: 8, // h
        rx: 0.68,
        ry: 0.56,
        side: 'bottom',
        lane: 1,
        termId: 'shoulder',
        titleFr: 'Épaule',
        titleEn: 'Shoulder',
        descFr: 'Arche courbe qui naît d’un fût et redescend former le second montant dans h, m et n.',
        descEn: 'Curved arch springing from a stem in h, m and n.',
        tipFr: 'La hauteur de jonction de l’épaule révèle l’époque : basse et tendue en Garalde, plus haute en Néo-grotesque.',
        tipEn: 'Where the shoulder joins the stem signals the style: deep in Old Style serifs, higher in neo-grotesques.',
    },
    {
        id: 'tittle',
        num: 14,
        glyphIndex: 9, // i
        rx: 0.5,
        ry: 0.94,
        side: 'top',
        lane: 1,
        titleFr: 'Point (tittle)',
        titleEn: 'Tittle',
        descFr: 'Petit point diacritique au-dessus du i et du j. Rond, carré ou en losange selon l’esprit de la fonte.',
        descEn: 'Small dot above lowercase i and j—circular, square or diamond-shaped depending on the typeface.',
        tipFr: 'Regardez le point du i : souvent, sa forme reprend celle du point final et des terminaisons en boule.',
        tipEn: 'The tittle usually mirrors the shape of the full stop and ball terminals across the family.',
    },
    {
        id: 'crossbar',
        num: 15,
        glyphIndex: 10, // e
        rx: 0.55,
        ry: 0.55,
        side: 'bottom',
        lane: 0,
        termId: 'crossbar',
        titleFr: 'Barre transversale',
        titleEn: 'Crossbar',
        descFr: 'Trait horizontal qui relie deux côtés d’une lettre (H, A) ou ferme l’œil du e.',
        descEn: 'Horizontal stroke connecting two sides (H, A) or enclosing the eye of lowercase e.',
        tipFr: 'Dans le e, une barre haute agrandit l’ouverture inférieure et renforce la lisibilité sur écran.',
        tipEn: 'A higher crossbar on e opens the lower aperture and improves legibility on digital displays.',
    },
];

export function AnatomyPanorama({
    onSelectTerm,
}: {
    onSelectTerm?: (term: AnatomyTermId) => void;
}) {
    const { i18n } = useTranslation('rooms');
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const [faceId, setFaceId] = useState<PanoramaFaceId>('garamond');
    const [selectedId, setSelectedId] = useState<string>(CALLOUTS[0].id);
    const [quizMode, setQuizMode] = useState(false);
    const [quizIndex, setQuizIndex] = useState(0);
    const [quizPicked, setQuizPicked] = useState<string | null>(null);
    const [quizScore, setQuizScore] = useState(0);

    const outline = useFaceOutline(`bundled:${faceId}`);
    const loaded = outline.status === 'ready' ? outline.face : null;

    const layout = useMemo(() => {
        if (!loaded) return null;
        return loaded.layout(WORD, { kern: true });
    }, [loaded]);

    const quizQuestions = useMemo(() => {
        const picks = [1, 3, 4, 5, 7, 11, 12, 14]; // serif, stem, bowl, counter, ear, ascender, shoulder, crossbar
        return picks.map(idx => {
            const target = CALLOUTS[idx];
            const distractors = CALLOUTS.filter(c => c.id !== target.id)
                .slice((idx * 3) % 8, ((idx * 3) % 8) + 3)
                .map(c => c.id);
            const options = [target.id, ...distractors].sort((a, b) => a.localeCompare(b));
            return { target, options };
        });
    }, []);

    const activeQuiz = quizQuestions[quizIndex % quizQuestions.length];
    const activeCallout = quizMode
        ? activeQuiz.target
        : (CALLOUTS.find(c => c.id === selectedId) ?? CALLOUTS[0]);

    const metrics = loaded?.metrics;
    const upm = metrics?.unitsPerEm ?? 1000;
    const ascent = metrics?.ascent ?? 800;
    const descent = metrics?.descent ?? -220;
    const capHeight = metrics?.capHeight ?? 700;
    const xHeight = metrics?.xHeight ?? 460;

    const wordWidth = layout?.width ?? 4500;
    const padX = upm * 0.45;
    const topBand = ascent + upm * 0.72;
    const bottomBand = descent - upm * 0.72;
    const viewW = wordWidth + padX * 2 + upm * 0.9;
    const viewH = topBand - bottomBand;

    const toSvgY = (fontY: number) => topBand - fontY;

    const pinData = useMemo(() => {
        if (!layout) return [];
        const yPos = (fontY: number) => topBand - fontY;
        return CALLOUTS.map(spec => {
            const g = layout.glyphs[spec.glyphIndex];
            if (!g || !g.outline) return null;
            const { minX, maxX, minY, maxY } = g.outline.bbox;
            const ax = padX + g.x + g.xOffset + minX + (maxX - minX) * spec.rx;
            const ayFont = minY + (maxY - minY) * spec.ry;
            const ay = yPos(ayFont);
            const pinY =
                spec.side === 'top'
                    ? yPos(ascent + upm * (spec.lane === 0 ? 0.28 : 0.56))
                    : yPos(descent - upm * (spec.lane === 0 ? 0.28 : 0.56));
            return { spec, ax, ay, pinY };
        }).filter((item): item is NonNullable<typeof item> => item !== null);
    }, [ascent, descent, layout, padX, topBand, upm]);

    function handleQuizAnswer(id: string) {
        if (quizPicked) return;
        setQuizPicked(id);
        if (id === activeQuiz.target.id) setQuizScore(s => s + 1);
    }

    function nextQuiz() {
        setQuizPicked(null);
        setQuizIndex(i => (i + 1) % quizQuestions.length);
    }

    return (
        <section
            aria-label={
                isEn ? 'Interactive word anatomy panorama' : 'Panorama anatomique interactif'
            }
            className="border-b border-(--color-rule) bg-(--color-paper-2) px-4 py-7 sm:px-8"
        >
            <div className="mx-auto max-w-[92rem]">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-(--color-gloss) uppercase">
                            {isEn
                                ? 'Visual Panorama · 15 landmarks in context'
                                : 'Panorama visuel · 15 repères en contexte'}
                        </p>
                        <h2 className="mt-1 text-[clamp(1.35rem,2.4vw,1.85rem)] font-medium tracking-[-0.02em]">
                            {isEn
                                ? 'Anatomy of a word at a glance'
                                : 'L’anatomie d’un mot d’un seul coup d’œil'}
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div
                            role="group"
                            aria-label={isEn ? 'Diagram font' : 'Police du schéma'}
                            className="flex flex-wrap gap-1 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-surface) p-1"
                        >
                            {PANORAMA_FACES.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-pressed={faceId === item.id}
                                    onClick={() => setFaceId(item.id)}
                                    className={`studio-pill min-h-9 px-2.5 text-[0.8rem] font-medium ${
                                        faceId === item.id
                                            ? 'bg-(--color-ink) text-(--color-paper)'
                                            : 'text-(--color-ink-soft) hover:text-(--color-ink)'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            aria-pressed={quizMode}
                            onClick={() => {
                                setQuizMode(m => !m);
                                setQuizIndex(0);
                                setQuizPicked(null);
                                setQuizScore(0);
                            }}
                            className={`studio-pill min-h-11 border px-3.5 text-ui-caption font-semibold ${
                                quizMode
                                    ? 'border-(--color-proof) bg-(--color-proof) text-(--color-paper)'
                                    : 'border-(--color-ink) bg-(--color-surface) text-(--color-ink) hover:bg-(--color-ink) hover:text-(--color-paper)'
                            }`}
                        >
                            {quizMode
                                ? isEn
                                    ? 'Exit quiz'
                                    : 'Quitter le quiz'
                                : isEn
                                  ? 'Anatomy Quiz'
                                  : 'Quiz anatomie'}
                        </button>
                    </div>
                </div>

                <div className="studio-card mt-5 overflow-hidden p-4 sm:p-6">
                    {loaded && layout ? (
                        <div className="overflow-x-auto">
                            <svg
                                viewBox={`0 0 ${viewW} ${viewH}`}
                                className="mx-auto block h-auto max-h-[340px] min-w-[640px] w-full"
                                role="img"
                                aria-label={
                                    isEn
                                        ? 'Annotated anatomy diagram of the word Typographie'
                                        : 'Schéma anatomique annoté du mot Typographie'
                                }
                            >
                                {/* Metric zone bands */}
                                <rect
                                    x={padX * 0.4}
                                    y={toSvgY(xHeight)}
                                    width={wordWidth + padX * 1.1}
                                    height={xHeight}
                                    fill="var(--color-gloss)"
                                    fillOpacity={0.07}
                                />
                                <rect
                                    x={padX * 0.4}
                                    y={toSvgY(ascent)}
                                    width={wordWidth + padX * 1.1}
                                    height={Math.max(0, ascent - xHeight)}
                                    fill="var(--color-ink)"
                                    fillOpacity={0.025}
                                />
                                <rect
                                    x={padX * 0.4}
                                    y={toSvgY(0)}
                                    width={wordWidth + padX * 1.1}
                                    height={Math.abs(descent)}
                                    fill="var(--color-proof)"
                                    fillOpacity={0.04}
                                />

                                {/* Metric guide lines */}
                                {[
                                    {
                                        y: ascent,
                                        label: isEn ? 'Ascender' : 'Hampes',
                                        dash: '16 12',
                                        color: 'var(--color-ink-muted)',
                                        opacity: 0.45,
                                    },
                                    {
                                        y: capHeight,
                                        label: isEn ? 'Cap height' : 'Capitales',
                                        dash: '8 8',
                                        color: 'var(--color-ink-soft)',
                                        opacity: 0.55,
                                    },
                                    {
                                        y: xHeight,
                                        label: isEn ? 'x-height' : 'Hauteur d’x',
                                        dash: undefined,
                                        color: 'var(--color-gloss)',
                                        opacity: 0.65,
                                    },
                                    {
                                        y: 0,
                                        label: isEn ? 'Baseline' : 'Ligne de base',
                                        dash: undefined,
                                        color: 'var(--color-ink)',
                                        opacity: 0.7,
                                    },
                                    {
                                        y: descent,
                                        label: isEn ? 'Descender' : 'Jambages',
                                        dash: '16 12',
                                        color: 'var(--color-proof)',
                                        opacity: 0.55,
                                    },
                                ].map(line => {
                                    const sy = toSvgY(line.y);
                                    return (
                                        <g key={line.label}>
                                            <line
                                                x1={padX * 0.4}
                                                x2={padX + wordWidth + padX * 0.5}
                                                y1={sy}
                                                y2={sy}
                                                stroke={line.color}
                                                strokeWidth={line.y === 0 ? 7 : 5}
                                                strokeDasharray={line.dash}
                                                opacity={line.opacity}
                                            />
                                            <text
                                                x={padX + wordWidth + padX * 0.62}
                                                y={sy}
                                                dominantBaseline="middle"
                                                fontSize={upm * 0.082}
                                                fontFamily="IBM Plex Sans, sans-serif"
                                                fontWeight={500}
                                                fill={line.color}
                                            >
                                                {line.label}
                                            </text>
                                        </g>
                                    );
                                })}

                                {/* Real OpenType glyph outlines */}
                                <g transform={`translate(${padX}, ${toSvgY(0)}) scale(1, -1)`}>
                                    {layout.glyphs.map((g, index) => {
                                        if (!g.outline) return null;
                                        const isFocusedGlyph = activeCallout.glyphIndex === index;
                                        return (
                                            <path
                                                key={`${g.char}-${index}`}
                                                d={g.outline.d}
                                                transform={`translate(${g.x + g.xOffset}, 0)`}
                                                fill="var(--color-ink)"
                                                fillOpacity={isFocusedGlyph ? 0.96 : 0.65}
                                            />
                                        );
                                    })}
                                </g>

                                {/* Interactive callout pins */}
                                {pinData.map(({ spec, ax, ay, pinY }) => {
                                    const isSelected = activeCallout.id === spec.id;
                                    if (quizMode && !isSelected) return null;
                                    const r = upm * (isSelected ? 0.115 : 0.09);
                                    return (
                                        <g
                                            key={spec.id}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`${spec.num}. ${isEn ? spec.titleEn : spec.titleFr}`}
                                            className="cursor-pointer"
                                            onClick={() => {
                                                if (!quizMode) setSelectedId(spec.id);
                                            }}
                                            onMouseEnter={() => {
                                                if (!quizMode) setSelectedId(spec.id);
                                            }}
                                            onKeyDown={event => {
                                                if (
                                                    !quizMode &&
                                                    (event.key === 'Enter' || event.key === ' ')
                                                ) {
                                                    event.preventDefault();
                                                    setSelectedId(spec.id);
                                                }
                                            }}
                                        >
                                            <line
                                                x1={ax}
                                                y1={ay}
                                                x2={ax}
                                                y2={pinY}
                                                stroke={
                                                    isSelected
                                                        ? 'var(--color-proof)'
                                                        : 'var(--color-ink-muted)'
                                                }
                                                strokeWidth={isSelected ? 10 : 5}
                                                strokeDasharray={isSelected ? undefined : '10 10'}
                                            />
                                            <circle
                                                cx={ax}
                                                cy={ay}
                                                r={isSelected ? upm * 0.065 : upm * 0.036}
                                                fill="var(--color-proof)"
                                                fillOpacity={isSelected ? 0.95 : 0.55}
                                                stroke="var(--color-surface)"
                                                strokeWidth={8}
                                            />
                                            <circle
                                                cx={ax}
                                                cy={pinY}
                                                r={r}
                                                fill={
                                                    isSelected
                                                        ? 'var(--color-proof)'
                                                        : 'var(--color-surface)'
                                                }
                                                stroke={
                                                    isSelected
                                                        ? 'var(--color-proof)'
                                                        : 'var(--color-ink)'
                                                }
                                                strokeWidth={8}
                                            />
                                            <text
                                                x={ax}
                                                y={pinY + upm * 0.008}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                                fontSize={upm * 0.09}
                                                fontWeight={700}
                                                fontFamily="IBM Plex Sans, sans-serif"
                                                fill={
                                                    isSelected
                                                        ? 'var(--color-paper)'
                                                        : 'var(--color-ink)'
                                                }
                                            >
                                                {quizMode ? '?' : spec.num}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>
                    ) : (
                        <p className="py-12 text-center text-ui-meta text-(--color-ink-muted)">
                            {isEn ? 'Loading OpenType diagram…' : 'Chargement du schéma OpenType…'}
                        </p>
                    )}

                    {/* Callout detail card OR Quiz panel */}
                    {quizMode ? (
                        <div className="mt-5 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-ui-meta font-semibold text-(--color-ink)">
                                    {isEn
                                        ? `Question ${quizIndex + 1} / ${quizQuestions.length} · Which anatomical part is highlighted?`
                                        : `Question ${quizIndex + 1} / ${quizQuestions.length} · Quelle partie anatomique est pointée ?`}
                                </p>
                                <span className="studio-badge tabular text-(--color-gloss)">
                                    {isEn ? 'Score' : 'Score'} : {quizScore} /{' '}
                                    {quizQuestions.length}
                                </span>
                            </div>
                            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                                {activeQuiz.options.map(optId => {
                                    const opt = CALLOUTS.find(c => c.id === optId)!;
                                    const isCorrect = opt.id === activeQuiz.target.id;
                                    const isChosen = quizPicked === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            disabled={quizPicked !== null}
                                            onClick={() => handleQuizAnswer(opt.id)}
                                            className={`studio-pill min-h-11 border px-3.5 py-2 text-left text-ui-meta font-medium ${
                                                quizPicked && isCorrect
                                                    ? 'border-(--color-gloss) bg-(--color-gloss) text-(--color-paper)'
                                                    : quizPicked && isChosen
                                                      ? 'border-(--color-proof) bg-(--color-proof) text-(--color-paper)'
                                                      : 'border-(--color-rule) bg-(--color-surface) text-(--color-ink) hover:border-(--color-ink)'
                                            }`}
                                        >
                                            {isEn ? opt.titleEn : opt.titleFr}
                                        </button>
                                    );
                                })}
                            </div>
                            {quizPicked && (
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-(--color-rule) pt-3">
                                    <p className="max-w-[65ch] text-ui-meta text-(--color-ink-soft)">
                                        <strong className="text-(--color-ink)">
                                            {quizPicked === activeQuiz.target.id
                                                ? isEn
                                                    ? 'Correct! '
                                                    : 'Exact ! '
                                                : isEn
                                                  ? `It was ${activeQuiz.target.titleEn}. `
                                                  : `C’était : ${activeQuiz.target.titleFr}. `}
                                        </strong>
                                        {isEn ? activeQuiz.target.descEn : activeQuiz.target.descFr}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={nextQuiz}
                                        className="studio-pill min-h-10 bg-(--color-ink) px-4 text-ui-caption font-medium text-(--color-paper)"
                                    >
                                        {isEn ? 'Next landmark →' : 'Repère suivant →'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-(--color-rule) pt-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex size-7 items-center justify-center rounded-full bg-(--color-proof) text-[0.8rem] font-bold text-(--color-paper) tabular">
                                        {activeCallout.num}
                                    </span>
                                    <h3 className="text-ui-heading font-semibold">
                                        {isEn ? activeCallout.titleEn : activeCallout.titleFr}
                                    </h3>
                                    <span className="text-ui-meta text-(--color-gloss)">
                                        ({isEn ? activeCallout.titleFr : activeCallout.titleEn})
                                    </span>
                                    {onSelectTerm && activeCallout.termId && (
                                        <button
                                            type="button"
                                            onClick={() => onSelectTerm(activeCallout.termId!)}
                                            className="studio-pill ml-auto min-h-9 border border-(--color-rule) bg-(--color-paper) px-3 text-[0.8rem] font-medium text-(--color-ink) hover:border-(--color-ink)"
                                        >
                                            {isEn
                                                ? 'Inspect glyph closely ↓'
                                                : 'Inspecter le glyphe en détail ↓'}
                                        </button>
                                    )}
                                </div>
                                <p className="mt-2.5 max-w-[65ch] text-ui-body leading-relaxed text-(--color-ink-soft)">
                                    {isEn ? activeCallout.descEn : activeCallout.descFr}
                                </p>
                                <p className="mt-2 rounded-[var(--radius-sm)] bg-(--color-paper-2) px-3.5 py-2.5 text-ui-meta text-(--color-ink)">
                                    <strong className="text-(--color-gloss)">
                                        {isEn ? 'Design insight: ' : 'Œil de typographe : '}
                                    </strong>
                                    {isEn ? activeCallout.tipEn : activeCallout.tipFr}
                                </p>
                            </div>

                            <div className="flex flex-wrap content-start gap-1.5">
                                {CALLOUTS.map(item => {
                                    const on = item.id === activeCallout.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => setSelectedId(item.id)}
                                            className={`studio-pill min-h-9 border px-2.5 py-1 text-[0.8rem] font-medium ${
                                                on
                                                    ? 'border-(--color-proof) bg-(--color-proof) text-(--color-paper)'
                                                    : 'border-(--color-rule) bg-(--color-paper) text-(--color-ink-soft) hover:border-(--color-ink) hover:text-(--color-ink)'
                                            }`}
                                        >
                                            <span className="mr-1 tabular opacity-80">
                                                {item.num}.
                                            </span>
                                            {isEn ? item.titleEn : item.titleFr}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
