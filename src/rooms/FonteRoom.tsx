import { useEffect, useMemo, useRef, useState } from "react";
import type { Face } from "../data/library";
import { FONTE_COPY, FONTE_LAYERS, type FonteLayerId } from "../data/fonte";
import {
  groupOfChar,
  groupsWithStart,
  type CharsetGroupId,
} from "../data/charset-fr";
import { ordreFor, proofWord, startChars } from "../data/td-ordre";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { CharsetPicker } from "../components/CharsetPicker";
import { TdOrdreBlock, TdWord } from "../components/TdOrdreBlock";
import { GlyphStage, MetricLines } from "../components/GlyphStage";
import {
  findStems,
  stemWidthsAt,
  useFaceOutline,
  type GlyphOutline,
  type OutlineMetrics,
} from "../lib/font-outline";
import { compileTtf, ttfBlob, useCompiledFace } from "../lib/compile-font";
import { useTdDraft } from "../lib/td-draft";
import {
  constructionN,
  constructionO,
  outlineFromCommands,
  stemGuess,
  type TdGlyph,
} from "../lib/td-outline";
import {
  FONTMAKE_PY,
  FONTMAKE_README,
  designspaceXml,
  ufoFiles,
  withCoreGlyphs,
} from "../lib/ufo";
import { glyphsFromBundle, parseAtelierBundle } from "../lib/atelier-bundle";
import { importSvgGlyph, svgFromClipboard } from "../lib/svg-path";
import { downloadBlob, zipStore } from "../lib/zip-store";

const FAMILY = "Atelier TD";

export function FonteRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<FonteLayerId>("importer");
  const [char, setChar] = useState(() => startChars(face)[0] ?? "n");
  const [group, setGroup] = useState<CharsetGroupId>("noyau");
  const ordre = ordreFor(face);
  const steps = startChars(face);
  const groups = useMemo(() => groupsWithStart(startChars(face)), [face.id]);

  useEffect(() => {
    setChar(startChars(face)[0] ?? "n");
    setGroup("noyau");
  }, [face.id]);
  const [warn, setWarn] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const outline = useFaceOutline(face.id);
  const ready = outline.status === "ready" ? outline.face : null;
  const metrics = ready?.metrics ?? null;
  const course = ready ? ready.glyph(char) : null;
  const { glyphs, bold, upsert, upsertMany, setMasters, remove, clear } =
    useTdDraft(face.id);
  const current = glyphs.find((g) => g.char === char) ?? null;
  const meta = FONTE_LAYERS.find((l) => l.id === layer)!;

  const stageGlyph = useMemo(() => {
    if (current) return outlineFromCommands(char, current.commands, current.advance);
    return course;
  }, [current, char, course]);

  const fontUrl = useCompiledFace(
    metrics,
    { familyName: FAMILY, styleName: "Regular", weightClass: 400 },
    glyphs,
  );

  function ingest(text: string) {
    if (!metrics) return;
    if (text.includes("atelier-td-figma-v1")) {
      setWarn([
        "C’est le jeu vide (atelier-figma.json). Dessiner dans Figma, puis exporter atelier.json.",
      ]);
      return;
    }
    const bundle = parseAtelierBundle(text);
    if (bundle) {
      const reg = glyphsFromBundle(bundle, metrics, "regular");
      const bld = glyphsFromBundle(bundle, metrics, "bold");
      setWarn([...reg.warnings, ...bld.warnings]);
      if (!reg.glyphs.length && !bld.glyphs.length) return;
      setMasters(reg.glyphs.length ? reg.glyphs : glyphs, bld.glyphs);
      const first = (reg.glyphs[0] ?? bld.glyphs[0])?.char;
      if (first) {
        setChar(first);
        setGroup(groupOfChar(first, startChars(face)));
      }
      return;
    }
    const advance = course?.advanceWidth ?? metrics.unitsPerEm * 0.5;
    const got = importSvgGlyph(text, metrics, advance);
    setWarn(got.warnings);
    if (!got.commands.length) return;
    upsert({
      char,
      advance,
      commands: got.commands,
      source: "figma",
    });
  }

  function onPaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData("text/plain");
    if (parseAtelierBundle(text)) {
      e.preventDefault();
      ingest(text);
      return;
    }
    const svg = svgFromClipboard(e.nativeEvent);
    if (!svg) return;
    e.preventDefault();
    ingest(svg);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files[0];
    if (!file) {
      const text = e.dataTransfer.getData("text/plain");
      if (text.includes("<svg") || parseAtelierBundle(text)) ingest(text);
      return;
    }
    void file.text().then(ingest);
  }

  function insertConstruction() {
    if (!metrics || !ready) return;
    const nOutline = ready.glyph("n");
    const oOutline = ready.glyph("o");
    const nAdv = nOutline?.advanceWidth ?? metrics.unitsPerEm * 0.5;
    const oAdv = oOutline?.advanceWidth ?? Math.round(nAdv * 1.05);
    const stem = stemFromCourse(nOutline, metrics, nAdv);
    const xh = metrics.xHeight;
    upsertMany([
      {
        char: "n",
        advance: nAdv,
        commands: constructionN({ stem, advance: nAdv, xHeight: xh }),
        source: "construction",
      },
      {
        char: "o",
        advance: oAdv,
        commands: constructionO({ stem, advance: oAdv, xHeight: xh }),
        source: "construction",
      },
    ]);
    setChar("n");
    setWarn([]);
  }

  function downloadUfo() {
    if (!metrics) return;
    const files = [
      ...ufoFiles(
        "Atelier-Regular.ufo",
        metrics,
        { familyName: FAMILY, styleName: "Regular", weightClass: 400 },
        withCoreGlyphs(metrics, glyphs),
      ),
    ];
    if (bold.length) {
      files.push(
        ...ufoFiles(
          "Atelier-Bold.ufo",
          metrics,
          { familyName: FAMILY, styleName: "Bold", weightClass: 700 },
          withCoreGlyphs(metrics, bold),
        ),
        { name: "Atelier.designspace", text: designspaceXml(FAMILY) },
      );
    }
    files.push(
      { name: "LIRE.txt", text: FONTMAKE_README },
      { name: "make_font.py", text: FONTMAKE_PY },
    );
    downloadBlob(
      zipStore(files),
      bold.length ? "atelier-td-fontra.zip" : "atelier-td-ufo.zip",
    );
  }

  function downloadTtf() {
    if (!metrics || !glyphs.length) return;
    const buf = compileTtf(
      metrics,
      { familyName: FAMILY, styleName: "Regular", weightClass: 400 },
      glyphs,
    );
    downloadBlob(ttfBlob(buf), "Atelier-TD-Regular.ttf");
  }

  async function copyCmd() {
    try {
      await navigator.clipboard.writeText("fontmake -u Atelier-Regular.ufo -o ttf --output-dir build");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {FONTE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              12 · Fonte
            </p>
          </div>

          <div className="flex flex-col gap-3 px-8 pt-6">
            <CharsetPicker
              cssFamily={face.cssFamily}
              group={group}
              char={char}
              onGroup={setGroup}
              onChar={setChar}
              marks={new Set(glyphs.map((g) => g.char))}
              groups={groups}
              steps={steps}
            />
            <div className="flex flex-wrap gap-1">
              {layer === "importer" && (
                <>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="min-h-11 px-4 text-[13px]"
                    style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
                  >
                    Ouvrir SVG / atelier.json
                  </button>
                  <button
                    type="button"
                    onClick={insertConstruction}
                    className="min-h-11 px-4 text-[13px]"
                    style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
                  >
                    Construction du TD
                  </button>
                  {current && (
                    <button
                      type="button"
                      onClick={() => remove(char)}
                      className="min-h-11 px-4 text-[13px] text-(--color-proof)"
                    >
                      Retirer {char}
                    </button>
                  )}
                </>
              )}
              {layer === "ufo" && (
                <button
                  type="button"
                  onClick={downloadUfo}
                  disabled={!glyphs.length}
                  className="min-h-11 px-4 text-[13px]"
                  style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
                >
                  {bold.length ? "Paquet Fontra" : "Télécharger le UFO"}
                </button>
              )}
              {layer === "compile" && (
                <>
                  {!glyphs.length && (
                    <button
                      type="button"
                      onClick={insertConstruction}
                      className="min-h-11 px-4 text-[13px]"
                      style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
                    >
                      Construction du TD
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={downloadTtf}
                    disabled={!glyphs.length}
                    className="min-h-11 px-4 text-[13px]"
                    style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
                  >
                    Télécharger le TTF
                  </button>
                </>
              )}
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".svg,.json,image/svg+xml,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void f.text().then(ingest);
              e.target.value = "";
            }}
          />

          <div
            className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4"
            onPaste={onPaste}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            tabIndex={0}
          >
            {outline.status === "error" && (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">{outline.message}</p>
            )}
            {layer === "compile" && fontUrl ? (
              <Proof
                url={fontUrl}
                word={proofWord(
                  ordre,
                  glyphs.map((g) => g.char),
                )}
                note={ordre.wordNote}
              />
            ) : layer === "compile" && !glyphs.length ? (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                Pas encore de glyphe. atelier.json, SVG, ou construction du TD.
              </p>
            ) : layer === "ufo" ? (
              <UfoPreview metrics={metrics} glyphs={glyphs} bold={bold} />
            ) : stageGlyph && metrics ? (
              <div
                className="relative"
                style={{
                  outline: drag ? "2px solid var(--color-ink)" : undefined,
                  outlineOffset: 8,
                }}
              >
                <Cadran
                  glyph={stageGlyph}
                  metrics={metrics}
                  drawn={!!current}
                />
                <TdWord
                  word={ordre.word}
                  cssFamily={face.cssFamily}
                  note={ordre.wordNote}
                />
              </div>
            ) : (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {outline.status === "loading" ? "Lecture du fichier…" : "Collez un SVG Figma."}
              </p>
            )}
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches fonte"
          >
            {FONTE_LAYERS.map((l) => {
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
                    boxShadow: on ? "inset 0 -2px 0 var(--color-ink)" : undefined,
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
              {FONTE_COPY[layer]}
            </p>
            <TdOrdreBlock ordre={ordre} char={char} faceName={face.name} />
            {layer === "importer" && (
              <ul className="mt-4 space-y-1 text-[12px] leading-relaxed text-(--color-ink-soft)">
                {ordre.start.map((s, i) => (
                  <li key={s.char}>
                    {i + 1}. {s.char} Regular · Bold
                  </li>
                ))}
                <li>atelier.json → Fontra → TTF</li>
              </ul>
            )}
            {layer === "importer" && (
              <p className="mt-4 text-[13px] leading-relaxed">
                {current
                  ? current.source === "figma"
                    ? `Glyphe « ${char} » importé, ${current.commands.length} commandes.`
                    : `Glyphe « ${char} » : construction du TD, pas un dessin Figma.`
                  : "Déposez atelier.json, ou un SVG. Le cadran du cours reste en fantôme tant que rien n’est importé."}
              </p>
            )}
            {warn.map((w) => (
              <p key={w} className="mt-3 text-[13px] leading-relaxed text-(--color-proof)">
                {w}
              </p>
            ))}
            {layer === "ufo" && (
              <button
                type="button"
                onClick={copyCmd}
                className="mt-4 min-h-11 px-4 text-[13px]"
                style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
              >
                {copied ? "Copié" : "Copier fontmake -u"}
              </button>
            )}
            {glyphs.length > 0 && (
              <p className="mt-4 text-[12px] text-(--color-ink-soft)">
                Regular {glyphs.map((g) => g.char).join(" · ")}
                {bold.length
                  ? ` · Bold ${bold.map((g) => g.char).join(" · ")}`
                  : ""}
                <button type="button" onClick={clear} className="ml-3 underline">
                  Vider
                </button>
              </p>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {FONTE_COPY.honesty}
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {FONTE_COPY.next}
          </p>
        </aside>
      </div>
    </div>
  );
}

function stemFromCourse(
  glyph: GlyphOutline | null,
  metrics: OutlineMetrics,
  advance: number,
): number {
  if (!glyph) return stemGuess(metrics, advance);
  const widths = stemWidthsAt(glyph, metrics.xHeight * 0.52);
  const stems = findStems(glyph, metrics.xHeight * 0.35, metrics.xHeight * 0.75);
  if (widths[0]) return widths[0];
  if (stems[0]) return stems[0].maxX - stems[0].minX;
  return stemGuess(metrics, advance);
}

function Cadran({
  glyph,
  metrics,
  drawn,
}: {
  glyph: GlyphOutline;
  metrics: OutlineMetrics;
  drawn: boolean;
}) {
  return (
    <GlyphStage
      glyph={glyph}
      metrics={metrics}
      className="mx-auto h-[min(58vh,28rem)] w-full max-w-[40rem]"
    >
      <MetricLines glyph={glyph} metrics={metrics} />
      <g transform="scale(1,-1)">
        <path
          d={glyph.d}
          fill="currentColor"
          fillOpacity={drawn ? 0.88 : 0.1}
        />
      </g>
    </GlyphStage>
  );
}

function Proof({
  url,
  word,
  note,
}: {
  url: string;
  word: string;
  note: string;
}) {
  return (
    <div className="px-2">
      <style>{`@font-face{font-family:'Atelier TD Live';src:url('${url}') format('truetype');}`}</style>
      <p
        className="text-[clamp(2.4rem,7vw,4.5rem)] leading-none tracking-[-0.03em]"
        style={{ fontFamily: "'Atelier TD Live', IBM Plex Sans, sans-serif" }}
      >
        {word}
      </p>
      <p className="mt-3 text-[13px] text-(--color-ink-soft)">{note}</p>
      <p className="mt-2 text-[12px] text-(--color-ink-soft)">
        Lettres absentes → .notdef. Ce TTF n’est qu’un aperçu.
      </p>
    </div>
  );
}

function UfoPreview({
  metrics,
  glyphs,
  bold,
}: {
  metrics: OutlineMetrics | null;
  glyphs: TdGlyph[];
  bold: TdGlyph[];
}) {
  const n = glyphs.find((g) => g.char === "n");
  const snippet = n
    ? `glyph name="n" · ${n.commands.length} cmd · chasse ${Math.round(n.advance)}`
    : "Pas encore de n.";
  const fallback: OutlineMetrics = {
    unitsPerEm: 1000,
    ascent: 800,
    descent: -200,
    capHeight: 700,
    xHeight: 500,
    lineGap: 0,
    familyName: FAMILY,
    capFromOs2: false,
    xFromOs2: false,
  };
  const m = metrics ?? fallback;
  return (
    <div className="px-2 font-[ui-monospace,monospace] text-[13px] leading-relaxed">
      {bold.length ? <p>Atelier.designspace</p> : null}
      <p>Atelier-Regular.ufo/</p>
      <p className="pl-4 text-(--color-ink-soft)">
        fontinfo.plist
        {metrics ? ` · UPM ${metrics.unitsPerEm}` : ""}
      </p>
      <p className="pl-4">glyphs/</p>
      {withCoreGlyphs(m, glyphs).map((g) => (
        <p key={`r-${g.char}`} className="pl-8">
          {g.char === ".notdef" ? "_notdef.glif" : g.char === " " ? "space.glif" : `${g.char}.glif`}
        </p>
      ))}
      {bold.length ? (
        <>
          <p className="mt-4">Atelier-Bold.ufo/</p>
          <p className="pl-4">glyphs/</p>
          {withCoreGlyphs(m, bold).map((g) => (
            <p key={`b-${g.char}`} className="pl-8">
              {g.char === ".notdef"
                ? "_notdef.glif"
                : g.char === " "
                  ? "space.glif"
                  : `${g.char}.glif`}
            </p>
          ))}
        </>
      ) : null}
      <p className="mt-6 text-[13px] font-[family-name:var(--font-ui)]">{snippet}</p>
    </div>
  );
}
