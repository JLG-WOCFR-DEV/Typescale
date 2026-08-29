import {
  CHARSET_GROUPS,
  displayChar,
  type CharsetGroup,
  type CharsetGroupId,
} from "../data/charset-fr";
import { useTranslation } from "react-i18next";

export function CharsetPicker({
  cssFamily,
  group,
  char,
  onGroup,
  onChar,
  marks,
  groups = CHARSET_GROUPS,
  steps,
}: {
  cssFamily: string;
  group: CharsetGroupId;
  char: string;
  onGroup: (id: CharsetGroupId) => void;
  onChar: (char: string) => void;
  marks?: Set<string>;
  groups?: CharsetGroup[];
  /** Caractères de référence, dans l’ordre : badge 1, 2, 3… */
  steps?: string[];
}) {
  const { i18n } = useTranslation();
  const english = i18n.resolvedLanguage === "en";
  const active = groups.find((g) => g.id === group) ?? groups[0];
  const compact = active.glyphs.length > 8;

  return (
    <div>
      <div className="flex flex-wrap gap-1">
        {groups.map((g) => {
          const on = g.id === group;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                onGroup(g.id);
                if (!g.glyphs.some((x) => x.char === char)) {
                  onChar(g.glyphs[0].char);
                }
              }}
              aria-pressed={on}
              className="min-h-11 px-3 text-[13px]"
              style={{
                opacity: on ? 1 : 0.8,
                boxShadow: on ? "inset 0 -2px 0 var(--color-ink)" : undefined,
              }}
            >
              {english ? g.termEn : g.title}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-0.5">
        {active.glyphs.map((g) => {
          const on = char === g.char;
          const has = marks?.has(g.char);
          const step = steps?.indexOf(g.char) ?? -1;
          return (
            <button
              key={g.name}
              type="button"
              onClick={() => onChar(g.char)}
              aria-pressed={on}
              title={g.name}
              className={
                compact
                  ? "min-h-11 min-w-9 px-1.5 text-[22px] leading-none"
                  : "min-h-11 min-w-11 px-2 text-[32px] leading-none"
              }
              style={{
                fontFamily: cssFamily,
                opacity: on ? 1 : 0.8,
                boxShadow: on ? "inset 0 -2px 0 var(--color-ink)" : undefined,
              }}
            >
              {step >= 0 && group === "noyau" ? (
                <span
                  className="mr-0.5 align-top text-[9px] tracking-[0.08em] text-(--color-proof)"
                  style={{ fontFamily: "IBM Plex Sans, sans-serif" }}
                >
                  {step + 1}
                </span>
              ) : null}
              {displayChar(g)}
              {has ? (
                <span className="ml-0.5 align-top text-[9px] text-(--color-proof)">
                  ●
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
