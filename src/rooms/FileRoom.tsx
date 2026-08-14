import { useMemo, useState } from "react";
import type { Face } from "../data/library";
import {
  FILE_COPY,
  FILE_GLYPHS,
  FILE_LAYERS,
  OUTLINE_LABEL,
  type FileLayerId,
} from "../data/fichier";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { GlyphStage } from "../components/GlyphStage";
import {
  useFaceOutline,
  type FileSheet,
  type GlyphOutline,
  type OutlineMetrics,
} from "../lib/font-outline";
import { plotBezier } from "../lib/path-geom";

const FRAUNCES_VAR = '"Fraunces Variable", Fraunces, Georgia, serif';

export function FileRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<FileLayerId>("contours");
  const [char, setChar] = useState("a");
  const [opsz, setOpsz] = useState(72);

  const course = useFaceOutline(face.id);
  const variable = useFaceOutline("fraunces-var");

  const glyph = course.status === "ready" ? course.face.glyph(char) : null;
  const metrics = course.status === "ready" ? course.face.metrics : null;
  const sheet = course.status === "ready" ? course.face.sheet : null;
  const varSheet = variable.status === "ready" ? variable.face.sheet : null;
  const plot = useMemo(
    () => (glyph ? plotBezier(glyph.commands) : null),
    [glyph],
  );

  const i = FILE_LAYERS.findIndex((l) => l.id === layer);
  const meta = FILE_LAYERS[i];

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {FILE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              06 · Fichier
            </p>
          </div>

          {layer === "contours" && (
            <div className="flex flex-wrap gap-1 px-8 pt-6">
              {FILE_GLYPHS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setChar(g)}
                  className="min-w-11 px-2 py-1 text-[32px] leading-none transition-colors"
                  style={{
                    fontFamily: face.cssFamily,
                    color:
                      char === g
                        ? "var(--color-ink)"
                        : "var(--color-ink-soft)",
                    opacity: char === g ? 1 : 0.4,
                    boxShadow:
                      char === g
                        ? "inset 0 -2px 0 var(--color-ink)"
                        : undefined,
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
            {layer === "contours" &&
              (glyph && metrics && plot ? (
                <BezierStage glyph={glyph} metrics={metrics} />
              ) : (
                <p className="px-2 text-[13px] text-(--color-ink-soft)">
                  {course.status === "error"
                    ? course.message
                    : "Lecture du fichier…"}
                </p>
              ))}
            {layer === "tables" &&
              (sheet ? (
                <TableSheet sheet={sheet} plot={plot} />
              ) : (
                <p className="px-2 text-[13px] text-(--color-ink-soft)">
                  Lecture du fichier…
                </p>
              ))}
            {layer === "variable" && (
              <VariableStage opsz={opsz} onOpsz={setOpsz} />
            )}
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches du fichier"
          >
            {FILE_LAYERS.map((l) => {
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
              {FILE_COPY[layer]}
            </p>
            {layer === "contours" && plot && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                {OUTLINE_LABEL[sheet?.outline ?? "empty"]}. {plot.quadratic}{" "}
                quadratiques, {plot.cubic} cubiques, {plot.lines} segments sur
                ce {char}.
              </p>
            )}
            {layer === "variable" && (
              <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
                {FILE_COPY.honesty}
              </p>
            )}
          </div>
          <div className="flex flex-1 flex-col justify-between px-8 py-8">
            {layer === "variable" && varSheet ? (
              <ul className="space-y-3">
                {varSheet.axes.map((ax) => (
                  <li key={ax.tag} className="text-[13px] leading-snug">
                    <span className="tabular text-(--color-ink)">{ax.tag}</span>
                    <span className="text-(--color-ink-soft)">
                      {" "}
                      {ax.name} · {ax.min}–{ax.max}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] leading-relaxed text-(--color-ink-soft)">
                {sheet
                  ? `${sheet.postscriptName}. ${sheet.numGlyphs} glyphes, ${sheet.unitsPerEm} u.e.`
                  : ""}
              </p>
            )}
            <p className="mt-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {FILE_COPY.next}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function BezierStage({
  glyph,
  metrics,
}: {
  glyph: GlyphOutline;
  metrics: OutlineMetrics;
}) {
  const plot = plotBezier(glyph.commands);
  const r = Math.max(8, metrics.unitsPerEm * 0.012);
  const rOff = r * 0.85;

  return (
    <GlyphStage
      glyph={glyph}
      metrics={metrics}
      className="mx-auto h-[min(58vh,28rem)] w-full max-w-[40rem]"
      overlays={
        <>
          <path
            d={glyph.d}
            fill="var(--color-ink)"
            fillOpacity={0.08}
            stroke="var(--color-ink)"
            strokeWidth={Math.max(4, metrics.unitsPerEm * 0.006)}
          />
          {plot.handles.map((h, i) => (
            <line
              key={i}
              x1={h.x1}
              y1={h.y1}
              x2={h.x2}
              y2={h.y2}
              stroke="var(--color-proof)"
              strokeWidth={Math.max(2, metrics.unitsPerEm * 0.003)}
              opacity={0.85}
            />
          ))}
          {plot.offCurve.map((p, i) => (
            <circle
              key={`off-${i}`}
              cx={p.x}
              cy={p.y}
              r={rOff}
              fill="var(--color-paper)"
              stroke="var(--color-proof)"
              strokeWidth={Math.max(3, metrics.unitsPerEm * 0.004)}
            />
          ))}
          {plot.onCurve.map((p, i) => (
            <rect
              key={`on-${i}`}
              x={p.x - r}
              y={p.y - r}
              width={r * 2}
              height={r * 2}
              fill="var(--color-ink)"
            />
          ))}
        </>
      }
    />
  );
}

function TableSheet({
  sheet,
  plot,
}: {
  sheet: FileSheet;
  plot: ReturnType<typeof plotBezier> | null;
}) {
  const rows = [
    {
      k: sheet.type,
      v: "Enveloppe. Ce n’est pas un troisième format de dessin.",
    },
    {
      k: sheet.outline === "cubic" ? "CFF" : "glyf",
      v:
        sheet.outline === "quadratic"
          ? "TrueType. Un point de contrôle par courbe."
          : sheet.outline === "cubic"
            ? "PostScript. Deux poignées par courbe."
            : OUTLINE_LABEL[sheet.outline],
    },
    {
      k: "hmtx",
      v: `Chasse brute. ${sheet.unitsPerEm} unités d’œil.`,
    },
    {
      k: "OS/2",
      v: "Hauteur de capitale et d’x lues dans la table, pas inventées.",
    },
    {
      k: "GPOS / GSUB",
      v: sheet.features.length
        ? sheet.features.slice(0, 8).join(" · ")
        : "Aucune feature déclarée.",
    },
    {
      k: "fvar",
      v: sheet.axes.length
        ? sheet.axes.map((a) => a.tag).join(" · ")
        : "Absente. Ce fichier est une instance, pas une famille variable.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[38rem] px-2">
      <p className="text-[clamp(1.6rem,3vw,2.1rem)] tracking-[-0.03em]">
        {sheet.postscriptName}
      </p>
      <p className="mt-2 text-[13px] text-(--color-ink-soft)">
        {sheet.familyName} · {sheet.numGlyphs} glyphes
        {plot
          ? ` · ${plot.onCurve.length} points sur ce glyphe`
          : ""}
      </p>
      <dl className="mt-8 divide-y divide-(--color-rule)">
        {rows.map((row) => (
          <div
            key={row.k}
            className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 py-3"
          >
            <dt className="text-[13px] tabular text-(--color-ink)">{row.k}</dt>
            <dd className="text-[13px] leading-relaxed text-(--color-ink-soft)">
              {row.v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function VariableStage({
  opsz,
  onOpsz,
}: {
  opsz: number;
  onOpsz: (n: number) => void;
}) {
  return (
    <div className="flex flex-col items-center px-2">
      <p
        className="leading-none"
        style={{
          fontFamily: FRAUNCES_VAR,
          fontSize: "clamp(6rem, 18vw, 11rem)",
          fontVariationSettings: `"opsz" ${opsz}, "wght" 400`,
        }}
      >
        a
      </p>
      <label className="mt-8 flex w-full max-w-[28rem] flex-col gap-2 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
        opsz {opsz}
        <input
          type="range"
          min={9}
          max={144}
          value={opsz}
          onChange={(e) => onOpsz(Number(e.target.value))}
          className="w-full accent-(--color-ink)"
          aria-valuemin={9}
          aria-valuemax={144}
          aria-valuenow={opsz}
          aria-label="Taille optique"
        />
        <span className="flex justify-between font-normal tracking-normal normal-case">
          <span>9 · labeur</span>
          <span>144 · titrage</span>
        </span>
      </label>
    </div>
  );
}
