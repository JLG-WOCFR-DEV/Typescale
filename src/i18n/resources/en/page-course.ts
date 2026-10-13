import type { LocaleShape } from '../../catalog-shape';
import type { pageCourseFr } from '../fr/page-course';
export const pageCourseEn = {
    title: 'Reading a page',
    label: '22 · Layout',
    intro: 'A page can be read before its words. Density, white space and landmarks prepare the eye’s journey. Let us observe the same text in different settings.',
    contents: 'In this chapter',
    returnContents: 'Back to contents',
    back: 'Back to the course',
    optional: 'The course stands on its own. The optional workshop lets you try your own settings.',
    workshop: 'Open the layout workshop',
    paragraph: 'Read the paragraph course',
    book: 'Explore the anatomy of a book',
    source: 'Further reading: Jost Hochuli, Detail in Typography, éditions B42.',
    synthetic:
        'Original texts and teaching specimens. Differences are exaggerated to make their effects visible; these values are not standards.',
    sample: 'In the morning, the library opens onto the garden. Books on a table await their readers. The pages hold quiet traces of earlier visits: a fold, a pencil note, a dried flower. A reader returns to a seat by the window. Light travels slowly across the paper.',
    sampleSecond:
        'Reading means finding one line and then the next. White space supports that movement. It separates words and brings sentences into a continuous rhythm.',
    sampleTitle: 'The time of pages',
    sampleQuote: 'White space can connect as well as separate.',
    sampleNote: '1. An invented observation of a reading room.',
    sampleCaption: 'Figure 1 — A window and its proportions.',
    sections: [
        {
            id: 'page-colour',
            title: 'Typographic colour',
            principle:
                'From a distance, text forms a surface. Its “colour” comes from letter shapes, weight, size and the paper showing through. Two families at the same point size need not have the same density.',
            labels: ['Tight setting', 'More open setting'],
            notes: [
                'Heavier weight and tight leading make lines merge visually.',
                'The same material with more space: lines separate and the page becomes lighter.',
            ],
            nuance: 'A lighter page is not automatically better. Too much space can fragment reading. Seek a density appropriate to the text, medium and viewing distance.',
        },
        {
            id: 'page-rhythm',
            title: 'The line and its rhythm',
            principle:
                'The measure is the length of a composed line. It works with type size and leading: a long line means a longer journey back to its beginning; a short line creates more frequent returns.',
            labels: ['Long measure, tight leading', 'Contained measure, open leading'],
            notes: [
                'The eye passes more words before returning.',
                'The return is shorter, but also more frequent.',
            ],
            nuance: 'There is no magic character count. Language, letter widths, text genre and actual reading size change the balance. Observe whole paragraphs rather than a single sample line.',
        },
        {
            id: 'page-setting',
            title: 'Setting a paragraph',
            principle:
                'Justification aligns both edges by distributing space. A ragged setting keeps word spaces more regular and allows line endings to vary. Both need care.',
            labels: ['Deliberately excessive spaces', 'Ragged right'],
            notes: [
                'Constructed defect: enlarged word spaces and justification without hyphenation. Gaps interrupt continuity.',
                'Line endings vary. Observe the edge’s shape and isolated short lines.',
            ],
            nuance: 'Hyphenation can assist justification, but here it depends on language, dictionaries and browser support. It is deliberately disabled in the defective specimen. In careful typesetting, also check consecutive hyphens and final lines.',
        },
        {
            id: 'page-whitespace',
            title: 'The white space of a page',
            principle:
                'Margins position the text block on the page. In a spread, the inner margin meets the binding; the outer margin accommodates the hand and sometimes notes. White space is part of the structure.',
            labels: ['Text close to the edges', 'Differentiated margins'],
            notes: [
                'Text fills much of the area; opening and handling still need consideration.',
                'The foot and side margins create space around the same text.',
            ],
            nuance: 'Judge margins on a spread at actual size. A binding that opens poorly may hide some of the inner margin. No geometric ratio replaces this material observation.',
        },
        {
            id: 'page-hierarchy',
            title: 'Organising levels of reading',
            principle:
                'Readers should recognise an element’s function before reading it all. Size, weight, position and spacing establish these landmarks together.',
            labels: ['Similar treatment throughout', 'Distinct functions'],
            notes: [
                'Title, quotation, note and caption compete with the body text.',
                'A restrained hierarchy distinguishes title, body, quotation, note and caption.',
            ],
            nuance: 'Too many differences weaken a system. Each distinction should have a purpose and remain consistent across pages. Notes must remain readable even when visually quiet.',
        },
    ],
} satisfies LocaleShape<typeof pageCourseFr>;
