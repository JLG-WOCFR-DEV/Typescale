// Modal dialog needs Tab focus containment and backdrop click handling.
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions */
import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { containDialogTab } from '../lib/dialog-focus';
import {
    resolveConflictKeepCopy,
    resolveConflictReload,
    type AtelierProject,
} from '../lib/project-workspace';
import type { WorkspaceConflict } from '../lib/workspace-storage';
import { IconButton } from './IconButton';

function diffSummary(local: AtelierProject, remote: AtelierProject) {
    const localChars = new Set([...local.glyphs.map(g => g.char), ...local.bold.map(g => g.char)]);
    const remoteChars = new Set([
        ...remote.glyphs.map(g => g.char),
        ...remote.bold.map(g => g.char),
    ]);
    const allChars = new Set([...localChars, ...remoteChars]);
    const changedChars: string[] = [];
    for (const ch of allChars) {
        const lReg = local.glyphs.find(g => g.char === ch);
        const rReg = remote.glyphs.find(g => g.char === ch);
        const lBold = local.bold.find(g => g.char === ch);
        const rBold = remote.bold.find(g => g.char === ch);
        if (
            JSON.stringify(lReg) !== JSON.stringify(rReg) ||
            JSON.stringify(lBold) !== JSON.stringify(rBold)
        ) {
            changedChars.push(ch);
        }
    }

    const settingKeys = new Set([...Object.keys(local.settings), ...Object.keys(remote.settings)]);
    const changedSettings: string[] = [];
    for (const key of settingKeys) {
        if (local.settings[key] !== remote.settings[key]) changedSettings.push(key);
    }

    return { changedChars, changedSettings };
}

function ProjectCard({
    label,
    project,
    versionLabel,
    en,
}: {
    label: string;
    project: AtelierProject;
    versionLabel: string;
    en: boolean;
}) {
    const latestRevision = project.revisions[0]?.label;
    return (
        <div className="border border-(--color-rule) bg-(--color-surface) p-3.5 text-ui-caption">
            <p className="tracking-[0.12em] text-(--color-ink-muted) uppercase">{label}</p>
            <p className="mt-1 text-ui-control font-medium text-(--color-ink)">
                {project.familyName}
            </p>
            <p className="mt-1 tabular text-(--color-ink-soft)">
                {versionLabel} ·{' '}
                {new Date(project.updatedAt).toLocaleTimeString(en ? 'en-US' : 'fr-FR')}
            </p>
            <ul className="mt-2 space-y-1 text-(--color-ink-soft)">
                <li>
                    {en
                        ? `Glyphs: ${project.glyphs.length} regular, ${project.bold.length} bold`
                        : `Glyphes : ${project.glyphs.length} romain, ${project.bold.length} gras`}
                </li>
                <li>
                    {en
                        ? `Revisions: ${project.revisions.length}${latestRevision ? ` (latest: ${latestRevision})` : ''}`
                        : `Jalons : ${project.revisions.length}${latestRevision ? ` (dernier : ${latestRevision})` : ''}`}
                </li>
                <li>
                    {en
                        ? `Settings & observations: ${Object.keys(project.settings).length}`
                        : `Réglages et observations : ${Object.keys(project.settings).length}`}
                </li>
            </ul>
        </div>
    );
}

export function ConflictDialog({
    conflicts,
    onClose,
    onOpenBackup,
}: {
    conflicts: readonly WorkspaceConflict[];
    onClose: () => void;
    onOpenBackup?: () => void;
}) {
    const { t, i18n } = useTranslation('common');
    const en = i18n.resolvedLanguage?.startsWith('en') ?? false;
    const titleId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const returnFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        let cancelled = false;
        returnFocusRef.current ??= document.activeElement as HTMLElement | null;

        function openWhenIdle() {
            if (cancelled || !dialog || dialog.open) return;
            if (document.querySelector('dialog[open]')) {
                queueMicrotask(openWhenIdle);
                return;
            }
            if (dialog.showModal) dialog.showModal();
            else dialog.setAttribute('open', '');
        }

        openWhenIdle();
        return () => {
            cancelled = true;
            returnFocusRef.current?.focus();
        };
    }, []);

    useEffect(() => {
        if (conflicts.length === 0) onClose();
    }, [conflicts.length, onClose]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={onClose}
            onKeyDown={containDialogTab}
            onClick={event => {
                if (event.target === dialogRef.current) onClose();
            }}
            className="m-auto max-h-[90dvh] w-[min(48rem,calc(100vw-1.5rem))] overflow-y-auto border border-(--color-ink) bg-(--color-paper) p-0 text-(--color-ink) backdrop:bg-black/45"
        >
            <div className="flex items-start justify-between gap-4 border-b border-(--color-rule) px-5 py-4">
                <div>
                    <p className="text-ui-caption tracking-[0.14em] text-(--color-proof-text) uppercase">
                        {en ? 'Concurrent write detected' : 'Écriture concurrente détectée'}
                    </p>
                    <h2 id={titleId} className="mt-0.5 text-ui-heading font-medium">
                        {en
                            ? 'Compare diverging project versions'
                            : 'Comparer deux versions divergentes'}
                    </h2>
                    <p className="mt-1 max-w-prose text-ui-caption text-(--color-ink-soft)">
                        {en
                            ? 'Your local edits remain protected in memory. Keep a separate copy so nothing is lost, or reload the saved version.'
                            : 'Votre essai local reste protégé en mémoire. Conservez une copie séparée pour ne rien perdre, ou rechargez la version enregistrée.'}
                    </p>
                </div>
                <IconButton icon="close" label={t($ => $.navigation.close)} onClick={onClose} />
            </div>

            <div className="space-y-5 px-5 py-4">
                {conflicts.map(conflict => {
                    const diff = diffSummary(conflict.localProject, conflict.remoteProject);
                    const isLegacy = conflict.source === 'legacy-storage';
                    return (
                        <section
                            key={conflict.id}
                            className="space-y-3 border border-(--color-rule) p-4"
                        >
                            <p className="text-ui-caption text-(--color-ink-soft)">
                                {isLegacy
                                    ? en
                                        ? `An older tab wrote to legacy browser storage for face "${conflict.faceId}".`
                                        : `Un ancien onglet a écrit dans l’ancien stockage navigateur pour la face « ${conflict.faceId} ».`
                                    : en
                                      ? `Another tab saved revision v${conflict.remoteVersion} (your tab started from v${conflict.baseVersion}) for face "${conflict.faceId}".`
                                      : `Un autre onglet a validé la révision v${conflict.remoteVersion} (cet onglet partait de v${conflict.baseVersion}) pour la face « ${conflict.faceId} ».`}
                            </p>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <ProjectCard
                                    label={
                                        en
                                            ? 'Your local draft (memory)'
                                            : 'Votre essai local (mémoire)'
                                    }
                                    project={conflict.localProject}
                                    versionLabel={`base v${conflict.baseVersion}`}
                                    en={en}
                                />
                                <ProjectCard
                                    label={
                                        isLegacy
                                            ? en
                                                ? 'Older tab version (localStorage)'
                                                : 'Version ancien onglet (localStorage)'
                                            : en
                                              ? 'Saved version (other tab)'
                                              : 'Version enregistrée (autre onglet)'
                                    }
                                    project={conflict.remoteProject}
                                    versionLabel={`v${conflict.remoteVersion}`}
                                    en={en}
                                />
                            </div>

                            <p className="text-ui-caption text-(--color-ink-soft)">
                                {en
                                    ? `Differences: ${diff.changedChars.length} glyph(s) (${diff.changedChars.slice(0, 8).join(', ') || 'none'}) · ${diff.changedSettings.length} setting(s)/observation(s).`
                                    : `Écarts : ${diff.changedChars.length} glyphe(s) (${diff.changedChars.slice(0, 8).join(', ') || 'aucun'}) · ${diff.changedSettings.length} réglage(s)/observation(s).`}
                            </p>

                            <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        resolveConflictKeepCopy(conflict.id);
                                    }}
                                    className="min-h-11 border border-(--color-ink) bg-(--color-ink) px-4 text-ui-control font-medium text-(--color-paper)"
                                >
                                    {en
                                        ? 'Keep my edits as a copy'
                                        : 'Conserver mon essai en copie'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        resolveConflictReload(conflict.id);
                                    }}
                                    className="min-h-11 border border-(--color-rule) px-3.5 text-ui-control"
                                >
                                    {en
                                        ? 'Reload saved version'
                                        : 'Recharger la version enregistrée'}
                                </button>
                                {onOpenBackup && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClose();
                                            onOpenBackup();
                                        }}
                                        className="min-h-11 border border-(--color-rule) px-3.5 text-ui-control"
                                    >
                                        {t($ => $.workspace.openBackup)}
                                    </button>
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>
        </dialog>
    );
}
