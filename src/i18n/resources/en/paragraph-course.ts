import type { LocaleShape } from '../../catalog-shape';
import type { paragraphCourseFr } from '../fr/paragraph-course';

export const paragraphCourseEn = {
    title: 'Building a paragraph',
    label: '24 · Editing',
    intro: 'A paragraph organises a thought before it organises a page. Its beginnings, spaces and indents give the reader landmarks.',
    contents: 'In this chapter',
    backToContents: 'Back to contents',
    open: 'Read the paragraph course',
    back: 'Back to the course',
    workshop: 'Open the editing workshop',
    optional:
        'To see these decisions at page scale, continue in Layout and Book. The editing workshop also compares notes, captions and tables.',
    layout: 'See Layout',
    book: 'See Book',
    synthetic:
        'Fictional texts and references written for these examples. The active family sets the specimens; IBM Plex sets the explanations.',
    scope: 'These examples cover horizontal Latin typesetting from left to right. Conventions vary across scripts, genres and publishers.',
    sections: {
        paragraphs: {
            title: 'From meaning to form',
            definition:
                'A paragraph develops a unit of meaning. Automatic line wrapping depends on the available width; it does not create a new paragraph. A forced line break continues the same paragraph, while a new paragraph begins a new unit.',
            principle:
                'Two common signals mark the transition: a first-line indent or space between paragraphs. The same text below shows their effect on rhythm.',
            indent: 'First-line indent',
            gap: 'Space between paragraphs',
            indentNote:
                'The second paragraph starts with a 1.5 em indent, with no extra space between paragraphs. Here, 1 em equals the type size.',
            gapNote:
                'The starts stay aligned; a 0.75 em gap separates the units. This differs from leading, which controls lines within a paragraph.',
            caution:
                'These values illustrate two choices, not standards. An indent should be noticeable without isolating the first line. Combining a large indent with a large gap marks the same break twice; reserve that combination for an intentional editorial effect.',
            craft: 'In a layout application, use the paragraph style: first-line indent and space before or after. Typed spaces or empty paragraphs make the composition fragile.',
        },
        indents: {
            title: 'Indents and alignment',
            definition:
                'A block indent moves every line: it can set a long quotation apart. A hanging, or negative, indent puts the first line ahead of the following lines. It helps distinguish an entry from its continuation in a bibliography or list.',
            block: 'Block indent',
            hanging: 'Hanging indent',
            blockText:
                'A quoted passage takes a distinct place on the page. All its lines share the same indent; the reader perceives a change of voice.',
            entry: 'Morel, Camille. Paths through the Page. River Editions, 2026. A fictional reference intended to show the alignment of the following lines.',
            blockNote:
                'The whole block moves in by 1.5 em. The indent changes its position, not just its first line.',
            hangingNote:
                'The first line stays at the edge; the following lines move in by 1.5 em. In a list, the bullet or number sits ahead of the text in this space.',
            caution:
                'The space must leave enough width for reading, especially in a narrow column. The indent depends on the content and measure; a quotation can also be distinguished through type size or spacing.',
        },
        initials: {
            title: 'Drop caps and raised initials',
            definition:
                'A drop cap is an enlarged initial that descends through several lines, with text wrapping around it. A raised initial grows above the line while staying on its baseline. Both mark an opening, but occupy space differently.',
            drop: 'Drop cap',
            raised: 'Raised initial',
            dropNote:
                'This drop cap targets three lines. The cap height and final baseline are alignment references; an A and an L do not require the same optical space.',
            raisedNote:
                'The initial shares the text’s baseline. It increases the opening’s height without reserving space on the following lines.',
            caution:
                'A drop cap is not needed for every paragraph. Reserve it for a recognisable opening. With an opening quotation mark, decide whether punctuation precedes the initial or belongs to the drop cap; then check the wrap and the continuity of the word.',
            limits: 'Exact alignment depends on font metrics and the typesetting engine. If the browser does not support three-line alignment, this example uses an approximate floated initial. A proof is still needed for printing.',
        },
        openings: {
            title: 'Opening a chapter',
            definition:
                'The heading, the space after it and the first paragraph form a threshold. In many Latin book traditions, that first paragraph starts without an indent: the heading already signals its beginning. Subsequent paragraphs resume the chosen indent.',
            example: 'Opening and resuming the rhythm',
            chapter: 'The chapter threshold',
            subheading: 'A change of section',
            note: 'After each heading, the text starts at the edge. The indent returns in the second paragraph; the larger gap belongs to the section change.',
            caution:
                'This is a convention, not an obligation. A house style may choose another system. A page change alone does not turn a paragraph into a section opening; keep the text’s logic.',
            synthesis:
                'Type size, leading and measure govern reading within a paragraph. Indents and spacing govern relationships between paragraphs. Headings and initials govern openings. Choose a readable system, then keep it consistent.',
        },
    },
    sample: {
        first: 'The page opens onto a quiet courtyard. A table holds books left by visitors; each reader finds the passage they wanted to keep.',
        second: 'In the morning, light moves across the paper. The reader picks up the thread, recognises a new idea and follows the sentence without losing their way.',
    },
    sources: 'Sources and further reading',
    sourceIndent: 'Matthew Butterick — First-line indents',
    sourceGap: 'Matthew Butterick — Space between paragraphs',
    sourceOpening: 'Chicago — First paragraph after a heading',
    sourceInitial: 'W3C — Initial letters, draft specification',
} satisfies LocaleShape<typeof paragraphCourseFr>;
