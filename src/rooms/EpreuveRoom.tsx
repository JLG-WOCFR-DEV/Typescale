import { FitProof } from '../components/FitProof';
import { ProofPractice } from './ProofPractice';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    CONVENTIONS,
    EPREUVE_LAYERS,
    requiredChars,
    type EpreuveLayerId,
    type EpreuvePage,
} from '../data/epreuve';
import { ordreFor } from '../data/td-ordre';
import { SubstituteBanner } from '../components/SubstituteBanner';
import { useFaceOutline } from '../lib/font-outline';
import { compileOpenTypeAsync, useCompiledFace } from '../lib/compile-font';
import { summarizeKerningExport } from '../lib/kerning-export-summary';
import {
    effectiveFamilyName,
    projectFileStem,
    useProjectSetting,
    useTdDraft,
} from '../lib/td-draft';
import { loadProjectFont, saveProjectFont, type StoredProjectFont } from '../lib/project-assets';
import { MAX_FONT_IMPORT_BYTES, mebibytes } from '../lib/import-limits';
import { charsInTtfAsync } from '../lib/ttf-cover';
import { downloadBlob } from '../lib/zip-store';
import { liveFontFaceCss } from '../lib/webfont-face';

type Source = 'cours' | 'brouillon' | 'fichier';
type FontImportError = 'tooLarge' | 'unreadable' | null;
const CONVENTION_I18N_KEYS = [
    'guillemets',
    'fine',
    'apostrophe',
    'dashes',
    'caps',
    'ellipsis',
] as const;

function useStoredProjectFont(
    projectId: string,
    required: string[],
    setSource: (source: Source) => void
) {
    const [file, setFile] = useState<StoredProjectFont | null>(null);
    const [loadedProjectId, setLoadedProjectId] = useState<string | null>(null);
    const [fileUrl, setFileUrl] = useState<string | null>(null);
    const [fileCover, setFileCover] = useState<Set<string> | null>(null);
    const [importError, setImportError] = useState<FontImportError>(null);
    const requestRef = useRef<symbol | null>(null);
    const validationAbortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        validationAbortRef.current?.abort();
        const request = Symbol();
        requestRef.current = request;
        setFile(null);
        setLoadedProjectId(null);
        setImportError(null);
        void loadProjectFont(projectId).then(stored => {
            if (request !== requestRef.current) return;
            if (stored && stored.buffer.byteLength > MAX_FONT_IMPORT_BYTES) {
                setFile(null);
                setImportError('tooLarge');
            } else {
                setFile(stored);
            }
            setLoadedProjectId(projectId);
        });
        return () => {
            requestRef.current = null;
            validationAbortRef.current?.abort();
        };
    }, [projectId]);

    async function onFile(file: File) {
        validationAbortRef.current?.abort();
        const validation = new AbortController();
        validationAbortRef.current = validation;
        const request = Symbol();
        requestRef.current = request;
        setLoadedProjectId(null);
        if (file.size > MAX_FONT_IMPORT_BYTES) {
            setImportError('tooLarge');
            setLoadedProjectId(projectId);
            return;
        }
        try {
            const buffer = await file.arrayBuffer();
            // Validate before replacing the last working file. Reuse the same
            // buffer for storage so an import never races a second file read.
            await charsInTtfAsync(buffer, required, { signal: validation.signal });
            if (request !== requestRef.current) return;
            const persistent = await saveProjectFont(projectId, file, buffer);
            if (request !== requestRef.current) return;
            setFile({
                projectId,
                buffer,
                name: file.name,
                type: file.type || 'font/ttf',
                storage: persistent ? 'indexeddb' : 'memory',
            });
            setImportError(null);
            setLoadedProjectId(projectId);
            setSource('fichier');
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') return;
            if (request === requestRef.current) {
                setImportError('unreadable');
                setLoadedProjectId(projectId);
            }
        }
    }

    const currentFile = file?.projectId === projectId ? file : null;
    useEffect(() => {
        setFileUrl(null);
        if (!currentFile) return;
        const url = URL.createObjectURL(new Blob([currentFile.buffer], { type: currentFile.type }));
        setFileUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [currentFile]);
    useEffect(() => {
        setFileCover(null);
        if (!currentFile) return;
        const controller = new AbortController();
        void charsInTtfAsync(currentFile.buffer, required, { signal: controller.signal })
            .then(cover => {
                if (!controller.signal.aborted) setFileCover(cover);
            })
            .catch(error => {
                if (!(error instanceof DOMException && error.name === 'AbortError')) {
                    setFileCover(null);
                }
            });
        return () => controller.abort();
    }, [currentFile, required]);
    return {
        fileUrl,
        fileName: currentFile?.name ?? null,
        fileType: currentFile?.type ?? null,
        fileStorage: currentFile?.storage ?? null,
        fileBuffer: currentFile?.buffer ?? null,
        fileLoaded: loadedProjectId === projectId,
        fileCover,
        importError,
        onFile,
    };
}

export function EpreuveRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation('rooms');
    const [layer, setLayer] = useProjectSetting<EpreuveLayerId>(face.id, 'proof.layer', 'page');
    const [source, setSource] = useProjectSetting<Source>(face.id, 'proof.source', 'cours');
    const fileRef = useRef<HTMLInputElement>(null);

    const outline = useFaceOutline(face.id);
    const metrics = outline.status === 'ready' ? outline.face.metrics : null;
    const ready = outline.status === 'ready' ? outline.face : null;
    const { projectId, familyName, glyphs, bold, kerning } = useTdDraft(face.id);
    const projectFamily = effectiveFamilyName(familyName);
    const projectStem = projectFileStem(familyName);
    const draftUrl = useCompiledFace(
        metrics,
        { familyName: projectFamily, styleName: 'Regular', weightClass: 400 },
        glyphs,
        kerning.regular
    );
    const ordre = ordreFor(face);
    const correctCopy = t($ => $.proof.pages.correct, { returnObjects: true });
    const faultyCopy = t($ => $.proof.pages.faulty, { returnObjects: true });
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
        [correctCopy.title, correctCopy.deck, correctCopy.body, correctCopy.signature]
    );
    const coverageChars = useMemo(() => Array.from(new Set([...required, 'É'])), [required]);
    const {
        fileUrl,
        fileName,
        fileType,
        fileStorage,
        fileCover,
        fileBuffer,
        fileLoaded,
        importError,
        onFile,
    } = useStoredProjectFont(projectId, coverageChars, setSource);

    useEffect(() => {
        if (fileLoaded && !fileBuffer && source === 'fichier') setSource('cours');
    }, [fileLoaded, fileBuffer, source, setSource]);

    const live =
        source === 'fichier' && fileUrl
            ? fileUrl
            : source === 'brouillon' && draftUrl
              ? draftUrl
              : null;
    const family = live ? "'Épreuve Live', " + face.cssFamily : face.cssFamily;
    const italicChapo = source === 'cours';

    const cover = useMemo(() => {
        if (source === 'brouillon') return new Set(glyphs.map(g => g.char));
        if (source === 'fichier') return fileCover;
        if (!ready) return null;
        const have = new Set<string>();
        for (const ch of coverageChars) {
            if (ready.hasGlyph(ch)) have.add(ch);
        }
        return have;
    }, [source, glyphs, fileCover, ready, coverageChars]);

    const missing = cover ? required.filter(ch => !cover.has(ch)) : required;

    async function downloadHtml() {
        const page = pageCorrect;
        let faceCss = '';
        if (source === 'fichier' && fileBuffer) {
            faceCss = liveFontFaceCss(
                'Épreuve Live',
                `data:${fileType || 'application/octet-stream'};base64,${b64(fileBuffer)}`
            );
        } else if (source === 'brouillon' && metrics && glyphs.length) {
            const buf = await compileOpenTypeAsync(
                metrics,
                { familyName: projectFamily, styleName: 'Regular', weightClass: 400 },
                glyphs,
                { kerning: kerning.regular }
            );
            faceCss = liveFontFaceCss('Épreuve Live', `data:font/otf;base64,${b64(buf)}`);
        }
        const stacked = source !== 'cours';
        const html = `<!doctype html>
<meta charset="utf-8"/>
<title>${esc(page.titre)}</title>
<style>
  ${faceCss}
  body{margin:2.4rem auto;max-width:36rem;background:#e6e3db;color:#12110e;
    font:14px/1.45 ${stacked ? "'Épreuve Live'," : ''} ${JSON.stringify(face.cssFamily)},serif;}
  h1{font-size:1.85rem;letter-spacing:-0.03em;line-height:1.15;max-width:16ch;font-weight:400;}
  .chapo{font-size:1.15rem;line-height:1.3;${italicChapo ? 'font-style:italic;' : ''}}
  p{max-width:66ch;}
  footer{margin-top:2rem;font-size:14px;color:#514d46;}
</style>
<article>
  <h1>${esc(page.titre)}</h1>
  <p class="chapo">${esc(page.chapo)}</p>
  <p>${esc(page.labeur)}</p>
  <footer>${esc(page.signature)} · ${esc(ordre.word)}</footer>
</article>
`;
        downloadBlob(new Blob([html], { type: 'text/html' }), `${projectStem}-epreuve.html`);
    }

    return (
        <div>
            <SubstituteBanner face={face} />
            {live && <style>{liveFontFaceCss('Épreuve Live', live)}</style>}
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="relative flex min-h-[70vh] flex-col">
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.proof.title)}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.proof.roomLabel)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4 px-8 pt-6">
                        <div className="flex flex-wrap gap-1">
                            {(
                                [
                                    ['cours', t($ => $.proof.sources.cours)],
                                    ['brouillon', t($ => $.proof.sources.brouillon)],
                                    ['fichier', t($ => $.proof.sources.fichier)],
                                ] as const
                            ).map(([id, label]) => {
                                const off =
                                    (id === 'brouillon' && !glyphs.length) ||
                                    (id === 'fichier' && !fileUrl);
                                const on = source === id;
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        disabled={off && id !== 'fichier'}
                                        onClick={() => {
                                            if (id === 'fichier' && !fileUrl) {
                                                fileRef.current?.click();
                                                return;
                                            }
                                            if (!off) setSource(id);
                                        }}
                                        className="min-h-11 px-4 text-ui-control"
                                        style={{
                                            background: on ? 'var(--color-ink)' : undefined,
                                            color: on
                                                ? 'var(--color-paper)'
                                                : 'var(--color-ink-muted)',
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
                                className="min-h-11 px-4 text-ui-control"
                                style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                            >
                                {t($ => $.proof.controls.dropTtf)}
                            </button>
                            <button
                                type="button"
                                onClick={() => void downloadHtml()}
                                className="min-h-11 px-4 text-ui-control"
                                style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                            >
                                {t($ => $.proof.controls.html)}
                            </button>
                        </div>
                    </div>
                    <input
                        ref={fileRef}
                        type="file"
                        accept=".ttf,.otf,font/ttf,font/otf"
                        className="hidden"
                        onChange={e => {
                            const f = e.target.files?.[0];
                            if (f) void onFile(f);
                            e.target.value = '';
                        }}
                    />
                    <FontImportAlert error={importError} />
                    {fileName && (
                        <p
                            role="status"
                            className="px-8 pt-2 text-ui-caption text-(--color-ink-soft)"
                        >
                            {fileStorage === 'memory'
                                ? t($ => $.proof.status.fontMemory, { name: fileName })
                                : t($ => $.proof.status.fontStored, { name: fileName })}
                        </p>
                    )}

                    <FitProof>
                        {layer === 'convention' ? (
                            <div className="mx-auto grid w-full max-w-[52rem] gap-10 lg:grid-cols-2">
                                <PageCard
                                    page={pageFaulty}
                                    family={family}
                                    italic={false}
                                    label={t($ => $.proof.labels.faulty)}
                                    proof
                                />
                                <PageCard
                                    page={pageCorrect}
                                    family={family}
                                    italic={italicChapo}
                                    label={t($ => $.proof.labels.correct)}
                                />
                            </div>
                        ) : layer === 'manques' ? (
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
                    </FitProof>

                    <nav
                        className="grid grid-cols-2 border-t border-(--color-rule) px-2 py-2 sm:flex"
                        aria-label={t($ => $.proof.layerNavigation)}
                    >
                        {EPREUVE_LAYERS.map(l => {
                            const on = l.id === layer;
                            const localized = t($ => $.proof.layers[l.id], {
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
                                        color: on ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                        boxShadow: on
                                            ? 'inset 0 -2px 0 var(--color-ink)'
                                            : undefined,
                                    }}
                                >
                                    <span className="block text-ui-caption tracking-[0.14em] text-(--color-gloss) uppercase">
                                        ({localized.gloss})
                                    </span>
                                    <span className="block text-ui-control">{localized.title}</span>
                                </button>
                            );
                        })}
                    </nav>
                </section>

                <EpreuveAside
                    layer={layer}
                    source={source}
                    glyphChars={glyphs.map(glyph => glyph.char).join(' · ')}
                    kerningPairs={summarizeKerningExport(kerning, glyphs, bold).regularIncluded}
                    missingCount={missing.length}
                />
            </div>
            <ProofPractice
                en={i18n.resolvedLanguage === 'en'}
                faceId={face.id}
                coverage={cover}
                onInspect={setLayer}
            />
        </div>
    );
}

function FontImportAlert({ error }: { error: FontImportError }) {
    const { t } = useTranslation('rooms');
    if (!error) return null;
    return (
        <p role="alert" className="px-8 pt-2 text-ui-caption text-(--color-proof-text)">
            {error === 'tooLarge'
                ? t($ => $.proof.status.fontTooLarge, {
                      max: mebibytes(MAX_FONT_IMPORT_BYTES),
                  })
                : t($ => $.proof.status.fontUnreadable)}
        </p>
    );
}

function EpreuveAside({
    layer,
    source,
    glyphChars,
    kerningPairs,
    missingCount,
}: {
    layer: EpreuveLayerId;
    source: Source;
    glyphChars: string;
    kerningPairs: number;
    missingCount: number;
}) {
    const { t, i18n } = useTranslation('rooms');
    const metaCopy = t($ => $.proof.layers[layer], { returnObjects: true });
    const glossLang = i18n.resolvedLanguage === 'en' ? 'fr' : 'en';

    return (
        <aside className="flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l">
            <div className="border-b border-(--color-rule) px-8 py-8">
                <p className="text-ui-section leading-tight tracking-[-0.02em]">
                    {metaCopy.title}
                    <span
                        lang={glossLang}
                        className="ml-2 text-ui-control tracking-normal text-(--color-gloss)"
                    >
                        ({metaCopy.gloss})
                    </span>
                </p>
                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {metaCopy.copy}
                </p>
                {layer === 'page' && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        {source === 'cours' && t($ => $.proof.details.course)}
                        {source === 'brouillon' &&
                            t($ => $.proof.details.draft, {
                                glyphs: glyphChars || t($ => $.proof.details.empty),
                                pairs: kerningPairs,
                            })}
                        {source === 'fichier' && t($ => $.proof.details.file)}
                    </p>
                )}
                {layer === 'convention' && (
                    <dl className="mt-4 space-y-3">
                        {CONVENTIONS.map((convention, index) => {
                            const localized = t(
                                $ => $.proof.conventions[CONVENTION_I18N_KEYS[index]],
                                { returnObjects: true }
                            );
                            return (
                                <div key={convention.title}>
                                    <dt className="text-ui-control">
                                        {localized.title}
                                        <span
                                            lang={glossLang}
                                            className="ml-2 text-(--color-gloss)"
                                        >
                                            ({localized.gloss})
                                        </span>
                                        <span className="ml-2 tabular">{convention.mark}</span>
                                    </dt>
                                    <dd className="mt-0.5 text-ui-control leading-relaxed text-(--color-ink-soft)">
                                        {localized.body}
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                )}
                {layer === 'manques' && (
                    <p className="mt-4 text-ui-control leading-relaxed">
                        {missingCount
                            ? t($ => $.proof.details.missingCount, { count: missingCount })
                            : t($ => $.proof.details.complete)}
                    </p>
                )}
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.proof.details.honesty)}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                {t($ => $.proof.details.next)}
            </p>
        </aside>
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
            style={{ fontFamily: family, color: proof ? 'var(--color-proof-text)' : undefined }}
        >
            {label && (
                <p
                    className="mb-4 text-ui-caption tracking-[0.14em] text-(--color-ink-muted) uppercase"
                    style={{
                        fontFamily: 'IBM Plex Sans, sans-serif',
                        fontStyle: 'normal',
                    }}
                >
                    {label}
                </p>
            )}
            <h2 className="m-0 max-w-[16ch] text-[clamp(1.6rem,3.2vw,2.1rem)] leading-[1.15] font-normal tracking-[-0.03em]">
                {page.titre}
            </h2>
            <p
                className="mt-5 text-[1.05rem] leading-[1.3]"
                style={{ fontStyle: italic ? 'italic' : undefined }}
            >
                {page.chapo}
            </p>
            <p className="mt-5 max-w-[66ch] text-ui-body leading-[1.45]">{page.labeur}</p>
            <p
                className="mt-8 text-ui-meta text-(--color-ink-soft)"
                style={{ fontFamily: 'IBM Plex Sans, sans-serif', fontStyle: 'normal' }}
            >
                {page.signature}
                {word ? ` · ${word}` : ''}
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
    const { t } = useTranslation('rooms');
    return (
        <div className="mx-auto w-full max-w-[40rem] px-2">
            <p
                className="text-[clamp(2rem,6vw,3.5rem)] leading-none tracking-[-0.03em]"
                style={{ fontFamily: family }}
            >
                {word}
            </p>
            <div className="mt-8 flex flex-wrap gap-x-3 gap-y-2 text-ui-section leading-none">
                {required.map(ch => {
                    const ok = cover?.has(ch) ?? false;
                    return (
                        <span
                            key={ch}
                            title={
                                ok ? t($ => $.proof.labels.present) : t($ => $.proof.labels.absent)
                            }
                            style={{
                                fontFamily: family,
                                color: ok ? undefined : 'var(--color-proof-text)',
                            }}
                        >
                            {ch}
                        </span>
                    );
                })}
            </div>
            {missing.length > 0 && (
                <p className="mt-6 text-ui-control leading-relaxed text-(--color-proof-text)">
                    {t($ => $.proof.labels.missing, { chars: missing.join(' · ') })}
                </p>
            )}
        </div>
    );
}

function esc(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function b64(buf: ArrayBuffer): string {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
}
