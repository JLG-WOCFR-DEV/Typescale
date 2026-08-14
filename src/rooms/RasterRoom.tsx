import { useEffect, useMemo, useRef, useState } from "react";
import type { Face } from "../data/library";
import {
  INK,
  INK_RGB,
  PAPER,
  PAPER_RGB,
  RASTER_COPY,
  RASTER_GLYPHS,
  RASTER_LAYERS,
  RASTER_PX,
  type RasterLayerId,
} from "../data/raster";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { stemWidthsAt, useFaceOutline } from "../lib/font-outline";
import {
  paintBitmap,
  rasterGlyph,
  thresholdBitmap,
} from "../lib/raster";

const FRAUNCES_VAR = '"Fraunces Variable", Fraunces, Georgia, serif';

export function RasterRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<RasterLayerId>("pixels");
  const [px, setPx] = useState<(typeof RASTER_PX)[number]>(11);
  const [char, setChar] = useState<(typeof RASTER_GLYPHS)[number]>("n");
  const [dpr, setDpr] = useState(1);

  const outline = useFaceOutline(face.id);
  const meta = RASTER_LAYERS.find((l) => l.id === layer)!;
  const dark = layer !== "opsz";

  useEffect(() => {
    setDpr(window.devicePixelRatio || 1);
  }, []);

  const stem = useMemo(() => {
    if (outline.status !== "ready") return null;
    const g = outline.face.glyph("n");
    const m = outline.face.metrics;
    if (!g) return null;
    const widths = stemWidthsAt(g, m.xHeight * 0.52);
    if (!widths.length) return null;
    return (widths[0] / m.unitsPerEm) * px;
  }, [outline, px]);

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section
          className="relative flex min-h-[70vh] flex-col"
          style={{
            background: dark ? "#12110e" : "var(--color-paper)",
            color: dark ? "#e6e3db" : "var(--color-ink)",
          }}
        >
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {RASTER_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] uppercase opacity-50">
              07 · Raster
            </p>
          </div>

          {layer !== "opsz" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <div className="flex gap-1">
                {RASTER_GLYPHS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setChar(g)}
                    className="min-w-11 px-2 py-1 text-[32px] leading-none"
                    style={{
                      fontFamily: face.cssFamily,
                      opacity: char === g ? 1 : 0.4,
                      boxShadow: char === g
                        ? "inset 0 -2px 0 currentColor"
                        : undefined,
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {RASTER_PX.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPx(n)}
                    className="min-h-11 px-3 py-1 text-[13px] tabular"
                    style={{
                      background:
                        px === n
                          ? dark
                            ? "#e6e3db"
                            : "#12110e"
                          : undefined,
                      color:
                        px === n
                          ? dark
                            ? "#12110e"
                            : "#e6e3db"
                          : undefined,
                      opacity: px === n ? 1 : 0.45,
                    }}
                  >
                    {n} px
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto px-6 py-6">
            {layer === "pixels" && (
              <PixelView
                family={face.cssFamily}
                char={char}
                px={px}
                threshold={false}
              />
            )}
            {layer === "hinting" && (
              <div className="flex flex-wrap items-end justify-center gap-10">
                <figure>
                  <PixelView
                    family={face.cssFamily}
                    char={char}
                    px={px}
                    threshold={false}
                  />
                  <figcaption className="mt-3 text-center text-[11px] tracking-[0.12em] uppercase opacity-50">
                    Navigateur
                  </figcaption>
                </figure>
                <figure>
                  <PixelView
                    family={face.cssFamily}
                    char={char}
                    px={px}
                    threshold
                  />
                  <figcaption className="mt-3 text-center text-[11px] tracking-[0.12em] uppercase opacity-50">
                    Seuil 45 %
                  </figcaption>
                </figure>
              </div>
            )}
            {layer === "opsz" && <OpszStage />}
          </div>

          <nav
            className="flex border-t px-2 py-2"
            style={{ borderColor: dark ? "#e6e3db33" : "var(--color-rule)" }}
            aria-label="Couches raster"
          >
            {RASTER_LAYERS.map((l) => {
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
                    boxShadow: on ? "inset 0 -2px 0 currentColor" : undefined,
                  }}
                >
                  <span className="block text-[10px] tracking-[0.14em] uppercase opacity-70">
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
              {RASTER_COPY[layer]}
            </p>
            {layer !== "opsz" && stem !== null && (
              <p className="mt-4 text-[13px] text-(--color-ink)">
                Fût du n, chasse réelle :{" "}
                <span className="tabular">{stem.toFixed(2)}</span> px CSS à{" "}
                {px} px. Moins de deux pixels : le hinting existait pour ça.
              </p>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {RASTER_COPY.honesty} dpr {dpr}.
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {RASTER_COPY.next}
          </p>
        </aside>
      </div>
    </div>
  );
}

function PixelView({
  family,
  char,
  px,
  threshold,
}: {
  family: string;
  char: string;
  px: number;
  threshold: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    setErr(null);
    rasterGlyph({ cssFamily: family, char, px, paper: PAPER, ink: INK })
      .then((bmp) => {
        if (cancel || !ref.current) return;
        const used = threshold
          ? thresholdBitmap(bmp, PAPER_RGB, INK_RGB)
          : bmp;
        const mag = Math.max(10, Math.min(26, Math.floor(440 / used.height)));
        paintBitmap(ref.current, used, mag);
      })
      .catch((e: unknown) => {
        if (!cancel)
          setErr(e instanceof Error ? e.message : "Raster impossible");
      });
    return () => {
      cancel = true;
    };
  }, [family, char, px, threshold]);

  return (
    <div>
      {err && (
        <p className="text-[13px] opacity-60">{err}</p>
      )}
      <canvas
        ref={ref}
        className="max-w-full"
        style={{ imageRendering: "pixelated" }}
        aria-label={`${char} à ${px} pixels CSS${threshold ? ", seuil" : ""}`}
      />
    </div>
  );
}

function OpszStage() {
  return (
    <div className="flex w-full max-w-[40rem] flex-col gap-10 px-2">
      <OpszRow px={11} />
      <OpszRow px={72} />
    </div>
  );
}

function OpszRow({ px }: { px: 11 | 72 }) {
  return (
    <div>
      <p className="mb-3 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
        Corps {px} px
      </p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <figure>
          <p
            className="leading-none"
            style={{
              fontFamily: FRAUNCES_VAR,
              fontSize: px,
              fontOpticalSizing: "auto",
              fontVariationSettings: `"wght" 400`,
            }}
          >
            Hamburgevons
          </p>
          <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
            opsz auto ({px})
          </figcaption>
        </figure>
        <figure>
          <p
            className="leading-none"
            style={{
              fontFamily: FRAUNCES_VAR,
              fontSize: px,
              fontOpticalSizing: "none",
              fontVariationSettings: `"opsz" 144, "wght" 400`,
            }}
          >
            Hamburgevons
          </p>
          <figcaption className="mt-2 text-[12px] text-(--color-ink-soft)">
            opsz 144 forcé
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
