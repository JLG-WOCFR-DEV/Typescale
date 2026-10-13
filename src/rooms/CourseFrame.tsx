import { useCallback, useState, type ComponentType, type ReactNode, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import { FACES, type Face } from '../data/library';
import { placeHash } from '../data/place';
import { useProjectHistory } from '../lib/td-draft';
import { getWorkspaceSnapshot, MAX_PROJECTS } from '../lib/project-workspace';
import type { EditorialRoom } from '../data/editorial-workshop';
import { EditorialWorkshop } from './EditorialWorkshop';
import './CourseFrame.css';

export type CourseProps = {
    face: Face;
    titleRef?: Ref<HTMLHeadingElement>;
    onWorkshop: () => void;
};

export function EditorialCourseRoom({
    face,
    room,
    course: Course,
}: {
    face: Face;
    room: EditorialRoom;
    course: ComponentType<CourseProps>;
}) {
    const { t } = useTranslation(['common', 'rooms']);
    const [workshop, setWorkshop] = useState(false);
    const [focusTitle, setFocusTitle] = useState(false);
    const { unavailableReason } = useProjectHistory(face.id, false);
    const titleRef = useCallback(
        (node: HTMLHeadingElement | null) => {
            if (node && focusTitle) node.focus();
        },
        [focusTitle]
    );
    function switchView(value: boolean) {
        setFocusTitle(true);
        setWorkshop(value);
    }
    if (!workshop)
        return <Course face={face} titleRef={titleRef} onWorkshop={() => switchView(true)} />;
    if (unavailableReason === 'capacity') {
        const managed = FACES.find(item =>
            getWorkspaceSnapshot().workspace.projects.some(p => p.faceId === item.id)
        );
        return (
            <RoomFrame face={face}>
                <RoomStage className="reading-course">
                    <RoomHeader
                        title={t($ => $.workspace.capacityTitle)}
                        titleRef={titleRef}
                        label=""
                    />
                    <div className="course-body">
                        <p>{t($ => $.workspace.capacity, { max: MAX_PROJECTS })}</p>
                        {managed && (
                            <a className="course-link" href={placeHash('fonte', managed.id)}>
                                {t($ => $.workspace.manage, { face: managed.name })}
                            </a>
                        )}
                        <button className="course-link" onClick={() => switchView(false)}>
                            {t($ => $.pageCourse.back, { ns: 'rooms' })}
                        </button>
                    </div>
                </RoomStage>
            </RoomFrame>
        );
    }
    return (
        <EditorialWorkshop
            face={face}
            room={room}
            titleRef={titleRef}
            onCourse={() => switchView(false)}
        />
    );
}

export function CourseFrame({
    face,
    title,
    label,
    intro,
    titleRef,
    chapters,
    children,
    onWorkshop,
    workshopLabel,
}: CourseProps & {
    title: string;
    label: string;
    intro: string;
    chapters: { id: string; title: string }[];
    children: ReactNode;
    workshopLabel: string;
}) {
    const { t, i18n } = useTranslation('rooms');
    return (
        <RoomFrame face={face}>
            <RoomStage className="reading-course">
                <RoomHeader title={title} label={label} titleRef={titleRef} />
                <div className="course-body" lang={i18n.resolvedLanguage}>
                    <p className="course-intro">{intro}</p>
                    <details id="reading-contents" className="course-contents">
                        <summary>{t($ => $.pageCourse.contents)}</summary>
                        <nav aria-label={t($ => $.pageCourse.contents)}>
                            {chapters.map(chapter => (
                                <button
                                    key={chapter.id}
                                    className="course-link"
                                    onClick={() => {
                                        const heading = document.getElementById(chapter.id);
                                        heading?.focus({ preventScroll: true });
                                        heading?.scrollIntoView({ block: 'start' });
                                    }}
                                >
                                    {chapter.title}
                                </button>
                            ))}
                        </nav>
                    </details>
                    {children}
                    <footer className="course-footer">
                        <button className="course-button" onClick={onWorkshop}>
                            {workshopLabel}
                        </button>
                    </footer>
                </div>
            </RoomStage>
        </RoomFrame>
    );
}

export function CourseLesson({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}) {
    const { t } = useTranslation('rooms');
    return (
        <section className="course-lesson" aria-labelledby={id}>
            <h2 id={id} tabIndex={-1}>
                {title}
            </h2>
            {children}
            <button
                className="course-link"
                onClick={() => {
                    const contents = document.getElementById(
                        'reading-contents'
                    ) as HTMLDetailsElement | null;
                    if (contents) {
                        contents.open = true;
                        contents.querySelector('summary')?.focus();
                        contents.scrollIntoView({ block: 'start' });
                    }
                }}
            >
                {t($ => $.pageCourse.returnContents)}
            </button>
        </section>
    );
}
