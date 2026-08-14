import { useMemo, useState } from "react";
import type { Face } from "../data/library";
import {
  ECHELLE_BASES,
  ECHELLE_CH,
  ECHELLE_COPY,
  ECHELLE_LAYERS,
  ECHELLE_MODES,
  ECHELLE_PAGE,
  ECHELLE_RATIOS,
  scaleSizes,
  type EchelleLayerId,
  type RoleMode,
} from "../data/echelle";
import { SubstituteBanner } from "../components/SubstituteBanner";
import {
  metricLineEm,
  useFaceOutline,
  type LoadedFace,
} from "../lib/font-outline";

export function EchelleRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<EchelleLayerId>("roles");
  const [mode, setMode] = useState<RoleMode>("plat");
  const [ratioId, setRatioId] = useState<(typeof ECHELLE_RATIOS)[number]["id"]>(
    "quinte",
  );
  const [base, setBase] = useState<(typeof ECHELLE_BASES)[number]>(12);
  const [ch, setCh] = useState(66);

  const outline = useFaceOutline(face.id);
  const ready = outline.status === "ready" ? outline.face : null;
  const meta = ECHELLE_LAYERS.find((l) => l.id === layer)!;
  const ratio = ECHELLE_RATIOS.find((r) => r.id === ratioId)!;
  const sizes = scaleSizes(base, ratio.value);
  const metric = ready ? metricLineEm(ready.metrics) : 1.3;
  const page = pageStyle(layer === "roles" ? mode : "roles", sizes, metric);
  const stats = useMemo(
    () => (ready ? measureStats(ready, ECHELLE_PAGE.labeur, ch) : null),
    [ready, ch],
  );

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[22ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {ECHELLE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              09 · Échelle
            </p>
          </div>

          {layer === "roles" && (
            <div className="flex flex-wrap gap-1 px-8 pt-6">
              {ECHELLE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className="min-h-11 px-4 text-[13px]"
                  style={{
                    background: mode === m.id ? "var(--color-ink)" : undefined,
                    color: mode === m.id ? "var(--color-paper)" : undefined,
                    opacity: mode === m.id ? 1 : 0.5,
                  }}
                >
                  {m.title}
                </button>
              ))}
            </div>
          )}

          {layer === "rapport" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <div className="flex flex-wrap gap-1">
                {ECHELLE_RATIOS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRatioId(r.id)}
                    className="min-h-11 px-3 text-[13px]"
                    style={{
                      background:
                        ratioId === r.id ? "var(--color-ink)" : undefined,
                      color:
                        ratioId === r.id ? "var(--color-paper)" : undefined,
                      opacity: ratioId === r.id ? 1 : 0.5,
                    }}
                  >
                    {r.title}
                    <span className="ml-2 tabular opacity-70">{r.value}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {ECHELLE_BASES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setBase(n)}
                    className="min-h-11 px-3 text-[13px] tabular"
                    style={{
                      background: base === n ? "var(--color-ink)" : undefined,
                      color: base === n ? "var(--color-paper)" : undefined,
                      opacity: base === n ? 1 : 0.5,
                    }}
                  >
                    {n} px
                  </button>
                ))}
              </div>
            </div>
          )}

          {layer === "mesure" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <label className="flex min-w-[16rem] flex-1 flex-col gap-1 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                Mesure {ch} ch
                <input
                  type="range"
                  min={40}
                  max={100}
                  step={1}
                  value={ch}
                  onChange={(e) => setCh(Number(e.target.value))}
                  className="w-full accent-(--color-ink)"
                  aria-label="Mesure en ch"
                />
              </label>
              <div className="flex gap-1">
                {ECHELLE_CH.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCh(n)}
                    className="min-h-11 px-3 text-[13px] tabular"
                    style={{
                      background: ch === n ? "var(--color-ink)" : undefined,
                      color: ch === n ? "var(--color-paper)" : undefined,
                      opacity: ch === n ? 1 : 0.5,
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
            <PageStage
              face={face}
              page={page}
              measureCh={layer === "mesure" ? ch : null}
              tooWide={layer === "mesure" && ch >= 85}
            />
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches d’échelle"
          >
            {ECHELLE_LAYERS.map((l) => {
              const on = l.id === layer;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLayer(l.id)}
                  aria-current={on ? "true" : undefined}
                  className="min-h-11 flex-1 px-3 py-2 text-left"
                  style={{
                    opacity: on ? 1 : 0.45,
                    boxShadow: on
                      ? "inset 0 -2px 0 var(--color-ink)"
                      : undefined,
                  }}
                >
                  <span className="block text-[10px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                    {l.en}
                  </span>
                  <span className="block text-[13px]">{l.title}</span>
                </button>
              );
            })}
          </nav>
        </section>

        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
          <div className="border-b border-(--color-rule) px-8 py-8">
            <p className="text-[22px] leading-tight tracking-[-0.02em]">
              {meta.title}
              <span className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)">
                {meta.en}
              </span>
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
              {ECHELLE_COPY[layer]}
            </p>
            {layer === "roles" && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                {mode === "plat" &&
                  "Tout au corps du labeur. Une page sans voix."}
                {mode === "zoom" &&
                  "Les tailles suivent le rapport, l’approche et l’interlignage non. C’est un zoom."}
                {mode === "roles" &&
                  "Même graisse. Le titrage serre l’approche ; le labeur ouvre l’interlignage."}
              </p>
            )}
            {layer === "rapport" && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                {ratio.title} · {ratio.en} · {ratio.value} →{" "}
                <span className="tabular">
                  {fmtPx(sizes.labeur)} / {fmtPx(sizes.chapo)} /{" "}
                  {fmtPx(sizes.titre)}
                </span>
                . Labeur × rapport⁰,¹,².
              </p>
            )}
            {layer === "mesure" && stats && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                Zéro {stats.zeroEm.toFixed(3)} em · œil moyen du labeur{" "}
                {stats.meanEm.toFixed(3)} em. {ch} ch ≈{" "}
                <span className="tabular">
                  {stats.signesInCh.toFixed(0)}
                </span>{" "}
                signes de ce texte. Pour 66 signes,{" "}
                <span className="tabular">{stats.chFor66.toFixed(0)} ch</span>.
              </p>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {ECHELLE_COPY.honesty}
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {ECHELLE_COPY.next}
          </p>
        </aside>
      </div>
    </div>
  );
}

type PageStyle = {
  titre: { size: number; tracking: number; leading: number };
  chapo: { size: number; tracking: number; leading: number };
  labeur: { size: number; tracking: number; leading: number };
};

function pageStyle(mode: RoleMode, sizes: ReturnType<typeof scaleSizes>, metric: number): PageStyle {
  if (mode === "plat") {
    const one = {
      size: sizes.labeur,
      tracking: 0,
      leading: metric,
    };
    return { titre: one, chapo: one, labeur: one };
  }
  if (mode === "zoom") {
    const lead = 1.2;
    return {
      titre: { size: sizes.titre, tracking: 0, leading: lead },
      chapo: { size: sizes.chapo, tracking: 0, leading: lead },
      labeur: { size: sizes.labeur, tracking: 0, leading: lead },
    };
  }
  return {
    titre: { size: sizes.titre, tracking: -0.03, leading: 1.02 },
    chapo: { size: sizes.chapo, tracking: -0.012, leading: 1.22 },
    labeur: { size: sizes.labeur, tracking: 0, leading: metric },
  };
}

function PageStage({
  face,
  page,
  measureCh,
  tooWide,
}: {
  face: Face;
  page: PageStyle;
  measureCh: number | null;
  tooWide: boolean;
}) {
  const family = { fontFamily: face.cssFamily };
  return (
    <article
      className="echelle-page mx-auto w-full"
      style={{
        maxWidth: measureCh ? undefined : "36rem",
      }}
    >
      <h2
        className="m-0 max-w-[16ch]"
        style={{
          ...family,
          fontSize: page.titre.size,
          letterSpacing: `${page.titre.tracking}em`,
          lineHeight: page.titre.leading,
          fontWeight: 400,
        }}
      >
        {ECHELLE_PAGE.titre}
      </h2>
      <p
        className="m-0 mt-[0.8em]"
        style={{
          ...family,
          fontSize: page.chapo.size,
          letterSpacing: `${page.chapo.tracking}em`,
          lineHeight: page.chapo.leading,
        }}
      >
        {ECHELLE_PAGE.chapo}
      </p>
      <p
        className="m-0 mt-[1.4em]"
        style={{
          ...family,
          fontSize: page.labeur.size,
          letterSpacing: `${page.labeur.tracking}em`,
          lineHeight: page.labeur.leading,
          maxWidth: measureCh ? `${measureCh}ch` : undefined,
          color: tooWide ? "var(--color-proof)" : undefined,
          boxShadow:
            measureCh !== null
              ? "inset -1px 0 0 var(--color-proof)"
              : undefined,
        }}
      >
        {ECHELLE_PAGE.labeur}
      </p>
    </article>
  );
}

function measureStats(face: LoadedFace, sample: string, ch: number) {
  const upm = face.metrics.unitsPerEm;
  const zero = face.advance("0") || upm * 0.5;
  const chars = Array.from(sample);
  const mean =
    chars.reduce((s, c) => s + face.advance(c), 0) / Math.max(chars.length, 1);
  return {
    zeroEm: zero / upm,
    meanEm: mean / upm,
    signesInCh: (ch * zero) / mean,
    chFor66: (66 * mean) / zero,
  };
}

function fmtPx(n: number): string {
  const r = Math.round(n * 10) / 10;
  return `${Number.isInteger(r) ? r.toFixed(0) : r.toFixed(1)} px`;
}
