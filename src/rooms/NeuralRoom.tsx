import { useState } from "react";
import type { Face } from "../data/library";
import {
  NEURAL_COPY,
  NEURAL_HTML,
  NEURAL_LAYERS,
  NEURAL_LINKS,
  NEURAL_STAGE,
  NIV_COMPARE,
  type NeuralLayerId,
} from "../data/neural";
import { SubstituteBanner } from "../components/SubstituteBanner";

export function NeuralRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<NeuralLayerId>("reve");
  const meta = NEURAL_LAYERS.find((l) => l.id === layer)!;
  const stage = NEURAL_STAGE[layer];

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {NEURAL_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              19 · Neural
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
            <p className="text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
              {stage.kicker}
            </p>
            {layer === "niv" ? (
              <NivStage cssFamily={face.cssFamily} />
            ) : (
              <p
                className="mt-4 max-w-[16ch] text-[clamp(2.4rem,7vw,4.6rem)] leading-[0.95] tracking-[-0.03em]"
                style={{ fontFamily: face.cssFamily }}
              >
                {stage.line}
              </p>
            )}
            <p className="mt-8 max-w-[36rem] text-[15px] leading-relaxed text-(--color-ink-soft)">
              {stage.note}
            </p>
            <pre
              className="mt-10 max-w-[40rem] overflow-x-auto text-[12px] leading-relaxed text-(--color-ink-soft)"
              style={{
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              {NEURAL_HTML[layer]}
            </pre>
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches neural"
          >
            {NEURAL_LAYERS.map((l) => {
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
              {NEURAL_COPY[layer]}
            </p>
            {layer === "niv" && (
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13px]">
                {NIV_COMPARE.map((row) => (
                  <span key={row.dt + row.dd} className="contents">
                    <dt className="text-(--color-ink-soft)">{row.dt}</dt>
                    <dd>{row.dd}</dd>
                  </span>
                ))}
              </dl>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {NEURAL_COPY.honesty}
            </p>
          </div>
          <ul className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {NEURAL_LINKS.map((href) => (
              <li key={href} className="mt-1 first:mt-0">
                {href}
              </li>
            ))}
            <li className="mt-4">{NEURAL_COPY.next}</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

function NivStage({ cssFamily }: { cssFamily: string }) {
  return (
    <div className="mt-6 space-y-8">
      <figure>
        <p
          className="leading-none tracking-[-0.03em]"
          style={{ fontFamily: cssFamily, fontSize: "clamp(2.4rem,7vw,4.6rem)", fontWeight: 400 }}
        >
          édition
        </p>
        <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
          400 · le Regular. NIV n’a que ça.
        </figcaption>
      </figure>
      <figure>
        <p
          className="leading-none tracking-[-0.03em]"
          style={{ fontFamily: cssFamily, fontSize: "clamp(2.4rem,7vw,4.6rem)", fontWeight: 700 }}
        >
          édition
        </p>
        <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
          700 · un second dessin, ou un Δ inventé. Ce n’est pas la même chose.
        </figcaption>
      </figure>
    </div>
  );
}
