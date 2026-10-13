import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { RoomFrame, RoomHeader, RoomStage } from '../components/RoomFrame';
import type { Face } from '../data/library';
import { placeHash } from '../data/place';
import type { LocaleShape } from '../i18n/catalog-shape';
import type { paragraphCourseFr } from '../i18n/resources/fr/paragraph-course';
import { ParagraphProof } from './ParagraphProof';
import './ParagraphCourse.css';

type Copy = LocaleShape<typeof paragraphCourseFr>;
type Chapter = keyof Copy['sections'];
const CHAPTERS: Chapter[] = ['paragraphs', 'indents', 'initials', 'openings'];

function Lesson({
    id,
    title,
    back,
    onBack,
    children,
}: {
    id: Chapter;
    title: string;
    back: string;
    onBack: () => void;
    children: ReactNode;
}) {
    return (
        <section className="paragraph-lesson" aria-labelledby={`paragraph-${id}`}>
            <h2 id={`paragraph-${id}`} tabIndex={-1}>
                {title}
            </h2>
            {children}
            <button className="paragraph-link" onClick={onBack}>
                {back}
            </button>
        </section>
    );
}

export function ParagraphCourse({
    face,
    titleRef,
    onWorkshop,
}: {
    face: Face;
    titleRef?: Ref<HTMLHeadingElement>;
    onWorkshop: () => void;
}) {
    const { t, i18n } = useTranslation('rooms');
    const copy = t($ => $.paragraphCourse, { returnObjects: true }) as Copy;
    const language = i18n.resolvedLanguage ?? 'fr';
    const { paragraphs, indents, initials, openings } = copy.sections;
    function goToChapter(chapter: Chapter) {
        const heading = document.getElementById(`paragraph-${chapter}`);
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: 'start' });
    }
    function goToContents() {
        const contents = document.getElementById('paragraph-contents');
        if (contents instanceof HTMLDetailsElement) contents.open = true;
        const summary = contents?.querySelector('summary');
        summary?.focus({ preventScroll: true });
        summary?.scrollIntoView({ block: 'start' });
    }
    const lessonActions = { back: copy.backToContents, onBack: goToContents };
    const proofProps = { face, language };
    const passage = (
        <>
            <p>{copy.sample.first}</p>
            <p>{copy.sample.second}</p>
        </>
    );
    return (
        <RoomFrame face={face}>
            <RoomStage className="paragraph-course">
                <RoomHeader title={copy.title} label={copy.label} titleRef={titleRef} />
                <div className="paragraph-body" lang={language}>
                    <p className="paragraph-intro">{copy.intro}</p>
                    <details id="paragraph-contents" className="paragraph-contents">
                        <summary>{copy.contents}</summary>
                        <nav aria-label={copy.contents}>
                            {CHAPTERS.map(chapter => (
                                <button
                                    key={chapter}
                                    className="paragraph-link"
                                    onClick={() => goToChapter(chapter)}
                                >
                                    {copy.sections[chapter].title}
                                </button>
                            ))}
                        </nav>
                    </details>
                    <Lesson id="paragraphs" title={paragraphs.title} {...lessonActions}>
                        <p>{paragraphs.principle}</p>
                        <div className="paragraph-pair">
                            <ParagraphProof
                                {...proofProps}
                                title={paragraphs.indent}
                                note={paragraphs.indentNote}
                                kind="indent"
                            >
                                {passage}
                            </ParagraphProof>
                            <ParagraphProof
                                {...proofProps}
                                title={paragraphs.gap}
                                note={paragraphs.gapNote}
                                kind="gap"
                            >
                                {passage}
                            </ParagraphProof>
                        </div>
                        <p>{paragraphs.definition}</p>
                        <p>{paragraphs.caution}</p>
                        <p>{paragraphs.craft}</p>
                    </Lesson>
                    <Lesson id="indents" title={indents.title} {...lessonActions}>
                        <p>{indents.definition}</p>
                        <div className="paragraph-pair">
                            <ParagraphProof
                                {...proofProps}
                                title={indents.block}
                                note={indents.blockNote}
                                kind="block"
                            >
                                <blockquote>
                                    <p>{indents.blockText}</p>
                                </blockquote>
                            </ParagraphProof>
                            <ParagraphProof
                                {...proofProps}
                                title={indents.hanging}
                                note={indents.hangingNote}
                                kind="hanging"
                            >
                                <p>{indents.entry}</p>
                            </ParagraphProof>
                        </div>
                        <p>{indents.caution}</p>
                    </Lesson>
                    <Lesson id="initials" title={initials.title} {...lessonActions}>
                        <p>{initials.definition}</p>
                        <div className="paragraph-pair">
                            <ParagraphProof
                                {...proofProps}
                                title={initials.drop}
                                note={initials.dropNote}
                                kind="drop"
                            >
                                <p>{copy.sample.first}</p>
                                <p>{copy.sample.second}</p>
                            </ParagraphProof>
                            <ParagraphProof
                                {...proofProps}
                                title={initials.raised}
                                note={initials.raisedNote}
                                kind="raised"
                            >
                                <p>{copy.sample.first}</p>
                                <p>{copy.sample.second}</p>
                            </ParagraphProof>
                        </div>
                        <p>{initials.caution}</p>
                        <p>{initials.limits}</p>
                    </Lesson>
                    <Lesson id="openings" title={openings.title} {...lessonActions}>
                        <p>{openings.definition}</p>
                        <ParagraphProof
                            {...proofProps}
                            title={openings.example}
                            note={openings.note}
                            kind="opening"
                        >
                            <h3>{openings.chapter}</h3>
                            {passage}
                            <h4>{openings.subheading}</h4>
                            {passage}
                        </ParagraphProof>
                        <p>{openings.caution}</p>
                        <p>{openings.synthesis}</p>
                    </Lesson>
                    <footer className="paragraph-footer">
                        <p>{copy.scope}</p>
                        <p>{copy.synthetic}</p>
                        <h2>{copy.sources}</h2>
                        <ul>
                            <li>
                                <a href="https://practicaltypography.com/first-line-indents.html">
                                    {copy.sourceIndent}
                                </a>
                            </li>
                            <li>
                                <a href="https://practicaltypography.com/space-between-paragraphs.html">
                                    {copy.sourceGap}
                                </a>
                            </li>
                            <li>
                                <a href="https://www.chicagomanualofstyle.org/qanda/data/faq/topics/ManuscriptPreparation/faq0223.html">
                                    {copy.sourceOpening}
                                </a>
                            </li>
                            <li>
                                <a href="https://www.w3.org/TR/css-inline-3/#initial-letter">
                                    {copy.sourceInitial}
                                </a>
                            </li>
                        </ul>
                        <p>{copy.optional}</p>
                        <div className="paragraph-next">
                            <a className="paragraph-link" href={placeHash('maquette', face.id)}>
                                {copy.layout}
                            </a>
                            <a className="paragraph-link" href={placeHash('livre', face.id)}>
                                {copy.book}
                            </a>
                            <button className="paragraph-link" onClick={onWorkshop}>
                                {copy.workshop}
                            </button>
                        </div>
                    </footer>
                </div>
            </RoomStage>
        </RoomFrame>
    );
}
