import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Face } from "../data/library";
import {
  CONVENTIONS,
  EPREUVE_LAYERS,
  requiredChars,
  type EpreuveLayerId,
  type EpreuvePage,
} from "../data/epreuve";
import { ordreFor } from "../data/td-ordre";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { useFaceOutline } from "../lib/font-outline";
import { compileTtf, useCompiledFace } from "../lib/compile-font";
import {
  effectiveFamilyName,
  projectFileStem,
  useTdDraft,
} from "../lib/td-draft";
import { charsInTtf } from "../lib/ttf-cover";
import { downloadBlob } from "../lib/zip-store";

type Source = "cours" | "brouillon" | "fichier";
const CONVENTION_I18N_KEYS = [
  "guillemets",
  "fine",
  "apostrophe",
  "dashes",
  "caps",
  "ellipsis",
] as const;

export function EpreuveRoom({ face }: { face: Face }) {
  const { t, i18n } = useTranslation("rooms");
  const [layer, setLayer] = useState<EpreuveLayerId>("page");
  const [source, setSource] = useState<Source>("cours");
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const fileBufferRef = useRef<ArrayBuffer | null>(null);
  const [fileCover, setFileCover] = useState<Set<string> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const outline = useFaceOutline(face.id);
  const metrics = outline.status === "ready" ? outline.face.metrics : null;
  const ready = outline.status === "ready" ? outline.face : null;
  const { familyName, glyphs } = useTdDraft(face.id);
  const projectFamily = effectiveFamilyName(familyName);
  const projectStem = projectFileStem(familyName);
  const draftUrl = useCompiledFace(
    metrics,
    { familyName: projectFamily, styleName: "Regular", weightClass: 400 },
    glyphs,
  );
  const ordre = ordreFor(face);
  const meta = EPREUVE_LAYERS.find((l) => l.id === layer)!;
  const metaCopy = t(($) => $.proof.layers[meta.id], { returnObjects: true });
  const correctCopy = t(($) => $.proof.pages.correct, { returnObjects: true });
  const faultyCopy = t(($) => $.proof.pages.faulty, { returnObjects: true });
  const pageCorrect: EpreuvePage = {
    titre: correctCopy.title,
    chapo: correctCopy.deck,
    labeur: correctCopy.body,
    signature: correctCopy.signature,
  };
  const pageFaulty: EpreuvePage = {
    titre: faultyCopy.title,
    chapo: faultyCopy.deck,
    labeur: faultyCopy.body,
    signature: faultyCopy.signature,
  };
  const required = useMemo(
    () =>
      requiredChars({
        titre: correctCopy.title,
        chapo: correctCopy.deck,
        labeur: correctCopy.body,
        signature: correctCopy.signature,
      }),
    [
      correctCopy.title,
      correctCopy.deck,
      correctCopy.body,
      correctCopy.signature,
    ],
  );
  const glossLang = i18n.resolvedLanguage === "en" ? "fr" : "en";

  const live =
    source === "fichier" && fileUrl
      ? fileUrl
      : source === "brouillon" && draftUrl
        ? draftUrl
        : null;
  const family = live ? "'Épreuve Live', " + face.cssFamily : face.cssFamily;
  const italicChapo = source === "cours";

  const cover = useMemo(() => {
    if (source === "brouillon") return new Set(glyphs.map((g) => g.char));
    if (source === "fichier") return fileCover;
    if (!ready) return null;
    const have = new Set<string>();
    for (const ch of required) {
      if (ready.hasGlyph(ch)) have.add(ch);
    }
    return have;
  }, [source, glyphs, fileCover, ready, required]);

  const missing = cover
    ? required.filter((ch) => !cover.has(ch))
    : required;

  async function onFile(file: File) {
    try {
      const buf = await file.arrayBuffer();
      fileBufferRef.current = buf;
      setFileUrl(`data:font/ttf;base64,${b64(buf)}`);
      setFileCover(charsInTtf(buf, required));
      setSource("fichier");
    } catch {
      setFileCover(null);
    }
  }

  function downloadHtml() {
    const page = pageCorrect;
    let faceCss = "";
    if (source === "fichier" && fileBufferRef.current) {
      faceCss = `@font-face{font-family:'Épreuve Live';src:url(data:font/ttf;base64,${b64(fileBufferRef.current)}) format('truetype');}`;
    } else if (source === "brouillon" && metrics && glyphs.length) {
      const buf = compileTtf(
        metrics,
        { familyName: projectFamily, styleName: "Regular", weightClass: 400 },
        glyphs,
      );
      faceCss = `@font-face{font-family:'Épreuve Live';src:url(data:font/ttf;base64,${b64(buf)}) format('truetype');}`;
    }
    const stacked = source !== "cours";
    const html = `<!doctype html>
<meta charset="utf-8"/>
<title>${esc(page.titre)}</title>
<style>
  ${faceCss}
  body{margin:2.4rem auto;max-width:36rem;background:#e6e3db;color:#12110e;
    font:14px/1.45 ${stacked ? "'Épreuve Live'," : ""} ${JSON.stringify(face.cssFamily)},serif;}
  h1{font-size:1.85rem;letter-spacing:-0.03em;line-height:1.15;max-width:16ch;font-weight:400;}
  .chapo{font-size:1.15rem;line-height:1.3;${italicChapo ? "font-style:italic;" : ""}}
  p{max-width:66ch;}
  footer{margin-top:2rem;font-size:12px;opacity:.55;}
</style>
<article>
  <h1>${esc(page.titre)}</h1>
  <p class="chapo">${esc(page.chapo)}</p>
  <p>${esc(page.labeur)}</p>
  <footer>${esc(page.signature)} · ${esc(ordre.word)}</footer>
</article>
`;
    downloadBlob(new Blob([html], { type: "text/html" }), `${projectStem}-epreuve.html`);
  }

  return (
    <div>
      <SubstituteBanner face={face} />
      {live && (
        <style>{`@font-face{font-family:'Épreuve Live';src:url('${live}') format('truetype');}`}</style>
      )}
      <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="relative flex min-h-[70vh] flex-col">
          <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
            <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
              {t(($) => $.proof.title)}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              {t(($) => $.proof.roomLabel)}
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ["cours", t(($) => $.proof.sources.cours)],
                  ["brouillon", t(($) => $.proof.sources.brouillon)],
                  ["fichier", t(($) => $.proof.sources.fichier)],
                ] as const
              ).map(([id, label]) => {
                const off =
                  (id === "brouillon" && !glyphs.length) ||
                  (id === "fichier" && !fileUrl);
                const on = source === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={off && id !== "fichier"}
                    onClick={() => {
                      if (id === "fichier" && !fileUrl) {
                        fileRef.current?.click();
                        return;
                      }
                      if (!off) setSource(id);
                    }}
                    className="min-h-11 px-4 text-[13px]"
                    style={{
                      background: on ? "var(--color-ink)" : undefined,
                      color: on ? "var(--color-paper)" : undefined,
                      opacity: on ? 1 : off ? 0.28 : 0.5,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-11 px-4 text-[13px]"
                style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
              >
                {t(($) => $.proof.controls.dropTtf)}
              </button>
              <button
                type="button"
                onClick={downloadHtml}
                className="min-h-11 px-4 text-[13px]"
                style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
              >
                {t(($) => $.proof.controls.html)}
              </button>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".ttf,.otf,font/ttf,font/otf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onFile(f);
              e.target.value = "";
            }}
          />

          <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-6">
            {layer === "convention" ? (
              <div className="mx-auto grid w-full max-w-[52rem] gap-10 lg:grid-cols-2">
                <PageCard
                  page={pageFaulty}
                  family={family}
                  italic={false}
                  label={t(($) => $.proof.labels.faulty)}
                  proof
                />
                <PageCard
                  page={pageCorrect}
                  family={family}
                  italic={italicChapo}
                  label={t(($) => $.proof.labels.correct)}
                />
              </div>
            ) : layer === "manques" ? (
              <MissingStage
                cover={cover}
                missing={missing}
                required={required}
                family={family}
                word={ordre.word}
              />
            ) : (
              <PageCard
                page={pageCorrect}
                family={family}
                italic={italicChapo}
                word={ordre.word}
              />
            )}
          </div>

          <nav
            className="grid grid-cols-2 border-t border-(--color-rule) px-2 py-2 sm:flex"
            aria-label={t(($) => $.proof.layerNavigation)}
          >
            {EPREUVE_LAYERS.map((l) => {
              const on = l.id === layer;
              const localized = t(($) => $.proof.layers[l.id], {
                returnObjects: true,
              });
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLayer(l.id)}
                  aria-pressed={on}
                  className="min-h-11 min-w-0 px-3 py-2 text-left sm:flex-1"
                  style={{
                    opacity: on ? 1 : 0.8,
                    boxShadow: on
                      ? "inset 0 -2px 0 var(--color-ink)"
                      : undefined,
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
        </section>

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
            {layer === "page" && (
              <p className="mt-4 text-[13px] leading-relaxed">
                {source === "cours" &&
                  t(($) => $.proof.details.course)}
                {source === "brouillon" &&
                  t(($) => $.proof.details.draft, {
                    glyphs:
                      glyphs.map((g) => g.char).join(" · ") ||
                      t(($) => $.proof.details.empty),
                  })}
                {source === "fichier" &&
                  t(($) => $.proof.details.file)}
              </p>
            )}
            {layer === "convention" && (
              <dl className="mt-4 space-y-3">
                {CONVENTIONS.map((c, index) => {
                  const localized = t(
                    ($) => $.proof.conventions[CONVENTION_I18N_KEYS[index]],
                    { returnObjects: true },
                  );
                  return (
                  <div key={c.title}>
                    <dt className="text-[13px]">
                      {localized.title}
                      <span lang={glossLang} className="ml-2 text-(--color-ink-soft)">
                        {localized.gloss}
                      </span>
                      <span className="ml-2 tabular">{c.mark}</span>
                    </dt>
                    <dd className="mt-0.5 text-[13px] leading-relaxed text-(--color-ink-soft)">
                      {localized.body}
                    </dd>
                  </div>
                  );
                })}
              </dl>
            )}
            {layer === "manques" && (
              <p className="mt-4 text-[13px] leading-relaxed">
                {missing.length
                  ? t(($) => $.proof.details.missingCount, {
                      count: missing.length,
                    })
                  : t(($) => $.proof.details.complete)}
              </p>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {t(($) => $.proof.details.honesty)}
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {t(($) => $.proof.details.next)}
          </p>
        </aside>
      </div>
    </div>
  );
}

function PageCard({
  page,
  family,
  italic,
  label,
  proof,
  word,
}: {
  page: EpreuvePage;
  family: string;
  italic: boolean;
  label?: string;
  proof?: boolean;
  word?: string;
}) {
  return (
    <article
      className="mx-auto w-full max-w-[36rem]"
      style={{ fontFamily: family, color: proof ? "var(--color-proof)" : undefined }}
    >
      {label && (
        <p
          className="mb-4 text-[11px] tracking-[0.14em] uppercase"
          style={{
            fontFamily: "IBM Plex Sans, sans-serif",
            fontStyle: "normal",
            opacity: 0.5,
          }}
        >
          {label}
        </p>
      )}
      <h2
        className="m-0 max-w-[16ch] text-[clamp(1.6rem,3.2vw,2.1rem)] leading-[1.15] font-normal tracking-[-0.03em]"
      >
        {page.titre}
      </h2>
      <p
        className="mt-5 text-[1.05rem] leading-[1.3]"
        style={{ fontStyle: italic ? "italic" : undefined }}
      >
        {page.chapo}
      </p>
      <p className="mt-5 max-w-[66ch] text-[15px] leading-[1.45]">{page.labeur}</p>
      <p
        className="mt-8 text-[12px] text-(--color-ink-soft)"
        style={{ fontFamily: "IBM Plex Sans, sans-serif", fontStyle: "normal" }}
      >
        {page.signature}
        {word ? ` · ${word}` : ""}
      </p>
    </article>
  );
}

function MissingStage({
  cover,
  missing,
  required,
  family,
  word,
}: {
  cover: Set<string> | null;
  missing: string[];
  required: string[];
  family: string;
  word: string;
}) {
  const { t } = useTranslation("rooms");
  return (
    <div className="mx-auto w-full max-w-[40rem] px-2">
      <p
        className="text-[clamp(2rem,6vw,3.5rem)] leading-none tracking-[-0.03em]"
        style={{ fontFamily: family }}
      >
        {word}
      </p>
      <div className="mt-8 flex flex-wrap gap-x-3 gap-y-2 text-[22px] leading-none">
        {required.map((ch) => {
          const ok = cover?.has(ch) ?? false;
          return (
            <span
              key={ch}
              title={
                ok
                  ? t(($) => $.proof.labels.present)
                  : t(($) => $.proof.labels.absent)
              }
              style={{
                fontFamily: family,
                opacity: ok ? 1 : 0.35,
                color: ok ? undefined : "var(--color-proof)",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      {missing.length > 0 && (
        <p className="mt-6 text-[13px] leading-relaxed text-(--color-proof)">
          {t(($) => $.proof.labels.missing, { chars: missing.join(" · ") })}
        </p>
      )}
    </div>
  );
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function b64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
