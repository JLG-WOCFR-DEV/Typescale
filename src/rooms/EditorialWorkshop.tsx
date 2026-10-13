import { useState, type Ref } from 'react';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { SelectionGroup } from '../components/SelectionGroup';
import {
    editorialGeometry,
    editorialPassages,
    editorialProof,
    type EditorialRoom,
} from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { placeHash } from '../data/place';
import { useEditorialCopy, useEditorialWorkshop } from '../lib/use-editorial-workshop';
import { downloadBlob } from '../lib/zip-store';
import { EditorialControls } from './EditorialControls';
import { EditorialPages } from './EditorialPages';
import { EditorialComparison } from './EditorialComparison';
import { EditorialGuide } from './EditorialGuide';
import { EditorialPrint } from './EditorialPrint';
import './EditorialWorkshop.css';
import './EditorialPrint.css';

export function EditorialWorkshop({
    face,
    room,
    titleRef,
    onCourse,
}: {
    face: Face;
    room: EditorialRoom;
    titleRef?: Ref<HTMLHeadingElement>;
    onCourse?: () => void;
}) {
    const workshop = useEditorialWorkshop(face.id, room);
    const { copy, t, i18n } = useEditorialCopy();
    const [view, setView] = useState('proof');
    const [pages, setPages] = useState<number | null>(null);
    const [exported, setExported] = useState(false);
    const geometry = editorialGeometry(workshop.options);
    function exportProof() {
        const proof = editorialProof({
            room,
            faceId: face.id,
            renderedFamily: face.cssFamily,
            source:
                face.reference?.map(font => font.name).join(', ') ??
                (face.substitute ? `Substitute for ${face.substitute.of}` : undefined) ??
                face.name,
            projectId: workshop.draft.projectId,
            options: workshop.options,
            text: workshop.text,
            observation: workshop.observation,
            observations: workshop.observations,
            guide: workshop.guide,
            pages: room === 'edition' ? null : pages,
            language: i18n.resolvedLanguage ?? 'fr',
        });
        downloadBlob(
            new Blob([JSON.stringify(proof, null, 2)], { type: 'application/json' }),
            `atelier-${room}-${face.id}.json`
        );
        setExported(true);
    }
    return (
        <RoomFrame face={face}>
            <RoomStage className="editorial-stage">
                <RoomHeader
                    title={copy.rooms[room].title}
                    label={copy.rooms[room].label}
                    titleRef={titleRef}
                />
                <div className="editorial-intro">
                    <p>{copy.rooms[room].intro}</p>
                    {onCourse ? (
                        <button className="editorial-course-link" onClick={onCourse}>
                            {t($ => $.pageCourse.back)}
                        </button>
                    ) : room !== 'edition' ? (
                        <a className="editorial-course-link" href={placeHash('edition', face.id)}>
                            {t($ => $.paragraphCourse.open)}
                        </a>
                    ) : null}
                    <SelectionGroup
                        label={copy.rooms[room].title}
                        selectedId={view}
                        onSelect={setView}
                        options={[
                            { id: 'proof', label: copy.controls.proof },
                            { id: 'read', label: copy.controls.read },
                        ]}
                        className="mt-4 flex flex-wrap gap-1"
                        buttonClassName="min-h-11 px-3 text-ui-control"
                        buttonStyle={(_, selected) => ({
                            boxShadow: selected ? 'inset 0 -2px 0 var(--color-ink)' : undefined,
                        })}
                    />
                </div>
                {room === 'edition' ? (
                    <EditorialComparison
                        face={face}
                        text={workshop.text}
                        options={workshop.options}
                        reading={view === 'read'}
                    />
                ) : (
                    <EditorialPages
                        face={face}
                        room={room}
                        text={workshop.text}
                        options={workshop.options}
                        reading={view === 'read'}
                        onPages={setPages}
                    />
                )}
                {view === 'read' && room !== 'edition' && (
                    <article
                        lang={i18n.resolvedLanguage}
                        className="editorial-reading"
                        style={{ fontFamily: face.cssFamily }}
                    >
                        <h2>{copy.labels.chapter}</h2>
                        {editorialPassages(workshop.text).map(({ id, text }) => (
                            <p key={id} lang={workshop.options.textLanguage}>
                                {text}
                            </p>
                        ))}
                    </article>
                )}
                <div className="editorial-explanation">
                    {room !== 'edition' && (
                        <p>
                            {t($ => $.editorialWorkshop.labels.geometry, {
                                width: geometry.bodyWidth,
                                height: geometry.bodyHeight,
                                column: geometry.columnWidth,
                                lines: geometry.linesPerColumn,
                            })}
                        </p>
                    )}
                    <p>
                        {room === 'edition'
                            ? copy.labels.figures
                            : room === 'livre'
                              ? copy.labels.book
                              : copy.labels.baseline}
                    </p>
                    <p>{copy.labels.limits}</p>
                    <p>{copy.labels.synthetic}</p>
                    {exported && <p role="status">{copy.status.exported}</p>}
                </div>
            </RoomStage>
            <RoomAside>
                <EditorialGuide face={face} room={room} workshop={workshop} />
                <EditorialControls room={room} workshop={workshop} onExport={exportProof}>
                    <EditorialPrint
                        key={workshop.draft.projectId}
                        face={face}
                        workshop={workshop}
                    />
                </EditorialControls>
            </RoomAside>
        </RoomFrame>
    );
}
