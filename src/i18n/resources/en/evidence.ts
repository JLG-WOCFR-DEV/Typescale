import type { LocaleShape } from '../../catalog-shape';
import type { evidenceFr } from '../fr/evidence';

export const evidenceEn = {
    title: 'Sources and limits',
    intro: 'A source establishes a definition or a fact. It does not certify the file you have loaded or the success of your exercise.',
    consulted: 'Accessed {{date}}',
    limit: 'Keep separate',
    kinds: {
        fact: 'Documented fact',
        convention: 'Terminological convention',
        advice: 'Practical advice',
        fileObservation: 'File observation',
        simulation: 'Teaching simulation',
    },
    reviews: {
        sourced: 'Sources checked · specialist review pending',
        expertReviewed: 'Reviewed by a specialist',
        needsReview: 'Needs verification',
    },
    entries: {
        garamond: {
            title: 'Garamond: one name, several designs',
            statement:
                'The style called Garamond belongs to a lineage of roman types that predates Claude Garamont’s work. The name alone therefore does not identify a single digital design.',
            limit: 'Distinguish the historical model, the chosen revival and the file actually rendered. Assigning a font manually in the workshop does not prove its authenticity.',
        },
        counter: {
            title: 'Open and closed counters',
            statement:
                'In the terminology used here, a counter is white space fully or partly enclosed by a letter: closed in o, open in c.',
            limit: 'Terminology varies between authors. An open counter does not necessarily have a separate inner contour in the file; observe the design before counting contours.',
        },
        cmap: {
            title: 'From character to glyph: the role of cmap',
            statement:
                'The cmap table maps a character code to a default glyph index. Shaping can then substitute and position glyphs according to the font, language and writing system.',
            limit: 'A code point, a glyph name and a glyph index are different identifiers. A cmap entry does not establish a ligature or correct composition of a language.',
        },
    },
} satisfies LocaleShape<typeof evidenceFr>;
