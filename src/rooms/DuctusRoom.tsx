import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { VOX_I18N_KEY } from '../data/library';
import { FaceLoadError } from '../components/FaceLoadError';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { GlyphStage } from '../components/GlyphStage';
import { SelectionGroup } from '../components/SelectionGroup';
import { classNibAngle, hasPenDuctus } from '../lib/ductus';
import { DUCTUS_SERIES, type DuctusSeries, type DuctusTool } from '../lib/ductus-alphabet';
import { DuctusPractice } from './DuctusRoomPractice';
import './DuctusRoom.css';
import { oStress, useFaceOutline } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

const drawableCharacters = new Set(Object.values(DUCTUS_SERIES).join(''));

export function DuctusRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const english = i18n.resolvedLanguage === 'en';
    const outline = useFaceOutline(face.id);
    const [storedLetter, setLetter] = useProjectSetting(face.id, 'ductus.letter', 'o');
    const letter = drawableCharacters.has(storedLetter) ? storedLetter : 'o';
    const [angle, setAngle] = useProjectSetting(face.id, 'ductus.angle', classNibAngle(face.vox));
    const [legacyEven] = useProjectSetting(face.id, 'ductus.even', !hasPenDuctus(face.vox));
    const [storedTool, setTool] = useProjectSetting<DuctusTool>(
        face.id,
        'ductus.tool',
        legacyEven ? 'even' : 'nib'
    );
    const tool = storedTool === 'pointed' || storedTool === 'even' ? storedTool : 'nib';
    const [pressure, setPressure] = useProjectSetting(face.id, 'ductus.pressure', 72);
    const seriesNames = english
        ? {
              lower: 'Lowercase',
              upper: 'Capitals',
              digits: 'Figures',
              accents: 'Accents and ligatures',
              punctuation: 'Punctuation',
          }
        : {
              lower: 'Minuscules',
              upper: 'Capitales',
              digits: 'Chiffres',
              accents: 'Accents et ligatures',
              punctuation: 'Ponctuation',
          };

    const real = outline.status === 'ready' ? outline.face.glyph(letter) : null;
    const metrics = outline.status === 'ready' ? outline.face.metrics : null;
    const stress = real && letter === 'o' ? oStress(real) : null;

    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)]">
                <section className="relative flex min-h-[70vh] flex-col bg-(--color-ink) text-(--color-paper)">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[16ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.ductus.title, { ns: 'rooms' })}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-paper-soft) uppercase">
                            {t($ => $.ductus.roomLabel, { ns: 'rooms' })}
                        </p>
                    </div>

                    <div className="ductus-toolbar">
                        <label>
                            {english ? 'Character' : 'Caractère'}
                            <select
                                value={letter}
                                onChange={event => setLetter(event.target.value)}
                            >
                                {Object.entries(DUCTUS_SERIES).map(([id, characters]) => (
                                    <optgroup key={id} label={seriesNames[id as DuctusSeries]}>
                                        {Array.from(characters).map(char => (
                                            <option key={char} value={char}>
                                                {char}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </label>
                        <NibControl
                            angle={angle}
                            tool={tool}
                            onAngle={setAngle}
                            onTool={setTool}
                            english={english}
                            pressure={pressure}
                            onPressure={setPressure}
                        />
                    </div>
                    <DuctusPractice
                        key={face.id + letter + tool}
                        character={letter}
                        tool={tool}
                        angle={angle}
                        pressure={pressure}
                        english={english}
                    />
                </section>

                <section className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
                    <div className="border-b border-(--color-rule) px-8 py-8">
                        {real && metrics ? (
                            <GlyphStage
                                glyph={real}
                                metrics={metrics}
                                className="mx-auto h-[min(52vh,420px)] w-full"
                                overlays={
                                    <>
                                        <path
                                            d={real.d}
                                            fill="var(--color-ink)"
                                            fillOpacity={0.08}
                                            stroke="var(--color-ink)"
                                            strokeWidth={9}
                                        />
                                        {stress && stress.contrast >= 1.12 && (
                                            <StressLine glyph={real} angle={stress.minAngle} />
                                        )}
                                    </>
                                }
                            />
                        ) : outline.status === 'error' ? (
                            <FaceLoadError
                                message={t($ => $.ductus.status.fileError, { ns: 'rooms' })}
                                onRetry={outline.retry}
                            />
                        ) : (
                            <p className="text-ui-control text-(--color-ink-soft)">
                                {outline.status === 'ready'
                                    ? english
                                        ? 'This face does not include this character.'
                                        : 'Cette fonte ne contient pas ce caractère.'
                                    : t($ => $.ductus.status.loading, { ns: 'rooms' })}
                            </p>
                        )}
                        {stress && (
                            <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                                {t($ => $.ductus.status.stress, {
                                    ns: 'rooms',
                                    angle: Math.round(
                                        Math.min(
                                            Math.abs((stress.minAngle * 180) / Math.PI - 90),
                                            180 - Math.abs((stress.minAngle * 180) / Math.PI - 90)
                                        )
                                    ),
                                    ratio: stress.contrast.toFixed(2),
                                    suffix:
                                        stress.contrast < 1.12
                                            ? t($ => $.ductus.status.weakStress, { ns: 'rooms' })
                                            : t($ => $.ductus.status.measured, { ns: 'rooms' }),
                                })}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-8 py-8">
                        <div className="max-w-[38rem] space-y-4 text-ui-body leading-[1.55] text-(--color-ink-soft)">
                            <h2 className="text-ui-heading">
                                {english ? 'From gesture to letter' : 'Du geste à la lettre'}
                            </h2>
                            <p>{t($ => $.ductus.copy.translation, { ns: 'rooms' })}</p>
                            <p>
                                {tool === 'pointed'
                                    ? english
                                        ? 'Start the upstroke lightly. Press on the downstroke to spread the tines, then release before turning the stroke.'
                                        : 'Montez en effleurant le papier. À la descente, appuyez pour écarter les becs. Relâchez avant de tourner.'
                                    : tool === 'even'
                                      ? english
                                          ? 'Keep a steady line width. Practise the order and the direction of the strokes before adding contrast.'
                                          : 'Gardez une épaisseur régulière. Travaillez l’ordre et le sens du geste avant d’ajouter du contraste.'
                                      : english
                                        ? 'Hold the broad edge at a fixed angle. Compare a vertical stroke with a diagonal and watch how their thickness changes.'
                                        : 'Gardez la tranche du bec au même angle. Comparez une verticale et une diagonale, puis observez comment leur épaisseur varie.'}
                            </p>
                            <p>
                                {english
                                    ? 'Practise related strokes together: n, m, h for arches; o, c, e for bowls. Write “un ami” on paper. Leave enough room between the words to make the break clear.'
                                    : 'Enchaînez les gestes apparentés : n, m, h pour les arches ; o, c, e pour les panses. Écrivez « un ami » sur papier, en laissant assez de blanc pour distinguer les deux mots.'}
                            </p>
                            {!hasPenDuctus(face.vox) && (
                                <p>
                                    {t($ => $.ductus.copy.noPen, {
                                        ns: 'rooms',
                                        className: t($ => $.vox[VOX_I18N_KEY[face.vox]], {
                                            ns: 'course',
                                        }),
                                    })}
                                </p>
                            )}
                            {hasPenDuctus(face.vox) && (
                                <p>
                                    {t($ => $.ductus.copy.pen, {
                                        ns: 'rooms',
                                        faceName: t($ => $.faces[face.id].name, { ns: 'course' }),
                                        angle: classNibAngle(face.vox),
                                        substitute: face.substitute
                                            ? t($ => $.ductus.copy.substitute, { ns: 'rooms' })
                                            : '',
                                    })}
                                </p>
                            )}
                        </div>
                        <p className="mt-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {english
                                ? 'Original contemporary teaching models. Tool reference: '
                                : 'Modèles pédagogiques contemporains dessinés pour cet atelier. Pour observer les outils : '}
                            <a
                                className="underline"
                                href="https://letterformarchive.org/calligraphy-and-lettering/"
                            >
                                Letterform Archive · Calligraphy and Lettering
                            </a>
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}

function StressLine({
    glyph,
    angle,
}: {
    glyph: { bbox: { minX: number; minY: number; maxX: number; maxY: number } };
    angle: number;
}) {
    const cx = (glyph.bbox.minX + glyph.bbox.maxX) / 2;
    const cy = (glyph.bbox.minY + glyph.bbox.maxY) / 2;
    const r = Math.max(glyph.bbox.maxX - glyph.bbox.minX, glyph.bbox.maxY - glyph.bbox.minY) * 0.62;
    const dx = Math.cos(angle) * r;
    const dy = Math.sin(angle) * r;
    return (
        <line
            x1={cx - dx}
            y1={cy - dy}
            x2={cx + dx}
            y2={cy + dy}
            stroke="var(--color-proof)"
            strokeWidth={8}
        />
    );
}

function NibControl({
    angle,
    tool,
    english,
    pressure,
    onPressure,
    onAngle,
    onTool,
}: {
    angle: number;
    tool: DuctusTool;
    english: boolean;
    pressure: number;
    onPressure: (n: number) => void;
    onAngle: (n: number) => void;
    onTool: (v: DuctusTool) => void;
}) {
    const { t } = useTranslation('rooms');
    const ref = useRef<HTMLDivElement>(null);

    function fromPointer(e: React.PointerEvent) {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        let deg = (Math.atan2(-dy, dx) * 180) / Math.PI;
        if (deg < 0) deg += 180;
        if (deg > 90) deg = 180 - deg;
        onTool('nib');
        onAngle(Math.max(0, Math.min(45, Math.round(deg))));
    }

    return (
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-6">
            <SelectionGroup
                label={t($ => $.ductus.controls.strokeType)}
                selectedId={tool}
                onSelect={id => onTool(id as DuctusTool)}
                options={[
                    { id: 'pointed', label: english ? 'Pointed nib' : 'Plume pointue' },
                    { id: 'nib', label: t($ => $.ductus.controls.nib) },
                    { id: 'even', label: t($ => $.ductus.controls.evenStroke) },
                ]}
                className="flex gap-1 text-ui-caption tracking-[0.12em] uppercase"
                buttonClassName={(_, selected) =>
                    `min-h-11 px-3 py-1 ${selected ? 'bg-(--color-paper) text-(--color-ink)' : 'text-(--color-paper-soft)'}`
                }
            />
            {tool === 'pointed' && (
                <label className="flex flex-col gap-1 text-ui-caption">
                    {english ? 'Downstroke pressure' : 'Pression à la descente'} · {pressure} %
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={pressure}
                        onChange={event => onPressure(Number(event.target.value))}
                    />
                </label>
            )}
            {tool === 'nib' && (
                <>
                    <div
                        ref={ref}
                        className="relative h-16 w-16 cursor-ew-resize touch-none"
                        onPointerDown={e => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            fromPointer(e);
                        }}
                        onPointerMove={e => {
                            if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e);
                        }}
                        role="slider"
                        aria-label={t($ => $.ductus.controls.nibAngle)}
                        aria-valuemin={0}
                        aria-valuemax={45}
                        aria-valuenow={angle}
                        tabIndex={0}
                        onKeyDown={e => {
                            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                                e.preventDefault();
                                onTool('nib');
                                onAngle(Math.min(45, angle + 1));
                            }
                            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                                e.preventDefault();
                                onTool('nib');
                                onAngle(Math.max(0, angle - 1));
                            }
                        }}
                    >
                        <span className="absolute inset-2 rounded-full border border-white/20" />
                        <span
                            className="absolute left-1/2 top-1/2 h-[5px] w-12 -translate-x-1/2 -translate-y-1/2 bg-(--color-paper)"
                            style={{
                                transform: `translate(-50%, -50%) rotate(${-angle}deg)`,
                            }}
                        />
                    </div>
                    <label className="flex flex-col gap-1 text-ui-caption tracking-[0.12em] text-(--color-paper-soft) uppercase">
                        {t($ => $.ductus.controls.angle)}
                        <input
                            type="range"
                            min={0}
                            max={45}
                            value={angle}
                            onChange={e => {
                                onTool('nib');
                                onAngle(Number(e.target.value));
                            }}
                            className="w-24 accent-(--color-paper) sm:w-28"
                        />
                    </label>
                </>
            )}
        </div>
    );
}
