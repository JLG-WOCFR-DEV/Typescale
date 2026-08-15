import { useMemo, useState } from "react";
import { FACES, type Face } from "../data/library";
import { MACHINE_COPY, MACHINE_SAMPLES } from "../data/machine";
import { SubstituteBanner } from "../components/SubstituteBanner";
import {
  useFaceOutline,
  type LoadedFace,
} from "../lib/font-outline";

const COURIER = FACES.find((f) => f.id === "courier")!;
const GARAMOND = FACES.find((f) => f.id === "garamond")!;
const MAX_CHARS = 16;

type Cell = {
  id: string;
  char: string;
  advance: number;
  upm: number;
};

function cellsOf(face: LoadedFace, text: string): Cell[] {
  const upm = face.metrics.unitsPerEm;
  const seen = new Map<string, number>();
  return Array.from(text).map((char) => {
    const occurrence = (seen.get(char) ?? 0) + 1;
    seen.set(char, occurrence);
    return {
      id: `${char}-${occurrence}`,
      char,
      advance: face.advance(char),
      upm,
    };
  });
}

function emSum(cells: Cell[]): number {
  return cells.reduce((s, c) => s + c.advance / c.upm, 0);
}

export function MachineRoom({ face }: { face: Face }) {
  const [text, setText] = useState(MACHINE_SAMPLES[0].text);
  const [picked, setPicked] = useState<{ row: "machine" | "roman"; i: number } | null>(
    null,
  );

  const proportional = face.vox === "mono" ? GARAMOND : face;
  const machineOutline = useFaceOutline("courier");
  const romanOutline = useFaceOutline(proportional.id);

  const machineCells =
    machineOutline.status === "ready"
      ? cellsOf(machineOutline.face, text)
      : null;
  const romanCells =
    romanOutline.status === "ready" ? cellsOf(romanOutline.face, text) : null;

  const em = useMemo(() => {
    const n = Math.max(text.length, 8);
    return Math.min(52, Math.floor(560 / n));
  }, [text.length]);

  const mEm = machineCells ? emSum(machineCells) : 0;
  const rEm = romanCells ? emSum(romanCells) : 0;
  const ratio = mEm > 0 ? rEm / mEm : 0;

  const selected =
    picked &&
    (picked.row === "machine" ? machineCells : romanCells)?.[picked.i];

  const pair = useMemo(() => {
    if (machineOutline.status !== "ready" || romanOutline.status !== "ready") {
      return null;
    }
    const m = machineOutline.face;
    const r = romanOutline.face;
    return {
      iM: m.advance("i") / m.metrics.unitsPerEm,
      mM: m.advance("m") / m.metrics.unitsPerEm,
      iR: r.advance("i") / r.metrics.unitsPerEm,
      mR: r.advance("m") / r.metrics.unitsPerEm,
    };
  }, [machineOutline, romanOutline]);

  return (
    <div>
      {face.substitute && <SubstituteBanner face={face} />}
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col bg-[#2a2a28] text-[#d4cfc4]">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {MACHINE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] uppercase opacity-50">
              05 · Machine
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center gap-10 px-8 py-8">
            <AdvanceLine
              label="Machine"
              family={COURIER.cssFamily}
              cells={machineCells}
              em={em}
              picked={picked?.row === "machine" ? picked.i : null}
              onPick={(i) => setPicked({ row: "machine", i })}
            />
            <AdvanceLine
              label={
                face.vox === "mono"
                  ? "Romain (Garamond)"
                  : face.substitute
                    ? `${face.name} · subst.`
                    : face.name
              }
              family={proportional.cssFamily}
              cells={romanCells}
              em={em}
              picked={picked?.row === "roman" ? picked.i : null}
              onPick={(i) => setPicked({ row: "roman", i })}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 px-8 pb-8">
            <div className="flex flex-wrap gap-1">
              {MACHINE_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setText(s.text);
                    setPicked(null);
                  }}
                  className={`min-h-11 px-3 py-1.5 text-[13px] transition-colors ${
                    text === s.text
                      ? "bg-[#d4cfc4] text-[#2a2a28]"
                      : "text-[#d4cfc4]/50 hover:text-[#d4cfc4]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-[11px] tracking-[0.14em] uppercase opacity-60">
              Saisir
              <input
                value={text}
                maxLength={MAX_CHARS}
                spellCheck={false}
                onChange={(e) => {
                  const next = e.target.value
                    .replace(/[\n\t]/g, "")
                    .slice(0, MAX_CHARS);
                  setText(next);
                  setPicked(null);
                }}
                className="border-0 border-b border-current bg-transparent py-1 text-[15px] tracking-normal text-[#d4cfc4] outline-none"
                style={{ fontFamily: COURIER.cssFamily }}
              />
            </label>
          </div>
        </section>

        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
          <div className="border-b border-(--color-rule) px-8 py-8">
            <p className="text-[22px] leading-tight tracking-[-0.02em]">
              Chasse fixe
              <span className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)">
                {MACHINE_COPY.en}
              </span>
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
              {MACHINE_COPY.body}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink-soft)">
              {MACHINE_COPY.selectric}
            </p>
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {MACHINE_COPY.honesty}
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-between px-8 py-8">
            <div>
              {pair && (
                <p className="text-[15px] leading-relaxed text-(--color-ink-soft)">
                  Le <em>i</em> machine :{" "}
                  <span className="tabular text-(--color-ink)">
                    {pair.iM.toFixed(3)}
                  </span>
                  {" em"}. Le <em>m</em> :{" "}
                  <span className="tabular text-(--color-ink)">
                    {pair.mM.toFixed(3)}
                  </span>
                  {" em"}. Même pas. Sur{" "}
                  {proportional.name}
                  {proportional.substitute ? " (substitut)" : ""} :{" "}
                  <span className="tabular text-(--color-ink)">
                    {pair.iR.toFixed(3)}
                  </span>
                  {" / "}
                  <span className="tabular text-(--color-ink)">
                    {pair.mR.toFixed(3)}
                  </span>
                  .
                </p>
              )}
              {mEm > 0 && rEm > 0 && (
                <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
                  « {text} » tient dans{" "}
                  <span className="tabular text-(--color-ink)">
                    {ratio.toFixed(2)}
                  </span>{" "}
                  de la ligne machine. Les deux rangées sont posées glyphe après
                  glyphe, table hmtx, sans crénage.
                </p>
              )}
              {selected && (
                <p className="mt-4 text-[13px] text-(--color-ink)">
                  <span className="tabular">
                    {selected.char === " " ? "espace" : selected.char}
                  </span>
                  {" · "}
                  <span className="tabular">
                    {selected.advance}
                  </span>
                  {" / "}
                  <span className="tabular">{selected.upm}</span>
                  {" u.e."}
                </p>
              )}
            </div>
            <p className="mt-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {MACHINE_COPY.next}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function AdvanceLine({
  label,
  family,
  cells,
  em,
  picked,
  onPick,
}: {
  label: string;
  family: string;
  cells: Cell[] | null;
  em: number;
  picked: number | null;
  onPick: (i: number) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-[11px] tracking-[0.16em] uppercase opacity-45">
        {label}
      </p>
      {!cells ? (
        <p className="text-[13px] opacity-50">Lecture du fichier…</p>
      ) : (
        <div className="flex overflow-x-auto">
          {cells.map((c, i) => {
            const w = (c.advance / c.upm) * em;
            const on = picked === i;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onPick(i)}
                aria-pressed={on}
                aria-label={
                  c.char === " "
                    ? `espace, chasse ${c.advance}`
                    : `${c.char}, chasse ${c.advance}`
                }
                className="relative shrink-0 text-left leading-none"
                style={{
                  width: Math.max(w, 2),
                  height: em * 1.45,
                  fontFamily: family,
                  fontSize: em,
                  boxShadow: on
                    ? "inset 0 0 0 1px #d4cfc4"
                    : "inset 0 0 0 1px rgb(212 207 196 / 0.65)",
                  background: on ? "rgb(212 207 196 / 0.1)" : undefined,
                  opacity: picked === null || on ? 1 : 0.5,
                }}
              >
                <span
                  className="absolute inset-x-0 bottom-[0.18em] flex justify-center"
                  aria-hidden
                >
                  {c.char === " " ? "" : c.char}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
