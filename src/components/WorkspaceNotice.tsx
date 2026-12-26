import { lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import {
    getWorkspaceSnapshot,
    MAX_PROJECTS,
    resolveConflictKeepCopy,
    resolveConflictReload,
    retryWorkspaceHydration,
    subscribeWorkspace,
} from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';

const ConflictDialog = lazy(() =>
    import('./ConflictDialog').then(module => ({ default: module.ConflictDialog }))
);

export function WorkspaceNotice({ onOpenBackup }: { onOpenBackup?: () => void } = {}) {
    const { t } = useTranslation('common');
    const [compareOpen, setCompareOpen] = useState(false);
    const { recovery, mutationError, storageStatus, loadError, conflicts } = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    const memoryOnly = storageStatus === 'memory';
    const hasConflicts = Boolean(conflicts?.length);
    if (!recovery && !mutationError && !memoryOnly && !loadError && !hasConflicts) return null;

    const firstConflict = conflicts?.[0];

    return (
        <section
            className="border-b border-(--color-rule) px-4 py-3 sm:px-8"
            aria-label={recovery ? t($ => $.workspace.recoveryTitle) : undefined}
        >
            {recovery && (
                <div role="status">
                    <p className="text-ui-control font-medium">
                        {t($ => $.workspace.recoveryTitle)}
                    </p>
                    <p className="mt-1 text-ui-control text-(--color-ink-soft)">
                        {!recovery.backupSaved
                            ? t($ => $.workspace.recoveryMemory)
                            : memoryOnly
                              ? t($ => $.workspace.recoveryStorageMemory)
                              : t($ => $.workspace.recovery)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <button
                            type="button"
                            className="min-h-11 border border-(--color-rule) px-3 text-ui-control"
                            onClick={() =>
                                downloadBlob(
                                    new Blob([recovery.raw], { type: 'application/json' }),
                                    'atelier-workspace-recovery.json'
                                )
                            }
                        >
                            {t($ => $.workspace.downloadRecovery)}
                        </button>
                        {onOpenBackup && (
                            <button
                                type="button"
                                className="min-h-11 border border-(--color-ink) px-3 text-ui-control"
                                onClick={onOpenBackup}
                            >
                                {t($ => $.workspace.openBackup)}
                            </button>
                        )}
                    </div>
                </div>
            )}
            {firstConflict && conflicts && (
                <div role="alert" className="space-y-2">
                    <p className="text-ui-control font-medium text-(--color-proof-text)">
                        {t($ => $.workspace.conflictTitle)}
                    </p>
                    <p className="text-ui-control text-(--color-ink-soft)">
                        {firstConflict.source === 'legacy-storage'
                            ? t($ => $.workspace.conflictLegacyBody, {
                                  name: firstConflict.localProject.familyName,
                              })
                            : t($ => $.workspace.conflictBody, {
                                  name: firstConflict.localProject.familyName,
                              })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            className="min-h-11 border border-(--color-ink) px-3 text-ui-control"
                            onClick={() => setCompareOpen(true)}
                        >
                            {t($ => $.workspace.conflictCompare)}
                        </button>
                        <button
                            type="button"
                            className="min-h-11 border border-(--color-rule) px-3 text-ui-control"
                            onClick={() => resolveConflictKeepCopy(firstConflict.id)}
                        >
                            {t($ => $.workspace.conflictKeepCopy)}
                        </button>
                        <button
                            type="button"
                            className="min-h-11 border border-(--color-rule) px-3 text-ui-control"
                            onClick={() => resolveConflictReload(firstConflict.id)}
                        >
                            {t($ => $.workspace.conflictReload)}
                        </button>
                        {onOpenBackup && (
                            <button
                                type="button"
                                className="min-h-11 border border-(--color-rule) px-3 text-ui-control"
                                onClick={onOpenBackup}
                            >
                                {t($ => $.workspace.openBackup)}
                            </button>
                        )}
                    </div>
                </div>
            )}
            {(memoryOnly || loadError) && !recovery && !hasConflicts && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-ui-control text-(--color-proof-text)">
                        {loadError
                            ? t($ => $.workspace.loadErrorNotice)
                            : t($ => $.workspace.memoryNotice)}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {loadError && (
                            <button
                                type="button"
                                className="min-h-11 border border-(--color-rule) px-3 text-ui-control"
                                onClick={() => void retryWorkspaceHydration()}
                            >
                                {t($ => $.workspace.retryHydration)}
                            </button>
                        )}
                        {onOpenBackup && (
                            <button
                                type="button"
                                className="min-h-11 border border-(--color-ink) px-3 text-ui-control"
                                onClick={onOpenBackup}
                            >
                                {t($ => $.workspace.openBackup)}
                            </button>
                        )}
                    </div>
                </div>
            )}
            {mutationError && (
                <p role="alert" className="mt-1 text-ui-control text-(--color-proof-text)">
                    {mutationError === 'invalid'
                        ? t($ => $.workspace.invalidMutation)
                        : t($ => $.workspace.capacity, { max: MAX_PROJECTS })}
                </p>
            )}
            {compareOpen && conflicts?.length ? (
                <Suspense fallback={null}>
                    <ConflictDialog
                        conflicts={conflicts}
                        onClose={() => setCompareOpen(false)}
                        onOpenBackup={onOpenBackup}
                    />
                </Suspense>
            ) : null}
        </section>
    );
}
