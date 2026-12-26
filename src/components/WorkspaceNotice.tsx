import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import {
    getWorkspaceSnapshot,
    MAX_PROJECTS,
    retryWorkspaceHydration,
    subscribeWorkspace,
} from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';

export function WorkspaceNotice({ onOpenBackup }: { onOpenBackup?: () => void } = {}) {
    const { t } = useTranslation('common');
    const { recovery, mutationError, storageStatus, loadError } = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    const memoryOnly = storageStatus === 'memory';
    if (!recovery && !mutationError && !memoryOnly && !loadError) return null;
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
            {(memoryOnly || loadError) && !recovery && (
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
        </section>
    );
}
