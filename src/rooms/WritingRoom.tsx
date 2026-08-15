import { useEffect, useState } from "react";
import type { Face } from "../data/library";
import { ERAS, type Era, type EraId } from "../data/writing";
import { SubstituteBanner } from "../components/SubstituteBanner";

const JENSON = '"Cormorant Garamond", Georgia, serif';
const CINZEL = 'Cinzel, "Times New Roman", serif';

export function WritingRoom({ face }: { face: Face }) {
  const [eraId, setEraId] = useState<EraId>("pierre");
  const era = ERAS.find((e) => e.id === eraId)!;
  const i = ERAS.findIndex((e) => e.id === eraId);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setEraId(ERAS[Math.min(ERAS.length - 1, i + 1)].id);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setEraId(ERAS[Math.max(0, i - 1)].id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i]);

  const sansBreak =
    face.vox.startsWith("lineale") || face.vox === "mono" || face.vox === "mecane";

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
              De la pierre au romain
            </h1>
            <p className="text-[11px] tracking-[0.16em] uppercase opacity-50">
              02 · Écriture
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
            aria-label="Époques"
          >
            {ERAS.map((e) => {
              const on = e.id === era.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setEraId(e.id)}
                  aria-current={on ? "true" : undefined}
                  className="min-h-11 flex-1 px-2 py-2 text-left transition-opacity"
                  style={{
                    opacity: on ? 1 : 0.45,
                    boxShadow: on ? `inset 0 -2px 0 ${era.ink}` : undefined,
                  }}
                >
                  <span className="block text-[10px] tracking-[0.14em] uppercase tabular">
                    {e.year}
                  </span>
                  <span className="block text-[13px]">{e.title}</span>
                </button>
              );
            })}
          </nav>
        </section>

        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
          <div className="border-b border-(--color-rule) px-8 py-8">
            <p className="text-[22px] leading-tight tracking-[-0.02em]">
              {era.title}
              <span className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)">
                {era.en}
              </span>
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
              {era.body}
            </p>
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {era.honesty}
            </p>
            {era.id === "romain" && sansBreak && (
              <p className="mt-4 text-[13px] leading-relaxed">
                {face.name} n’hérite pas de cette ligne. C’est un refus du
                calame, pas une caroline accélérée.
              </p>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between px-8 py-8">
            <div>
              <p className="text-[15px] leading-relaxed text-(--color-ink-soft)">
                Notre alphabet est double. Les capitales viennent de la pierre ;
                les bas-de-casse, de la main. Un fichier OpenType contient
                encore les deux.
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
              <p className="mt-2 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                Pierre · main
              </p>
            </div>
            <p className="mt-8 text-[12px] text-(--color-ink-soft)">
              Flèches gauche / droite pour parcourir. {i + 1} / {ERAS.length}.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function EraGlyph({ era, face }: { era: Era; face: Face }) {
  if (era.kind === "cinzel") {
    return (
      <p
        className="text-center text-[clamp(5.5rem,16vw,11rem)] leading-[0.8] tracking-[0.08em]"
        style={{ fontFamily: CINZEL, fontWeight: 700 }}
      >
        {era.glyph}
      </p>
    );
  }
  if (era.kind === "jenson") {
    return (
      <p
        className="text-center text-[clamp(5.5rem,16vw,11rem)] leading-[0.8]"
        style={{ fontFamily: JENSON }}
      >
        {era.glyph}
      </p>
    );
  }
  if (era.kind === "course") {
    return (
      <p
        className="text-center text-[clamp(5.5rem,16vw,11rem)] leading-[0.8]"
        style={{ fontFamily: face.cssFamily }}
      >
        {era.glyph}
      </p>
    );
  }
  return (
    <div className="mx-auto aspect-[5/6] h-[min(48vh,24rem)] w-auto max-w-[22rem]">
      {era.kind === "uncial" && <UncialA />}
      {era.kind === "caroline" && <CarolineA />}
      {era.kind === "textura" && <TexturaA />}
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

function CarolineA() {
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full" aria-hidden>
      <path
        d="M28 78 C28 52 48 44 62 52 C72 58 74 70 62 78 C48 86 28 80 28 78 Z"
        fill="currentColor"
      />
      <path
        d="M64 28 C70 28 74 34 74 42 L74 108"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M62 52 C78 46 86 58 78 72"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TexturaA() {
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full" aria-hidden>
      <path
        fill="currentColor"
        d="M18 28 L30 16 L38 16 L26 28 L26 100 L14 112 L14 40 Z"
      />
      <path
        fill="currentColor"
        d="M62 28 L74 16 L82 16 L70 28 L70 100 L58 112 L58 40 Z"
      />
      <path fill="currentColor" d="M26 48 L70 36 L70 48 L26 60 Z" />
      <path fill="currentColor" d="M26 88 L70 76 L70 88 L26 100 Z" />
    </svg>
  );
}
