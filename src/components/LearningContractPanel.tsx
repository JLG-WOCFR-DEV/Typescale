import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../data/library';
import {
    createLearningProgressReport,
    learningProgressCsv,
    useLearningProgress,
} from '../lib/learning-progress';
import { projectFileStem } from '../lib/td-draft';
import { downloadBlob } from '../lib/zip-store';
import { ROOMS, ROOM_BY_ID, type RoomId } from '../rooms/registry';
import { useConfirmDialog } from './ConfirmDialog';
import { EvidenceNotes } from './EvidenceNotes';
import { RoomLink } from './RoomLink';

export function LearningContractPanel({ room, face }: { room: RoomId; face: Face }) {
    const { t } = useTranslation(['learning', 'course']);
    const { confirm, dialog } = useConfirmDialog();
    const titleId = useId();
    const definition = ROOM_BY_ID[room];
    const { contract } = definition;
    const progress = useLearningProgress(face.id);
    const detailsRef = useRef<HTMLDetailsElement>(null);
    const [open, setOpen] = useState(false);
    const completed = progress.completed.has(room);
    const group = t($ => $.groups[contract.group], { ns: 'learning' });
    const level = t($ => $.levels[contract.level], { ns: 'learning' });
    const objectives = [
        t($ => $.rooms[room].objective1, { ns: 'learning' }),
        t($ => $.rooms[room].objective2, { ns: 'learning' }),
    ];
    const successCriteria = [
        t($ => $.rooms[room].success1, { ns: 'learning' }),
        t($ => $.rooms[room].success2, { ns: 'learning' }),
    ];

    return (
        <section
            aria-labelledby={titleId}
            className="border-b border-(--color-rule) bg-(--color-surface)"
        >
            <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 pt-3 pb-1 md:px-8">
                <p className="min-w-0 flex-1 text-ui-meta leading-relaxed text-(--color-ink-soft)">
                    <span className="mr-2 inline-block rounded-full bg-(--color-paper-2) px-2.5 py-0.5 text-[0.72rem] font-semibold tracking-[0.08em] text-(--color-ink) uppercase">
                        {t($ => $.panel.entryObjective)}
                    </span>
                    <span className="text-(--color-ink)">{objectives[0]}</span>
                </p>
            </div>
            <details
                ref={detailsRef}
                className="course-contract group mx-auto max-w-[92rem] px-5 pb-2 md:px-8"
                onToggle={event => setOpen(event.currentTarget.open)}
            >
                <summary
                    className="flex min-h-10 cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[var(--radius-sm)] py-1 text-(--color-ink-soft) transition-colors hover:text-(--color-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-ink)"
                    onClick={() => {
                        queueMicrotask(() => setOpen(Boolean(detailsRef.current?.open)));
                    }}
                >
                    <span
                        id={titleId}
                        className="inline-flex min-w-0 items-center gap-2 text-ui-caption font-semibold tracking-[0.06em] uppercase"
                    >
                        <span
                            aria-hidden="true"
                            className="inline-block transition-transform group-open:rotate-90"
                        >
                            ▸
                        </span>
                        {t($ => $.panel.title, { ns: 'learning' })}
                    </span>
                    <span className="min-w-0 text-ui-caption leading-relaxed text-(--color-ink-muted)">
                        {t($ => (group === level ? $.panel.summaryWithoutLevel : $.panel.summary), {
                            ns: 'learning',
                            group,
                            level,
                            minutes: contract.estimatedMinutes,
                            completed: progress.count,
                            total: progress.total,
                        })}
                    </span>
                </summary>

                {open ? (
                    <div className="grid gap-6 border-t border-(--color-rule) pt-5 pb-3 text-ui-control leading-relaxed md:grid-cols-2 xl:grid-cols-4">
                        <div className="flex flex-wrap items-center gap-2 md:col-span-2 xl:col-span-4">
                            <p
                                className="w-full text-ui-meta text-(--color-ink-soft)"
                                role="status"
                            >
                                {t($ => $.panel.progress, {
                                    ns: 'learning',
                                    completed: progress.count,
                                    total: progress.total,
                                })}
                            </p>
                            <button
                                type="button"
                                aria-pressed={completed}
                                onClick={() => progress.setCompleted(room, !completed)}
                                className="min-h-11 border border-(--color-ink) px-3 text-ui-meta"
                            >
                                {completed
                                    ? t($ => $.panel.markIncomplete, { ns: 'learning' })
                                    : t($ => $.panel.markComplete, { ns: 'learning' })}
                            </button>
                            <button
                                type="button"
                                onClick={() => exportProgress('json')}
                                className="min-h-11 border border-(--color-rule) px-3 text-ui-meta"
                            >
                                {t($ => $.panel.exportJson, { ns: 'learning' })}
                            </button>
                            <button
                                type="button"
                                onClick={() => exportProgress('csv')}
                                className="min-h-11 border border-(--color-rule) px-3 text-ui-meta"
                            >
                                {t($ => $.panel.exportCsv, { ns: 'learning' })}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    void confirm({
                                        message: t($ => $.panel.resetConfirm, {
                                            ns: 'learning',
                                            total: progress.total,
                                        }),
                                        confirmLabel: t($ => $.panel.reset, { ns: 'learning' }),
                                    }).then(confirmed => {
                                        if (confirmed) progress.reset();
                                    });
                                }}
                                className="min-h-11 border border-(--color-rule) px-3 text-ui-meta"
                            >
                                {t($ => $.panel.reset, { ns: 'learning' })}
                            </button>
                        </div>
                        <ContractBlock title={t($ => $.panel.prerequisites, { ns: 'learning' })}>
                            {contract.prerequisites.length === 0 ? (
                                <p>{t($ => $.panel.noPrerequisite, { ns: 'learning' })}</p>
                            ) : (
                                <ul className="list-disc pl-5">
                                    {contract.prerequisites.map(prerequisite => {
                                        return (
                                            <li key={prerequisite}>
                                                <RoomLink room={prerequisite} faceId={face.id} />
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </ContractBlock>

                        <ContractBlock title={t($ => $.panel.objectives, { ns: 'learning' })}>
                            <ul className="list-disc space-y-1 pl-5">
                                {objectives.map(objective => (
                                    <li key={objective}>{objective}</li>
                                ))}
                            </ul>
                        </ContractBlock>

                        <div className="space-y-5">
                            <ContractBlock title={t($ => $.panel.exercise, { ns: 'learning' })}>
                                <p>{t($ => $.rooms[room].exercise, { ns: 'learning' })}</p>
                            </ContractBlock>
                            <ContractBlock title={t($ => $.panel.deliverable, { ns: 'learning' })}>
                                <p>{t($ => $.rooms[room].deliverable, { ns: 'learning' })}</p>
                            </ContractBlock>
                        </div>

                        <div className="space-y-5">
                            <ContractBlock
                                title={t($ => $.panel.successCriteria, { ns: 'learning' })}
                            >
                                <ul className="list-disc space-y-1 pl-5">
                                    {successCriteria.map(criterion => (
                                        <li key={criterion}>{criterion}</li>
                                    ))}
                                </ul>
                            </ContractBlock>
                            <ContractBlock title={t($ => $.panel.sources, { ns: 'learning' })}>
                                <ul className="space-y-1">
                                    {contract.sources.map(source => (
                                        <li key={source.url}>
                                            <a
                                                href={source.url}
                                                hrefLang={source.lang}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="underline decoration-(--color-rule) underline-offset-4 hover:decoration-current"
                                            >
                                                {source.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </ContractBlock>
                        </div>
                        <EvidenceNotes room={room} faceId={face.id} />
                    </div>
                ) : null}
            </details>
            {dialog}
        </section>
    );

    function exportProgress(format: 'json' | 'csv') {
        const rows = ROOMS.map(item => ({
            roomId: item.id,
            number: item.num,
            title: t($ => $.rooms[item.id].title, { ns: 'course' }),
            group: t($ => $.groups[item.contract.group], { ns: 'learning' }),
            level: t($ => $.levels[item.contract.level], { ns: 'learning' }),
            completed: progress.completed.has(item.id),
        }));
        const report = createLearningProgressReport({
            projectId: progress.projectId,
            faceId: face.id,
            familyName: progress.familyName,
            rows,
        });
        const stem = `${projectFileStem(progress.familyName)}-progression`;
        if (format === 'json') {
            downloadBlob(
                new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
                `${stem}.json`
            );
            return;
        }
        downloadBlob(
            new Blob([`\uFEFF${learningProgressCsv(report)}`], { type: 'text/csv;charset=utf-8' }),
            `${stem}.csv`
        );
    }
}

function ContractBlock({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section>
            <h2 className="mb-2 text-ui-caption font-medium tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {title}
            </h2>
            {children}
        </section>
    );
}
