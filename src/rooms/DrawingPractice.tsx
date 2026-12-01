import { useTranslation } from 'react-i18next';
import type { FaceId } from '../data/library';
import { placeHash } from '../data/place';
import './LessonPractice.css';

const topics = ['accents', 'curves', 'metrics', 'figures'] as const;

export function DrawingPractice({ faceId }: { faceId: FaceId }) {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.drawingPractice, { returnObjects: true });
    return (
        <section className="lesson-practice">
            <h2>{copy.title}</h2>
            <div className="mt-4 divide-y divide-(--color-rule) border-y border-(--color-rule)">
                {topics.map(topic => (
                    <details key={topic}>
                        <summary className="min-h-11 cursor-pointer py-3 font-medium">
                            {copy[topic].title}
                        </summary>
                        <ol className="list-decimal space-y-3 pb-3 pl-6">
                            {copy[topic].steps.map(step => (
                                <li key={step}>{step}</li>
                            ))}
                        </ol>
                    </details>
                ))}
            </div>
            <a className="lesson-source mt-4" href={placeHash('approche', faceId)}>
                {copy.spacingLink}
            </a>
        </section>
    );
}
