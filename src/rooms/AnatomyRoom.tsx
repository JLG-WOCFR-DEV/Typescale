import { useEffect, useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Face } from "../data/library";
import {
  ANATOMY_GLYPHS,
  ANATOMY_TERMS,
  preferredGlyph,
  type AnatomyTermId,
} from "../data/anatomy";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { GlyphStage, MetricLines } from "../components/GlyphStage";
import {
  findStems,
  useFaceOutline,
  type GlyphOutline,
  type OutlineMetrics,
} from "../lib/font-outline";

const fill = {
  fill: "var(--color-proof)",
  fillOpacity: 0.4,
  stroke: "none",
} as const;

export function AnatomyRoom({ face }: { face: Face }) {
  const { t, i18n } = useTranslation("rooms");
  const outline = useFaceOutline(face.id);
  const [char, setChar] = useState("n");
  const [term, setTerm] = useState<AnatomyTermId>("stem");
  const clipId = useId().replace(/:/g, "");
  const active = ANATOMY_TERMS.find((t) => t.id === term)!;
  const activeCopy = t(($) => $.anatomy.terms[term], {
    returnObjects: true,
  });
  const glossLang = i18n.resolvedLanguage === "en" ? "fr" : "en";

  useEffect(() => {
    setChar((c) => preferredGlyph(active, c));
  }, [term, active]);

  const glyph =
    outline.status === "ready" ? outline.face.glyph(char) : null;
  const metrics = outline.status === "ready" ? outline.face.metrics : null;
  const binocular =
    glyph && char === "g"
      ? glyph.contours.filter((c) => c.hole).length >= 2
      : null;

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="flex min-h-[70vh] flex-col">
          <header className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="text-[clamp(1.75rem,3vw,2.35rem)] tracking-[-0.03em]">
              {t(($) => $.anatomy.title)}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              {t(($) => $.anatomy.roomLabel)}
            </p>
          </header>

          <div className="flex flex-wrap gap-1 px-8 pt-6">
            {ANATOMY_GLYPHS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setChar(g)}
                aria-label={t(($) => $.anatomy.glyphLabel, { glyph: g })}
                aria-pressed={char === g}
                className={`min-w-11 px-2 py-1 text-[32px] leading-none transition-colors ${
                  char === g
                    ? "text-(--color-ink)"
                    : "text-(--color-ink-soft) opacity-45 hover:opacity-100"
                }`}
                style={{
                  fontFamily: face.cssFamily,
                  boxShadow:
                    char === g ? "inset 0 -2px 0 var(--color-ink)" : undefined,
                }}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 px-4 py-4">
            {glyph && metrics ? (
              <GlyphCanvas
                glyph={glyph}
                metrics={metrics}
                term={term}
                clipId={clipId}
              />
            ) : (
              <p className="px-4 text-[13px] text-(--color-ink-soft)">
                {outline.status === "error"
                  ? t(($) => $.anatomy.status.fileError)
                  : t(($) => $.anatomy.status.loading)}
              </p>
            )}
          </div>

          {metrics && glyph && (
            <dl className="grid grid-cols-2 gap-x-8 gap-y-2 border-t border-(--color-rule) px-8 py-5 text-[12px] sm:grid-cols-4">
              <Metric label="UPM" value={metrics.unitsPerEm} />
              <Metric
                label={t(($) => $.anatomy.metrics.advance)}
                value={Math.round(glyph.advanceWidth)}
              />
              <Metric
                label={t(($) => $.anatomy.metrics.leftBearing)}
                value={Math.round(glyph.leftBearing)}
              />
              <Metric
                label={t(($) => $.anatomy.metrics.rightBearing)}
                value={Math.round(glyph.rightBearing)}
              />
              <Metric
                label="hhea asc."
                value={metrics.ascent}
              />
              <Metric label="hhea desc." value={metrics.descent} />
              <Metric
                label={metrics.capFromOs2 ? "OS/2 cap" : "H bbox"}
                value={Math.round(metrics.capHeight)}
              />
              <Metric
                label={metrics.xFromOs2 ? "OS/2 x" : "x bbox"}
                value={Math.round(metrics.xHeight)}
              />
            </dl>
          )}
        </section>

        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
          <div className="border-b border-(--color-rule) px-8 py-8">
            <p className="text-[22px] leading-tight tracking-[-0.02em]">
              {activeCopy.title}
              <span
                lang={glossLang}
                className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)"
              >
                {activeCopy.gloss}
              </span>
            </p>
            <p className="mt-4 text-[14px] leading-relaxed text-(--color-ink-soft)">
              {activeCopy.definition}
            </p>
            {binocular !== null && (term === "ear" || term === "loop" || char === "g") && (
              <p className="mt-3 text-[12px] text-(--color-ink-soft)">
                {binocular
                  ? t(($) => $.anatomy.binocular.yes)
                  : t(($) => $.anatomy.binocular.no)}
              </p>
            )}
          </div>
          <nav
            className="flex-1 overflow-y-auto py-3"
            aria-label={t(($) => $.anatomy.termNavigation)}
          >
            {ANATOMY_TERMS.map((anatomyTerm) => {
              const on = anatomyTerm.id === term;
              const localized = t(($) => $.anatomy.terms[anatomyTerm.id], {
                returnObjects: true,
              });
              return (
                <button
                  key={anatomyTerm.id}
                  type="button"
                  onClick={() => setTerm(anatomyTerm.id)}
                  aria-pressed={on}
                  className={`flex w-full items-baseline justify-between gap-3 px-8 py-2 text-left transition-colors ${
                    on
                      ? "bg-(--color-ink) text-(--color-paper)"
                      : "text-(--color-ink-soft) hover:text-(--color-ink)"
                  }`}
                >
                  <span className="text-[13px]">{localized.title}</span>
                  <span lang={glossLang} className="text-[11px] opacity-50">
                    {localized.gloss}
                  </span>
                </button>
              );
            })}
          </nav>
          <p className="border-t border-(--color-rule) px-8 py-4 text-[11px] leading-relaxed text-(--color-ink-soft)">
            {t(($) => $.anatomy.footer, {
              family: metrics ? ` (${metrics.familyName})` : "",
            })}
          </p>
        </aside>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <dt className="text-(--color-ink-soft)">{label}</dt>
      <dd className="tabular text-(--color-ink)">{value}</dd>
    </div>
  );
}

function GlyphCanvas({
  glyph,
  metrics,
  term,
  clipId,
}: {
  glyph: GlyphOutline;
  metrics: OutlineMetrics;
  term: AnatomyTermId;
  clipId: string;
}) {
  const metricActive =
    term === "baseline" ||
    term === "xheight" ||
    term === "capheight" ||
    term === "ascender" ||
    term === "descender"
      ? term
      : null;

  return (
    <GlyphStage
      glyph={glyph}
      metrics={metrics}
      className="h-full min-h-[420px] w-full"
    >
      <MetricLines glyph={glyph} metrics={metrics} active={metricActive} />
      <g transform="scale(1,-1)">
        <defs>
          <clipPath id={clipId}>
            <path d={glyph.d} />
          </clipPath>
        </defs>
        <path
          d={glyph.d}
          fill="var(--color-ink)"
          fillOpacity={0.22}
          stroke="var(--color-ink)"
          strokeWidth={14}
        />
        <Hits glyph={glyph} metrics={metrics} term={term} clipId={clipId} />
      </g>
    </GlyphStage>
  );
}

function Hits({
  glyph,
  metrics,
  term,
  clipId,
}: {
  glyph: GlyphOutline;
  metrics: OutlineMetrics;
  term: AnatomyTermId;
  clipId: string;
}) {
  const stems = useMemo(
    () => findStems(glyph, metrics.descent * 0.2, metrics.capHeight),
    [glyph, metrics],
  );

  if (term === "counter") {
    return glyph.contours.flatMap((contour) =>
      contour.hole
        ? [<path key={contour.d} d={contour.d} {...fill} />]
        : [],
    );
  }

  if (term === "bowl") {
    const outer = glyph.contours
      .filter((c) => !c.hole)
      .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))[0];
    return outer ? <path d={outer.d} {...fill} /> : null;
  }

  if (term === "stem") {
    return (
      <g clipPath={`url(#${clipId})`}>
        {stems.map((s, i) => (
          <rect
            key={i}
            x={s.minX - 6}
            y={metrics.descent}
            width={Math.max(18, s.maxX - s.minX + 12)}
            height={metrics.ascent - metrics.descent}
            {...fill}
          />
        ))}
      </g>
    );
  }

  if (term === "sidebearing") {
    return (
      <g>
        <rect
          x={Math.min(0, glyph.bbox.minX)}
          y={metrics.descent}
          width={Math.abs(glyph.leftBearing) || 8}
          height={metrics.ascent - metrics.descent}
          fill="var(--color-proof)"
          fillOpacity={0.22}
        />
        <rect
          x={glyph.bbox.maxX}
          y={metrics.descent}
          width={Math.max(8, glyph.rightBearing)}
          height={metrics.ascent - metrics.descent}
          fill="var(--color-proof)"
          fillOpacity={0.22}
        />
      </g>
    );
  }

  if (term === "loop") {
    const below = glyph.contours.filter((c) => c.bbox.maxY < metrics.xHeight * 0.35);
    if (below.length) {
      return below.map((c, i) => <path key={i} d={c.d} {...fill} />);
    }
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={glyph.bbox.minX}
          y={metrics.descent}
          width={glyph.bbox.maxX - glyph.bbox.minX}
          height={-metrics.descent}
          {...fill}
        />
      </g>
    );
  }

  if (term === "ear") {
    const mid = (glyph.bbox.minX + glyph.bbox.maxX) / 2;
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={mid}
          y={metrics.xHeight * 0.75}
          width={glyph.bbox.maxX - mid + 20}
          height={metrics.ascent - metrics.xHeight * 0.75}
          {...fill}
        />
      </g>
    );
  }

  if (term === "tail") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={(glyph.bbox.minX + glyph.bbox.maxX) / 2}
          y={metrics.descent}
          width={(glyph.bbox.maxX - glyph.bbox.minX) / 2 + 40}
          height={metrics.xHeight * 0.45 - metrics.descent}
          {...fill}
        />
      </g>
    );
  }

  if (term === "crossbar") {
    const y = charY(glyph, 0.52);
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={glyph.bbox.minX}
          y={y - 28}
          width={glyph.bbox.maxX - glyph.bbox.minX}
          height={56}
          {...fill}
        />
      </g>
    );
  }

  if (term === "shoulder") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={glyph.bbox.minX}
          y={metrics.xHeight * 0.55}
          width={glyph.bbox.maxX - glyph.bbox.minX}
          height={metrics.ascent - metrics.xHeight * 0.55}
          {...fill}
        />
      </g>
    );
  }

  if (term === "serif") {
    return (
      <g clipPath={`url(#${clipId})`}>
        {stems.map((s, i) => (
          <g key={i}>
            <rect
              x={s.minX - 40}
              y={-18}
              width={s.maxX - s.minX + 80}
              height={36}
              {...fill}
            />
            <rect
              x={s.minX - 40}
              y={metrics.xHeight - 18}
              width={s.maxX - s.minX + 80}
              height={36}
              {...fill}
            />
          </g>
        ))}
      </g>
    );
  }

  if (term === "aperture" || term === "terminal") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={glyph.bbox.maxX - (glyph.bbox.maxX - glyph.bbox.minX) * 0.4}
          y={
            term === "terminal"
              ? metrics.xHeight * 0.55
              : metrics.xHeight * 0.15
          }
          width={(glyph.bbox.maxX - glyph.bbox.minX) * 0.5}
          height={
            term === "terminal"
              ? metrics.ascent - metrics.xHeight * 0.45
              : metrics.xHeight * 0.7
          }
          {...fill}
        />
      </g>
    );
  }

  if (term === "ascender") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={glyph.bbox.minX}
          y={metrics.xHeight}
          width={glyph.bbox.maxX - glyph.bbox.minX}
          height={metrics.ascent - metrics.xHeight}
          {...fill}
        />
      </g>
    );
  }

  if (term === "descender") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={glyph.bbox.minX}
          y={metrics.descent}
          width={glyph.bbox.maxX - glyph.bbox.minX}
          height={-metrics.descent}
          {...fill}
        />
      </g>
    );
  }

  return null;
}

function charY(glyph: GlyphOutline, t: number) {
  return glyph.bbox.minY + (glyph.bbox.maxY - glyph.bbox.minY) * t;
}
