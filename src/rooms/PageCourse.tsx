import { useTranslation } from 'react-i18next';
import { placeHash } from '../data/place';
import type { LocaleShape } from '../i18n/catalog-shape';
import type { pageCourseFr } from '../i18n/resources/fr/page-course';
import { CourseFrame, CourseLesson, type CourseProps } from './CourseFrame';
import './PageCourse.css';

export function PageCourse(props: CourseProps) {
    const { t, i18n } = useTranslation('rooms');
    const copy = t($ => $.pageCourse, { returnObjects: true }) as LocaleShape<typeof pageCourseFr>;
    return (
        <CourseFrame
            {...props}
            title={copy.title}
            label={copy.label}
            intro={copy.intro}
            chapters={copy.sections}
            workshopLabel={copy.workshop}
        >
            {copy.sections.map(section => (
                <CourseLesson key={section.id} id={section.id} title={section.title}>
                    <p>{section.principle}</p>
                    <div className="page-comparisons">
                        {section.labels.map((label, index) => (
                            <figure key={label}>
                                <figcaption>{label}</figcaption>
                                <div
                                    className={
                                        'page-specimen ' + section.id + ' page-variant-' + index
                                    }
                                    lang={i18n.resolvedLanguage}
                                    style={{ fontFamily: props.face.cssFamily }}
                                >
                                    {section.id === 'page-hierarchy' && <h3>{copy.sampleTitle}</h3>}
                                    <p>{copy.sample}</p>
                                    <p>{copy.sampleSecond}</p>
                                    {section.id === 'page-hierarchy' && (
                                        <>
                                            <blockquote>{copy.sampleQuote}</blockquote>
                                            <p className="page-note">{copy.sampleNote}</p>
                                            <p className="page-caption">{copy.sampleCaption}</p>
                                        </>
                                    )}
                                </div>
                                <p className="page-annotation">{section.notes[index]}</p>
                            </figure>
                        ))}
                    </div>
                    <p>{section.nuance}</p>
                </CourseLesson>
            ))}
            <p className="course-source">
                <a href="https://editions-b42.com/produit/le-detail-en-typographie/">
                    {copy.source}
                </a>
            </p>
            <p className="course-source">{copy.synthetic}</p>
            <a className="course-link" href={placeHash('edition', props.face.id)}>
                {copy.paragraph}
            </a>
            <a className="course-link" href={placeHash('livre', props.face.id)}>
                {copy.book}
            </a>
        </CourseFrame>
    );
}
