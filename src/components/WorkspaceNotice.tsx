import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getWorkspaceSnapshot, MAX_PROJECTS, subscribeWorkspace } from '../lib/project-workspace';
import { downloadBlob } from '../lib/zip-store';

export function WorkspaceNotice() {
    const { t } = useTranslation('common');
    const { recovery, mutationError, storageStatus } = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    if (!recovery && !mutationError) return null;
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
                            : storageStatus === 'memory'
                              ? t($ => $.workspace.recoveryStorageMemory)
                              : t($ => $.workspace.recovery)}
                    </p>
                    <button
                        type="button"
                        className="mt-2 min-h-11 border border-(--color-rule) px-3 text-ui-control"
                        onClick={() =>
                            downloadBlob(
                                new Blob([recovery.raw], { type: 'application/json' }),
                                'atelier-workspace-recovery.json'
                            )
                        }
                    >
                        {t($ => $.workspace.downloadRecovery)}
                    </button>
                </div>
            )}
            {mutationError && (
                <p role="alert" className="text-ui-control text-(--color-proof-text)">
                    {mutationError === 'invalid'
                        ? t($ => $.workspace.invalidMutation)
                        : t($ => $.workspace.capacity, { max: MAX_PROJECTS })}
                </p>
            )}
        </section>
    );
}
