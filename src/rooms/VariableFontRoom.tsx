import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Face } from "../data/library";
import {
  FONTMAKE_CMD,
  VARIABLE_LAYERS,
  type VariableLayerId,
} from "../data/variable-font";
import { SubstituteBanner } from "../components/SubstituteBanner";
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
  compatibility,
  constructionN,
  constructionO,
  interpolatePair,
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
import {
  effectiveFamilyName,
  projectFileStem,
  useTdDraft,
} from "../lib/td-draft";
import { importSvgGlyph, svgFromClipboard } from "../lib/svg-path";
import { downloadBlob, zipStore } from "../lib/zip-store";
import { ordreFor, proofWord } from "../data/td-ordre";
import { TdOrdreBlock } from "../components/TdOrdreBlock";

type MasterSet = {
  regular: TdGlyph[];
  bold: TdGlyph[];
};

export function VariableFontRoom({ face }: { face: Face }) {
  const { t, i18n } = useTranslation(["course", "rooms"]);
  const artifactLocale = i18n.resolvedLanguage === "en" ? "en" : "fr";
  const [layer, setLayer] = useState<VariableLayerId>("masters");
  const [wght, setWght] = useState(400);
  const [copied, setCopied] = useState(false);
  const [warn, setWarn] = useState<string[]>([]);
  const [slot, setSlot] = useState<"regular" | "bold">("regular");
  const [custom, setCustom] = useState<MasterSet | null>(null);
  const [forceDemo, setForceDemo] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const outline = useFaceOutline(face.id);
  const ready = outline.status === "ready" ? outline.face : null;
  const metrics = ready?.metrics ?? null;
  const courseN = useMemo(() => (ready ? ready.glyph("n") : null), [ready]);
  const ordre = ordreFor(face);
  const {
    familyName,
    glyphs: draftReg,
    bold: draftBold,
    setMasters,
  } = useTdDraft(face.id);
  const projectFamily = effectiveFamilyName(familyName);
  const projectStem = projectFileStem(familyName);

  const demo = useMemo(() => {
    if (!metrics) return null;
    return makeDemoMasters(metrics, courseN);
  }, [metrics, courseN]);

  const fromFigma = useMemo(
    () =>
      !forceDemo && draftReg.length > 0 && draftBold.length > 0
        ? { regular: draftReg, bold: draftBold }
        : null,
    [forceDemo, draftReg, draftBold],
  );
  const masters = custom ?? fromFigma ?? demo;
  const mix = (wght - 400) / 300;

  const nReg = masters?.regular.find((g) => g.char === "n");
  const nBold = masters?.bold.find((g) => g.char === "n");
  const oReg = masters?.regular.find((g) => g.char === "o");
  const oBold = masters?.bold.find((g) => g.char === "o");

  const nCheck = nReg && nBold ? compatibility(nReg.commands, nBold.commands) : null;
  const oCheck = oReg && oBold ? compatibility(oReg.commands, oBold.commands) : null;

  const instance = useMemo(
    () => (masters ? interpolatePair(masters.regular, masters.bold, mix) : []),
    [masters, mix],
  );

  const fontUrl = useCompiledFace(
    metrics,
    { familyName: projectFamily, styleName: `wght${wght}`, weightClass: wght },
    instance,
  );

  const nSrc =
    layer === "masters" ? (slot === "bold" ? nBold : nReg) : instance.find((g) => g.char === "n");
  const oSrc =
    layer === "masters" ? (slot === "bold" ? oBold : oReg) : instance.find((g) => g.char === "o");
  const otherN = slot === "bold" ? nReg : nBold;
  const otherO = slot === "bold" ? oReg : oBold;

  const liveN = nSrc ? outlineFromCommands("n", nSrc.commands, nSrc.advance) : null;
  const liveO = oSrc ? outlineFromCommands("o", oSrc.commands, oSrc.advance) : null;
  const ghostN =
    layer === "masters" && otherN
      ? outlineFromCommands("n", otherN.commands, otherN.advance)
      : null;
  const ghostO =
    layer === "masters" && otherO
      ? outlineFromCommands("o", otherO.commands, otherO.advance)
      : null;

  function ingest(text: string) {
    if (!metrics || !demo) return;
    const bundle = parseAtelierBundle(text);
    if (bundle) {
      const reg = glyphsFromBundle(bundle, metrics, "regular");
      const bld = glyphsFromBundle(bundle, metrics, "bold");
      setWarn([...reg.warnings, ...bld.warnings].map(localizeImportWarning));
      if (!reg.glyphs.length && !bld.glyphs.length) return;
      setMasters(
        reg.glyphs.length ? reg.glyphs : draftReg,
        bld.glyphs,
        bundle.familyName,
      );
      setCustom(null);
      setForceDemo(false);
      return;
    }
    const base = custom ?? fromFigma ?? demo;
    const proto = (slot === "regular" ? base.regular : base.bold).find((g) => g.char === "n")
      ?? demo.regular.find((g) => g.char === "n")!;
    const got = importSvgGlyph(text, metrics, proto.advance);
    setWarn(got.warnings.map(localizeImportWarning));
    if (!got.commands.length) return;
    const glyph: TdGlyph = {
      char: "n",
      advance: proto.advance,
      commands: got.commands,
      source: "figma",
    };
    setForceDemo(false);
    const next = { regular: [...base.regular], bold: [...base.bold] };
    const list = slot === "regular" ? next.regular : next.bold;
    const index = list.findIndex((g) => g.char === "n");
    if (index >= 0) list[index] = glyph;
    else list.push(glyph);
    setCustom(next);
  }

  function downloadPackage() {
    if (!metrics || !masters) return;
    const files = [
      ...ufoFiles(
        "Atelier-Regular.ufo",
        metrics,
        { familyName: projectFamily, styleName: "Regular", weightClass: 400 },
        withCoreGlyphs(metrics, masters.regular),
      ),
      ...ufoFiles(
        "Atelier-Bold.ufo",
        metrics,
        { familyName: projectFamily, styleName: "Bold", weightClass: 700 },
        withCoreGlyphs(metrics, masters.bold),
      ),
      { name: "Atelier.designspace", text: designspaceXml(projectFamily) },
      {
        name: artifactLocale === "en" ? "READ-ME.txt" : "LIRE.txt",
        text: fontmakeReadme(artifactLocale),
      },
      { name: "make_font.py", text: fontmakePython(artifactLocale) },
    ];
    downloadBlob(zipStore(files), `${projectStem}-variable.zip`);
  }

  function downloadInstance() {
    if (!metrics || !instance.length) return;
    const buf = compileTtf(
      metrics,
      { familyName: projectFamily, styleName: `wght${wght}`, weightClass: wght },
      instance,
    );
    downloadBlob(ttfBlob(buf), `${projectStem}-wght${wght}.ttf`);
  }

  async function copyCmd() {
    try {
      await navigator.clipboard.writeText(FONTMAKE_CMD);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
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

  async function importFile(file: File) {
    try {
      ingest(await file.text());
    } catch {
      setWarn([t(($) => $.variableRoom.status.unreadable, { ns: "rooms" })]);
    }
  }

  function resetToDemo() {
    setCustom(null);
    setForceDemo(true);
    setWarn([]);
  }

  return (
    <div>
      <SubstituteBanner face={face} />
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {t(($) => $.variableRoom.title, { ns: "rooms" })}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              {t(($) => $.variableRoom.roomLabel, { ns: "rooms" })}
            </p>
          </div>

          <VariableControls
            layer={layer}
            slot={slot}
            onSlot={setSlot}
            wght={wght}
            onWght={setWght}
            copied={copied}
            onCopyCommand={copyCmd}
            onDownloadPackage={downloadPackage}
            hasMasters={!!masters}
            onDownloadInstance={downloadInstance}
            instanceCount={instance.length}
            fileRef={fileRef}
            onImport={importFile}
            showReset={!!(custom || fromFigma)}
            onReset={resetToDemo}
          />

          <div
            className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4"
            onPaste={(e) => {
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
            }}
          >
            {outline.status === "error" && (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {t(($) => $.variableRoom.status.fileError, { ns: "rooms" })}
              </p>
            )}
            {layer === "fontmake" ? (
              <pre className="overflow-auto px-2 font-[ui-monospace,monospace] text-[12px] leading-relaxed text-(--color-ink-soft)">
                {designspaceXml(projectFamily)}
              </pre>
            ) : layer === "axe" && fontUrl ? (
              <div>
                <style>{`@font-face{font-family:'Atelier TD VF Live';src:url('${fontUrl}') format('truetype');}`}</style>
                <p
                  className="px-2 text-[clamp(4rem,12vw,7rem)] leading-none"
                  style={{ fontFamily: "'Atelier TD VF Live', IBM Plex Sans, sans-serif" }}
                >
                  {proofWord(
                    ordre,
                    instance.map((g) => g.char),
                  )}
                </p>
                {liveN && metrics && (
                  <MastersStage
                    n={liveN}
                    o={liveO}
                    metrics={metrics}
                    ghostN={null}
                    ghostO={null}
                  />
                )}
              </div>
            ) : liveN && metrics ? (
              <MastersStage
                n={liveN}
                o={liveO}
                metrics={metrics}
                ghostN={ghostN}
                ghostO={ghostO}
              />
            ) : (
              <p className="px-2 text-[13px] text-(--color-ink-soft)">
                {outline.status === "loading"
                  ? t(($) => $.variableRoom.status.loading, { ns: "rooms" })
                  : t(($) => $.variableRoom.status.noMaster, { ns: "rooms" })}
              </p>
            )}
          </div>

          <VariableLayerNav layer={layer} onLayer={setLayer} />
        </section>

        <VariableAside
          layer={layer}
          ordre={ordre}
          faceName={t(($) => $.faces[face.id].name, { ns: "course" })}
          faceId={face.id}
          nCheck={nCheck}
          oCheck={oCheck}
          nCommandCount={nReg?.commands.length}
          fromFigma={!!fromFigma && !custom}
          wght={wght}
          warnings={warn}
        />
      </div>
    </div>
  );
}

function VariableControls({
  layer,
  slot,
  onSlot,
  wght,
  onWght,
  copied,
  onCopyCommand,
  onDownloadPackage,
  hasMasters,
  onDownloadInstance,
  instanceCount,
  fileRef,
  onImport,
  showReset,
  onReset,
}: {
  layer: VariableLayerId;
  slot: "regular" | "bold";
  onSlot: (slot: "regular" | "bold") => void;
  wght: number;
  onWght: (weight: number) => void;
  copied: boolean;
  onCopyCommand: () => Promise<void>;
  onDownloadPackage: () => void;
  hasMasters: boolean;
  onDownloadInstance: () => void;
  instanceCount: number;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onImport: (file: File) => Promise<void>;
  showReset: boolean;
  onReset: () => void;
}) {
  const { t } = useTranslation("rooms");
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
        {layer === "masters" && (
          <div className="flex gap-1">
            {(["regular", "bold"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onSlot(item)}
                aria-pressed={slot === item}
                className="min-h-11 px-4 text-[13px]"
                style={{
                  boxShadow: slot === item ? "inset 0 -2px 0 var(--color-ink)" : undefined,
                  opacity: slot === item ? 1 : 0.8,
                }}
              >
                {item === "regular"
                  ? t(($) => $.variableRoom.controls.regular)
                  : t(($) => $.variableRoom.controls.bold)}
              </button>
            ))}
          </div>
        )}
        {layer === "axe" && (
          <>
            <label className="flex min-w-[16rem] flex-1 items-center gap-4">
              <span className="text-[11px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {t(($) => $.variableRoom.controls.weight, { value: wght })}
              </span>
              <input
                type="range"
                min={400}
                max={700}
                step={1}
                value={wght}
                onChange={(event) => onWght(Number(event.target.value))}
                className="h-11 w-full"
              />
            </label>
            <button
              type="button"
              onClick={onDownloadInstance}
              disabled={!instanceCount}
              className="min-h-11 px-4 text-[13px]"
              style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
            >
              {t(($) => $.variableRoom.controls.instance)}
            </button>
          </>
        )}
        {layer === "fontmake" && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => void onCopyCommand()}
              className="min-h-11 px-4 text-[13px]"
              style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
            >
              {copied
                ? t(($) => $.variableRoom.controls.copied)
                : t(($) => $.variableRoom.controls.copyFontmake)}
            </button>
            <button
              type="button"
              onClick={onDownloadPackage}
              disabled={!hasMasters}
              className="min-h-11 px-4 text-[13px]"
              style={{ background: "var(--color-ink)", color: "var(--color-paper)" }}
            >
              {t(($) => $.variableRoom.controls.package)}
            </button>
          </div>
        )}
        {layer === "masters" && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-11 px-4 text-[13px]"
              style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
            >
              {t(($) => $.variableRoom.controls.import)}
            </button>
            {showReset && (
              <button
                type="button"
                onClick={onReset}
                className="min-h-11 px-4 text-[13px] text-(--color-proof)"
              >
                {t(($) => $.variableRoom.controls.reset)}
              </button>
            )}
          </div>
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
    </>
  );
}

function VariableLayerNav({
  layer,
  onLayer,
}: {
  layer: VariableLayerId;
  onLayer: (layer: VariableLayerId) => void;
}) {
  const { t } = useTranslation("rooms");
  return (
    <nav
      className="flex border-t border-(--color-rule) px-2 py-2"
      aria-label={t(($) => $.variableRoom.layerNavigation)}
    >
      {VARIABLE_LAYERS.map((item) => {
        const active = item.id === layer;
        const localized = t(($) => $.variableRoom.layers[item.id], {
          returnObjects: true,
        });
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onLayer(item.id)}
            aria-pressed={active}
            className="min-h-11 flex-1 px-3 py-2 text-left"
            style={{
              opacity: active ? 1 : 0.8,
              boxShadow: active ? "inset 0 -2px 0 var(--color-ink)" : undefined,
            }}
          >
            <span className="block text-[10px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
              {localized.gloss}
            </span>
            <span className="block text-[13px]">{localized.title}</span>
          </button>
        );
      })}
    </nav>
  );
}

function VariableAside({
  layer,
  ordre,
  faceName,
  faceId,
  nCheck,
  oCheck,
  nCommandCount,
  fromFigma,
  wght,
  warnings,
}: {
  layer: VariableLayerId;
  ordre: ReturnType<typeof ordreFor>;
  faceName: string;
  faceId: Face["id"];
  nCheck: ReturnType<typeof compatibility> | null;
  oCheck: ReturnType<typeof compatibility> | null;
  nCommandCount: number | undefined;
  fromFigma: boolean;
  wght: number;
  warnings: string[];
}) {
  const { t, i18n } = useTranslation("rooms");
  const meta = VARIABLE_LAYERS.find((item) => item.id === layer)!;
  const metaCopy = t(($) => $.variableRoom.layers[meta.id], {
    returnObjects: true,
  });
  const orderCopy = t(($) => $.fonte.orders[faceId], { returnObjects: true });
  const glossLang = i18n.resolvedLanguage === "en" ? "fr" : "en";
  return (
    <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
      <div className="border-b border-(--color-rule) px-8 py-8">
        <p className="text-[22px] leading-tight tracking-[-0.02em]">
          {metaCopy.title}
          <span
            lang={glossLang}
            className="ml-2 text-[13px] tracking-normal text-(--color-ink-soft)"
          >
            {metaCopy.gloss}
          </span>
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-(--color-ink-soft)">
          {metaCopy.copy}
        </p>
        <TdOrdreBlock
          ordre={ordre}
          char={ordre.start[0]?.char ?? "n"}
          faceName={faceName}
          copy={orderCopy}
        />
        {nCheck && !nCheck.ok && (
          <p className="mt-4 text-[13px] leading-relaxed text-(--color-proof)">
            {localizeCompatibility(nCheck.reason, t)}
          </p>
        )}
        {nCheck?.ok && (
          <p className="mt-4 text-[13px] leading-relaxed">
            {t(($) => $.variableRoom.details.compatible, {
              count: nCommandCount ?? 0,
              o: oCheck?.ok ? t(($) => $.variableRoom.details.yes) : "—",
              source: fromFigma ? t(($) => $.variableRoom.details.figmaSource) : "",
            })}
          </p>
        )}
        {layer === "axe" && (
          <p className="mt-4 text-[13px] leading-relaxed">
            {t(($) => $.variableRoom.details.frozen, { weight: wght })}
          </p>
        )}
        {warnings.map((warning) => (
          <p key={warning} className="mt-3 text-[13px] leading-relaxed text-(--color-proof)">
            {warning}
          </p>
        ))}
        <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
          {t(($) => $.variableRoom.details.honesty)}
        </p>
      </div>
      <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
        {t(($) => $.variableRoom.details.next)}
      </p>
    </aside>
  );
}

function localizeCompatibility(
  reason: string,
  t: ReturnType<typeof useTranslation<"rooms">>["t"],
): string {
  const counts = reason.match(/\((\d+) \/ (\d+)\)/);
  if (counts) {
    return t(($) => $.variableRoom.status.incompatibleCount, {
      regular: Number(counts[1]),
      bold: Number(counts[2]),
    });
  }
  return t(($) => $.variableRoom.status.incompatibleTypes);
}

function makeDemoMasters(
  metrics: OutlineMetrics,
  courseN: GlyphOutline | null,
): MasterSet {
  const advance = courseN?.advanceWidth ?? metrics.unitsPerEm * 0.52;
  const stem0 = courseN
    ? stemWidthsAt(courseN, metrics.xHeight * 0.52)[0] ??
      (() => {
        const s = findStems(courseN, metrics.xHeight * 0.35, metrics.xHeight * 0.75)[0];
        return s ? s.maxX - s.minX : stemGuess(metrics, advance);
      })()
    : stemGuess(metrics, advance);
  const stem1 = Math.min(stem0 * 1.7, (advance - advance * 0.16) * 0.38);
  const xh = metrics.xHeight;
  const advO = Math.round(advance * 1.05);
  const glyph = (
    char: "n" | "o",
    stem: number,
    adv: number,
  ): TdGlyph => ({
    char,
    advance: adv,
    commands:
      char === "n"
        ? constructionN({ stem, advance: adv, xHeight: xh })
        : constructionO({ stem, advance: adv, xHeight: xh }),
    source: "construction",
  });
  return {
    regular: [glyph("n", stem0, advance), glyph("o", stem0, advO)],
    bold: [glyph("n", stem1, advance), glyph("o", stem1, advO)],
  };
}

function MastersStage({
  n,
  o,
  metrics,
  ghostN,
  ghostO,
}: {
  n: GlyphOutline;
  o: GlyphOutline | null;
  metrics: OutlineMetrics;
  ghostN: GlyphOutline | null;
  ghostO: GlyphOutline | null;
}) {
  const gap = n.advanceWidth * 0.12;
  const span: GlyphOutline = {
    ...n,
    advanceWidth: n.advanceWidth + gap + (o?.advanceWidth ?? 0),
    bbox: {
      minX: Math.min(n.bbox.minX, 0),
      minY: Math.min(n.bbox.minY, o?.bbox.minY ?? n.bbox.minY),
      maxX: n.advanceWidth + gap + (o?.bbox.maxX ?? 0),
      maxY: Math.max(n.bbox.maxY, o?.bbox.maxY ?? n.bbox.maxY),
    },
  };
  const sw = Math.max(6, metrics.unitsPerEm * 0.008);

  return (
    <GlyphStage
      glyph={span}
      metrics={metrics}
      className="mx-auto h-[min(42vh,22rem)] w-full max-w-[44rem]"
    >
      <MetricLines glyph={span} metrics={metrics} />
      <g transform="scale(1,-1)">
        {ghostN && (
          <path
            d={ghostN.d}
            fill="none"
            stroke="var(--color-proof)"
            strokeWidth={sw}
            opacity={0.7}
          />
        )}
        <path d={n.d} fill="currentColor" fillOpacity={0.92} />
        {o && (
          <g transform={`translate(${n.advanceWidth + gap} 0)`}>
            {ghostO && (
              <path
                d={ghostO.d}
                fill="none"
                stroke="var(--color-proof)"
                strokeWidth={sw}
                opacity={0.7}
              />
            )}
            <path d={o.d} fill="currentColor" fillOpacity={0.92} />
          </g>
        )}
      </g>
    </GlyphStage>
  );
}
