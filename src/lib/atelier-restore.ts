import type { AtelierPlace } from '../data/place';
import { PREFERENCES_KEY, writeLocalePreference, type UiLocale } from '../i18n/locale';
import type { RoomId } from '../rooms/registry';
import {
    BackupAbortedError,
    parseAndVerifyAtelierBackup,
    prepareVerifiedAtelierBackup,
    type AtelierBackup,
    type AtelierBackupExcludedAsset,
    type BackupVerificationErrorCode,
    type BackupVerificationMetrics,
    type PreparedAtelierBackup,
} from './atelier-backup';
import { cloneProjectKerning } from './kerning';
import { getLearningSnapshot, replaceLearningCompletedRooms } from './learning-progress';
import {
    applyWorkspaceGeneration,
    getWorkspaceSnapshot,
    MAX_PROJECTS,
    type AtelierProject,
    type ProjectWorkspace,
} from './project-workspace';
import { setReadingPreference, type ReadingPreference } from './reading-preference';
import { getReferenceSnapshot } from './reference-fonts';
import { safeLocalStorage } from './safe-storage';
import { SESSION_PLACE_KEY, saveSessionPlace } from './session-place';
import { setThemeMode, type ThemeMode } from './theme-preference';

export const RESTORE_JOURNAL_KEY = 'atelier-restore-journal-v1';

export type RestoreMode = 'add-as-copies' | 'skip-duplicates' | 'replace-all';

export type RestoreItemDisposition = 'addition' | 'duplicate' | 'collision';

export type RestoreProjectPreview = {
    sourceId: string;
    faceId: string;
    familyName: string;
    revisionCount: number;
    regularGlyphCount: number;
    boldGlyphCount: number;
    disposition: RestoreItemDisposition;
    matchedLocalProjectId?: string;
    matchedLocalFamilyName?: string;
};

export type RestoreAssetMatchStatus = 'matched-by-hash' | 'missing-unmatched-name' | 'missing';

export type RestoreAssetPreview = {
    asset: AtelierBackupExcludedAsset;
    status: RestoreAssetMatchStatus;
};

export type RestorePreviewResult =
    | {
          ok: true;
          backup: AtelierBackup;
          metrics: BackupVerificationMetrics;
          currentProjectCount: number;
          projects: RestoreProjectPreview[];
          counts: {
              additions: number;
              duplicates: number;
              collisions: number;
              internalDuplicates: number;
              missingAssets: number;
          };
          capacity: {
              maxProjects: number;
              addAsCopiesTotal: number;
              skipDuplicatesTotal: number;
              replaceAllTotal: number;
              addAsCopiesFits: boolean;
              skipDuplicatesFits: boolean;
              replaceAllFits: boolean;
          };
          assets: RestoreAssetPreview[];
          recommendedMode: RestoreMode;
          requiresCollisionChoice: boolean;
      }
    | {
          ok: false;
          error: {
              code: BackupVerificationErrorCode;
              detail: string;
              foundFormat?: string;
              foundVersion?: unknown;
          };
          utf8Bytes: number;
      };

export type RestoreExecutionResult =
    | {
          ok: true;
          generationId: string;
          mode: RestoreMode;
          addedCount: number;
          skippedDuplicates: number;
          remappedIds: Record<string, string>;
          safetyBackup: PreparedAtelierBackup | null;
          missingAssets: RestoreAssetPreview[];
      }
    | {
          ok: false;
          reason:
              | 'aborted'
              | 'invalid-backup'
              | 'capacity'
              | 'quota'
              | 'interrupted'
              | 'safety-backup-failed'
              | 'write-failed';
          detail: string;
          safetyBackup: PreparedAtelierBackup | null;
      };

type RestoreJournalRecord = {
    version: 1;
    generationId: string;
    state: 'preparing' | 'committed';
    mode: RestoreMode;
    createdAt: number;
    targetLearning: RoomId[];
    targetPreferences: {
        readingMode: ReadingPreference;
        themeMode: ThemeMode;
        locale: UiLocale | null;
    } | null;
    applySession: boolean;
    targetSession: AtelierPlace | null;
};

function freshId(prefix: 'project' | 'revision' | 'gen'): string {
    const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
    return `${prefix}-${random}`;
}

function projectContentFingerprint(project: AtelierProject): string {
    return JSON.stringify({
        faceId: project.faceId,
        familyName: project.familyName,
        glyphs: project.glyphs,
        bold: project.bold,
        settings: project.settings,
        kerning: cloneProjectKerning(project.kerning),
        revisions: project.revisions.map(rev => ({
            label: rev.label,
            createdAt: rev.createdAt,
            familyName: rev.familyName,
            glyphs: rev.glyphs,
            bold: rev.bold,
            settings: rev.settings,
            kerning: cloneProjectKerning(rev.kerning),
        })),
    });
}

function readJournal(): RestoreJournalRecord | null {
    try {
        const storage = safeLocalStorage();
        const raw = storage?.getItem(RESTORE_JOURNAL_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<RestoreJournalRecord>;
        if (
            parsed.version === 1 &&
            typeof parsed.generationId === 'string' &&
            (parsed.state === 'preparing' || parsed.state === 'committed')
        ) {
            return parsed as RestoreJournalRecord;
        }
    } catch {
        /* ignore unreadable journal */
    }
    return null;
}

function writeJournal(record: RestoreJournalRecord): boolean {
    try {
        const storage = safeLocalStorage();
        if (!storage) return false;
        storage.setItem(RESTORE_JOURNAL_KEY, JSON.stringify(record));
        return true;
    } catch {
        return false;
    }
}

function clearJournal(): void {
    try {
        safeLocalStorage()?.removeItem(RESTORE_JOURNAL_KEY);
    } catch {
        /* ignore cleanup errors */
    }
}

function applySecondaryStores(
    record: Pick<
        RestoreJournalRecord,
        'targetLearning' | 'targetPreferences' | 'applySession' | 'targetSession'
    >
) {
    replaceLearningCompletedRooms(record.targetLearning);
    const storage = safeLocalStorage();
    if (record.targetPreferences) {
        setReadingPreference(record.targetPreferences.readingMode);
        setThemeMode(record.targetPreferences.themeMode);
        if (storage) {
            if (record.targetPreferences.locale) {
                writeLocalePreference(storage, record.targetPreferences.locale);
            } else {
                try {
                    storage.removeItem(PREFERENCES_KEY);
                } catch {
                    /* ignore storage cleanup failure */
                }
            }
        }
    }
    if (record.applySession) {
        if (record.targetSession) {
            saveSessionPlace(record.targetSession);
        } else if (storage) {
            try {
                storage.removeItem(SESSION_PLACE_KEY);
            } catch {
                /* ignore storage cleanup failure */
            }
        }
    }
}

/**
 * Recover cleanly from an interrupted restore on startup or retry:
 * - `'preparing'`: workspace was NOT committed; discard journal without touching user data.
 * - `'committed'`: workspace generation WAS committed; finish applying secondary stores
 *   (learning, preferences, session) deterministically and clear the single pointer.
 */
export function recoverInterruptedRestore():
    | 'none'
    | 'discarded-preparing'
    | 'completed-committed' {
    const journal = readJournal();
    if (!journal) return 'none';
    if (journal.state === 'preparing') {
        clearJournal();
        return 'discarded-preparing';
    }
    applySecondaryStores(journal);
    clearJournal();
    return 'completed-committed';
}

function inspectExcludedAssets(
    excludedAssets: readonly AtelierBackupExcludedAsset[]
): RestoreAssetPreview[] {
    const installed = getReferenceSnapshot().fonts;
    return excludedAssets.map(asset => {
        if (asset.kind === 'reference-font') {
            // NEVER reattach on filename alone: require exact cryptographic contentHash + faceId + slot!
            if (asset.contentHash) {
                const hashMatch = installed.some(
                    font =>
                        font.faceId === asset.faceId &&
                        font.slot === asset.slot &&
                        font.contentHash?.toLowerCase() === asset.contentHash?.toLowerCase()
                );
                if (hashMatch) return { asset, status: 'matched-by-hash' };
            }
            const nameOnlyMatch = installed.some(
                font => font.faceId === asset.faceId && font.name === asset.fileName
            );
            return {
                asset,
                status: nameOnlyMatch ? 'missing-unmatched-name' : 'missing',
            };
        }
        return { asset, status: 'missing' };
    });
}

/**
 * Validate a 0.2 backup completely (read-only) and preview additions, exact duplicates,
 * collisions, internal duplicates, capacity, and missing assets before any mutation.
 */
export function previewAtelierRestore(
    input: string | Uint8Array,
    options: { signal?: AbortSignal } = {}
): RestorePreviewResult {
    const verified = parseAndVerifyAtelierBackup(input, options);
    if (!verified.ok) return verified;

    const currentProjects = getWorkspaceSnapshot().workspace.projects;
    const localById = new Map(currentProjects.map(p => [p.id, p]));
    const localFingerprints = new Map<string, AtelierProject>();
    for (const p of currentProjects) {
        localFingerprints.set(projectContentFingerprint(p), p);
    }

    const seenIncomingFingerprints = new Set<string>();
    let internalDuplicates = 0;
    let additions = 0;
    let duplicates = 0;
    let collisions = 0;

    const projects: RestoreProjectPreview[] = verified.backup.workspace.projects.map(incoming => {
        const fp = projectContentFingerprint(incoming);
        if (seenIncomingFingerprints.has(fp)) {
            internalDuplicates += 1;
        }
        seenIncomingFingerprints.add(fp);

        const exactMatch = localFingerprints.get(fp);
        if (exactMatch) {
            duplicates += 1;
            return {
                sourceId: incoming.id,
                faceId: incoming.faceId,
                familyName: incoming.familyName,
                revisionCount: incoming.revisions.length,
                regularGlyphCount: incoming.glyphs.length,
                boldGlyphCount: incoming.bold.length,
                disposition: 'duplicate',
                matchedLocalProjectId: exactMatch.id,
                matchedLocalFamilyName: exactMatch.familyName,
            };
        }

        const idOrNameCollision =
            localById.get(incoming.id) ??
            currentProjects.find(
                p => p.faceId === incoming.faceId && p.familyName === incoming.familyName
            );
        if (idOrNameCollision) {
            collisions += 1;
            return {
                sourceId: incoming.id,
                faceId: incoming.faceId,
                familyName: incoming.familyName,
                revisionCount: incoming.revisions.length,
                regularGlyphCount: incoming.glyphs.length,
                boldGlyphCount: incoming.bold.length,
                disposition: 'collision',
                matchedLocalProjectId: idOrNameCollision.id,
                matchedLocalFamilyName: idOrNameCollision.familyName,
            };
        }

        additions += 1;
        return {
            sourceId: incoming.id,
            faceId: incoming.faceId,
            familyName: incoming.familyName,
            revisionCount: incoming.revisions.length,
            regularGlyphCount: incoming.glyphs.length,
            boldGlyphCount: incoming.bold.length,
            disposition: 'addition',
        };
    });

    const assets = inspectExcludedAssets(verified.backup.excludedAssets);
    const missingAssets = assets.filter(
        a => a.status !== 'matched-by-hash' && a.asset.reason === 'binary-excluded'
    ).length;

    const incomingCount = verified.backup.workspace.projects.length;
    const addAsCopiesTotal = currentProjects.length + incomingCount;
    const skipDuplicatesTotal = currentProjects.length + additions + collisions;
    const replaceAllTotal = incomingCount;

    const requiresCollisionChoice = duplicates > 0 || collisions > 0;
    const recommendedMode: RestoreMode = duplicates > 0 ? 'skip-duplicates' : 'add-as-copies';

    return {
        ok: true,
        backup: verified.backup,
        metrics: verified.metrics,
        currentProjectCount: currentProjects.length,
        projects,
        counts: {
            additions,
            duplicates,
            collisions,
            internalDuplicates,
            missingAssets,
        },
        capacity: {
            maxProjects: MAX_PROJECTS,
            addAsCopiesTotal,
            skipDuplicatesTotal,
            replaceAllTotal,
            addAsCopiesFits: addAsCopiesTotal <= MAX_PROJECTS,
            skipDuplicatesFits: skipDuplicatesTotal <= MAX_PROJECTS,
            replaceAllFits: replaceAllTotal <= MAX_PROJECTS,
        },
        assets,
        recommendedMode,
        requiresCollisionChoice,
    };
}

function remapProject(
    project: AtelierProject,
    keepOriginalId: boolean
): {
    remapped: AtelierProject;
    newId: string;
} {
    const newId = keepOriginalId ? project.id : freshId('project');
    const remapped: AtelierProject = {
        ...structuredClone(project),
        id: newId,
        revisions: project.revisions.map(rev => ({
            ...structuredClone(rev),
            id: keepOriginalId ? rev.id : freshId('revision'),
        })),
    };
    return { remapped, newId };
}

/**
 * Execute a validated restore with ID remapping, verifiable safety backup, single commit
 * pointer across distinct storages, and zero partial mutation on failure or cancellation.
 */
export async function executeAtelierRestore(
    input: string | Uint8Array,
    options: {
        mode?: RestoreMode;
        signal?: AbortSignal;
        skipSafetyBackup?: boolean;
        /** Only true for rollback to a safety backup just captured in this browser. */
        preserveIds?: boolean;
        /** Test hook to simulate abrupt interruption after preparation or after workspace commit. */
        onRestorePhase?: (phase: 'after-prepare' | 'after-workspace-commit') => void;
    } = {}
): Promise<RestoreExecutionResult> {
    const mode: RestoreMode = options.mode ?? 'add-as-copies';
    if (options.signal?.aborted) {
        return { ok: false, reason: 'aborted', detail: 'Restore cancelled', safetyBackup: null };
    }

    const preview = previewAtelierRestore(input, { signal: options.signal });
    if (!preview.ok) {
        return {
            ok: false,
            reason: preview.error.code === 'aborted' ? 'aborted' : 'invalid-backup',
            detail: preview.error.detail,
            safetyBackup: null,
        };
    }

    // Check capacity BEFORE creating safety backup or touching any storage.
    const fits =
        mode === 'replace-all'
            ? preview.capacity.replaceAllFits
            : mode === 'skip-duplicates'
              ? preview.capacity.skipDuplicatesFits
              : preview.capacity.addAsCopiesFits;
    if (!fits) {
        return {
            ok: false,
            reason: 'capacity',
            detail: `Restore exceeds MAX_PROJECTS (${MAX_PROJECTS})`,
            safetyBackup: null,
        };
    }

    // Create verifiable safety backup before any mutation (mandatory for replace-all, helpful for rollback).
    let safetyBackup: PreparedAtelierBackup | null = null;
    if (!options.skipSafetyBackup) {
        try {
            safetyBackup = await prepareVerifiedAtelierBackup({
                signal: options.signal,
                includeProofFontMetadata: false,
            });
            if (!safetyBackup.comparison.matches) {
                return {
                    ok: false,
                    reason: 'safety-backup-failed',
                    detail: 'Safety backup verification mismatch',
                    safetyBackup: null,
                };
            }
        } catch (error) {
            if (error instanceof BackupAbortedError || options.signal?.aborted) {
                return {
                    ok: false,
                    reason: 'aborted',
                    detail: 'Restore cancelled',
                    safetyBackup: null,
                };
            }
            return {
                ok: false,
                reason: 'safety-backup-failed',
                detail: error instanceof Error ? error.message : 'Safety backup failed',
                safetyBackup: null,
            };
        }
    }

    if (options.signal?.aborted) {
        return {
            ok: false,
            reason: 'aborted',
            detail: 'Restore cancelled',
            safetyBackup,
        };
    }

    // Stage the new generation with remapped project & revision IDs.
    const currentWorkspace = getWorkspaceSnapshot().workspace;
    const currentLearning = [...getLearningSnapshot().completed];
    const generationId = freshId('gen');
    const remappedIds: Record<string, string> = {};
    const addedProjects: AtelierProject[] = [];
    let skippedDuplicates = 0;

    const previewBySourceId = new Map(preview.projects.map(item => [item.sourceId, item]));
    const isEmptyWorkspace = currentWorkspace.projects.length === 0;

    for (const incoming of preview.backup.workspace.projects) {
        const info = previewBySourceId.get(incoming.id);
        if (mode === 'skip-duplicates' && info?.disposition === 'duplicate') {
            skippedDuplicates += 1;
            if (info.matchedLocalProjectId) {
                remappedIds[incoming.id] = info.matchedLocalProjectId;
            }
            continue;
        }
        // Always remap IDs on external restore so no stale asset or colliding ID is attached implicitly.
        const { remapped, newId } = remapProject(incoming, options.preserveIds === true);
        remappedIds[incoming.id] = newId;
        addedProjects.push(remapped);
    }

    const nextProjects: AtelierProject[] =
        mode === 'replace-all' ? addedProjects : [...currentWorkspace.projects, ...addedProjects];

    const nextActiveByFace: Record<string, string> =
        mode === 'replace-all' ? {} : { ...currentWorkspace.activeByFace };

    const addedProjectIds = new Set(addedProjects.map(p => p.id));
    for (const [faceId, oldProjectId] of Object.entries(preview.backup.workspace.activeByFace)) {
        const mappedId = remappedIds[oldProjectId];
        if (!mappedId) continue;
        if (mode === 'replace-all' || !nextActiveByFace[faceId] || addedProjectIds.has(mappedId)) {
            nextActiveByFace[faceId] = mappedId;
        }
    }
    // Guarantee every face with projects has an active pointer
    for (const project of nextProjects) {
        if (!nextActiveByFace[project.faceId]) {
            nextActiveByFace[project.faceId] = project.id;
        }
    }

    const nextWorkspace: ProjectWorkspace = {
        version: 1,
        activeByFace: nextActiveByFace,
        projects: nextProjects,
    };

    const targetLearning: RoomId[] =
        mode === 'replace-all'
            ? [...preview.backup.learning.completed]
            : [...new Set([...currentLearning, ...preview.backup.learning.completed])];

    const restorePrefsAndSession = mode === 'replace-all' || isEmptyWorkspace;
    const journal: RestoreJournalRecord = {
        version: 1,
        generationId,
        state: 'preparing',
        mode,
        createdAt: Date.now(),
        targetLearning,
        targetPreferences: restorePrefsAndSession ? { ...preview.backup.preferences } : null,
        applySession: restorePrefsAndSession,
        targetSession: restorePrefsAndSession ? preview.backup.session.place : null,
    };

    // Phase 1: write preparing journal pointer before mutating workspace.
    writeJournal(journal);

    try {
        options.onRestorePhase?.('after-prepare');
    } catch (error) {
        // Leave `'preparing'` pointer intact to simulate an abrupt tab crash before commit;
        // `recoverInterruptedRestore()` discards it cleanly on next boot without mutating data.
        return {
            ok: false,
            reason: 'interrupted',
            detail: error instanceof Error ? error.message : 'Interrupted after prepare',
            safetyBackup,
        };
    }

    if (options.signal?.aborted) {
        clearJournal();
        return {
            ok: false,
            reason: 'aborted',
            detail: 'Restore cancelled after prepare',
            safetyBackup,
        };
    }

    // Phase 2: atomically commit workspace generation (reverts cleanly on quota/write failure!).
    const writeRes = await applyWorkspaceGeneration(nextWorkspace);
    if (!writeRes.ok) {
        clearJournal();
        return {
            ok: false,
            reason: writeRes.reason === 'quota' ? 'quota' : 'write-failed',
            detail: `Workspace generation write failed (${writeRes.reason})`,
            safetyBackup,
        };
    }

    // Phase 3: publish single committed pointer, then finalize secondary stores & clear pointer.
    writeJournal({ ...journal, state: 'committed' });
    try {
        options.onRestorePhase?.('after-workspace-commit');
    } catch (error) {
        // Leave committed pointer intact so `recoverInterruptedRestore()` completes secondary stores on next boot!
        return {
            ok: false,
            reason: 'interrupted',
            detail: error instanceof Error ? error.message : 'Interrupted after workspace commit',
            safetyBackup,
        };
    }

    applySecondaryStores(journal);
    clearJournal();

    return {
        ok: true,
        generationId,
        mode,
        addedCount: addedProjects.length,
        skippedDuplicates,
        remappedIds,
        safetyBackup,
        missingAssets: preview.assets.filter(a => a.status !== 'matched-by-hash'),
    };
}

/**
 * Roll back a restore using the verifiable safety backup captured immediately beforehand.
 */
export async function rollbackToSafetyBackup(
    safetyBackup: PreparedAtelierBackup
): Promise<RestoreExecutionResult> {
    return executeAtelierRestore(safetyBackup.json, {
        mode: 'replace-all',
        skipSafetyBackup: true,
        preserveIds: true,
    });
}
