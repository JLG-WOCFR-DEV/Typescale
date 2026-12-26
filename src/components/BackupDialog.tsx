// Modal dialog needs Tab focus containment and backdrop click handling.
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    BackupAbortedError,
    prepareVerifiedAtelierBackup,
    type AtelierBackupExcludedAsset,
    type BackupVerificationErrorCode,
    type PreparedAtelierBackup,
} from '../lib/atelier-backup';
import {
    executeAtelierRestore,
    previewAtelierRestore,
    rollbackToSafetyBackup,
    type RestoreAssetPreview,
    type RestoreExecutionResult,
    type RestoreMode,
    type RestorePreviewResult,
} from '../lib/atelier-restore';
import { containDialogTab } from '../lib/dialog-focus';
import { BACKUP_LIMITS, MAX_TEXT_IMPORT_BYTES } from '../lib/import-limits';
import {
    inspectBrowserStoragePersistence,
    requestBrowserStoragePersistence,
    type BrowserPersistenceReport,
} from '../lib/storage-persistence';
import { downloadBlob } from '../lib/zip-store';
import { IconButton } from './IconButton';

function formatBytes(bytes: number, en: boolean): string {
    if (bytes < 1024) return `${bytes} ${en ? 'B' : 'o'}`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ${en ? 'KiB' : 'Kio'}`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} ${en ? 'MiB' : 'Mio'}`;
}

function reattachCopy(asset: AtelierBackupExcludedAsset, en: boolean): string {
    switch (asset.reattachHint) {
        case 'reference-fonts-dialog':
            return en
                ? 'Reattach via Resources → Reference fonts (binary never stored in backup).'
                : 'Rattacher via Ressources → Polices de référence (binaire jamais inclus).';
        case 'proof-room-upload':
            return en
                ? 'Re-upload your exported font in room 15 (Épreuve).'
                : 'Redéposer votre fonte exportée dans la salle 15 (Épreuve).';
        case 'specimen-comparison-repin':
            return en
                ? 'Re-pin the A/B comparison in room 00 (Spécimen).'
                : 'Épingler à nouveau la comparaison A/B en salle 00 (Spécimen).';
        case 'session-only':
            return en
                ? 'Undo/redo steps stay in session memory only.'
                : 'La pile Annuler/Rétablir reste limitée à la session en cours.';
    }
}

function verificationErrorCopy(
    result: {
        error: {
            code: BackupVerificationErrorCode;
            detail: string;
            foundFormat?: string;
            foundVersion?: unknown;
        };
        utf8Bytes: number;
    },
    en: boolean
): string {
    switch (result.error.code) {
        case 'aborted':
            return en ? 'Verification cancelled.' : 'Vérification annulée.';
        case 'too-large':
            return en
                ? `File exceeds the ${Math.round(BACKUP_LIMITS.maxBackupBytes / (1024 * 1024))} MiB backup ceiling (${formatBytes(result.utf8Bytes, true)}).`
                : `Le fichier dépasse la borne de ${Math.round(BACKUP_LIMITS.maxBackupBytes / (1024 * 1024))} Mio (${formatBytes(result.utf8Bytes, false)}).`;
        case 'truncated-json':
            return en
                ? 'Incomplete or truncated JSON archive. Nothing was changed.'
                : 'Archive JSON incomplète ou tronquée. Aucune donnée n’a été modifiée.';
        case 'invalid-json':
            return en
                ? 'Unreadable JSON file. Nothing was changed.'
                : 'Fichier JSON illisible. Aucune donnée n’a été modifiée.';
        case 'wrong-format':
            return en
                ? `Not a full atelier backup (${result.error.foundFormat ?? 'unknown format'}). Individual project exports and submission dossiers stay separate.`
                : `Ce fichier n’est pas une sauvegarde complète d’atelier (${result.error.foundFormat ?? 'format inconnu'}). Les exports de projet individuel et le dossier de remise restent distincts.`;
        case 'unsupported-version':
            return en
                ? `Unsupported backup schema version (${String(result.error.foundVersion)}).`
                : `Version de sauvegarde non prise en charge (${String(result.error.foundVersion)}).`;
        case 'invalid-structure':
            return en
                ? `Invalid backup structure: ${result.error.detail}`
                : `Structure de sauvegarde invalide : ${result.error.detail}`;
    }
}

function assetStatusCopy(item: RestoreAssetPreview, en: boolean): string {
    if (item.status === 'matched-by-hash') {
        return en
            ? 'SHA-256 fingerprint matched locally.'
            : 'Empreinte SHA-256 confirmée localement.';
    }
    if (item.status === 'missing-unmatched-name') {
        return en
            ? 'A local file shares this filename, but its SHA-256 differs: never auto-reattached.'
            : 'Un fichier local porte ce nom mais son empreinte SHA-256 diffère : jamais rattaché automatiquement.';
    }
    return reattachCopy(item.asset, en);
}

export function BackupDialog({ onClose }: { onClose: () => void }) {
    const { t, i18n } = useTranslation('common');
    const en = i18n.resolvedLanguage?.startsWith('en') ?? false;
    const titleId = useId();
    const verifyInputId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const returnFocusRef = useRef<HTMLElement | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const restoreAbortRef = useRef<AbortController | null>(null);

    const [preparing, setPreparing] = useState(true);
    const [prepared, setPrepared] = useState<PreparedAtelierBackup | null>(null);
    const [prepError, setPrepError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState('');
    const [inspectedFileName, setInspectedFileName] = useState<string | null>(null);
    const [inspectedBytes, setInspectedBytes] = useState<Uint8Array | null>(null);
    const [restorePreview, setRestorePreview] = useState<RestorePreviewResult | null>(null);
    const [restoreMode, setRestoreMode] = useState<RestoreMode>('add-as-copies');
    const [restoring, setRestoring] = useState(false);
    const [restoreOutcome, setRestoreOutcome] = useState<RestoreExecutionResult | null>(null);
    const [rollbackMessage, setRollbackMessage] = useState<string | null>(null);
    const [rollingBack, setRollingBack] = useState(false);
    const [persistence, setPersistence] = useState<BrowserPersistenceReport | null>(null);
    const [requestingPersistence, setRequestingPersistence] = useState(false);

    const runPreparation = useCallback(async () => {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        setPreparing(true);
        setPrepError(null);
        setStatusMessage('');
        try {
            const next = await prepareVerifiedAtelierBackup({ signal: controller.signal });
            if (controller.signal.aborted) return;
            setPrepared(next);
        } catch (error) {
            if (error instanceof BackupAbortedError || controller.signal.aborted) {
                setStatusMessage(
                    en
                        ? 'Backup preparation cancelled. No file was downloaded.'
                        : 'Préparation annulée. Aucun fichier n’a été téléchargé.'
                );
            } else {
                setPrepError(
                    error instanceof Error
                        ? error.message
                        : en
                          ? 'Could not prepare the backup.'
                          : 'La préparation de la sauvegarde a échoué.'
                );
            }
        } finally {
            if (abortRef.current === controller) {
                setPreparing(false);
            }
        }
    }, [en]);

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
        void runPreparation();
        void inspectBrowserStoragePersistence().then(report => {
            if (!cancelled) setPersistence(report);
        });

        return () => {
            cancelled = true;
            abortRef.current?.abort();
            restoreAbortRef.current?.abort();
            returnFocusRef.current?.focus();
        };
    }, [runPreparation]);

    function handleCancelOrClose() {
        if (restoring) {
            restoreAbortRef.current?.abort();
            setRestoring(false);
            return;
        }
        if (preparing) {
            abortRef.current?.abort();
            setPreparing(false);
            setStatusMessage(
                en
                    ? 'Backup preparation cancelled. No file was downloaded.'
                    : 'Préparation annulée. Aucun fichier n’a été téléchargé.'
            );
            return;
        }
        onClose();
    }

    function handleDownload() {
        if (!prepared) return;
        downloadBlob(new Blob([prepared.json], { type: 'application/json' }), prepared.fileName);
        setStatusMessage(
            en
                ? `Backup downloaded: ${prepared.fileName} (${formatBytes(prepared.verification.metrics.utf8Bytes, true)}).`
                : `Sauvegarde téléchargée : ${prepared.fileName} (${formatBytes(prepared.verification.metrics.utf8Bytes, false)}).`
        );
    }

    async function handleInspectFile(file: File | undefined) {
        if (!file) return;
        setInspectedFileName(file.name);
        setRestoreOutcome(null);
        setRollbackMessage(null);
        if (file.size > BACKUP_LIMITS.maxBackupBytes) {
            setInspectedBytes(null);
            setRestorePreview({
                ok: false,
                error: {
                    code: 'too-large',
                    detail: `${file.size} > ${BACKUP_LIMITS.maxBackupBytes}`,
                },
                utf8Bytes: file.size,
            });
            return;
        }
        try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            const preview = previewAtelierRestore(bytes);
            setRestorePreview(preview);
            if (preview.ok) {
                setInspectedBytes(bytes);
                setRestoreMode(preview.recommendedMode);
            } else {
                setInspectedBytes(null);
            }
        } catch {
            setInspectedBytes(null);
            setRestorePreview({
                ok: false,
                error: { code: 'invalid-json', detail: 'File read failed' },
                utf8Bytes: file.size,
            });
        }
    }

    function handleClearPreview() {
        restoreAbortRef.current?.abort();
        setInspectedFileName(null);
        setInspectedBytes(null);
        setRestorePreview(null);
        setRestoreOutcome(null);
        setRollbackMessage(null);
    }

    async function handleExecuteRestore() {
        if (!inspectedBytes || !restorePreview?.ok) return;
        restoreAbortRef.current?.abort();
        const controller = new AbortController();
        restoreAbortRef.current = controller;
        setRestoring(true);
        setRestoreOutcome(null);
        setRollbackMessage(null);
        try {
            const result = await executeAtelierRestore(inspectedBytes, {
                mode: restoreMode,
                signal: controller.signal,
            });
            setRestoreOutcome(result);
            if (result.ok) {
                // Re-compute preview against updated workspace so re-running clearly shows duplicates
                setRestorePreview(previewAtelierRestore(inspectedBytes));
                void runPreparation();
            }
        } finally {
            setRestoring(false);
        }
    }

    async function handleRollback() {
        if (!restoreOutcome?.ok || !restoreOutcome.safetyBackup) return;
        setRollingBack(true);
        setRollbackMessage(null);
        try {
            const rolled = await rollbackToSafetyBackup(restoreOutcome.safetyBackup);
            if (rolled.ok) {
                setRestoreOutcome(null);
                if (inspectedBytes) {
                    setRestorePreview(previewAtelierRestore(inspectedBytes));
                }
                setRollbackMessage(
                    en
                        ? 'Rolled back to the exact state captured before restore.'
                        : 'Retour arrière effectué : l’atelier a retrouvé son état exact d’avant restauration.'
                );
                void runPreparation();
            } else {
                setRollbackMessage(
                    en
                        ? `Rollback could not complete (${rolled.reason}). Download the safety backup file.`
                        : `Le retour arrière n’a pas pu aboutir (${rolled.reason}). Téléchargez la sauvegarde de sécurité.`
                );
            }
        } finally {
            setRollingBack(false);
        }
    }

    function handleDownloadSafetyBackup(safety: PreparedAtelierBackup) {
        const safetyName = safety.fileName.replace(
            /^atelier-sauvegarde-/,
            'atelier-securite-avant-restauration-'
        );
        downloadBlob(new Blob([safety.json], { type: 'application/json' }), safetyName);
    }

    async function handleRequestPersistence() {
        setRequestingPersistence(true);
        try {
            const report = await requestBrowserStoragePersistence();
            setPersistence(report);
        } finally {
            setRequestingPersistence(false);
        }
    }

    const metrics = prepared?.verification.metrics;
    const manifest = prepared?.backup.manifest;

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={onClose}
            onKeyDown={containDialogTab}
            onClick={event => {
                if (event.target === dialogRef.current) handleCancelOrClose();
            }}
            className="m-auto max-h-[90dvh] w-[min(46rem,calc(100vw-1.5rem))] overflow-y-auto border border-(--color-ink) bg-(--color-paper) p-0 text-(--color-ink) backdrop:bg-black/45"
        >
            <div className="flex items-start justify-between gap-4 border-b border-(--color-rule) px-5 py-4">
                <div>
                    <p className="text-ui-caption tracking-[0.14em] text-(--color-ink-muted) uppercase">
                        atelier-backup-v1
                    </p>
                    <h2 id={titleId} className="mt-0.5 text-ui-heading font-medium">
                        {en ? 'Full pedagogical backup' : 'Sauvegarde complète de l’atelier'}
                    </h2>
                    <p className="mt-1 max-w-prose text-ui-caption text-(--color-ink-soft)">
                        {en
                            ? 'Saves all projects, revisions, drawings, observations, course progress, preferences, and session place in one verified JSON file. Distinct from the room 12 submission dossier.'
                            : 'Réunit tous vos projets, jalons, dessins, observations, progression, préférences et séance en un fichier JSON vérifié. Distinct du dossier de remise de la salle 12.'}
                    </p>
                </div>
                <IconButton
                    icon="close"
                    label={t($ => $.navigation.close)}
                    onClick={handleCancelOrClose}
                />
            </div>

            <div className="space-y-5 px-5 py-4">
                {manifest?.includesInMemoryChanges && (
                    <p
                        role="alert"
                        className="border border-(--color-ink) bg-(--color-surface) px-3.5 py-2.5 text-ui-control font-medium"
                    >
                        {en
                            ? 'Memory-only mode active: this backup includes your unsaved in-memory changes.'
                            : 'Mode mémoire actif : cette sauvegarde inclut vos modifications encore uniquement en mémoire.'}
                    </p>
                )}

                {prepError && (
                    <p role="alert" className="text-ui-control text-(--color-proof-text)">
                        {prepError}
                    </p>
                )}

                {preparing && (
                    <p role="status" className="text-ui-control text-(--color-ink-soft)">
                        {en
                            ? 'Preparing and verifying backup (read-only)…'
                            : 'Préparation et relecture de contrôle sans écriture…'}
                    </p>
                )}

                {prepared && metrics && manifest && (
                    <>
                        <section className="grid gap-3 border border-(--color-rule) bg-(--color-surface) p-3.5 sm:grid-cols-2">
                            <div>
                                <p className="text-ui-caption tracking-[0.12em] text-(--color-ink-muted) uppercase">
                                    {en
                                        ? 'Verified before download'
                                        : 'Vérification avant téléchargement'}
                                </p>
                                <p className="mt-1 text-ui-control font-medium">
                                    {prepared.comparison.matches
                                        ? en
                                            ? 'Read-only round-trip verified: matches current state.'
                                            : 'Relecture sans écriture validée : conforme à l’état courant.'
                                        : en
                                          ? 'Verification warning: differences detected.'
                                          : 'Avertissement : écarts détectés à la relecture.'}
                                </p>
                                <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                                    {en
                                        ? `${metrics.counts.projects} project(s) · ${metrics.counts.revisions} revision(s) · ${metrics.counts.regularGlyphs + metrics.counts.boldGlyphs} glyph(s) · ${metrics.counts.observations} observation(s) · ${metrics.counts.completedRooms} completed room(s)`
                                        : `${metrics.counts.projects} projet(s) · ${metrics.counts.revisions} jalon(s) · ${metrics.counts.regularGlyphs + metrics.counts.boldGlyphs} glyphe(s) · ${metrics.counts.observations} observation(s) · ${metrics.counts.completedRooms} salle(s) validée(s)`}
                                </p>
                            </div>
                            <div>
                                <p className="text-ui-caption tracking-[0.12em] text-(--color-ink-muted) uppercase">
                                    {en ? 'Size & explicit bounds' : 'Taille et bornes explicites'}
                                </p>
                                <p className="mt-1 tabular text-ui-control font-medium">
                                    {formatBytes(metrics.utf8Bytes, en)} /{' '}
                                    {formatBytes(BACKUP_LIMITS.maxBackupBytes, en)} (UTF-8)
                                </p>
                                <p className="mt-1 tabular text-ui-caption text-(--color-ink-soft)">
                                    {en
                                        ? `Per project ≤ ${formatBytes(BACKUP_LIMITS.maxProjectBytes, true)} · Commands ${metrics.counts.commands.toLocaleString('en-US')} / ${BACKUP_LIMITS.maxTotalCommands.toLocaleString('en-US')}`
                                        : `Par projet ≤ ${formatBytes(BACKUP_LIMITS.maxProjectBytes, false)} · Commandes ${metrics.counts.commands.toLocaleString('fr-FR')} / ${BACKUP_LIMITS.maxTotalCommands.toLocaleString('fr-FR')}`}
                                </p>
                                {metrics.exceedsLegacyProjectLimit && (
                                    <p className="mt-1 text-ui-caption text-(--color-ink)">
                                        {en
                                            ? `Exceeds the legacy ${formatBytes(MAX_TEXT_IMPORT_BYTES, true)} single-project limit; supported by this global format.`
                                            : `Dépasse l’ancien seuil projet de ${formatBytes(MAX_TEXT_IMPORT_BYTES, false)} ; pris en charge par ce format global.`}
                                    </p>
                                )}
                            </div>
                        </section>

                        <section
                            aria-label={en ? 'Backup inventory' : 'Inventaire de la sauvegarde'}
                        >
                            <h3 className="text-ui-control font-medium">
                                {en
                                    ? `Projects included (${manifest.inventory.length})`
                                    : `Projets inclus (${manifest.inventory.length})`}
                            </h3>
                            {manifest.inventory.length === 0 ? (
                                <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                                    {en
                                        ? 'No drawing project yet; progress, preferences, and session place are still included.'
                                        : 'Aucun projet de dessin pour l’instant ; la progression, les préférences et la séance restent incluses.'}
                                </p>
                            ) : (
                                <ul className="mt-2 divide-y divide-(--color-rule) border border-(--color-rule)">
                                    {manifest.inventory.map(item => (
                                        <li
                                            key={item.id}
                                            className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2 text-ui-caption"
                                        >
                                            <div>
                                                <span className="font-medium text-(--color-ink)">
                                                    {item.familyName}
                                                </span>{' '}
                                                <span className="text-(--color-ink-muted)">
                                                    ({item.faceId} · {item.id.slice(0, 14)})
                                                </span>
                                                {item.isActiveForFace && (
                                                    <span className="ml-2 border border-(--color-ink) px-1.5 py-0.5 text-[0.7rem] uppercase">
                                                        {en ? 'active' : 'actif'}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="tabular text-(--color-ink-soft)">
                                                {item.regularGlyphCount} R / {item.boldGlyphCount} B
                                                {' · '}
                                                {item.revisionCount} {en ? 'rev.' : 'jalon(s)'}
                                                {' · '}
                                                {item.observationCount} {en ? 'obs.' : 'obs.'}
                                                {' · '}
                                                {formatBytes(
                                                    metrics.perProjectBytes[item.id] ?? 0,
                                                    en
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <p className="mt-2 text-ui-caption text-(--color-ink-soft)">
                                {en
                                    ? `Preferences: reading ${prepared.backup.preferences.readingMode}, theme ${prepared.backup.preferences.themeMode}, locale ${prepared.backup.preferences.locale ?? 'auto'}. Session: ${prepared.backup.session.place ? `${prepared.backup.session.place.room}/${prepared.backup.session.place.faceId}` : 'none'}.`
                                    : `Préférences : confort ${prepared.backup.preferences.readingMode}, thème ${prepared.backup.preferences.themeMode}, langue ${prepared.backup.preferences.locale ?? 'auto'}. Séance : ${prepared.backup.session.place ? `${prepared.backup.session.place.room}/${prepared.backup.session.place.faceId}` : 'aucune'}.`}
                            </p>
                        </section>

                        <section aria-label={en ? 'Excluded assets' : 'Actifs exclus'}>
                            <h3 className="text-ui-control font-medium">
                                {en
                                    ? `Excluded assets & reattachment (${prepared.backup.excludedAssets.length})`
                                    : `Actifs exclus et rattachement (${prepared.backup.excludedAssets.length})`}
                            </h3>
                            <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                                {en
                                    ? 'Reference font binaries, local system fonts, and private filesystem paths are never embedded.'
                                    : 'Les binaires de polices de référence, les polices locales et les chemins privés ne sont jamais embarqués.'}
                            </p>
                            {prepared.backup.excludedAssets.length > 0 && (
                                <ul className="mt-2 space-y-1.5 text-ui-caption">
                                    {prepared.backup.excludedAssets.map((asset, index) => (
                                        <li
                                            key={`${asset.kind}-${asset.faceId ?? ''}-${asset.fileName ?? index}`}
                                            className="border border-(--color-rule) px-3 py-2"
                                        >
                                            <span className="font-medium">
                                                {asset.fileName ?? asset.kind}
                                            </span>
                                            {asset.familyName ? ` · ${asset.familyName}` : ''}
                                            {asset.faceId ? ` (${asset.faceId})` : ''}
                                            {asset.contentHash
                                                ? ` · sha256:${asset.contentHash.slice(0, 12)}`
                                                : ''}
                                            <span className="block text-(--color-ink-soft)">
                                                {reattachCopy(asset, en)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </>
                )}

                <div className="flex flex-wrap items-center gap-2 border-t border-(--color-rule) pt-4">
                    <button
                        type="button"
                        disabled={preparing || !prepared || !prepared.comparison.matches}
                        onClick={handleDownload}
                        className="min-h-11 border border-(--color-ink) bg-(--color-ink) px-4 text-ui-control font-medium text-(--color-paper) disabled:opacity-50"
                    >
                        {en ? 'Download full backup (.json)' : 'Télécharger la sauvegarde (.json)'}
                    </button>
                    <button
                        type="button"
                        disabled={preparing}
                        onClick={() => void runPreparation()}
                        className="min-h-11 border border-(--color-rule) px-3.5 text-ui-control disabled:opacity-50"
                    >
                        {en ? 'Refresh check' : 'Actualiser la vérification'}
                    </button>
                    <button
                        type="button"
                        onClick={handleCancelOrClose}
                        className="min-h-11 border border-(--color-rule) px-3.5 text-ui-control"
                    >
                        {preparing
                            ? t($ => $.confirm.cancel)
                            : en
                              ? 'Close without downloading'
                              : 'Annuler'}
                    </button>
                </div>

                {statusMessage && (
                    <p role="status" className="text-ui-control text-(--color-ink-soft)">
                        {statusMessage}
                    </p>
                )}

                {persistence && (
                    <section
                        aria-label={
                            en ? 'Browser storage persistence' : 'Persistance du navigateur'
                        }
                        className="border-t border-(--color-rule) pt-4"
                    >
                        <h3 className="text-ui-control font-medium">
                            {en ? 'Browser storage persistence' : 'Persistance du navigateur'}
                        </h3>
                        <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                            {persistence.state === 'granted'
                                ? en
                                    ? 'Persistence granted by this browser: automatic eviction is less likely, though retention is never guaranteed. Keep an external backup file.'
                                    : 'Persistance accordée par ce navigateur : l’effacement automatique est limité, sans garantie absolue. Gardez toujours une sauvegarde externe.'
                                : persistence.state === 'denied'
                                  ? en
                                      ? 'The browser declined persistent storage (common in private mode or before repeated visits). Download regular backups to keep your work.'
                                      : 'Le navigateur a refusé la persistance (fréquent en navigation privée ou avant des visites répétées). Téléchargez régulièrement une sauvegarde.'
                                  : persistence.state === 'unavailable'
                                    ? en
                                        ? 'This browser does not expose persistent storage controls. Rely on downloaded backups.'
                                        : 'Ce navigateur ne propose pas le contrôle de persistance. Appuyez-vous sur la sauvegarde téléchargée.'
                                    : en
                                      ? 'Storage is currently best-effort and may be cleared if disk space runs low.'
                                      : 'Le stockage local reste temporaire par défaut et peut être vidé si l’espace manque.'}
                        </p>
                        {persistence.estimate.usageBytes !== null &&
                            persistence.estimate.quotaBytes !== null && (
                                <p className="mt-1 tabular text-ui-caption text-(--color-ink-soft)">
                                    {en
                                        ? `Estimated browser space: ${formatBytes(persistence.estimate.usageBytes, true)} used / ${formatBytes(persistence.estimate.quotaBytes, true)} quota.`
                                        : `Espace navigateur estimé : ${formatBytes(persistence.estimate.usageBytes, false)} utilisés / ${formatBytes(persistence.estimate.quotaBytes, false)} de quota.`}
                                </p>
                            )}
                        {persistence.estimate.lowSpace && (
                            <p
                                role="alert"
                                className="mt-1 text-ui-caption text-(--color-proof-text)"
                            >
                                {en
                                    ? 'Available browser storage looks low: export a full backup file now.'
                                    : 'Espace disponible faible dans ce navigateur : téléchargez une sauvegarde complète dès maintenant.'}
                            </p>
                        )}
                        {persistence.state !== 'granted' && persistence.state !== 'unavailable' && (
                            <button
                                type="button"
                                disabled={requestingPersistence}
                                onClick={() => void handleRequestPersistence()}
                                className="mt-2 min-h-11 border border-(--color-rule) px-3.5 text-ui-control disabled:opacity-50"
                            >
                                {en
                                    ? 'Request persistent storage'
                                    : 'Demander la persistance au navigateur'}
                            </button>
                        )}
                    </section>
                )}

                <section
                    aria-label={
                        en
                            ? 'Verify or restore a backup file'
                            : 'Vérifier ou restaurer une sauvegarde'
                    }
                    className="border-t border-(--color-rule) pt-4"
                >
                    <h3 className="text-ui-control font-medium">
                        {en
                            ? 'Verify or restore a backup file (.json)'
                            : 'Vérifier ou restaurer une sauvegarde (.json)'}
                    </h3>
                    <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                        {en
                            ? 'Validates the archive read-only first, previews additions, duplicates, collisions, capacity, and missing assets, and captures a verifiable safety backup before writing.'
                            : 'Contrôle d’abord l’archive sans écriture, prévisualise les ajouts, doublons, collisions, capacités et actifs manquants, puis génère une sauvegarde de sécurité vérifiée avant toute écriture.'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <label
                            htmlFor={verifyInputId}
                            className="inline-flex min-h-11 cursor-pointer items-center border border-(--color-rule) px-3.5 text-ui-control"
                        >
                            {en ? 'Choose a backup file (.json)' : 'Choisir un fichier (.json)'}
                            <input
                                id={verifyInputId}
                                type="file"
                                accept=".json,application/json"
                                className="sr-only"
                                onChange={event => {
                                    void handleInspectFile(event.target.files?.[0]);
                                    event.target.value = '';
                                }}
                            />
                        </label>
                        {restorePreview && (
                            <button
                                type="button"
                                disabled={restoring}
                                onClick={handleClearPreview}
                                className="min-h-11 border border-(--color-rule) px-3.5 text-ui-control disabled:opacity-50"
                            >
                                {en ? 'Cancel preview' : 'Effacer l’aperçu'}
                            </button>
                        )}
                    </div>

                    {restorePreview && (
                        <div
                            role={restorePreview.ok ? 'region' : 'alert'}
                            aria-label={en ? 'Restore preview' : 'Aperçu avant restauration'}
                            className="mt-3 space-y-3 border border-(--color-rule) bg-(--color-surface) p-3.5 text-ui-caption"
                        >
                            {restorePreview.ok ? (
                                <>
                                    <div>
                                        <p className="font-medium text-(--color-ink)">
                                            {en
                                                ? `Valid backup (${inspectedFileName}) — ${formatBytes(restorePreview.metrics.utf8Bytes, true)}`
                                                : `Sauvegarde valide (${inspectedFileName}) — ${formatBytes(restorePreview.metrics.utf8Bytes, false)}`}
                                        </p>
                                        <p className="mt-1 text-(--color-ink-soft)">
                                            {en
                                                ? `${restorePreview.metrics.counts.projects} project(s), ${restorePreview.metrics.counts.revisions} revision(s), ${restorePreview.metrics.counts.observations} observation(s), ${restorePreview.metrics.counts.completedRooms} completed room(s), ${restorePreview.metrics.counts.excludedAssets} excluded asset(s). Exported ${restorePreview.backup.exportedAt}.`
                                                : `${restorePreview.metrics.counts.projects} projet(s), ${restorePreview.metrics.counts.revisions} jalon(s), ${restorePreview.metrics.counts.observations} observation(s), ${restorePreview.metrics.counts.completedRooms} salle(s) validée(s), ${restorePreview.metrics.counts.excludedAssets} actif(s) exclu(s). Exportée le ${restorePreview.backup.exportedAt}.`}
                                        </p>
                                    </div>

                                    <div className="grid gap-2 border-t border-(--color-rule) pt-2.5 sm:grid-cols-2">
                                        <p className="tabular text-(--color-ink)">
                                            {en
                                                ? `Additions: ${restorePreview.counts.additions} · Exact duplicates: ${restorePreview.counts.duplicates} · Collisions: ${restorePreview.counts.collisions}`
                                                : `Ajouts : ${restorePreview.counts.additions} · Doublons exacts : ${restorePreview.counts.duplicates} · Collisions : ${restorePreview.counts.collisions}`}
                                        </p>
                                        <p className="tabular text-(--color-ink-soft)">
                                            {en
                                                ? `Capacity: ${restorePreview.currentProjectCount} current / ${restorePreview.capacity.maxProjects} max`
                                                : `Capacité : ${restorePreview.currentProjectCount} actuels / ${restorePreview.capacity.maxProjects} max`}
                                        </p>
                                    </div>

                                    {restorePreview.counts.internalDuplicates > 0 && (
                                        <p className="text-(--color-ink)">
                                            {en
                                                ? `Notice: this archive contains ${restorePreview.counts.internalDuplicates} internal duplicate project(s).`
                                                : `Attention : cette archive contient ${restorePreview.counts.internalDuplicates} doublon(s) interne(s).`}
                                        </p>
                                    )}

                                    {restorePreview.requiresCollisionChoice && (
                                        <p className="font-medium text-(--color-ink)">
                                            {en
                                                ? 'Some projects already exist in this atelier. Choose how to handle duplicates or collisions before restoring.'
                                                : 'Certains projets existent déjà dans cet atelier. Choisissez comment traiter les doublons ou collisions avant de restaurer.'}
                                        </p>
                                    )}

                                    {restorePreview.assets.length > 0 && (
                                        <div className="border-t border-(--color-rule) pt-2.5">
                                            <p className="font-medium text-(--color-ink)">
                                                {en
                                                    ? `Excluded assets (${restorePreview.counts.missingAssets} missing locally)`
                                                    : `Actifs exclus (${restorePreview.counts.missingAssets} absent(s) localement)`}
                                            </p>
                                            <ul className="mt-1 space-y-1">
                                                {restorePreview.assets.map((item, idx) => (
                                                    <li
                                                        key={`${item.asset.kind}-${item.asset.fileName ?? idx}`}
                                                        className="text-(--color-ink-soft)"
                                                    >
                                                        <span className="font-medium text-(--color-ink)">
                                                            {item.asset.fileName ?? item.asset.kind}
                                                        </span>
                                                        {' — '}
                                                        {assetStatusCopy(item, en)}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    <fieldset className="space-y-1.5 border-t border-(--color-rule) pt-2.5">
                                        <legend className="font-medium text-(--color-ink)">
                                            {en ? 'Restore strategy' : 'Mode de restauration'}
                                        </legend>
                                        <label className="flex items-start gap-2">
                                            <input
                                                type="radio"
                                                name="restore-mode"
                                                value="add-as-copies"
                                                checked={restoreMode === 'add-as-copies'}
                                                disabled={!restorePreview.capacity.addAsCopiesFits}
                                                onChange={() => setRestoreMode('add-as-copies')}
                                                className="mt-0.5"
                                            />
                                            <span>
                                                {en
                                                    ? `Add as copies (${restorePreview.capacity.addAsCopiesTotal} / ${restorePreview.capacity.maxProjects} projects) — keeps all existing work intact.`
                                                    : `Ajouter en copies (${restorePreview.capacity.addAsCopiesTotal} / ${restorePreview.capacity.maxProjects} projets) — conserve tous vos projets actuels.`}
                                            </span>
                                        </label>
                                        <label className="flex items-start gap-2">
                                            <input
                                                type="radio"
                                                name="restore-mode"
                                                value="skip-duplicates"
                                                checked={restoreMode === 'skip-duplicates'}
                                                disabled={
                                                    !restorePreview.capacity.skipDuplicatesFits
                                                }
                                                onChange={() => setRestoreMode('skip-duplicates')}
                                                className="mt-0.5"
                                            />
                                            <span>
                                                {en
                                                    ? `Skip exact duplicates (${restorePreview.capacity.skipDuplicatesTotal} / ${restorePreview.capacity.maxProjects} projects) — imports only new or changed projects as copies.`
                                                    : `Ignorer les doublons exacts (${restorePreview.capacity.skipDuplicatesTotal} / ${restorePreview.capacity.maxProjects} projets) — ajoute seulement les projets nouveaux ou modifiés.`}
                                            </span>
                                        </label>
                                        <label className="flex items-start gap-2">
                                            <input
                                                type="radio"
                                                name="restore-mode"
                                                value="replace-all"
                                                checked={restoreMode === 'replace-all'}
                                                disabled={!restorePreview.capacity.replaceAllFits}
                                                onChange={() => setRestoreMode('replace-all')}
                                                className="mt-0.5"
                                            />
                                            <span>
                                                {en
                                                    ? `Replace entire atelier (${restorePreview.capacity.replaceAllTotal} / ${restorePreview.capacity.maxProjects} projects) — captures a verified safety backup first for rollback.`
                                                    : `Remplacer tout l’atelier (${restorePreview.capacity.replaceAllTotal} / ${restorePreview.capacity.maxProjects} projets) — génère d’abord une sauvegarde de sécurité vérifiée pour permettre le retour arrière.`}
                                            </span>
                                        </label>
                                    </fieldset>

                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                        <button
                                            type="button"
                                            disabled={
                                                restoring ||
                                                (restoreMode === 'add-as-copies' &&
                                                    !restorePreview.capacity.addAsCopiesFits) ||
                                                (restoreMode === 'skip-duplicates' &&
                                                    !restorePreview.capacity.skipDuplicatesFits) ||
                                                (restoreMode === 'replace-all' &&
                                                    !restorePreview.capacity.replaceAllFits)
                                            }
                                            onClick={() => void handleExecuteRestore()}
                                            className="min-h-11 border border-(--color-ink) bg-(--color-ink) px-4 text-ui-control font-medium text-(--color-paper) disabled:opacity-50"
                                        >
                                            {restoring
                                                ? en
                                                    ? 'Restoring…'
                                                    : 'Restauration en cours…'
                                                : restoreMode === 'replace-all'
                                                  ? en
                                                      ? 'Create safety backup & replace atelier'
                                                      : 'Créer la sécurité et remplacer l’atelier'
                                                  : en
                                                    ? 'Restore selected backup'
                                                    : 'Restaurer cette sauvegarde'}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <p className="text-(--color-proof-text)">
                                    {verificationErrorCopy(restorePreview, en)}
                                </p>
                            )}
                        </div>
                    )}

                    {restoreOutcome && (
                        <div
                            role={restoreOutcome.ok ? 'status' : 'alert'}
                            className="mt-3 space-y-2 border border-(--color-ink) bg-(--color-surface) p-3.5 text-ui-caption"
                        >
                            {restoreOutcome.ok ? (
                                <>
                                    <p className="font-medium text-(--color-ink)">
                                        {en
                                            ? `Restore complete: ${restoreOutcome.addedCount} project(s) restored${restoreOutcome.skippedDuplicates > 0 ? `, ${restoreOutcome.skippedDuplicates} exact duplicate(s) skipped` : ''}.`
                                            : `Restauration terminée : ${restoreOutcome.addedCount} projet(s) restauré(s)${restoreOutcome.skippedDuplicates > 0 ? `, ${restoreOutcome.skippedDuplicates} doublon(s) exact(s) ignoré(s)` : ''}.`}
                                    </p>
                                    {restoreOutcome.safetyBackup && (
                                        <div className="flex flex-wrap items-center gap-2 pt-1">
                                            <button
                                                type="button"
                                                disabled={rollingBack}
                                                onClick={() => void handleRollback()}
                                                className="min-h-11 border border-(--color-ink) px-3.5 text-ui-control font-medium disabled:opacity-50"
                                            >
                                                {rollingBack
                                                    ? en
                                                        ? 'Rolling back…'
                                                        : 'Retour arrière…'
                                                    : en
                                                      ? 'Roll back to previous state'
                                                      : 'Revenir à l’état précédent'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (restoreOutcome.safetyBackup) {
                                                        handleDownloadSafetyBackup(
                                                            restoreOutcome.safetyBackup
                                                        );
                                                    }
                                                }}
                                                className="min-h-11 border border-(--color-rule) px-3.5 text-ui-control"
                                            >
                                                {en
                                                    ? 'Download safety backup (.json)'
                                                    : 'Télécharger la sauvegarde de sécurité (.json)'}
                                            </button>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-(--color-proof-text)">
                                    {en
                                        ? `Restore failed (${restoreOutcome.reason}): your previous atelier was left untouched.`
                                        : `Restauration impossible (${restoreOutcome.reason}) : votre atelier précédent reste intact.`}
                                </p>
                            )}
                        </div>
                    )}

                    {rollbackMessage && (
                        <p role="status" className="mt-2 text-ui-caption text-(--color-ink)">
                            {rollbackMessage}
                        </p>
                    )}
                </section>
            </div>
        </dialog>
    );
}
