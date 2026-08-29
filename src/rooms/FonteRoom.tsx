import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Face } from "../data/library";
import { FONTE_LAYERS, type FonteLayerId } from "../data/fonte";
import {
  groupOfChar,
  groupsWithStart,
  type CharsetGroupId,
} from "../data/charset-fr";
import { ordreFor, proofWord, startChars } from "../data/td-ordre";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { CharsetPicker } from "../components/CharsetPicker";
import {
  TdOrdreBlock,
  TdWord,
  type TdOrdreCopy,
} from "../components/TdOrdreBlock";
import { GlyphStage, MetricLines } from "../components/GlyphStage";
import {
  findStems,
  stemWidthsAt,
  useFaceOutline,
  type GlyphOutline,
  type OutlineMetrics,
} from "../lib/font-outline";
import { compileTtf, ttfBlob, useCompiledFace } from "../lib/compile-font";
import {
  DEFAULT_FAMILY_NAME,
  effectiveFamilyName,
  projectFileStem,
  useTdDraft,
} from "../lib/td-draft";
import {
  constructionN,
  constructionO,
  outlineFromCommands,
  stemGuess,
  type TdGlyph,
} from "../lib/td-outline";
import {
  designspaceXml,
  fontmakePython,
  fontmakeReadme,
  ufoFiles,
  withCoreGlyphs,
} from "../lib/ufo";
import { glyphsFromBundle, parseAtelierBundle } from "../lib/atelier-bundle";
import { importSvgGlyph, svgFromClipboard } from "../lib/svg-path";
import { downloadBlob, zipStore } from "../lib/zip-store";

const FALLBACK_METRICS: OutlineMetrics = {
  unitsPerEm: 1000,
  ascent: 800,
  descent: -200,
  capHeight: 700,
  xHeight: 500,
  lineGap: 0,
  familyName: DEFAULT_FAMILY_NAME,
  capFromOs2: false,
  xFromOs2: false,
};

export function FonteRoom({ face }: { face: Face }) {
  const { t, i18n } = useTranslation(["course", "rooms"]);
  const artifactLocale = i18n.resolvedLanguage === "en" ? "en" : "fr";
  const [layer, setLayer] = useState<FonteLayerId>("importer");
  const [char, setChar] = useState(() => startChars(face)[0] ?? "n");
  const [group, setGroup] = useState<CharsetGroupId>("noyau");
  const ordre = ordreFor(face);
  const orderCopy = t(($) => $.fonte.orders[face.id], {
    ns: "rooms",
    returnObjects: true,
  });
  const steps = startChars(face);
  const groups = groupsWithStart(steps);
  const [warn, setWarn] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const outline = useFaceOutline(face.id);
  const ready = outline.status === "ready" ? outline.face : null;
  const metrics = ready?.metrics ?? null;
  const course = ready ? ready.glyph(char) : null;
  const {
    familyName,
    glyphs,
    bold,
    storageStatus,
    setFamilyName,
    upsert,
    upsertMany,
    setMasters,
    remove,
    clear,
  } = useTdDraft(face.id);
  const projectFamily = effectiveFamilyName(familyName);
  const projectStem = projectFileStem(familyName);
  const current = glyphs.find((g) => g.char === char) ?? null;
  const stageGlyph = useMemo(() => {
    if (current) return outlineFromCommands(char, current.commands, current.advance);
    return course;
  }, [current, char, course]);

  const fontUrl = useCompiledFace(
    metrics,
    { familyName: projectFamily, styleName: "Regular", weightClass: 400 },
    glyphs,
  );

  function ingest(text: string) {
    if (!metrics) return;
    if (text.includes("atelier-td-figma-v1")) {
      setWarn([t(($) => $.fonte.status.emptyFigma, { ns: "rooms" })]);
      return;
    }
    const bundle = parseAtelierBundle(text);
    if (bundle) {
      const reg = glyphsFromBundle(bundle, metrics, "regular");
      const bld = glyphsFromBundle(bundle, metrics, "bold");
      setWarn([...reg.warnings, ...bld.warnings].map(localizeImportWarning));
      if (!reg.glyphs.length && !bld.glyphs.length) return;
      setMasters(reg.glyphs.length ? reg.glyphs : glyphs, bld.glyphs, bundle.familyName);
      const first = (reg.glyphs[0] ?? bld.glyphs[0])?.char;
      if (first) {
        setChar(first);
        setGroup(groupOfChar(first, startChars(face)));
      }
      return;
    }
    const advance = course?.advanceWidth ?? metrics.unitsPerEm * 0.5;
    const got = importSvgGlyph(text, metrics, advance);
    setWarn(got.warnings.map(localizeImportWarning));
    if (!got.commands.length) return;
    upsert({
      char,
      advance,
      commands: got.commands,
      source: "figma",
    });
  }

  function localizeImportWarning(warning: string): string {
    const prefix = warning.match(/^(.*? : )(.*)$/);
    const raw = prefix?.[2] ?? warning;
    const localized =
      raw === "SVG illisible."
        ? t(($) => $.fonte.status.svgUnreadable, { ns: "rooms" })
        : raw === "Un trait sans aplat a été ignoré. Le glyphe se dessine en aplats."
          ? t(($) => $.fonte.status.strokeIgnored, { ns: "rooms" })
          : raw ===
              "C’est le fantôme du cadran, pas votre dessin. Dessinez par-dessus dans Figma, puis collez le calque du n."
            ? t(($) => $.fonte.status.ghostIgnored, { ns: "rooms" })
            : raw ===
                "Aucun contour rempli. Exportez le calque du glyphe, pas seulement les guides."
              ? t(($) => $.fonte.status.noFilledContour, { ns: "rooms" })
              : raw;
    return `${prefix?.[1] ?? ""}${localized}`;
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
        { familyName: projectFamily, styleName: "Regular", weightClass: 400 },
        withCoreGlyphs(metrics, glyphs),
      ),
    ];
    if (bold.length) {
      files.push(
        ...ufoFiles(
          "Atelier-Bold.ufo",
          metrics,
          { familyName: projectFamily, styleName: "Bold", weightClass: 700 },
          withCoreGlyphs(metrics, bold),
        ),
        { name: "Atelier.designspace", text: designspaceXml(projectFamily) },
      );
    }
    files.push(
      {
        name: artifactLocale === "en" ? "READ-ME.txt" : "LIRE.txt",
        text: fontmakeReadme(artifactLocale),
      },
      { name: "make_font.py", text: fontmakePython(artifactLocale) },
    );
    downloadBlob(
      zipStore(files),
      bold.length ? `${projectStem}-fontra.zip` : `${projectStem}-ufo.zip`,
    );
  }

  function downloadTtf() {
    if (!metrics || !glyphs.length) return;
    const buf = compileTtf(
      metrics,
      { familyName: projectFamily, styleName: "Regular", weightClass: 400 },
      glyphs,
    );
    downloadBlob(ttfBlob(buf), `${projectStem}-Regular.ttf`);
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

  async function importFile(file: File) {
    try {
      ingest(await file.text());
    } catch {
      setWarn([t(($) => $.fonte.status.unreadableFile, { ns: "rooms" })]);
    }
  }

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {t(($) => $.fonte.title, { ns: "rooms" })}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              {t(($) => $.fonte.roomLabel, { ns: "rooms" })}
            </p>
          </div>

          <FonteControls
            face={face}
            group={group}
            char={char}
            onGroup={setGroup}
            onChar={setChar}
            glyphs={glyphs}
            bold={bold}
            groups={groups}
            steps={steps}
            layer={layer}
            fileRef={fileRef}
            onImport={importFile}
            onConstruct={insertConstruction}
            current={current}
            onRemove={remove}
            onDownloadUfo={downloadUfo}
            onDownloadTtf={downloadTtf}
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
          >
            {outline.status === "error" && (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {t(($) => $.fonte.status.outlineError, {
                  ns: "rooms",
                  face: t(($) => $.faces[face.id].name, { ns: "course" }),
                })}
              </p>
            )}
            {layer === "compile" && fontUrl ? (
              <Proof
                url={fontUrl}
                word={proofWord(
                  ordre,
                  glyphs.map((g) => g.char),
                )}
                note={orderCopy.wordNote}
              />
            ) : layer === "compile" && !glyphs.length ? (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {t(($) => $.fonte.status.noGlyph, { ns: "rooms" })}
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
                  note={orderCopy.wordNote}
                />
              </div>
            ) : (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {outline.status === "loading"
                  ? t(($) => $.fonte.status.reading, { ns: "rooms" })
                  : t(($) => $.fonte.status.pasteSvg, { ns: "rooms" })}
              </p>
            )}
          </div>

          <FonteLayerNav layer={layer} onLayer={setLayer} />
        </section>

        <FonteAside
          layer={layer}
          ordre={ordre}
          orderCopy={orderCopy}
          char={char}
          faceName={t(($) => $.faces[face.id].name, { ns: "course" })}
          current={current}
          warnings={warn}
          copied={copied}
          onCopyCommand={copyCmd}
          glyphs={glyphs}
          bold={bold}
          familyName={familyName}
          storageStatus={storageStatus}
          onFamilyName={setFamilyName}
          onClear={() => {
            if (window.confirm(t(($) => $.fonte.project.clearConfirm, { ns: "rooms" }))) clear();
          }}
        />
      </div>
    </div>
  );
}

function FonteLayerNav({
  layer,
  onLayer,
}: {
  layer: FonteLayerId;
  onLayer: (layer: FonteLayerId) => void;
}) {
  const { t } = useTranslation("rooms");
  return (
    <nav
      className="flex border-t border-(--color-rule) px-2 py-2"
      aria-label={t(($) => $.fonte.layerNavigation)}
    >
      {FONTE_LAYERS.map((item) => {
        const active = item.id === layer;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onLayer(item.id)}
            aria-pressed={active}
            className="min-h-11 flex-1 px-3 py-2 text-left"
            style={{
              opacity: active ? 1 : 0.8,
              boxShadow: active
                ? "inset 0 -2px 0 var(--color-ink)"
                : undefined,
            }}
          >
            <span className="block text-[10px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
              {t(($) => $.fonte.layers[item.id].gloss)}
            </span>
            <span className="block text-[13px]">
              {t(($) => $.fonte.layers[item.id].title)}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function FonteControls({
  face,
  group,
  char,
  onGroup,
  onChar,
  glyphs,
  bold,
  groups,
  steps,
  layer,
  fileRef,
  onImport,
  onConstruct,
  current,
  onRemove,
  onDownloadUfo,
  onDownloadTtf,
}: {
  face: Face;
  group: CharsetGroupId;
  char: string;
  onGroup: (group: CharsetGroupId) => void;
  onChar: (char: string) => void;
  glyphs: TdGlyph[];
  bold: TdGlyph[];
  groups: ReturnType<typeof groupsWithStart>;
  steps: string[];
  layer: FonteLayerId;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onImport: (file: File) => Promise<void>;
  onConstruct: () => void;
  current: TdGlyph | null;
  onRemove: (char: string) => void;
  onDownloadUfo: () => void;
  onDownloadTtf: () => void;
}) {
  const { t } = useTranslation("rooms");
  return (
    <div className="flex flex-col gap-3 px-8 pt-6">
      <CharsetPicker
        cssFamily={face.cssFamily}
        group={group}
        char={char}
        onGroup={onGroup}
        onChar={onChar}
        marks={new Set(glyphs.map((glyph) => glyph.char))}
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
              {t(($) => $.fonte.controls.open)}
            </button>
            <button
              type="button"
              onClick={onConstruct}
              className="min-h-11 px-4 text-[13px]"
              style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
            >
              {t(($) => $.fonte.controls.construct)}
            </button>
            {current && (
              <button
                type="button"
                onClick={() => onRemove(char)}
                className="min-h-11 px-4 text-[13px] text-(--color-proof)"
              >
                {t(($) => $.fonte.controls.remove, { char })}
              </button>
            )}
          </>
        )}
        {layer === "ufo" && (
          <button
            type="button"
            onClick={onDownloadUfo}
            disabled={!glyphs.length}
            className="min-h-11 px-4 text-[13px]"
            style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
          >
            {bold.length
              ? t(($) => $.fonte.controls.fontraPackage)
              : t(($) => $.fonte.controls.downloadUfo)}
          </button>
        )}
        {layer === "compile" && (
          <>
            {!glyphs.length && (
              <button
                type="button"
                onClick={onConstruct}
                className="min-h-11 px-4 text-[13px]"
                style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
              >
                {t(($) => $.fonte.controls.construct)}
              </button>
            )}
            <button
              type="button"
              onClick={onDownloadTtf}
              disabled={!glyphs.length}
              className="min-h-11 px-4 text-[13px]"
              style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
            >
              {t(($) => $.fonte.controls.downloadTtf)}
            </button>
          </>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".svg,.json,image/svg+xml,application/json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onImport(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function FonteAside({
  layer,
  ordre,
  orderCopy,
  char,
  faceName,
  current,
  warnings,
  copied,
  onCopyCommand,
  glyphs,
  bold,
  familyName,
  storageStatus,
  onFamilyName,
  onClear,
}: {
  layer: FonteLayerId;
  ordre: ReturnType<typeof ordreFor>;
  orderCopy: TdOrdreCopy;
  char: string;
  faceName: string;
  current: TdGlyph | null;
  warnings: string[];
  copied: boolean;
  onCopyCommand: () => Promise<void>;
  glyphs: TdGlyph[];
  bold: TdGlyph[];
  familyName: string;
  storageStatus: "saved" | "memory";
  onFamilyName: (familyName: string) => void;
  onClear: () => void;
}) {
  const { t } = useTranslation("rooms");
  const meta = FONTE_LAYERS.find((item) => item.id === layer)!;
  return (
    <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
      <div className="border-b border-(--color-rule) px-8 py-8">
        <label
          htmlFor="td-family-name"
          className="block text-[10px] tracking-[0.16em] text-(--color-ink-soft) uppercase"
        >
          {t(($) => $.fonte.project.familyName)}
        </label>
        <input
          id="td-family-name"
          value={familyName}
          maxLength={200}
          onChange={(event) => onFamilyName(event.target.value)}
          className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent py-2 text-[16px] outline-none"
        />
        <p
          role="status"
          className={`mt-2 text-[11px] ${
            storageStatus === "saved" ? "text-(--color-ink-soft)" : "text-(--color-proof)"
          }`}
        >
          {storageStatus === "saved"
            ? t(($) => $.fonte.status.saved)
            : t(($) => $.fonte.status.memory)}
        </p>
        <p className="text-[22px] leading-tight tracking-[-0.02em]">
          {t(($) => $.fonte.layers[meta.id].title)}
          <span className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)">
            {t(($) => $.fonte.layers[meta.id].gloss)}
          </span>
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
          {t(($) => $.fonte.layers[layer].copy)}
        </p>
        <TdOrdreBlock
          ordre={ordre}
          char={char}
          faceName={faceName}
          copy={orderCopy}
        />
        {layer === "importer" && (
          <>
            <ol className="mt-4 space-y-1 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {ordre.start.map((step) => (
                <li key={step.char}>{step.char} Regular · Bold</li>
              ))}
              <li>{t(($) => $.fonte.aside.pipeline)}</li>
            </ol>
            <p className="mt-4 text-[13px] leading-relaxed">
              {current
                ? current.source === "figma"
                  ? t(($) => $.fonte.status.imported, {
                      char,
                      count: current.commands.length,
                    })
                  : t(($) => $.fonte.status.constructed, { char })
                : t(($) => $.fonte.status.dropHint)}
            </p>
          </>
        )}
        {warnings.map((warning) => (
          <p
            key={warning}
            role="alert"
            className="mt-3 text-[13px] leading-relaxed text-(--color-proof)"
          >
            {warning}
          </p>
        ))}
        {layer === "ufo" && (
          <button
            type="button"
            onClick={() => void onCopyCommand()}
            className="mt-4 min-h-11 px-4 text-[13px]"
            style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
          >
            {copied
              ? t(($) => $.fonte.aside.copied)
              : t(($) => $.fonte.aside.copyCommand)}
          </button>
        )}
        {glyphs.length > 0 && (
          <p className="mt-4 text-[12px] text-(--color-ink-soft)">
            Regular {glyphs.map((glyph) => glyph.char).join(" · ")}
            {bold.length ? ` · Bold ${bold.map((glyph) => glyph.char).join(" · ")}` : ""}
            <button type="button" onClick={onClear} className="ml-3 underline">
              {t(($) => $.fonte.aside.clear)}
            </button>
          </p>
        )}
        <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
          {t(($) => $.fonte.aside.honesty)}
        </p>
      </div>
      <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
        {t(($) => $.fonte.aside.next)}
      </p>
    </aside>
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
  const { t } = useTranslation("rooms");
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
        {t(($) => $.fonte.proof.missing)}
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
  const { t } = useTranslation("rooms");
  const n = glyphs.find((g) => g.char === "n");
  const snippet = n
    ? t(($) => $.fonte.ufo.commandCount, {
        count: n.commands.length,
        advance: Math.round(n.advance),
      })
    : t(($) => $.fonte.ufo.noN);
  const m = metrics ?? FALLBACK_METRICS;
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
