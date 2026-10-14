import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useConfirmDialog } from '../components/ConfirmDialog';
import { deleteProjectAssets, duplicateProjectAssets } from '../lib/project-assets';
import { MAX_PROJECTS } from '../lib/project-workspace';
import { useTdDraft } from '../lib/td-draft';

export function FonteProjectManager({ faceId }: { faceId: string }) {
    const { t, i18n } = useTranslation('rooms');
    const { confirm, dialog } = useConfirmDialog();
    const {
        projectId,
        projects,
        revisions,
        familyName,
        selectProject,
        createProject,
        duplicateProject,
        deleteProject,
        createRevision,
        restoreRevision,
        canCreateProject,
    } = useTdDraft(faceId);
    const [milestoneLabel, setMilestoneLabel] = useState('');
    const [capacityError, setCapacityError] = useState(false);
    const dateFormatter = useMemo(
        () =>
            new Intl.DateTimeFormat(i18n.resolvedLanguage === 'en' ? 'en-GB' : 'fr-FR', {
                dateStyle: 'short',
                timeStyle: 'short',
            }),
        [i18n.resolvedLanguage]
    );

    async function onDelete() {
        const confirmed = await confirm({
            message: t($ => $.fonte.project.deleteConfirm, { name: familyName }),
            confirmLabel: t($ => $.fonte.project.delete),
        });
        if (!confirmed) return;
        const removedId = projectId;
        deleteProject(t($ => $.fonte.project.defaultName, { count: projects.length }));
        setCapacityError(false);
        void deleteProjectAssets(removedId);
    }

    function onMilestone(event: React.FormEvent) {
        event.preventDefault();
        const label =
            milestoneLabel.trim() ||
            t($ => $.fonte.project.defaultMilestone, { date: dateFormatter.format(new Date()) });
        createRevision(label);
        setMilestoneLabel('');
    }

    async function onRestore(revisionId: string, label: string) {
        const confirmed = await confirm({
            message: t($ => $.fonte.project.restoreConfirm, { name: label }),
            confirmLabel: t($ => $.fonte.project.restore),
        });
        if (!confirmed) return;
        restoreRevision(
            revisionId,
            t($ => $.fonte.project.beforeRestore)
        );
    }

    return (
        <section
            aria-labelledby="td-project-manager-title"
            className="border-b border-(--color-rule) bg-(--color-paper-2) px-8 py-6"
        >
            <h2
                id="td-project-manager-title"
                className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase"
            >
                {t($ => $.fonte.project.managerTitle)}
            </h2>
            <label htmlFor="td-active-project" className="mt-3 block text-ui-meta">
                {t($ => $.fonte.project.activeProject)}
            </label>
            <select
                id="td-active-project"
                value={projectId}
                onChange={event => selectProject(event.target.value)}
                className="mt-1 min-h-11 w-full border border-(--color-rule) bg-(--color-paper) px-3 text-ui-input md:text-ui-control"
            >
                {projects.map(project => (
                    <option key={project.id} value={project.id}>
                        {project.familyName || t($ => $.fonte.project.untitled)}
                    </option>
                ))}
            </select>
            <div className="mt-3 flex flex-wrap gap-2">
                <button
                    type="button"
                    disabled={!canCreateProject}
                    aria-describedby={!canCreateProject ? 'td-project-capacity' : undefined}
                    onClick={() => {
                        const created = createProject(
                            t($ => $.fonte.project.defaultName, { count: projects.length + 1 })
                        );
                        setCapacityError(!created);
                    }}
                    className="min-h-11 px-3 text-ui-meta disabled:cursor-not-allowed disabled:text-(--color-ink-muted)"
                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                >
                    {t($ => $.fonte.project.create)}
                </button>
                <button
                    type="button"
                    disabled={!canCreateProject}
                    aria-describedby={!canCreateProject ? 'td-project-capacity' : undefined}
                    onClick={() => {
                        const copyId = duplicateProject(
                            t($ => $.fonte.project.copyName, { name: familyName })
                        );
                        setCapacityError(!copyId);
                        if (copyId) void duplicateProjectAssets(projectId, copyId);
                    }}
                    className="min-h-11 px-3 text-ui-meta disabled:cursor-not-allowed disabled:text-(--color-ink-muted)"
                    style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                >
                    {t($ => $.fonte.project.duplicate)}
                </button>
                <button
                    type="button"
                    onClick={() => void onDelete()}
                    className="min-h-11 px-3 text-ui-meta text-(--color-proof-text) underline"
                >
                    {t($ => $.fonte.project.delete)}
                </button>
            </div>
            {(!canCreateProject || capacityError) && (
                <p
                    id="td-project-capacity"
                    className="mt-3 text-ui-caption text-(--color-proof-text)"
                    role="status"
                >
                    {t($ => $.fonte.project.capacity, { max: MAX_PROJECTS })}
                </p>
            )}

            <form onSubmit={onMilestone} className="mt-5 border-t border-(--color-rule) pt-4">
                <label htmlFor="td-milestone-name" className="block text-ui-meta">
                    {t($ => $.fonte.project.milestoneLabel)}
                </label>
                <div className="mt-1 flex flex-wrap gap-2">
                    <input
                        id="td-milestone-name"
                        value={milestoneLabel}
                        maxLength={120}
                        onChange={event => setMilestoneLabel(event.target.value)}
                        placeholder={t($ => $.fonte.project.milestonePlaceholder)}
                        className="min-h-11 min-w-0 flex-1 border border-(--color-rule) bg-(--color-paper) px-3 text-ui-input md:text-ui-control"
                    />
                    <button
                        type="submit"
                        className="min-h-11 px-3 text-ui-meta"
                        style={{ boxShadow: 'inset 0 0 0 1px var(--color-rule)' }}
                    >
                        {t($ => $.fonte.project.saveMilestone)}
                    </button>
                </div>
            </form>

            <h3 className="mt-5 text-ui-meta">{t($ => $.fonte.project.history)}</h3>
            {revisions.length ? (
                <ul className="mt-2 space-y-2">
                    {revisions.map(revision => (
                        <li
                            key={revision.id}
                            className="flex items-center justify-between gap-3 text-ui-caption"
                        >
                            <span className="min-w-0">
                                <span className="block truncate">{revision.label}</span>
                                <time
                                    dateTime={new Date(revision.createdAt).toISOString()}
                                    className="text-(--color-ink-soft)"
                                >
                                    {dateFormatter.format(revision.createdAt)}
                                </time>
                            </span>
                            <button
                                type="button"
                                onClick={() => void onRestore(revision.id, revision.label)}
                                className="min-h-11 shrink-0 px-2 underline"
                            >
                                {t($ => $.fonte.project.restore)}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-2 text-ui-caption text-(--color-ink-soft)">
                    {t($ => $.fonte.project.noMilestones)}
                </p>
            )}
            {dialog}
        </section>
    );
}
