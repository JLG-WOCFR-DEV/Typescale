import { useMemo, useState } from "react";
import type { Face } from "../data/library";
import {
  ESPACE_COPY,
  ESPACE_LAYERS,
  ESPACE_LINES,
  ESPACE_PAIRS,
  ESPACE_WORDS,
  type EspaceLayerId,
} from "../data/espace";
import { SubstituteBanner } from "../components/SubstituteBanner";
import {
  inkGap,
  metricLineEm,
  useFaceOutline,
  type LoadedFace,
  type OutlineMetrics,
  type ShapedGlyph,
  type ShapedRun,
} from "../lib/font-outline";

export function EspaceRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<EspaceLayerId>("approche");
  const [word, setWord] = useState<(typeof ESPACE_WORDS)[number]>("Hamburgevons");
  const [tracking, setTracking] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [pair, setPair] = useState<(typeof ESPACE_PAIRS)[number]>("AV");
  const [kernOn, setKernOn] = useState(true);
  const [lineEm, setLineEm] = useState<number | null>(null);

  const outline = useFaceOutline(face.id);
  const ready = outline.status === "ready" ? outline.face : null;
  const metrics = ready?.metrics ?? null;
  const hasKern = !!ready?.sheet.features.includes("kern");
  const metric = metrics ? metricLineEm(metrics) : 1.2;
  const leading = lineEm ?? metric;

  const run = useMemo(() => {
    if (!ready || layer !== "approche") return null;
    return ready.layout(word, { kern: false, trackingEm: tracking });
  }, [ready, layer, word, tracking]);

  const rawPair = useMemo(() => {
    if (!ready || layer !== "crenage") return null;
    return ready.layout(pair, { kern: false });
  }, [ready, layer, pair]);

  const kernPair = useMemo(() => {
    if (!ready || layer !== "crenage") return null;
    return ready.layout(pair, { kern: true });
  }, [ready, layer, pair]);

  const selected =
    run && picked !== null ? (run.glyphs[picked] ?? null) : null;

  const pairDelta =
    rawPair && kernPair ? kernPair.width - rawPair.width : 0;
  const gapRaw =
    rawPair && rawPair.glyphs.length >= 2
      ? inkGap(rawPair.glyphs[0], rawPair.glyphs[1])
      : null;
  const gapKern =
    kernPair && kernPair.glyphs.length >= 2
      ? inkGap(kernPair.glyphs[0], kernPair.glyphs[1])
      : null;

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {ESPACE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              08 · Espacement
            </p>
          </div>

          {layer === "approche" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <div className="flex flex-wrap gap-1">
                {ESPACE_WORDS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setWord(w);
                      setPicked(null);
                    }}
                    className="min-h-11 px-3 py-1 text-[13px]"
                    style={{
                      fontFamily: face.cssFamily,
                      opacity: word === w ? 1 : 0.4,
                      boxShadow:
                        word === w
                          ? "inset 0 -2px 0 var(--color-ink)"
                          : undefined,
                    }}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <label className="flex min-w-[12rem] flex-col gap-1 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                Interlettrage {fmtEm(tracking)}
                <input
                  type="range"
                  min={-0.06}
                  max={0.16}
                  step={0.01}
                  value={tracking}
                  onChange={(e) => setTracking(Number(e.target.value))}
                  className="w-full accent-(--color-ink)"
                  aria-label="Interlettrage"
                />
              </label>
            </div>
          )}

          {layer === "crenage" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <div className="flex gap-1">
                {ESPACE_PAIRS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPair(p)}
                    className="min-w-11 px-3 py-1 text-[28px] leading-none"
                    style={{
                      fontFamily: face.cssFamily,
                      opacity: pair === p ? 1 : 0.4,
                      boxShadow:
                        pair === p
                          ? "inset 0 -2px 0 var(--color-ink)"
                          : undefined,
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setKernOn((v) => !v)}
                disabled={!hasKern}
                className="min-h-11 px-4 text-[13px] disabled:opacity-40"
                style={{
                  background: kernOn && hasKern ? "var(--color-ink)" : undefined,
                  color: kernOn && hasKern ? "var(--color-paper)" : undefined,
                  boxShadow:
                    kernOn && hasKern
                      ? undefined
                      : "inset 0 0 0 1px var(--color-rule)",
                }}
                aria-pressed={kernOn && hasKern}
              >
                {hasKern
                  ? kernOn
                    ? "kern on"
                    : "kern off"
                  : "pas de kern"}
              </button>
            </div>
          )}

          {layer === "interligne" && metrics && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <label className="flex min-w-[16rem] flex-1 flex-col gap-1 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                Interlignage {leading.toFixed(3)} em
                <input
                  type="range"
                  min={0.9}
                  max={1.8}
                  step={0.01}
                  value={leading}
                  onChange={(e) => setLineEm(Number(e.target.value))}
                  className="w-full accent-(--color-ink)"
                  aria-label="Interlignage"
                />
              </label>
              <div className="flex gap-1">
                <PresetBtn
                  on={almost(leading, 1)}
                  onClick={() => setLineEm(1)}
                  label="1.00"
                />
                <PresetBtn
                  on={almost(leading, 1.2)}
                  onClick={() => setLineEm(1.2)}
                  label="1.20 CSS"
                />
                <PresetBtn
                  on={almost(leading, metric)}
                  onClick={() => setLineEm(metric)}
                  label="métrique"
                />
              </div>
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4">
            {outline.status === "error" && (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {outline.message}
              </p>
            )}
            {outline.status === "loading" && (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                Lecture du fichier…
              </p>
            )}
            {ready && metrics && layer === "approche" && run && (
              <RunStage
                run={run}
                metrics={metrics}
                picked={picked}
                onPick={setPicked}
              />
            )}
            {ready && metrics && layer === "crenage" && rawPair && kernPair && (
              <KernStage
                raw={rawPair}
                kerned={kernPair}
                metrics={metrics}
                showKern={kernOn && hasKern}
              />
            )}
            {ready && metrics && layer === "interligne" && (
              <LeadingStage
                face={face}
                loaded={ready}
                lineEm={leading}
                metric={metric}
              />
            )}
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches d’espacement"
          >
            {ESPACE_LAYERS.map((l) => {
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

        <EspaceAside
          layer={layer}
          selected={selected}
          metrics={metrics}
          tracking={tracking}
          hasKern={hasKern}
          pair={pair}
          pairDelta={pairDelta}
          gapRaw={gapRaw}
          gapKern={gapKern}
          metric={metric}
          leading={leading}
        />
      </div>
    </div>
  );
}

function EspaceAside({
  layer,
  selected,
  metrics,
  tracking,
  hasKern,
  pair,
  pairDelta,
  gapRaw,
  gapKern,
  metric,
  leading,
}: {
  layer: EspaceLayerId;
  selected: ShapedGlyph | null;
  metrics: OutlineMetrics | null;
  tracking: number;
  hasKern: boolean;
  pair: (typeof ESPACE_PAIRS)[number];
  pairDelta: number;
  gapRaw: number | null;
  gapKern: number | null;
  metric: number;
  leading: number;
}) {
  const meta = ESPACE_LAYERS.find((item) => item.id === layer)!;
  const collision = metrics
    ? leading + 0.001 <
      (metrics.ascent - metrics.descent) / metrics.unitsPerEm
    : false;
  return (
    <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
      <div className="border-b border-(--color-rule) px-8 py-8">
        <p className="text-[22px] leading-tight tracking-[-0.02em]">
          {meta.title}
          <span className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)">
            {meta.en}
          </span>
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
          {ESPACE_COPY[layer]}
        </p>
        {layer === "approche" && selected?.outline && metrics && (
          <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
            {selected.char} · talus G{" "}
            {fmtEm(selected.outline.leftBearing / metrics.unitsPerEm)} · talus D{" "}
            {fmtEm(selected.outline.rightBearing / metrics.unitsPerEm)} · chasse{" "}
            {fmtEm(selected.advance / metrics.unitsPerEm)}
          </p>
        )}
        {layer === "approche" && tracking !== 0 && (
          <p className="mt-4 text-[13px] text-(--color-ink)">
            Interlettrage {fmtEm(tracking)} sur chaque paire — pas une table de crénage.
          </p>
        )}
        {layer === "crenage" && metrics && (
          <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
            {hasKern ? (
              <>
                Paire {pair} : {fmtUnits(pairDelta, metrics.unitsPerEm)}. Blanc entre
                encres {gapRaw !== null ? fmtEm(gapRaw / metrics.unitsPerEm) : "—"}{" "}
                sans kern
                {gapKern !== null
                  ? `, ${fmtEm(gapKern / metrics.unitsPerEm)} avec.`
                  : "."}
              </>
            ) : (
              <>Pas de table kern dans ce fichier. La paire {pair} reste à la chasse hmtx, comme en salle 05.</>
            )}
          </p>
        )}
        {layer === "interligne" && metrics && (
          <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
            Métrique {metric.toFixed(3)} em · ascent {metrics.ascent}, descent{" "}
            {metrics.descent}, lineGap {metrics.lineGap} / {metrics.unitsPerEm}.{" "}
            {collision
              ? "Les descendantes croisent les ascendantes : trop serré pour du labeur."
              : null}
          </p>
        )}
        <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
          {ESPACE_COPY.honesty}
        </p>
      </div>
      <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
        {ESPACE_COPY.next}
      </p>
    </aside>
  );
}

function PresetBtn({
  on,
  onClick,
  label,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 px-3 text-[13px]"
      style={{
        background: on ? "var(--color-ink)" : undefined,
        color: on ? "var(--color-paper)" : undefined,
        opacity: on ? 1 : 0.55,
      }}
    >
      {label}
    </button>
  );
}

function RunStage({
  run,
  metrics,
  picked,
  onPick,
}: {
  run: ShapedRun;
  metrics: OutlineMetrics;
  picked: number | null;
  onPick: (i: number) => void;
}) {
  const pad = 80;
  const top = metrics.ascent + pad * 0.4;
  const bottom = metrics.descent - pad * 0.35;
  const left = -pad * 0.3;
  const right = run.width + pad * 0.4;
  const vb = `${left} ${-top} ${right - left} ${top - bottom}`;

  return (
    <svg
      viewBox={vb}
      className="w-full"
      overflow="visible"
      role="img"
      aria-label="Approches des glyphes"
    >
      <g transform="scale(1,-1)">
        {run.glyphs.map((g, i) => (
          <GlyphCell
            key={`${g.char}-${g.x}`}
            g={g}
            metrics={metrics}
            active={picked === i}
            onPick={() => onPick(i)}
          />
        ))}
      </g>
    </svg>
  );
}

function GlyphCell({
  g,
  metrics,
  active,
  onPick,
}: {
  g: ShapedGlyph;
  metrics: OutlineMetrics;
  active: boolean;
  onPick: () => void;
}) {
  const h = metrics.ascent - metrics.descent;
  const o = g.outline;
  const leftW = o ? Math.max(0, o.bbox.minX) : 0;
  const rightW = o ? Math.max(0, o.rightBearing) : 0;
  const overL = o ? Math.max(0, -o.bbox.minX) : 0;
  const overR = o ? Math.max(0, -o.rightBearing) : 0;

  return (
    <g transform={`translate(${g.x}, 0)`}>
      {leftW > 0 && (
        <rect
          x={0}
          y={metrics.descent}
          width={leftW}
          height={h}
          fill="currentColor"
          opacity={active ? 0.16 : 0.07}
        />
      )}
      {rightW > 0 && (
        <rect
          x={o ? o.bbox.maxX : g.advance}
          y={metrics.descent}
          width={rightW}
          height={h}
          fill="currentColor"
          opacity={active ? 0.16 : 0.07}
        />
      )}
      {overL > 0 && o && (
        <rect
          x={o.bbox.minX}
          y={metrics.descent}
          width={overL}
          height={h}
          fill="var(--color-proof)"
          opacity={0.18}
        />
      )}
      {overR > 0 && o && (
        <rect
          x={g.advance}
          y={metrics.descent}
          width={overR}
          height={h}
          fill="var(--color-proof)"
          opacity={0.18}
        />
      )}
      <line
        x1={0}
        x2={0}
        y1={metrics.descent}
        y2={metrics.ascent}
        stroke="currentColor"
        strokeWidth={active ? 4 : 1.5}
        opacity={active ? 0.55 : 0.18}
      />
      {o && <path d={o.d} fill="currentColor" />}
      <rect
        x={Math.min(0, o?.bbox.minX ?? 0)}
        y={metrics.descent}
        width={Math.max(g.advance, (o?.bbox.maxX ?? 0) - Math.min(0, o?.bbox.minX ?? 0), 1)}
        height={h}
        fill="transparent"
        className="cursor-pointer"
        onClick={onPick}
      />
    </g>
  );
}

function KernStage({
  raw,
  kerned,
  metrics,
  showKern,
}: {
  raw: ShapedRun;
  kerned: ShapedRun;
  metrics: OutlineMetrics;
  showKern: boolean;
}) {
  const first = raw.glyphs[0];
  const ghost = raw.glyphs[1];
  const live = showKern ? kerned.glyphs[1] : raw.glyphs[1];
  const width = Math.max(raw.width, kerned.width);
  const pad = 80;
  const top = metrics.ascent + pad * 0.35;
  const bottom = metrics.descent - pad * 0.3;
  const vb = `${-pad * 0.25} ${-top} ${width + pad * 0.7} ${top - bottom}`;
  const delta = (live?.x ?? 0) - (ghost?.x ?? 0);

  return (
    <svg
      viewBox={vb}
      className="w-full max-w-[44rem]"
      overflow="visible"
      role="img"
      aria-label="Paire avec et sans crénage"
    >
      <g transform="scale(1,-1)">
        {first?.outline && (
          <g transform={`translate(${first.x}, 0)`}>
            <path d={first.outline.d} fill="currentColor" />
          </g>
        )}
        {ghost?.outline && (
          <g transform={`translate(${ghost.x}, 0)`} opacity={showKern ? 0.22 : 0}>
            <path d={ghost.outline.d} fill="currentColor" />
          </g>
        )}
        {live?.outline && (
          <g transform={`translate(${live.x}, 0)`}>
            <path d={live.outline.d} fill="currentColor" />
          </g>
        )}
        {showKern && ghost && live && Math.abs(delta) > 1 && (
          <line
            x1={ghost.x}
            x2={live.x}
            y1={metrics.xHeight * 0.45}
            y2={metrics.xHeight * 0.45}
            stroke="var(--color-proof)"
            strokeWidth={8}
          />
        )}
      </g>
    </svg>
  );
}

function LeadingStage({
  face,
  loaded,
  lineEm,
  metric,
}: {
  face: Face;
  loaded: LoadedFace;
  lineEm: number;
  metric: number;
}) {
  const m = loaded.metrics;
  const collide =
    lineEm < (m.ascent - m.descent) / m.unitsPerEm - 0.001;
  const px = 22;
  const linePx = lineEm * px;

  return (
    <div className="mx-auto w-full max-w-[36rem] px-2">
      <div
        className="relative"
        style={{
          backgroundImage: `repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent ${linePx - 1}px,
            color-mix(in srgb, var(--color-ink) 22%, transparent) ${linePx - 1}px,
            color-mix(in srgb, var(--color-ink) 22%, transparent) ${linePx}px
          )`,
        }}
      >
        {ESPACE_LINES.map((line) => (
          <p
            key={line}
            className="m-0"
            style={{
              fontFamily: face.cssFamily,
              fontSize: px,
              lineHeight: lineEm,
              color: collide ? "var(--color-proof)" : undefined,
            }}
          >
            {line}
          </p>
        ))}
      </div>
      <p className="mt-6 text-[12px] text-(--color-ink-soft)">
        Corps {px} px · {linePx.toFixed(1)} px entre bases
        {almost(lineEm, metric) ? " · métrique du fichier" : ""}
        {almost(lineEm, 1.2) ? " · défaut CSS courant" : ""}
        {almost(lineEm, 1) ? " · un em, trop juste" : ""}
      </p>
    </div>
  );
}

function fmtEm(n: number): string {
  const sign = n > 0.0005 ? "+" : "";
  return `${sign}${n.toFixed(3).replace(/^-0\.000$/, "0.000")} em`;
}

function fmtUnits(n: number, upm: number): string {
  const sign = n > 0 ? "+" : "";
  return `${sign}${Math.round(n)} / ${upm} · ${fmtEm(n / upm)}`;
}

function almost(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.008;
}
