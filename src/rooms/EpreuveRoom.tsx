import { useMemo, useRef, useState } from "react";
import type { Face } from "../data/library";
import {
  CONVENTIONS,
  EPREUVE_COPY,
  EPREUVE_LAYERS,
  PAGE_FAUTIVE,
  PAGE_JUSTE,
  REQUIRED,
  type EpreuveLayerId,
  type EpreuvePage,
} from "../data/epreuve";
import { ordreFor } from "../data/td-ordre";
import { SubstituteBanner } from "../components/SubstituteBanner";
import { useFaceOutline } from "../lib/font-outline";
import { compileTtf, useCompiledFace } from "../lib/compile-font";
import { useTdDraft } from "../lib/td-draft";
import { charsInTtf } from "../lib/ttf-cover";
import { downloadBlob } from "../lib/zip-store";

type Source = "cours" | "brouillon" | "fichier";

export function EpreuveRoom({ face }: { face: Face }) {
  const [layer, setLayer] = useState<EpreuveLayerId>("page");
  const [source, setSource] = useState<Source>("cours");
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileBuf, setFileBuf] = useState<ArrayBuffer | null>(null);
  const [fileCover, setFileCover] = useState<Set<string> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const outline = useFaceOutline(face.id);
  const metrics = outline.status === "ready" ? outline.face.metrics : null;
  const ready = outline.status === "ready" ? outline.face : null;
  const { glyphs } = useTdDraft(face.id);
  const draftUrl = useCompiledFace(
    metrics,
    { familyName: "Atelier TD", styleName: "Regular", weightClass: 400 },
    glyphs,
  );
  const ordre = ordreFor(face);
  const meta = EPREUVE_LAYERS.find((l) => l.id === layer)!;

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
    for (const ch of REQUIRED) {
      if (ready.hasGlyph(ch)) have.add(ch);
    }
    return have;
  }, [source, glyphs, fileCover, ready]);

  const missing = cover
    ? REQUIRED.filter((ch) => !cover.has(ch))
    : REQUIRED;

  function onFile(file: File) {
    void file.arrayBuffer().then((buf) => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      setFileBuf(buf);
      setFileUrl(URL.createObjectURL(new Blob([buf], { type: "font/ttf" })));
      setFileCover(charsInTtf(buf, REQUIRED));
      setSource("fichier");
    });
  }

  function downloadHtml() {
    const page = PAGE_JUSTE;
    let faceCss = "";
    if (source === "fichier" && fileBuf) {
      faceCss = `@font-face{font-family:'Épreuve Live';src:url(data:font/ttf;base64,${b64(fileBuf)}) format('truetype');}`;
    } else if (source === "brouillon" && metrics && glyphs.length) {
      const buf = compileTtf(
        metrics,
        { familyName: "Atelier TD", styleName: "Regular", weightClass: 400 },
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
    downloadBlob(new Blob([html], { type: "text/html" }), "epreuve.html");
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
              {EPREUVE_COPY.title}
            </h1>
            <p className="text-[11px] tracking-[0.16em] text-(--color-ink-soft) uppercase">
              15 · Épreuve
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ["cours", "Cours"],
                  ["brouillon", "Brouillon"],
                  ["fichier", "TTF Fontra"],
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
                Déposer un TTF
              </button>
              <button
                type="button"
                onClick={downloadHtml}
                className="min-h-11 px-4 text-[13px]"
                style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}
              >
                HTML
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
              if (f) onFile(f);
              e.target.value = "";
            }}
          />

          <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-6">
            {layer === "convention" ? (
              <div className="mx-auto grid w-full max-w-[52rem] gap-10 lg:grid-cols-2">
                <PageCard
                  page={PAGE_FAUTIVE}
                  family={family}
                  italic={false}
                  label="Fautif"
                  proof
                />
                <PageCard
                  page={PAGE_JUSTE}
                  family={family}
                  italic={italicChapo}
                  label="Juste"
                />
              </div>
            ) : layer === "manques" ? (
              <MissingStage
                cover={cover}
                missing={missing}
                family={family}
                word={ordre.word}
              />
            ) : (
              <PageCard
                page={PAGE_JUSTE}
                family={family}
                italic={italicChapo}
                word={ordre.word}
              />
            )}
          </div>

          <nav
            className="flex border-t border-(--color-rule) px-2 py-2"
            aria-label="Couches épreuve"
          >
            {EPREUVE_LAYERS.map((l) => {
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
              {EPREUVE_COPY[layer]}
            </p>
            {layer === "page" && (
              <p className="mt-4 text-[13px] leading-relaxed">
                {source === "cours" &&
                  "Substitut du cours. Déposer le TTF Fontra pour juger leur fonte."}
                {source === "brouillon" &&
                  `Brouillon atelier : ${glyphs.map((g) => g.char).join(" · ") || "vide"}. Pas de GPOS.`}
                {source === "fichier" &&
                  "Fichier déposé. C’est l’export à installer, si c’est bien le TTF Fontra."}
              </p>
            )}
            {layer === "convention" && (
              <dl className="mt-4 space-y-3">
                {CONVENTIONS.map((c) => (
                  <div key={c.title}>
                    <dt className="text-[13px]">
                      {c.title}
                      <span className="ml-2 text-(--color-ink-soft)">{c.en}</span>
                      <span className="ml-2 tabular">{c.mark}</span>
                    </dt>
                    <dd className="mt-0.5 text-[13px] leading-relaxed text-(--color-ink-soft)">
                      {c.body}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {layer === "manques" && (
              <p className="mt-4 text-[13px] leading-relaxed">
                {missing.length
                  ? `${missing.length} signes absents de cette coupe.`
                  : "La page est couverte. Encore faut-il qu’elle se tienne."}
              </p>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-(--color-ink-soft)">
              {EPREUVE_COPY.honesty}
            </p>
          </div>
          <p className="px-8 py-8 text-[12px] leading-relaxed text-(--color-ink-soft)">
            {EPREUVE_COPY.next}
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
  family,
  word,
}: {
  cover: Set<string> | null;
  missing: string[];
  family: string;
  word: string;
}) {
  return (
    <div className="mx-auto w-full max-w-[40rem] px-2">
      <p
        className="text-[clamp(2rem,6vw,3.5rem)] leading-none tracking-[-0.03em]"
        style={{ fontFamily: family }}
      >
        {word}
      </p>
      <div className="mt-8 flex flex-wrap gap-x-3 gap-y-2 text-[22px] leading-none">
        {REQUIRED.map((ch) => {
          const ok = cover?.has(ch) ?? false;
          return (
            <span
              key={ch}
              title={ok ? "présent" : "absent"}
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
          Absents : {missing.join(" · ")}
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
