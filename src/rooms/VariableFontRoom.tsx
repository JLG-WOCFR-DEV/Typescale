import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import type { VariableLayerId } from '../data/variable-font';
import { ordreFor, proofWord } from '../data/td-ordre';
import { RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { VariableAside } from './VariableAside';
import { VariableControls, VariableLayerNav, VariableStage } from './VariableStages';
import type { GlyphEdit, GlyphEditMeta } from '../components/BezierGlyphEditor';
import { useFaceOutline } from '../lib/font-outline';
import { splitFonteImportWarning } from '../lib/fonte-ingest';
import { MAX_TEXT_IMPORT_BYTES, mebibytes } from '../lib/import-limits';
import { compatibility, interpolatePair, outlineFromCommands } from '../lib/td-outline';
import {
    effectiveFamilyName,
    projectFileStem,
    useProjectHistory,
    useProjectSetting,
    useTdDraft,
} from '../lib/td-draft';
import { useVariableFace } from '../lib/use-variable-face';
import {
    downloadVariableInstance,
    downloadVariablePackage,
    fontmakeClipboardCommand,
} from '../lib/variable-exports';
import { ingestVariableText } from '../lib/variable-ingest';
import { axisMix, demoVariableMasters, type MasterSet } from '../lib/variable-masters';
import { ttfBlob } from '../lib/variable-ttf';
import { downloadBlob } from '../lib/zip-store';

export function VariableFontRoom({ face }: { face: Face }) {
    const { t, i18n } = useTranslation(['course', 'rooms']);
    const artifactLocale = i18n.resolvedLanguage === 'en' ? 'en' : 'fr';
    const [layer, setLayer] = useProjectSetting<VariableLayerId>(
        face.id,
        'variable.layer',
        'masters'
    );
    const [wght, setWght] = useProjectSetting(face.id, 'variable.weight', 400);
    const [copied, setCopied] = useState(false);
    const [warn, setWarn] = useState<string[]>([]);
    const [slot, setSlot] = useProjectSetting<'regular' | 'bold'>(
        face.id,
        'variable.slot',
        'regular'
    );
    const [editChar, setEditChar] = useState('n');
    const [preview, setPreview] = useState<{
        slot: 'regular' | 'bold';
        char: string;
        commands: GlyphEdit['commands'];
        advance: number;
    } | null>(null);
    const [custom, setCustom] = useState<MasterSet | null>(null);
    const [forceDemo, setForceDemo] = useProjectSetting(face.id, 'variable.forceDemo', false);
    const fileRef = useRef<HTMLInputElement>(null);

    const outline = useFaceOutline(face.id);
    const ready = outline.status === 'ready' ? outline.face : null;
    const metrics = ready?.metrics ?? null;
    const courseN = useMemo(() => (ready ? ready.glyph('n') : null), [ready]);
    const ordre = ordreFor(face);
    const { familyName, glyphs: draftReg, bold: draftBold, setMasters } = useTdDraft(face.id);
    const projectHistory = useProjectHistory(face.id);
    const projectFamily = effectiveFamilyName(familyName);
    const projectStem = projectFileStem(familyName);

    const demo = useMemo(() => {
        if (!metrics) return null;
        return demoVariableMasters(metrics, courseN);
    }, [metrics, courseN]);

    const fromFigma = useMemo(
        () =>
            !forceDemo && draftReg.length > 0 && draftBold.length > 0
                ? { regular: draftReg, bold: draftBold }
                : null,
        [forceDemo, draftReg, draftBold]
    );
    const masters = custom ?? fromFigma ?? demo;
    const mix = axisMix(wght);

    const nReg = masters?.regular.find(g => g.char === 'n');
    const nBold = masters?.bold.find(g => g.char === 'n');
    const oReg = masters?.regular.find(g => g.char === 'o');
    const oBold = masters?.bold.find(g => g.char === 'o');

    const nCheck = nReg && nBold ? compatibility(nReg.commands, nBold.commands) : null;
    const oCheck = oReg && oBold ? compatibility(oReg.commands, oBold.commands) : null;

    const instance = useMemo(
        () => (masters ? interpolatePair(masters.regular, masters.bold, mix) : []),
        [masters, mix]
    );

    // While a point is being dragged the font follows the pointer, but nothing is
    // saved until the gesture ends.
    const liveMasters = useMemo(() => {
        if (!masters || !preview) return masters;
        const patch = (list: MasterSet['regular']) =>
            list.map(glyph =>
                glyph.char === preview.char
                    ? { ...glyph, commands: preview.commands, advance: preview.advance }
                    : glyph
            );
        return preview.slot === 'regular'
            ? { regular: patch(masters.regular), bold: masters.bold }
            : { regular: masters.regular, bold: patch(masters.bold) };
    }, [masters, preview]);
    const variable = useVariableFace(metrics, projectFamily, liveMasters);

    const editableChars = useMemo(
        () =>
            (masters?.regular ?? [])
                .map(glyph => glyph.char)
                .filter(glyphChar => glyphChar !== ' ' && glyphChar !== '.notdef'),
        [masters]
    );
    const activeChar = editableChars.includes(editChar) ? editChar : (editableChars[0] ?? null);
    const activeList = slot === 'bold' ? masters?.bold : masters?.regular;
    const companionList = slot === 'bold' ? masters?.regular : masters?.bold;
    const activeGlyph = activeList?.find(glyph => glyph.char === activeChar) ?? null;
    const companionGlyph = companionList?.find(glyph => glyph.char === activeChar) ?? null;

    const nSrc =
        layer === 'masters' ? (slot === 'bold' ? nBold : nReg) : instance.find(g => g.char === 'n');
    const oSrc =
        layer === 'masters' ? (slot === 'bold' ? oBold : oReg) : instance.find(g => g.char === 'o');
    const otherN = slot === 'bold' ? nReg : nBold;
    const otherO = slot === 'bold' ? oReg : oBold;

    const liveN = nSrc ? outlineFromCommands('n', nSrc.commands, nSrc.advance) : null;
    const liveO = oSrc ? outlineFromCommands('o', oSrc.commands, oSrc.advance) : null;
    const ghostN =
        layer === 'masters' && otherN
            ? outlineFromCommands('n', otherN.commands, otherN.advance)
            : null;
    const ghostO =
        layer === 'masters' && otherO
            ? outlineFromCommands('o', otherO.commands, otherO.advance)
            : null;

    function localizeImportWarning(warning: string): string {
        const { prefix, raw, id } = splitFonteImportWarning(warning);
        const localized = id ? t($ => $.fonte.status[id], { ns: 'rooms' }) : raw;
        return `${prefix}${localized}`;
    }

    function ingest(text: string) {
        if (!metrics || !demo) return;
        const result = ingestVariableText({
            text,
            metrics,
            slot,
            base: custom ?? fromFigma ?? demo,
        });
        setWarn(result.warnings.map(localizeImportWarning));
        if (result.type === 'bundle') {
            if (!result.regular.length && !result.bold.length) return;
            setMasters(
                result.regular.length ? result.regular : draftReg,
                result.bold,
                result.familyName
            );
            setCustom(null);
            setForceDemo(false);
            return;
        }
        if (!result.next) return;
        setForceDemo(false);
        setCustom(result.next);
        setMasters(result.next.regular, result.next.bold);
    }

    function downloadPackage() {
        if (!metrics || !masters) return;
        downloadVariablePackage({
            metrics,
            masters,
            projectFamily,
            projectStem,
            artifactLocale,
        });
    }

    async function downloadInstance() {
        if (!metrics) return;
        await downloadVariableInstance({
            metrics,
            instance,
            projectFamily,
            projectStem,
            wght,
        });
    }

    async function copyCmd() {
        try {
            await navigator.clipboard.writeText(fontmakeClipboardCommand(projectStem));
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            /* ignore */
        }
    }

    async function importFile(file: File) {
        if (file.size > MAX_TEXT_IMPORT_BYTES) {
            setWarn([
                t($ => $.variableRoom.status.fileTooLarge, {
                    ns: 'rooms',
                    max: mebibytes(MAX_TEXT_IMPORT_BYTES),
                }),
            ]);
            return;
        }
        try {
            ingest(await file.text());
        } catch {
            setWarn([t($ => $.variableRoom.status.unreadable, { ns: 'rooms' })]);
        }
    }

    function resetToDemo() {
        setCustom(null);
        setForceDemo(true);
        setWarn([]);
    }

    function updateMasterGlyph(edit: GlyphEdit, meta?: GlyphEditMeta) {
        if (!masters || !activeChar) return;
        const active = slot === 'bold' ? masters.bold : masters.regular;
        const other = slot === 'bold' ? masters.regular : masters.bold;
        const companion = edit.companion;
        const nextActive = active.map(glyph =>
            glyph.char === activeChar
                ? { ...glyph, commands: edit.commands, advance: edit.advance }
                : glyph
        );
        const nextOther = companion
            ? other.map(glyph =>
                  glyph.char === activeChar ? { ...glyph, commands: companion } : glyph
              )
            : other;
        const next: MasterSet =
            slot === 'bold'
                ? { regular: nextOther, bold: nextActive }
                : { regular: nextActive, bold: nextOther };
        setForceDemo(false);
        // The project store is the source of truth (and of undo); the local copy
        // only takes over when the store refuses the write.
        setCustom(setMasters(next.regular, next.bold, undefined, meta) ? null : next);
    }

    function downloadVariableFont() {
        if (!variable) return;
        downloadBlob(ttfBlob(variable.font.buffer), `${projectStem}-VF.ttf`);
    }

    return (
        <RoomFrame face={face}>
            <RoomStage>
                <RoomHeader
                    title={t($ => $.variableRoom.title, { ns: 'rooms' })}
                    label={t($ => $.variableRoom.roomLabel, { ns: 'rooms' })}
                />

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
                    onDownloadVariable={downloadVariableFont}
                    hasVariable={!!variable}
                    fileRef={fileRef}
                    onImport={importFile}
                    showReset={!!(custom || fromFigma)}
                    onReset={resetToDemo}
                />

                <VariableStage
                    layer={layer}
                    slot={slot}
                    editableChars={editableChars}
                    editChar={activeChar}
                    onEditChar={setEditChar}
                    activeGlyph={activeGlyph}
                    companionGlyph={companionGlyph}
                    onEditMasterGlyph={updateMasterGlyph}
                    onPreview={shape =>
                        setPreview(
                            shape && activeChar ? { slot, char: activeChar, ...shape } : null
                        )
                    }
                    history={{
                        canUndo: projectHistory.canUndo,
                        canRedo: projectHistory.canRedo,
                        undo: () => {
                            setCustom(null);
                            projectHistory.undo();
                        },
                        redo: () => {
                            setCustom(null);
                            projectHistory.redo();
                        },
                    }}
                    wght={wght}
                    onWght={setWght}
                    variable={variable}
                    projectFamily={projectFamily}
                    projectStem={projectStem}
                    proof={proofWord(
                        ordre,
                        instance.map(glyph => glyph.char)
                    )}
                    liveN={liveN}
                    liveO={liveO}
                    metrics={metrics}
                    ghostN={ghostN}
                    ghostO={ghostO}
                    outlineStatus={outline.status}
                    onRetryOutline={outline.status === 'error' ? outline.retry : undefined}
                    onIngest={ingest}
                />

                <VariableLayerNav layer={layer} onLayer={setLayer} />
            </RoomStage>

            <VariableAside
                layer={layer}
                ordre={ordre}
                faceName={t($ => $.faces[face.id].name, { ns: 'course' })}
                faceId={face.id}
                nCheck={nCheck}
                oCheck={oCheck}
                nCommandCount={nReg?.commands.length}
                fromFigma={!!fromFigma && !custom}
                wght={wght}
                warnings={warn}
            />
        </RoomFrame>
    );
}
