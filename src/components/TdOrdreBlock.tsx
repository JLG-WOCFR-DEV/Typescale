import type { TdOrdre } from "../data/td-ordre";

export function TdOrdreBlock({
  ordre,
  char,
  faceName,
}: {
  ordre: TdOrdre;
  char: string;
  faceName: string;
}) {
  return (
    <div className="mt-4">
      <p className="text-[13px] leading-relaxed">
        Pour {faceName}, on commence par ces lettres — dans l’ordre. Elles
        servent de référence au reste du jeu.
      </p>
      <ol className="mt-3 space-y-2">
        {ordre.start.map((step, i) => {
          const on = step.char === char;
          return (
            <li
              key={step.char}
              className="grid grid-cols-[1.5rem_1.5rem_1fr] gap-x-2 text-[13px] leading-snug"
              style={{ opacity: on ? 1 : 0.55 }}
            >
              <span className="tabular text-(--color-proof)">{i + 1}</span>
              <span>{step.char}</span>
              <span className="text-(--color-ink-soft)">{step.why}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[13px] leading-relaxed text-(--color-ink-soft)">
        {ordre.derive}
      </p>
    </div>
  );
}

export function TdWord({
  word,
  cssFamily,
  note,
  italic,
}: {
  word: string;
  cssFamily: string;
  note: string;
  italic?: boolean;
}) {
  return (
    <div className="px-2 pt-2">
      <p
        className="text-[clamp(2.4rem,7vw,4.5rem)] leading-none tracking-[-0.03em]"
        style={{ fontFamily: cssFamily, fontStyle: italic ? "italic" : undefined }}
      >
        {word}
      </p>
      <p className="mt-2 text-[12px] leading-relaxed text-(--color-ink-soft)">
        {note}
      </p>
    </div>
  );
}
