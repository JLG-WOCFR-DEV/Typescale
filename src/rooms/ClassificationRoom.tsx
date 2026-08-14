import { useEffect, useMemo, useState } from "react";
import type { Face, VoxClass } from "../data/library";
import { FACES, VOX_LABEL } from "../data/library";
import { DRILL, VOX_ENTRIES, faceFor, type DrillItem } from "../data/vox";
import { SubstituteBanner } from "../components/SubstituteBanner";

export function ClassificationRoom({ face }: { face: Face }) {
  const [klass, setKlass] = useState<VoxClass>(face.vox);
  const [drillOn, setDrillOn] = useState(false);
  const [q, setQ] = useState(0);
  const [picked, setPicked] = useState<VoxClass | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setKlass(face.vox);
  }, [face.id, face.vox]);

  const entry = VOX_ENTRIES.find((e) => e.id === klass)!;
  const example = entry.exampleId ? faceFor(entry.exampleId) : undefined;
  const item = DRILL[q];

  const belongs = face.vox === klass;

  const courseHits = useMemo(
    () =>
      FACES.filter((f) => f.vox === klass).map((f) => f.name).join(" · ") ||
      null,
    [klass],
  );

  function choose(v: VoxClass) {
    if (picked) return;
    setPicked(v);
    if (v === item.answer) setScore((s) => s + 1);
  }

  function next() {
    if (q + 1 >= DRILL.length) {
      setDone(true);
      return;
    }
    setQ((n) => n + 1);
    setPicked(null);
  }

  function resetDrill() {
    setQ(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  return (
    <div>
      {!drillOn && <SubstituteBanner face={face} />}
      {drillOn ? (
        <DrillView
          item={item}
          q={q}
          picked={picked}
          score={score}
          done={done}
          onChoose={choose}
          onNext={next}
          onReset={resetDrill}
          onClose={() => {
            resetDrill();
            setDrillOn(false);
          }}
        />
      ) : (
        <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
          <section className="flex min-h-[70vh] flex-col">
            <header className="flex items-baseline justify-between gap-4 px-8 pt-8">
              <h1 className="text-[clamp(1.75rem,3vw,2.35rem)] tracking-[-0.03em]">
                Vox, sans naïveté
              </h1>
              <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
                04 · Classification
              </p>
            </header>

            <div className="flex min-h-0 flex-1 flex-col justify-between px-8 py-6">
              <p
                className="leading-[0.8] tracking-[-0.04em]"
                style={{
                  fontFamily: face.cssFamily,
                  fontSize: "clamp(6.5rem, 20vw, 14rem)",
                }}
              >
                a
              </p>
              <div className="max-w-[38rem] pb-4">
                <p className="text-[18px] leading-snug">
                  {face.name}, selon la grille : {VOX_LABEL[face.vox]}.
                  {belongs
                    ? " C’est ici."
                    : ` La fiche ouverte est ${VOX_LABEL[klass]}.`}
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-(--color-ink-soft)">
                  Maximilien Vox, 1954. L’ATypI s’en est servie, puis l’a
                  abandonnée en 2021 : trop latine, trop sourde aux hybrides, trop
                  faible dès que le fichier devient variable. On la garde comme
                  grille d’atelier, pas comme loi.
                </p>
              </div>
            </div>
          </section>

          <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
            <div className="border-b border-(--color-rule) px-8 py-8">
              <p className="text-[22px] leading-tight tracking-[-0.02em]">
                {VOX_LABEL[klass]}
                <span className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)">
                  {entry.period}
                </span>
              </p>
              <p className="mt-3 text-[13px] text-(--color-ink)">{entry.cue}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-(--color-ink-soft)">
                {entry.def}
              </p>
              {example ? (
                <p
                  className="mt-6 text-[2.75rem] leading-none"
                  style={{ fontFamily: example.cssFamily }}
                >
                  Hamburgevons
                </p>
              ) : (
                <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
                  {entry.missing}
                </p>
              )}
              {courseHits && (
                <p className="mt-3 text-[12px] text-(--color-ink-soft)">
                  Dans le cours : {courseHits}
                  {example?.substitute ? " (substitut)" : ""}.
                </p>
              )}
            </div>
            <nav className="flex-1 overflow-y-auto py-2">
              {VOX_ENTRIES.map((e) => {
                const on = e.id === klass;
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setKlass(e.id)}
                    className={`flex w-full items-baseline justify-between gap-3 px-8 py-1.5 text-left transition-colors ${
                      on
                        ? "bg-(--color-ink) text-(--color-paper)"
                        : "text-(--color-ink-soft) hover:text-(--color-ink)"
                    }`}
                  >
                    <span className="text-[13px]">{VOX_LABEL[e.id]}</span>
                    <span className="text-[11px] opacity-50">
                      {e.exampleId ? "ex." : "—"}
                    </span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-(--color-rule) px-8 py-4">
              <button
                type="button"
                onClick={() => {
                  resetDrill();
                  setDrillOn(true);
                }}
                className="text-[13px] underline decoration-(--color-rule) underline-offset-4 hover:decoration-(--color-ink)"
              >
                Exercice : classer cinq lettres
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function DrillView({
  item,
  q,
  picked,
  score,
  done,
  onChoose,
  onNext,
  onReset,
  onClose,
}: {
  item: DrillItem;
  q: number;
  picked: VoxClass | null;
  score: number;
  done: boolean;
  onChoose: (v: VoxClass) => void;
  onNext: () => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const f = faceFor(item.faceId)!;
  const ok = picked === item.answer;

  if (done) {
    return (
      <section className="flex min-h-[calc(100vh-2.5rem)] flex-col justify-between px-8 py-10">
        <div>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] tracking-[-0.03em]">
            {score} / {DRILL.length}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-(--color-ink-soft)">
            La grille aide à voir. Elle ment dès qu’une face est hybride, ou
            dès que le substitut n’est pas l’originale. C’est le point.
          </p>
        </div>
        <div className="flex gap-6">
          <button
            type="button"
            onClick={onReset}
            className="text-[13px] underline underline-offset-4"
          >
            Recommencer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[13px] text-(--color-ink-soft) underline underline-offset-4"
          >
            Retour à la grille
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
      <div className="flex flex-col px-8 py-8">
        <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
          {q + 1} / {DRILL.length}
        </p>
        <p
          className="mt-6 leading-[0.8]"
          style={{
            fontFamily: f.cssFamily,
            fontSize: "clamp(7rem, 22vw, 15rem)",
          }}
        >
          {item.char}
        </p>
        {f.substitute && (
          <p className="mt-4 max-w-sm text-[12px] text-(--color-proof)">
            Substitut : {f.cssFamily.split(",")[0].replace(/"/g, "")}, pas{" "}
            {f.name}. {item.trap ?? f.substitute.note}
          </p>
        )}
      </div>
      <div className="flex flex-col justify-between border-t border-(--color-rule) px-8 py-8 lg:border-t-0 lg:border-l">
        <div>
          <p className="text-[15px] leading-relaxed">
            Quelle classe Vox vise-t-on ?
          </p>
          <ul className="mt-6 space-y-1">
            {item.choices.map((c) => {
              const shown = picked !== null;
              const right = c === item.answer;
              const mine = c === picked;
              return (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => onChoose(c)}
                    disabled={shown}
                    className={`w-full px-3 py-2.5 text-left text-[15px] transition-colors ${
                      shown && right
                        ? "bg-(--color-ink) text-(--color-paper)"
                        : shown && mine
                          ? "text-(--color-proof)"
                          : "hover:bg-(--color-paper-2)"
                    }`}
                  >
                    {VOX_LABEL[c]}
                  </button>
                </li>
              );
            })}
          </ul>
          {picked && (
            <p className="mt-4 text-[13px] text-(--color-ink-soft)">
              {ok ? "Oui." : `Non — ${VOX_LABEL[item.answer]}.`}{" "}
              {item.trap}
            </p>
          )}
        </div>
        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-[12px] text-(--color-ink-soft) underline underline-offset-4"
          >
            Abandonner
          </button>
          {picked && (
            <button
              type="button"
              onClick={onNext}
              className="text-[13px] underline underline-offset-4"
            >
              {q + 1 >= DRILL.length ? "Voir le score" : "Lettre suivante"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
