import { useId, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { isFaceId, type AtelierPlace } from '../data/place';
import type { FaceId } from '../data/library';
import {
    getWorkspaceSnapshot,
    subscribeWorkspace,
    type AtelierProject,
    type ProjectWorkspace,
} from '../lib/project-workspace';
import { DEFAULT_FAMILY_NAME } from '../lib/td-draft';
import { ROOM_BY_ID } from '../rooms/registry';

export type WelcomeResumeTarget = {
    place: AtelierPlace;
    projectName: string | null;
};

function isMeaningfulProject(project: AtelierProject): boolean {
    return (
        project.glyphs.length > 0 ||
        project.bold.length > 0 ||
        project.revisions.length > 0 ||
        Object.keys(project.settings).length > 0 ||
        project.familyName.trim() !== DEFAULT_FAMILY_NAME
    );
}

export function resolveWelcomeResumeTarget(
    sessionPlace: AtelierPlace | null,
    workspace: ProjectWorkspace
): WelcomeResumeTarget | null {
    if (sessionPlace) {
        const activeId = workspace.activeByFace[sessionPlace.faceId];
        const project =
            workspace.projects.find(
                item => item.id === activeId && item.faceId === sessionPlace.faceId
            ) ?? workspace.projects.find(item => item.faceId === sessionPlace.faceId);
        return {
            place: sessionPlace,
            projectName: project ? project.familyName : null,
        };
    }

    const meaningful = workspace.projects
        .filter(project => isFaceId(project.faceId) && isMeaningfulProject(project))
        .sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt);
    const latest = meaningful[0];
    if (!latest || !isFaceId(latest.faceId)) return null;
    return {
        place: { room: 'fonte', faceId: latest.faceId },
        projectName: latest.familyName,
    };
}

type Props = {
    faceId: FaceId;
    sessionPlace: AtelierPlace | null;
    onDiscover: () => void;
    onResume: (place: AtelierPlace) => void;
    onDraw: () => void;
    onContinueSpecimen: () => void;
    onOpenBackup: () => void;
};

export function AtelierWelcome({
    faceId,
    sessionPlace,
    onDiscover,
    onResume,
    onDraw,
    onContinueSpecimen,
    onOpenBackup,
}: Props) {
    const { t } = useTranslation(['common', 'course']);
    const titleId = useId();
    const workspaceSnapshot = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    const resumeTarget = resolveWelcomeResumeTarget(sessionPlace, workspaceSnapshot.workspace);
    const faceLabel = t($ => $.faces[faceId].name, { ns: 'course' });

    return (
        <section
            aria-labelledby={titleId}
            className="border-b border-(--color-rule) bg-(--color-surface) px-4 py-4 sm:px-8 sm:py-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id={titleId} className="text-ui-control font-medium text-(--color-ink)">
                    {t($ => $.welcome.title)}
                </h2>
                <button
                    type="button"
                    onClick={onContinueSpecimen}
                    className="min-h-11 border border-(--color-rule) bg-(--color-paper) px-3.5 text-ui-caption text-(--color-ink-soft) hover:border-(--color-ink) hover:text-(--color-ink)"
                >
                    {t($ => $.welcome.continueSpecimen)}
                </button>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-3">
                <button
                    type="button"
                    onClick={onDiscover}
                    className="flex min-h-11 flex-col items-start justify-between gap-1.5 border border-(--color-rule) bg-(--color-paper) px-4 py-3 text-left hover:border-(--color-ink)"
                >
                    <span className="text-ui-control font-medium text-(--color-ink)">
                        {t($ => $.welcome.discoverTitle)}
                    </span>
                    <span className="text-ui-caption text-(--color-ink-soft)">
                        {t($ => $.welcome.discoverBody, { face: faceLabel })}
                    </span>
                </button>

                {resumeTarget ? (
                    <button
                        type="button"
                        onClick={() => onResume(resumeTarget.place)}
                        className="flex min-h-11 flex-col items-start justify-between gap-1.5 border border-(--color-ink) bg-(--color-paper) px-4 py-3 text-left"
                    >
                        <span className="text-ui-control font-medium text-(--color-ink)">
                            {t($ => $.welcome.resumeTitle)}
                            <span className="sr-only"> — {t($ => $.resume.action)}</span>
                        </span>
                        <span className="text-ui-caption text-(--color-ink-soft)">
                            {t($ => $.resume.target, {
                                number: ROOM_BY_ID[resumeTarget.place.room].num,
                                room: t($ => $.rooms[resumeTarget.place.room].title, {
                                    ns: 'course',
                                }),
                                face: t($ => $.faces[resumeTarget.place.faceId].name, {
                                    ns: 'course',
                                }),
                            })}
                        </span>
                        {resumeTarget.projectName && (
                            <span className="text-ui-caption font-medium text-(--color-ink)">
                                {t($ => $.welcome.resumeProject, {
                                    project: resumeTarget.projectName,
                                })}
                            </span>
                        )}
                    </button>
                ) : (
                    <div className="flex flex-col justify-between gap-2 border border-(--color-rule) bg-(--color-paper) px-4 py-3">
                        <div>
                            <p className="text-ui-control font-medium text-(--color-ink)">
                                {t($ => $.welcome.resumeTitle)}
                            </p>
                            <p className="mt-1 text-ui-caption text-(--color-ink-soft)">
                                {t($ => $.welcome.resumeEmpty)}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onOpenBackup}
                            className="min-h-11 self-start border border-(--color-rule) px-3 text-ui-caption text-(--color-ink) hover:border-(--color-ink)"
                        >
                            {t($ => $.welcome.restoreBackup)}
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onDraw}
                    className="flex min-h-11 flex-col items-start justify-between gap-1.5 border border-(--color-rule) bg-(--color-paper) px-4 py-3 text-left hover:border-(--color-ink)"
                >
                    <span className="text-ui-control font-medium text-(--color-ink)">
                        {t($ => $.welcome.drawTitle)}
                    </span>
                    <span className="text-ui-caption text-(--color-ink-soft)">
                        {t($ => $.welcome.drawBody, { face: faceLabel })}
                    </span>
                </button>
            </div>
        </section>
    );
}
