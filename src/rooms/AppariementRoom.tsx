import { useEffect, useMemo, useState } from "react";
import { FACES, type Face } from "../data/library";
import {
  PAIR_COPY,
  PAIR_LAYERS,
  PAIR_PAGE,
  PAIR_SUGGEST,
  PAIR_TRAPS,
  defaultPartnerId,
  faceById,
  sameFontFile,
  voxOf,
  type PairLayerId,
} from "../data/appariement";
import { SubstituteBanner } from "../components/SubstituteBanner";
import {
  useFaceOutline,
  type LoadedFace,
  type OutlineMetrics,
} from "../lib/font-outline";

const X_CSS = 72;

export function AppariementRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<PairLayerId>("voix");
  const [partnerId, setPartnerId] = useState(() => defaultPartnerId(face));
  const [swapped, setSwapped] = useState(false);
  const [matchX, setMatchX] = useState(false);
  const [trapId, setTrapId] = useState(PAIR_TRAPS[0].id);

  useEffect(() => {
    setPartnerId((id) => (id === face.id ? defaultPartnerId(face) : id));
  }, [face]);

  const partner = faceById(partnerId);
  const titre = swapped ? face : partner;
  const labeur = swapped ? partner : face;
  const trap = PAIR_TRAPS.find((t) => t.id === trapId)!;
  const trapTitre = faceById(trap.titreId);
  const trapLabeur = faceById(trap.labeurId);
  const meta = PAIR_LAYERS.find((l) => l.id === layer)!;

  const outlineA = useFaceOutline(face.id);
  const outlineB = useFaceOutline(partnerId);
  const readyA = outlineA.status === "ready" ? outlineA.face : null;
  const readyB = outlineB.status === "ready" ? outlineB.face : null;

  const same = sameFontFile(face.id, partnerId);
  const sameRole = face.id === partnerId;

  const xStats = useMemo(() => {
    if (!readyA || !readyB) return null;
    return {
      a: xEm(readyA.metrics),
      b: xEm(readyB.metrics),
      matched: X_CSS * (xEm(readyA.metrics) / xEm(readyB.metrics)),
    };
  }, [readyA, readyB]);

  return (
    <div>
      {layer !== "pieges" && <SubstituteBanner face={face} />}
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {PAIR_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              10 · Font pairing
            </p>
          </div>

          {layer === "voix" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <div className="flex flex-wrap gap-1">
                {PAIR_SUGGEST.filter((id) => id !== face.id).map((id) => {
                  const f = faceById(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPartnerId(id)}
                      className="min-h-11 px-3 text-[13px]"
                      style={{
                        background:
                          partnerId === id ? "var(--color-ink)" : undefined,
                        color:
                          partnerId === id ? "var(--color-paper)" : undefined,
                        opacity: partnerId === id ? 1 : 0.5,
                      }}
                    >
                      {f.name}
                    </button>
                  );
                })}
                <select
                  id="pair-partner"
                  value={partnerId}
                  onChange={(e) => setPartnerId(e.target.value)}
                  aria-label="Face partenaire"
                  className="min-h-11 border-0 border-b border-(--color-ink) bg-transparent px-2 text-[13px] outline-none"
                >
                  {FACES.filter((f) => f.id !== face.id).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                      {f.substitute ? " · subst." : ""}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setSwapped((v) => !v)}
                className="min-h-11 px-4 text-[13px]"
                style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
              >
                Permuter
              </button>
            </div>
          )}

          {layer === "xheight" && (
            <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
              <p className="text-[13px] text-(--color-ink-soft)">
                {face.name} à {X_CSS} px · {partner.name}{" "}
                {matchX && xStats
                  ? `à ${xStats.matched.toFixed(1)} px`
                  : `à ${X_CSS} px`}
              </p>
              <button
                type="button"
                onClick={() => setMatchX((v) => !v)}
                className="min-h-11 px-4 text-[13px]"
                style={{
                  background: matchX ? "var(--color-ink)" : undefined,
                  color: matchX ? "var(--color-paper)" : undefined,
                  boxShadow: matchX
                    ? undefined
                    : "inset 0 0 0 1px var(--color-rule)",
                }}
                aria-pressed={matchX}
              >
                {matchX ? "x alignés" : "même corps"}
              </button>
            </div>
          )}

          {layer === "pieges" && (
            <div className="flex flex-wrap gap-1 px-8 pt-6">
              {PAIR_TRAPS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrapId(t.id)}
                  className="min-h-11 px-4 text-[13px]"
                  style={{
                    background: trapId === t.id ? "var(--color-ink)" : undefined,
                    color: trapId === t.id ? "var(--color-paper)" : undefined,
                    opacity: trapId === t.id ? 1 : 0.5,
                  }}
                >
                  {t.title}
                </button>
              ))}
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col justify-center px-8 py-8">
            {layer === "voix" && (
              <VoicePage titre={titre} labeur={labeur} />
            )}
            {layer === "xheight" &&
              (readyA && readyB ? (
                <XHeightStage
                  a={readyA}
                  b={readyB}
                  nameA={face.name}
                  nameB={partner.name}
                  match={matchX}
                />
              ) : (
                <p className="text-[13px] text-(--color-ink-soft)">
                  {outlineA.status === "error"
                    ? outlineA.message
                    : outlineB.status === "error"
                      ? outlineB.message
                      : "Lecture des fichiers…"}
                </p>
              ))}
            {layer === "pieges" && (
              <VoicePage
                titre={trapTitre}
                labeur={trapLabeur}
                labeurPx={trap.labeurPx}
              />
            )}
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches de font pairing"
          >
            {PAIR_LAYERS.map((l) => {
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
              {PAIR_COPY[layer]}
            </p>
            {layer === "voix" && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                Titrage {titre.name} ({voxOf(titre)}) · labeur {labeur.name} (
                {voxOf(labeur)}).
                {sameRole
                  ? " Une seule face : c’était la salle 09."
                  : same
                    ? " Même fichier sous deux noms."
                    : null}{" "}
                {partner.substitute
                  ? `${partner.name} s’affiche en ${partner.cssFamily.split(",")[0].replace(/"/g, "")}.`
                  : null}
              </p>
            )}
            {layer === "xheight" && xStats && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                {face.name} {xStats.a.toFixed(3)} em · {partner.name}{" "}
                {xStats.b.toFixed(3)} em. Pour aligner les x, {partner.name} à{" "}
                <span className="tabular">{xStats.matched.toFixed(1)} px</span>{" "}
                si {face.name} est à {X_CSS} px
                {same ? ". Même fichier : le rapport est 1." : "."}
              </p>
            )}
            {layer === "pieges" && (
              <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink)">
                {trap.verdict}
              </p>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {PAIR_COPY.honesty}
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {PAIR_COPY.next}
          </p>
        </aside>
      </div>
    </div>
  );
}

function VoicePage({
  titre,
  labeur,
  labeurPx = 15,
}: {
  titre: Face;
  labeur: Face;
  labeurPx?: number;
}) {
  return (
    <article className="mx-auto w-full max-w-[36rem]">
      <p className="mb-3 text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
        {titre.name}
        {titre.substitute ? " · subst." : ""} → {labeur.name}
        {labeur.substitute ? " · subst." : ""}
      </p>
      <h2
        className="m-0 max-w-[14ch] text-[clamp(2.4rem,6vw,3.6rem)] leading-[1.02] tracking-[-0.03em]"
        style={{ fontFamily: titre.cssFamily, fontWeight: 400 }}
      >
        {PAIR_PAGE.titre}
      </h2>
      <p
        className="m-0 mt-[1.35em] max-w-[38rem]"
        style={{
          fontFamily: labeur.cssFamily,
          fontSize: labeurPx,
          lineHeight: 1.45,
          color:
            labeurPx <= 11 ? "var(--color-proof)" : undefined,
        }}
      >
        {PAIR_PAGE.labeur}
      </p>
    </article>
  );
}

function XHeightStage({
  a,
  b,
  nameA,
  nameB,
  match,
}: {
  a: LoadedFace;
  b: LoadedFace;
  nameA: string;
  nameB: string;
  match: boolean;
}) {
  const ga = a.glyph("n");
  const gb = b.glyph("n");
  if (!ga || !gb) {
    return (
      <p className="text-[13px] text-(--color-ink-soft)">Pas de glyphe n.</p>
    );
  }
  const cssA = X_CSS;
  const cssB = match
    ? X_CSS * (xEm(a.metrics) / xEm(b.metrics))
    : X_CSS;
  const sA = cssA / a.metrics.unitsPerEm;
  const sB = cssB / b.metrics.unitsPerEm;
  const xA = a.metrics.xHeight * sA;
  const xB = b.metrics.xHeight * sB;
  const gap = 36;
  const wA = ga.advanceWidth * sA;
  const wB = gb.advanceWidth * sB;
  const width = wA + gap + wB;
  const top =
    Math.max(a.metrics.ascent * sA, b.metrics.ascent * sB) + 16;
  const bottom =
    Math.min(a.metrics.descent * sA, b.metrics.descent * sB) - 28;
  const vb = `${-8} ${-top} ${width + 16} ${top - bottom}`;

  return (
    <div className="mx-auto w-full max-w-[40rem]">
      <svg
        viewBox={vb}
        className="w-full"
        overflow="visible"
        role="img"
        aria-label={`n de ${nameA} et ${nameB}${match ? ", hauteurs d’x alignées" : ", même corps CSS"}`}
      >
        <g transform="scale(1,-1)">
          <g transform={`scale(${sA})`}>
            <path d={ga.d} fill="currentColor" />
          </g>
          <g transform={`translate(${wA + gap}, 0) scale(${sB})`}>
            <path d={gb.d} fill="currentColor" />
          </g>
          <line
            x1={-8}
            x2={width + 8}
            y1={xA}
            y2={xA}
            stroke="var(--color-proof)"
            strokeWidth={1.5}
          />
          {!match && Math.abs(xB - xA) > 0.6 && (
            <line
              x1={wA + gap - 8}
              x2={width + 8}
              y1={xB}
              y2={xB}
              stroke="var(--color-proof)"
              strokeWidth={1.5}
              opacity={0.35}
            />
          )}
        </g>
        <text
          x={0}
          y={-bottom - 8}
          fill="currentColor"
          fontSize={11}
          fontFamily="IBM Plex Sans, sans-serif"
          opacity={0.55}
        >
          {nameA}
        </text>
        <text
          x={wA + gap}
          y={-bottom - 8}
          fill="currentColor"
          fontSize={11}
          fontFamily="IBM Plex Sans, sans-serif"
          opacity={0.55}
        >
          {nameB}
        </text>
      </svg>
    </div>
  );
}

function xEm(m: OutlineMetrics): number {
  return m.xHeight / m.unitsPerEm;
}
