import { RoomReferences } from '../components/RoomLink';
import { UiIcon } from '../components/UiIcon';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useConfirmDialog } from '../components/ConfirmDialog';
import type { Face } from '../data/library';
import { FONTE_LAYERS, type FonteLayerId } from '../data/fonte';
import { groupOfChar, groupsWithStart, type CharsetGroupId } from '../data/charset-fr';
import { ordreFor, proofWord, startChars } from '../data/td-ordre';
import { FaceLoadError } from '../components/FaceLoadError';
import { CharsetPicker } from '../components/CharsetPicker';
import { RoomAside, RoomFrame, RoomStage } from '../components/RoomFrame';
import { TdOrdreBlock, TdWord, type TdOrdreCopy } from '../components/TdOrdreBlock';
import { GlyphStage, MetricLines } from '../components/GlyphStage';
import {
    BezierGlyphEditor,
    type GlyphEdit,
    type GlyphEditMeta,
} from '../components/BezierGlyphEditor';
import { cloneCommands } from '../lib/bezier-studio';
import { ProductionDossier } from './ProductionDossier';
import { FonteProjectManager } from './FonteProjectManager';
import { useFaceOutline, type GlyphOutline, type OutlineMetrics } from '../lib/font-outline';
import { useCompiledFace } from '../lib/compile-font';
import {
    DEFAULT_FAMILY_NAME,
    effectiveFamilyName,
    projectFileStem,
    useProjectHistory,
    useProjectSetting,
    useTdDraft,
    type DraftStorageStatus,
} from '../lib/td-draft';
import { parseAtelierBundle } from '../lib/atelier-bundle';
import { constructionMasters } from '../lib/fonte-construction';
import { createProjectDownloads } from '../lib/fonte-exports';
import { ingestFonteText, splitFonteImportWarning } from '../lib/fonte-ingest';
import { MAX_TEXT_IMPORT_BYTES, mebibytes } from '../lib/import-limits';
import { MAX_PROJECTS, parsePortableProject } from '../lib/project-workspace';
import { outlineFromCommands, type TdGlyph } from '../lib/td-outline';
import { withCoreGlyphs } from '../lib/ufo';
import { svgFromClipboard } from '../lib/svg-path';
import { liveFontFaceCss } from '../lib/webfont-face';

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
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const { confirm, dialog } = useConfirmDialog();
    const artifactLocale = i18n.resolvedLanguage === 'en' ? 'en' : 'fr';
    const [layer, setLayer] = useProjectSetting<FonteLayerId>(face.id, 'font.layer', 'importer');
    const [char, setChar] = useProjectSetting(face.id, 'font.char', startChars(face)[0] ?? 'n');
    const [group, setGroup] = useProjectSetting<CharsetGroupId>(face.id, 'font.group', 'noyau');
    const ordre = ordreFor(face);
    const orderCopy = t($ => $.fonte.orders[face.id], {
        ns: 'rooms',
        returnObjects: true,
    });
    const steps = startChars(face);
    const groups = groupsWithStart(steps);
    const [warn, setWarn] = useState<string[]>([]);
    const [drag, setDrag] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const outline = useFaceOutline(face.id);
    const ready = outline.status === 'ready' ? outline.face : null;
    const metrics = ready?.metrics ?? null;
    const course = ready ? ready.glyph(char) : null;
    const {
        projectBackup,
        familyName,
        glyphs,
        bold,
        storageStatus,
        setFamilyName,
        upsert,
        upsertMany,
        setMasters,
        importProject,
        remove,
        clear,
    } = useTdDraft(face.id);
    const { canUndo, canRedo, undo, redo } = useProjectHistory(face.id);
    const projectHistory = { canUndo, canRedo, undo, redo };
    const projectFamily = effectiveFamilyName(familyName);
    const projectStem = projectFileStem(familyName);
    const [copied, copyCmd] = useCopyCommand(projectStem);
    const current = glyphs.find(g => g.char === char) ?? null;
    const stageGlyph = useMemo(() => {
        if (current) return outlineFromCommands(char, current.commands, current.advance);
        return course;
    }, [current, char, course]);

    const fontUrl = useCompiledFace(
        metrics,
        { familyName: projectFamily, styleName: 'Regular', weightClass: 400 },
        glyphs
    );
    const downloads = createProjectDownloads({
        metrics,
        glyphs,
        bold,
        projectFamily,
        projectStem,
        artifactLocale,
        projectBackup,
    });

    function localizeImportWarning(warning: string): string {
        const { prefix, raw, id } = splitFonteImportWarning(warning);
        const localized = id ? t($ => $.fonte.status[id], { ns: 'rooms' }) : raw;
        return `${prefix}${localized}`;
    }

    function ingest(text: string) {
        const result = ingestFonteText({
            text,
            faceId: face.id,
            char,
            metrics,
            courseAdvance: course?.advanceWidth ?? null,
        });
        if (!result) return;
        if (result.type === 'empty-figma') {
            setWarn([t($ => $.fonte.status.emptyFigma, { ns: 'rooms' })]);
            return;
        }
        if (result.type === 'face-mismatch') {
            setWarn([
                t($ => $.fonte.status.projectFaceMismatch, {
                    ns: 'rooms',
                    face: result.sourceFaceId,
                }),
            ]);
            return;
        }
        if (result.type === 'project') {
            if (!importProject(result.project)) {
                setWarn([t($ => $.fonte.status.workspaceFull, { ns: 'rooms', max: MAX_PROJECTS })]);
                return;
            }
            setWarn([]);
            if (result.firstChar) {
                setChar(result.firstChar);
                setGroup(groupOfChar(result.firstChar, startChars(face)));
            }
            return;
        }
        if (result.type === 'bundle') {
            setWarn(result.warnings.map(localizeImportWarning));
            if (!result.regular.length && !result.bold.length) return;
            setMasters(
                result.regular.length ? result.regular : glyphs,
                result.bold,
                result.familyName
            );
            if (result.firstChar) {
                setChar(result.firstChar);
                setGroup(groupOfChar(result.firstChar, startChars(face)));
            }
            return;
        }
        setWarn(result.warnings.map(localizeImportWarning));
        if (result.glyph) upsert(result.glyph);
    }

    function onPaste(e: React.ClipboardEvent) {
        const text = e.clipboardData.getData('text/plain');
        if (parsePortableProject(text) || parseAtelierBundle(text)) {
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
            const text = e.dataTransfer.getData('text/plain');
            if (text.includes('<svg') || parsePortableProject(text) || parseAtelierBundle(text))
                ingest(text);
            return;
        }
        void importFile(file);
    }

    function insertConstruction() {
        if (!metrics || !ready) return;
        upsertMany(constructionMasters(ready.glyph('n'), ready.glyph('o'), metrics));
        setChar('n');
        setWarn([]);
    }

    function traceCurrentCourseGlyph() {
        if (!course) return;
        upsert({
            char,
            advance: course.advanceWidth,
            commands: cloneCommands(course.commands),
            source: 'construction',
        });
        setWarn([]);
    }

    function updateCurrentBezier(edit: GlyphEdit, meta?: GlyphEditMeta) {
        const next: TdGlyph = {
            char,
            advance: edit.advance,
            commands: edit.commands,
            source: current?.source ?? 'construction',
        };
        // Replace in place: the glyph keeps its rank in the font while it is edited.
        const companion = edit.companion;
        setMasters(
            current ? glyphs.map(glyph => (glyph.char === char ? next : glyph)) : [...glyphs, next],
            companion
                ? bold.map(glyph =>
                      glyph.char === char ? { ...glyph, commands: companion } : glyph
                  )
                : bold,
            undefined,
            meta
        );
    }

    async function importFile(file: File) {
        if (file.size > MAX_TEXT_IMPORT_BYTES) {
            setWarn([
                t($ => $.fonte.status.fileTooLarge, {
                    ns: 'rooms',
                    max: mebibytes(MAX_TEXT_IMPORT_BYTES),
                }),
            ]);
            return;
        }
        try {
            ingest(await file.text());
        } catch {
            setWarn([t($ => $.fonte.status.unreadableFile, { ns: 'rooms' })]);
        }
    }

    return (
        <>
            <RoomFrame face={face}>
                <RoomStage>
                    <div className="flex items-baseline justify-between gap-4 px-8 pt-8">
                        <h1 className="max-w-[20ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]">
                            {t($ => $.fonte.title, { ns: 'rooms' })}
                        </h1>
                        <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                            {t($ => $.fonte.roomLabel, { ns: 'rooms' })}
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
                        onDownloadUfo={downloads.ufo}
                        onDownloadTtf={downloads.ttf}
                    />

                    <FonteStage
                        outlineStatus={outline.status}
                        onRetryOutline={outline.status === 'error' ? outline.retry : undefined}
                        faceName={t($ => $.faces[face.id].name, { ns: 'course' })}
                        cssFamily={face.cssFamily}
                        projectStem={projectStem}
                        layer={layer}
                        fontUrl={fontUrl}
                        proof={proofWord(
                            ordre,
                            glyphs.map(glyph => glyph.char)
                        )}
                        orderWord={ordre.word}
                        orderNote={orderCopy.wordNote}
                        metrics={metrics}
                        stageGlyph={stageGlyph}
                        courseGlyph={course}
                        char={char}
                        current={current}
                        boldCurrent={bold.find(glyph => glyph.char === char) ?? null}
                        history={projectHistory}
                        glyphs={glyphs}
                        bold={bold}
                        drag={drag}
                        onEditBezier={updateCurrentBezier}
                        onTraceReference={course ? traceCurrentCourseGlyph : undefined}
                        onPaste={onPaste}
                        onDragOver={event => {
                            event.preventDefault();
                            setDrag(true);
                        }}
                        onDragLeave={() => setDrag(false)}
                        onDrop={onDrop}
                    />

                    <FonteLayerNav layer={layer} onLayer={setLayer} />
                </RoomStage>

                <FonteAside
                    faceId={face.id}
                    layer={layer}
                    ordre={ordre}
                    orderCopy={orderCopy}
                    char={char}
                    faceName={t($ => $.faces[face.id].name, { ns: 'course' })}
                    current={current}
                    warnings={warn}
                    copied={copied}
                    onCopyCommand={copyCmd}
                    glyphs={glyphs}
                    bold={bold}
                    familyName={familyName}
                    storageStatus={storageStatus}
                    onFamilyName={setFamilyName}
                    onDownloadProject={downloads.project}
                    onClear={() => {
                        void confirm({
                            message: t($ => $.fonte.project.clearConfirm, { ns: 'rooms' }),
                            confirmLabel: t($ => $.fonte.aside.clear, { ns: 'rooms' }),
                        }).then(confirmed => {
                            if (confirmed) clear();
                        });
                    }}
                />
            </RoomFrame>
            <ProductionDossier face={face} />
            {dialog}
        </>
    );
}

function useCopyCommand(projectStem: string): readonly [boolean, () => Promise<void>] {
    const [copied, setCopied] = useState(false);

    async function copyCommand() {
        try {
            await navigator.clipboard.writeText(
                `fontmake -u ${projectStem}-Regular.ufo -o ttf --output-dir build`
            );
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            /* Le bouton reste simplement dans son état initial. */
        }
    }

    return [copied, copyCommand] as const;
}

function FonteStage({
    outlineStatus,
    onRetryOutline,
    faceName,
    cssFamily,
    projectStem,
    layer,
    fontUrl,
    proof,
    orderWord,
    orderNote,
    metrics,
    stageGlyph,
    courseGlyph,
    char,
    current,
    boldCurrent,
    history,
    glyphs,
    bold,
    drag,
    onEditBezier,
    onTraceReference,
    onPaste,
    onDragOver,
    onDragLeave,
    onDrop,
}: {
    outlineStatus: 'loading' | 'ready' | 'error';
    onRetryOutline?: () => void;
    faceName: string;
    cssFamily: string;
    projectStem: string;
    layer: FonteLayerId;
    fontUrl: string | null;
    proof: string;
    orderWord: string;
    orderNote: string;
    metrics: OutlineMetrics | null;
    stageGlyph: GlyphOutline | null;
    courseGlyph: GlyphOutline | null;
    char: string;
    current: TdGlyph | null;
    boldCurrent: TdGlyph | null;
    history: { canUndo: boolean; canRedo: boolean; undo: () => void; redo: () => void };
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    drag: boolean;
    onEditBezier: (edit: GlyphEdit, meta?: GlyphEditMeta) => void;
    onTraceReference?: () => void;
    onPaste: React.ClipboardEventHandler<HTMLDivElement>;
    onDragOver: React.DragEventHandler<HTMLDivElement>;
    onDragLeave: React.DragEventHandler<HTMLDivElement>;
    onDrop: React.DragEventHandler<HTMLDivElement>;
}) {
    const { t, i18n } = useTranslation('rooms');
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const [liveSample, setLiveSample] = useState('');

    return (
        <div
            className="flex min-h-0 flex-1 flex-col justify-center px-6 py-4"
            onPaste={onPaste}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
        >
            {outlineStatus === 'error' && onRetryOutline && (
                <FaceLoadError
                    className="px-2"
                    message={t($ => $.fonte.status.outlineError, { face: faceName })}
                    onRetry={onRetryOutline}
                />
            )}
            {layer === 'compile' && fontUrl ? (
                <Proof url={fontUrl} word={proof} note={orderNote} />
            ) : layer === 'compile' && !glyphs.length ? (
                <p className="px-2 text-ui-control text-(--color-ink-soft)">
                    {t($ => $.fonte.status.noGlyph)}
                </p>
            ) : layer === 'ufo' ? (
                <UfoPreview
                    metrics={metrics}
                    glyphs={glyphs}
                    bold={bold}
                    projectStem={projectStem}
                />
            ) : stageGlyph && metrics ? (
                <div
                    className="relative space-y-4"
                    style={{
                        outline: drag ? '2px solid var(--color-ink)' : undefined,
                        outlineOffset: 8,
                    }}
                >
                    {current ? (
                        <BezierGlyphEditor
                            key={char}
                            char={char}
                            commands={current.commands}
                            advance={current.advance}
                            metrics={metrics}
                            companion={
                                boldCurrent
                                    ? {
                                          commands: boldCurrent.commands,
                                          label: t($ => $.glyphEditor.labels.boldMaster),
                                      }
                                    : null
                            }
                            ghost={
                                courseGlyph
                                    ? {
                                          d: courseGlyph.d,
                                          label: t($ => $.glyphEditor.labels.reference, {
                                              face: faceName,
                                          }),
                                      }
                                    : null
                            }
                            history={history}
                            onChange={onEditBezier}
                            onLoadReference={onTraceReference}
                            referenceLabel={t($ => $.glyphEditor.labels.resetFrom, {
                                char,
                                face: faceName,
                            })}
                        />
                    ) : (
                        <div>
                            <Cadran glyph={stageGlyph} metrics={metrics} drawn={false} />
                            {onTraceReference && (
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-surface) px-4 py-3">
                                    <p className="m-0 text-ui-meta text-(--color-ink-soft)">
                                        {isEn
                                            ? `Want to sculpt “${char}” directly in the browser like Katagami / Runebender?`
                                            : `Envie de sculpter « ${char} » directement en Bézier (façon Katagami / Runebender) ?`}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={onTraceReference}
                                        className="studio-pill min-h-10 bg-(--color-ink) px-4 text-ui-caption font-semibold text-(--color-paper)"
                                    >
                                        {isEn
                                            ? `Edit “${char}” in Bézier Studio →`
                                            : `Sculpter « ${char} » en Bézier →`}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    {fontUrl && (
                        <div className="studio-card p-4">
                            <style>{liveFontFaceCss('Atelier TD Inline Live', fontUrl)}</style>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="studio-badge text-(--color-gloss)">
                                    {isEn
                                        ? 'Live compiled OTF preview'
                                        : 'Aperçu OTF compilé en direct'}
                                </span>
                                <input
                                    type="text"
                                    aria-label={
                                        isEn ? 'Live font preview text' : 'Texte d’aperçu en direct'
                                    }
                                    value={liveSample}
                                    onChange={e => setLiveSample(e.target.value)}
                                    placeholder={proof}
                                    className="min-h-9 rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-paper) px-2.5 text-ui-caption"
                                />
                            </div>
                            <p
                                className="m-0 mt-3 text-[clamp(2rem,5vw,3.4rem)] leading-tight"
                                style={{
                                    fontFamily:
                                        "'Atelier TD Inline Live', IBM Plex Sans, sans-serif",
                                }}
                            >
                                {liveSample || proof}
                            </p>
                        </div>
                    )}
                    <TdWord word={orderWord} cssFamily={cssFamily} note={orderNote} />
                </div>
            ) : (
                <p className="px-2 text-ui-control text-(--color-ink-soft)">
                    {outlineStatus === 'loading'
                        ? t($ => $.fonte.status.reading)
                        : t($ => $.fonte.status.pasteSvg)}
                </p>
            )}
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
    const { t } = useTranslation('rooms');
    return (
        <nav
            className="flex flex-wrap border-t border-(--color-rule) px-2 py-2"
            aria-label={t($ => $.fonte.layerNavigation)}
        >
            {FONTE_LAYERS.map(item => {
                const active = item.id === layer;
                return (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onLayer(item.id)}
                        aria-pressed={active}
                        className="min-h-11 min-w-0 flex-1 basis-24 px-3 py-2 text-left wrap-anywhere"
                        style={{
                            color: active ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                            boxShadow: active ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                        }}
                    >
                        <span className="block text-ui-caption tracking-[0.14em] text-(--color-gloss) uppercase">
                            ({t($ => $.fonte.layers[item.id].gloss)})
                        </span>
                        <span className="block text-ui-control">
                            {t($ => $.fonte.layers[item.id].title)}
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
    const { t } = useTranslation('rooms');
    return (
        <div className="flex flex-col gap-3 px-8 pt-6">
            <CharsetPicker
                cssFamily={face.cssFamily}
                group={group}
                char={char}
                onGroup={onGroup}
                onChar={onChar}
                marks={new Set(glyphs.map(glyph => glyph.char))}
                groups={groups}
                steps={steps}
            />
            <div className="flex flex-wrap gap-1">
                {layer === 'importer' && (
                    <>
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ background: 'var(--color-ink)', color: 'var(--color-paper)' }}
                        >
                            {t($ => $.fonte.controls.open)}
                        </button>
                        <button
                            type="button"
                            onClick={onConstruct}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                        >
                            {t($ => $.fonte.controls.construct)}
                        </button>
                        {current && (
                            <button
                                type="button"
                                onClick={() => onRemove(char)}
                                className="min-h-11 px-4 text-ui-control text-(--color-proof-text)"
                            >
                                {t($ => $.fonte.controls.remove, { char })}
                            </button>
                        )}
                    </>
                )}
                {layer === 'ufo' && (
                    <button
                        type="button"
                        onClick={onDownloadUfo}
                        disabled={!glyphs.length}
                        className="min-h-11 px-4 text-ui-control"
                        style={{ background: 'var(--color-ink)', color: 'var(--color-paper)' }}
                    >
                        {bold.length
                            ? t($ => $.fonte.controls.fontraPackage)
                            : t($ => $.fonte.controls.downloadUfo)}
                    </button>
                )}
                {layer === 'compile' && (
                    <>
                        {!glyphs.length && (
                            <button
                                type="button"
                                onClick={onConstruct}
                                className="min-h-11 px-4 text-ui-control"
                                style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                            >
                                {t($ => $.fonte.controls.construct)}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onDownloadTtf}
                            disabled={!glyphs.length}
                            className="min-h-11 px-4 text-ui-control"
                            style={{ background: 'var(--color-ink)', color: 'var(--color-paper)' }}
                        >
                            {t($ => $.fonte.controls.downloadTtf)}
                        </button>
                    </>
                )}
            </div>
            <input
                ref={fileRef}
                type="file"
                accept=".svg,.json,image/svg+xml,application/json"
                className="hidden"
                onChange={event => {
                    const file = event.target.files?.[0];
                    if (file) void onImport(file);
                    event.target.value = '';
                }}
            />
        </div>
    );
}

function FonteAside({
    faceId,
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
    onDownloadProject,
    onClear,
}: {
    faceId: Face['id'];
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
    storageStatus: DraftStorageStatus;
    onFamilyName: (familyName: string) => void;
    onDownloadProject: () => void;
    onClear: () => void;
}) {
    const { t } = useTranslation('rooms');
    const meta = FONTE_LAYERS.find(item => item.id === layer)!;
    const hasGlyphs = glyphs.length > 0 || bold.length > 0;
    return (
        <RoomAside>
            <FonteProjectManager faceId={faceId} />
            <div className="border-b border-(--color-rule) px-8 py-8">
                <label
                    htmlFor="td-family-name"
                    className="block text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase"
                >
                    {t($ => $.fonte.project.familyName)}
                </label>
                <input
                    id="td-family-name"
                    value={familyName}
                    maxLength={200}
                    onChange={event => onFamilyName(event.target.value)}
                    aria-describedby="td-storage-status"
                    className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent py-2 text-ui-input outline-none"
                />
                <p
                    id="td-storage-status"
                    role={storageStatus === 'saved' ? 'status' : 'alert'}
                    className={`mt-2 text-ui-caption ${
                        storageStatus === 'saved'
                            ? 'text-(--color-ink-soft)'
                            : 'text-(--color-proof-text)'
                    }`}
                >
                    {storageStatus === 'saved'
                        ? t($ => $.fonte.status.saved)
                        : storageStatus === 'recovered'
                          ? t($ => $.fonte.status.recovered)
                          : t($ => $.fonte.status.memory)}
                </p>
                <p className="text-ui-section leading-tight tracking-[-0.02em]">
                    {t($ => $.fonte.layers[meta.id].title)}
                    <span className="ml-2 text-ui-control tracking-normal text-(--color-gloss)">
                        ({t($ => $.fonte.layers[meta.id].gloss)})
                    </span>
                </p>
                <p className="mt-4 text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.fonte.layers[layer].copy)}
                </p>
                <TdOrdreBlock ordre={ordre} char={char} faceName={faceName} copy={orderCopy} />
                {layer === 'importer' && (
                    <>
                        <ol className="mt-4 space-y-1 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                            {ordre.start.map(step => (
                                <li key={step.char}>{step.char} Regular · Bold</li>
                            ))}
                            <li>{t($ => $.fonte.aside.pipeline)}</li>
                        </ol>
                        <p className="mt-4 text-ui-control leading-relaxed">
                            {current
                                ? current.source === 'figma'
                                    ? t($ => $.fonte.status.imported, {
                                          char,
                                          count: current.commands.length,
                                      })
                                    : t($ => $.fonte.status.constructed, { char })
                                : t($ => $.fonte.status.dropHint)}
                        </p>
                    </>
                )}
                {warnings.map(warning => (
                    <p
                        key={warning}
                        role="alert"
                        className="mt-3 text-ui-control leading-relaxed text-(--color-proof-text)"
                    >
                        {warning}
                    </p>
                ))}
                {layer === 'ufo' && (
                    <button
                        type="button"
                        onClick={() => void onCopyCommand()}
                        className="mt-4 min-h-11 px-4 text-ui-control"
                        style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                    >
                        {copied ? t($ => $.fonte.aside.copied) : t($ => $.fonte.aside.copyCommand)}
                    </button>
                )}
                {hasGlyphs && (
                    <div className="mt-4 text-ui-meta text-(--color-ink-soft)">
                        <p>
                            {glyphs.length
                                ? `Regular ${glyphs.map(glyph => glyph.char).join(' · ')}`
                                : ''}
                            {glyphs.length && bold.length ? ' · ' : ''}
                            {bold.length ? `Bold ${bold.map(glyph => glyph.char).join(' · ')}` : ''}
                            <button type="button" onClick={onClear} className="ml-3 underline">
                                {t($ => $.fonte.aside.clear)}
                            </button>
                        </p>
                    </div>
                )}
                <button
                    type="button"
                    onClick={onDownloadProject}
                    className="mt-3 min-h-11 px-4 text-ui-control"
                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                >
                    <span className="action-with-icon">
                        <UiIcon name="download" />
                        {t($ => $.fonte.project.download)}
                    </span>
                </button>
                <p className="mt-4 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.fonte.aside.honesty)}
                </p>
            </div>
            <p className="px-8 py-8 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                <RoomReferences faceId={faceId}>{t($ => $.fonte.aside.next)}</RoomReferences>
            </p>
        </RoomAside>
    );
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
                <path d={glyph.d} fill="currentColor" fillOpacity={drawn ? 0.88 : 0.1} />
            </g>
        </GlyphStage>
    );
}

function Proof({ url, word, note }: { url: string; word: string; note: string }) {
    const { t } = useTranslation('rooms');
    return (
        <div className="px-2">
            <style>{liveFontFaceCss('Atelier TD Live', url)}</style>
            <p
                className="text-[clamp(2.4rem,7vw,4.5rem)] leading-none tracking-[-0.03em]"
                style={{ fontFamily: "'Atelier TD Live', IBM Plex Sans, sans-serif" }}
            >
                {word}
            </p>
            <p className="mt-3 text-ui-control text-(--color-ink-soft)">{note}</p>
            <p className="mt-2 text-ui-meta text-(--color-ink-soft)">
                {t($ => $.fonte.proof.missing)}
            </p>
        </div>
    );
}

function UfoPreview({
    metrics,
    glyphs,
    bold,
    projectStem,
}: {
    metrics: OutlineMetrics | null;
    glyphs: TdGlyph[];
    bold: TdGlyph[];
    projectStem: string;
}) {
    const { t } = useTranslation('rooms');
    const n = glyphs.find(g => g.char === 'n');
    const snippet = n
        ? t($ => $.fonte.ufo.commandCount, {
              count: n.commands.length,
              advance: Math.round(n.advance),
          })
        : t($ => $.fonte.ufo.noN);
    const m = metrics ?? FALLBACK_METRICS;
    return (
        <div className="px-2 font-[ui-monospace,monospace] text-ui-control leading-relaxed">
            {bold.length ? <p>{projectStem}.designspace</p> : null}
            <p>{projectStem}-Regular.ufo/</p>
            <p className="pl-4 text-(--color-ink-soft)">
                fontinfo.plist
                {metrics ? ` · UPM ${metrics.unitsPerEm}` : ''}
            </p>
            <p className="pl-4">glyphs/</p>
            {withCoreGlyphs(m, glyphs).map(g => (
                <p key={`r-${g.char}`} className="pl-8">
                    {g.char === '.notdef'
                        ? '_notdef.glif'
                        : g.char === ' '
                          ? 'space.glif'
                          : `${g.char}.glif`}
                </p>
            ))}
            {bold.length ? (
                <>
                    <p className="mt-4">{projectStem}-Bold.ufo/</p>
                    <p className="pl-4">glyphs/</p>
                    {withCoreGlyphs(m, bold).map(g => (
                        <p key={`b-${g.char}`} className="pl-8">
                            {g.char === '.notdef'
                                ? '_notdef.glif'
                                : g.char === ' '
                                  ? 'space.glif'
                                  : `${g.char}.glif`}
                        </p>
                    ))}
                </>
            ) : null}
            <p className="mt-6 text-ui-control font-[family-name:var(--font-ui)]">{snippet}</p>
        </div>
    );
}
