import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { placeHash } from '../data/place';
import type { BookCopy } from '../lib/book-pages';
import { CourseFrame, CourseLesson, type CourseProps } from './CourseFrame';
import { BookViewer } from './BookViewer';
import './BookCourse.css';
export function BookCourse(props: CourseProps) {
    const { t, i18n } = useTranslation('rooms');
    const copy = useMemo(() => t($ => $.bookCourse, { returnObjects: true }) as BookCopy, [t]);
    return (
        <CourseFrame
            {...props}
            title={copy.title}
            label={copy.label}
            intro={copy.intro}
            chapters={copy.chapters}
            workshopLabel={copy.workshop}
        >
            <BookViewer face={props.face} copy={copy} language={i18n.resolvedLanguage ?? 'fr'} />
            {copy.chapters.map((chapter, i) => (
                <CourseLesson key={chapter.id} id={chapter.id} title={chapter.title}>
                    <p>{chapter.body}</p>
                    <p>{chapter.nuance}</p>
                    {i === 0 && (
                        <>
                            <h3>{copy.jaspageTitle}</h3>
                            <p>{copy.jaspage}</p>
                            <p>{copy.jaspageNote}</p>
                            <p className="course-source">
                                <a href="https://community.fairyloot.com/when-the-moon-hatched-by-sarah-a-parker-2/">
                                    When the Moon Hatched · FairyLoot, 2024
                                </a>
                                {' · '}
                                <a href="https://community.fairyloot.com/phantasma-enchantra-by-kaylie-smith/">
                                    Phantasma &amp; Enchantra · FairyLoot, 2025
                                </a>
                            </p>
                            <p className="course-source">
                                <a href="https://kitcat.bnf.fr/manuel-format/manuel-de-catalogage-des-manuscrits-medievaux">
                                    {copy.finishSource}
                                </a>
                            </p>
                        </>
                    )}
                    <p className="course-source">
                        <a
                            href={
                                i < 2
                                    ? 'https://classes.bnf.fr/pdf/reliure.pdf'
                                    : 'https://www.editions-allia.com/fr/livre/299/livre-et-typographie'
                            }
                        >
                            {i < 2 ? copy.bnf : copy.tschichold}
                        </a>
                    </p>
                </CourseLesson>
            ))}
            <a className="course-link" href={placeHash('maquette', props.face.id)}>
                {copy.pageCourse}
            </a>
            <a className="course-link" href={placeHash('edition', props.face.id)}>
                {copy.paragraphCourse}
            </a>
        </CourseFrame>
    );
}
