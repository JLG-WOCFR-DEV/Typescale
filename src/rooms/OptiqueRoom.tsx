import { useState } from "react";
import type { Face } from "../data/library";
import {
  FRAUNCES_VAR,
  OPTIQUE_COPY,
  OPTIQUE_LAYERS,
  type OptiqueLayerId,
} from "../data/optique";
import { SubstituteBanner } from "../components/SubstituteBanner";

export function OptiqueRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<OptiqueLayerId>("zoom");
  const meta = OPTIQUE_LAYERS.find((l) => l.id === layer)!;

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {OPTIQUE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              18 · Optique
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
            {layer === "zoom" && <ZoomStage cssFamily={face.cssFamily} />}
            {layer === "paire" && <PaireStage />}
            {layer === "approche" && <NnnnStage />}
            <pre
              className="mx-auto mt-10 max-w-[40rem] overflow-x-auto text-[12px] leading-relaxed text-(--color-ink-soft)"
              style={{
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              {layer === "zoom"
                ? `<p style="font-size:12px">édition</p>\n<p style="font-size:72px">édition</p>`
                : OPTIQUE_COPY.html}
            </pre>
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches optique"
          >
            {OPTIQUE_LAYERS.map((l) => {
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
              {OPTIQUE_COPY[layer]}
            </p>
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {OPTIQUE_COPY.honesty}
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {OPTIQUE_COPY.next}
          </p>
        </aside>
      </div>
    </div>
  );
}

function ZoomStage({ cssFamily }: { cssFamily: string }) {
  return (
    <div className="mx-auto w-full max-w-[44rem] space-y-10">
      <figure>
        <p
          className="leading-none"
          style={{ fontFamily: cssFamily, fontSize: 12 }}
        >
          édition
        </p>
        <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
          12 px · même dessin
        </figcaption>
      </figure>
      <figure>
        <p
          className="leading-none"
          style={{ fontFamily: cssFamily, fontSize: 72 }}
        >
          édition
        </p>
        <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
          72 px · homothétie, pas un titrage
        </figcaption>
      </figure>
    </div>
  );
}

function PaireStage() {
  return (
    <div className="mx-auto grid w-full max-w-[44rem] gap-10 sm:grid-cols-2">
      <OpszFigure opsz={9} label="opsz 9 · labeur, agrandi" />
      <OpszFigure opsz={144} label="opsz 144 · titrage" />
    </div>
  );
}

function NnnnStage() {
  return (
    <div className="mx-auto w-full max-w-[44rem] space-y-10">
      <OpszFigure opsz={9} word="nnnn" label="opsz 9 · approche de labeur" />
      <OpszFigure opsz={144} word="nnnn" label="opsz 144 · approche de titrage" />
    </div>
  );
}

function OpszFigure({
  opsz,
  word = "édition",
  label,
}: {
  opsz: number;
  word?: string;
  label: string;
}) {
  return (
    <figure>
      <p
        className="leading-none"
        style={{
          fontFamily: FRAUNCES_VAR,
          fontSize: 72,
          fontOpticalSizing: "none",
          fontVariationSettings: `"opsz" ${opsz}, "wght" 400`,
        }}
      >
        {word}
      </p>
      <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
        {label}
      </figcaption>
    </figure>
  );
}
