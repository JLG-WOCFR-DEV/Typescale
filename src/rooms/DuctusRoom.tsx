import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import { VOX_I18N_KEY } from '../data/library';
import { FaceLoadError } from '../components/FaceLoadError';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { GlyphStage } from '../components/GlyphStage';
import { SelectionGroup } from '../components/SelectionGroup';
import {
    classNibAngle,
    evenRibbon,
    hasPenDuctus,
    nibRibbon,
    skeleton,
    NIB_VIEW,
    type DuctusLetter,
} from '../lib/ductus';
import { oStress, useFaceOutline } from '../lib/font-outline';
import { useProjectSetting } from '../lib/td-draft';

export function DuctusRoom({ face }: { face: Face }) {
    const { t } = useTranslation(['course', 'rooms']);
    const outline = useFaceOutline(face.id);
    const [letter, setLetter] = useProjectSetting<DuctusLetter>(face.id, 'ductus.letter', 'o');
    const [angle, setAngle] = useProjectSetting(face.id, 'ductus.angle', classNibAngle(face.vox));
    const [even, setEven] = useProjectSetting(face.id, 'ductus.even', !hasPenDuctus(face.vox));

    const bone = useMemo(() => skeleton(letter), [letter]);
    const ribbon = even
        ? evenRibbon(bone.pts, 64, bone.closed)
        : nibRibbon(bone.pts, 86, angle, bone.closed, 7);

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

                    <div className="relative min-h-0 flex-1 px-4 pb-4 pt-2">
                        <svg
                            viewBox={`${NIB_VIEW.minX} ${-(NIB_VIEW.minY + NIB_VIEW.height)} ${NIB_VIEW.width} ${NIB_VIEW.height}`}
                            className="h-full w-full"
                            aria-hidden
                        >
                            <g transform="scale(1,-1)">
                                <path
                                    className="ribbon-draw"
                                    d={ribbon}
                                    fill="var(--color-paper)"
                                    fillRule="nonzero"
                                />
                            </g>
                        </svg>
                        <NibMark angle={even ? null : angle} />
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-6 px-8 pb-8">
                        <SelectionGroup
                            label={t($ => $.ductus.controls.letters, { ns: 'rooms' })}
                            selectedId={letter}
                            onSelect={id => setLetter(id as 'o' | 'n')}
                            options={(['o', 'n'] as const).map(letterOption => ({
                                id: letterOption,
                                label: letterOption,
                                accessibleLabel: t($ => $.ductus.controls.letter, {
                                    ns: 'rooms',
                                    letter: letterOption,
                                }),
                            }))}
                            className="flex gap-2"
                            buttonClassName={(_, selected) =>
                                `min-h-11 min-w-11 px-3 py-1 text-ui-glyph-sm leading-none transition-colors ${
                                    selected
                                        ? 'bg-(--color-paper) text-(--color-ink)'
                                        : 'text-(--color-paper-soft) hover:text-(--color-paper)'
                                }`
                            }
                            buttonStyle={() => ({ fontFamily: face.cssFamily })}
                        />
                        <NibControl angle={angle} even={even} onAngle={setAngle} onEven={setEven} />
                    </div>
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
                                {t($ => $.ductus.status.loading, { ns: 'rooms' })}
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
                            <p>{t($ => $.ductus.copy.translation, { ns: 'rooms' })}</p>
                            <p>{t($ => $.ductus.copy.expansion, { ns: 'rooms' })}</p>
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
                            {t($ => $.ductus.copy.honesty, { ns: 'rooms' })}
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

function NibMark({ angle }: { angle: number | null }) {
    const { t } = useTranslation('rooms');
    if (angle === null) return null;
    return (
        <p className="pointer-events-none absolute right-8 top-24 text-ui-caption tracking-[0.14em] text-(--color-paper-soft) uppercase">
            {t($ => $.ductus.controls.nib)} {angle}°
        </p>
    );
}

function NibControl({
    angle,
    even,
    onAngle,
    onEven,
}: {
    angle: number;
    even: boolean;
    onAngle: (n: number) => void;
    onEven: (v: boolean) => void;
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
        onEven(false);
        onAngle(Math.max(0, Math.min(45, Math.round(deg))));
    }

    return (
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-6">
            <div className="flex gap-1 text-ui-caption tracking-[0.12em] uppercase">
                <button
                    type="button"
                    onClick={() => onEven(false)}
                    className={`min-h-11 px-3 py-1 ${even ? 'text-(--color-paper-soft)' : 'bg-(--color-paper) text-(--color-ink)'}`}
                >
                    {t($ => $.ductus.controls.nib)}
                </button>
                <button
                    type="button"
                    onClick={() => onEven(true)}
                    className={`min-h-11 px-3 py-1 ${even ? 'bg-(--color-paper) text-(--color-ink)' : 'text-(--color-paper-soft)'}`}
                >
                    {t($ => $.ductus.controls.evenStroke)}
                </button>
            </div>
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
                        onEven(false);
                        onAngle(Math.min(45, angle + 1));
                    }
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        onEven(false);
                        onAngle(Math.max(0, angle - 1));
                    }
                }}
            >
                <span className="absolute inset-2 rounded-full border border-white/20" />
                <span
                    className="absolute left-1/2 top-1/2 h-[5px] w-12 -translate-x-1/2 -translate-y-1/2 bg-(--color-paper)"
                    style={{
                        transform: `translate(-50%, -50%) rotate(${even ? 0 : -angle}deg)`,
                        opacity: even ? 0.25 : 1,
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
                    disabled={even}
                    onChange={e => {
                        onEven(false);
                        onAngle(Number(e.target.value));
                    }}
                    className="w-24 accent-(--color-paper) sm:w-28"
                />
            </label>
        </div>
    );
}
