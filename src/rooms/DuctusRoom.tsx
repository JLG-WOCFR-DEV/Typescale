import { useEffect, useMemo, useRef, useState } from "react";
import type { Face } from "../data/library";
import { VOX_LABEL } from "../data/library";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { GlyphStage } from "../components/GlyphStage";
import {
  classNibAngle,
  evenRibbon,
  hasPenDuctus,
  nibRibbon,
  skeleton,
  NIB_VIEW,
  type DuctusLetter,
} from "../lib/ductus";
import { oStress, useFaceOutline } from "../lib/font-outline";

export function DuctusRoom({ face }: { face: Face }) {
  const outline = useFaceOutline(face.id);
  const [letter, setLetter] = useState<DuctusLetter>("o");
  const [angle, setAngle] = useState(() => classNibAngle(face.vox));
  const [even, setEven] = useState(() => !hasPenDuctus(face.vox));

  useEffect(() => {
    setAngle(classNibAngle(face.vox));
    setEven(!hasPenDuctus(face.vox));
  }, [face.id, face.vox]);

  const bone = useMemo(() => skeleton(letter), [letter]);
  const ribbon = even
    ? evenRibbon(bone.pts, 64, bone.closed)
    : nibRibbon(bone.pts, 86, angle, bone.closed, 7);

  const real =
    outline.status === "ready" ? outline.face.glyph(letter) : null;
  const metrics = outline.status === "ready" ? outline.face.metrics : null;
  const stress = real && letter === "o" ? oStress(real) : null;

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)]">
        <section className="relative flex min-h-[70vh] flex-col bg-(--color-ink) text-(--color-paper)">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[16ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              La main avant le plomb
            </h1>
            <p className="text-[11px] tracking-[0.16em] uppercase opacity-50">
              01 · Ductus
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
            <div className="flex gap-2">
              {(["o", "n"] as const).map((L) => (
                <button
                  key={L}
                  type="button"
                  onClick={() => setLetter(L)}
                  className={`min-w-11 px-3 py-1 text-[28px] leading-none transition-colors ${
                    letter === L
                      ? "bg-(--color-paper) text-(--color-ink)"
                      : "text-(--color-paper) opacity-50 hover:opacity-100"
                  }`}
                  style={{ fontFamily: face.cssFamily }}
                >
                  {L}
                </button>
              ))}
            </div>
            <NibControl
              angle={angle}
              even={even}
              onAngle={setAngle}
              onEven={setEven}
            />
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
            ) : (
              <p className="text-[13px] text-(--color-ink-soft)">
                {outline.status === "error"
                  ? outline.message
                  : "Lecture du fichier…"}
              </p>
            )}
            {stress && (
              <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
                Axe du contraste (déliés) sur le <em>o</em> réel :{" "}
                <span className="tabular text-(--color-ink)">
                  {Math.round(
                    Math.min(
                      Math.abs((stress.minAngle * 180) / Math.PI - 90),
                      180 -
                        Math.abs((stress.minAngle * 180) / Math.PI - 90),
                    ),
                  )}
                  °
                </span>{" "}
                depuis la verticale, rapport plein / délié{" "}
                <span className="tabular text-(--color-ink)">
                  {stress.contrast.toFixed(2)}
                </span>
                {stress.contrast < 1.12
                  ? " — trop régulier pour parler de ductus."
                  : "."}
              </p>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between px-8 py-8">
            <div className="max-w-[38rem] space-y-4 text-[15px] leading-[1.55] text-(--color-ink-soft)">
              <p>
                Le <strong className="font-medium text-(--color-ink)">ductus</strong>{" "}
                (même mot en anglais) est l’ordre et la direction des traits. Un{" "}
                <strong className="font-medium text-(--color-ink)">
                  bec large
                </strong>{" "}
                (broad nib) tenu à 30° produit le contraste d’une humane : pas la
                pression, l’angle.
              </p>
              <p>
                <strong className="font-medium text-(--color-ink)">
                  Translation
                </strong>
                : le bec est un segment. L’épaisseur naît de l’angle entre le fil
                du bec et le geste.{" "}
                <strong className="font-medium text-(--color-ink)">
                  Expansion
                </strong>
                : plume pointue, pression. C’est le contraste des didones, pas
                celui des garaldes.
              </p>
              {!hasPenDuctus(face.vox) && (
                <p>
                  {VOX_LABEL[face.vox]} n’hérite pas du calame. Le ruban à trait
                  égal est honnête ; le bec, ici, est un anachronisme à tourner
                  pour voir ce qui manque.
                </p>
              )}
              {hasPenDuctus(face.vox) && (
                <p>
                  Angle proposé pour {face.name} : {classNibAngle(face.vox)}° —
                  à comparer à l’axe mesuré sur le glyphe de droite
                  {face.substitute ? " (substitut)" : ""}.
                </p>
              )}
            </div>
            <p className="mt-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
              À gauche : construction. À droite : contour lu dans le woff2, pas
              un <span className="tabular">fillText</span>.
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
  if (angle === null) return null;
  return (
    <p className="pointer-events-none absolute right-8 top-24 text-[11px] tracking-[0.14em] uppercase opacity-40">
      Bec {angle}°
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
    <div className="flex items-center gap-6">
      <div className="flex gap-1 text-[11px] tracking-[0.12em] uppercase">
        <button
          type="button"
          onClick={() => onEven(false)}
          className={`px-2 py-1 ${even ? "opacity-40" : "bg-(--color-paper) text-(--color-ink)"}`}
        >
          Bec
        </button>
        <button
          type="button"
          onClick={() => onEven(true)}
          className={`px-2 py-1 ${even ? "bg-(--color-paper) text-(--color-ink)" : "opacity-40"}`}
        >
          Trait égal
        </button>
      </div>
      <div
        ref={ref}
        className="relative h-16 w-16 cursor-ew-resize touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e);
        }}
        role="slider"
        aria-label="Angle du bec"
        aria-valuemin={0}
        aria-valuemax={45}
        aria-valuenow={angle}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            onEven(false);
            onAngle(Math.min(45, angle + 1));
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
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
      <label className="flex flex-col gap-1 text-[11px] tracking-[0.12em] uppercase opacity-70">
        Angle
        <input
          type="range"
          min={0}
          max={45}
          value={angle}
          disabled={even}
          onChange={(e) => {
            onEven(false);
            onAngle(Number(e.target.value));
          }}
          className="w-28 accent-(--color-paper)"
        />
      </label>
    </div>
  );
}
