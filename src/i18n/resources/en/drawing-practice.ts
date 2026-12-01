import type { LocaleShape } from '../../catalog-shape';
import type { drawingPracticeFr } from '../fr/drawing-practice';

export const drawingPracticeEn = {
    title: 'Draw a character set',
    accents: {
        title: 'Build accented letters',
        steps: [
            'Draw e and E. In the Accents group, select é and É and choose “Compose with e” or “Compose with E”. The added outline is a starting point. The letter keeps its base advance.',
            'Move the mark as a whole. Centre it over the ink, then adjust the gap above the letter. Give acutes, graves, circumflexes and diaereses a related weight. Check the highest point of É.',
            'For ï and î, start from dotless ı or remove the dot before adding the mark. For ç, draw the cedilla beneath the c and inspect its join and clearance below the baseline.',
            'Proof “Été, Noël, façade, naïf, où”. Compare é (U+00E9) with e followed by a combining acute (U+0301). The first can be exported here. Combining marks need anchors and the OpenType mark feature in a font editor.',
        ],
    },
    curves: {
        title: 'Refine contours and make optical corrections',
        steps: [
            'On o, place points at the four extrema, where the outline is highest, lowest, furthest left and furthest right. Align both handles of each smooth point along one tangent. Inspect the curvature and shorten a handle if the curve goes flat.',
            'Turn on Fill. Close the contours. If the centre of o is filled, select the counter and reverse its direction. Remove stacked points and keep corresponding points in the same order in Bold.',
            'Compare HHOO and nnoo at reading size. Let rounds extend slightly beyond the alignment lines. Make horizontals and the shoulder join of n thinner if they look too heavy.',
        ],
    },
    metrics: {
        title: 'Choose proportions and vertical metrics',
        steps: [
            'Start with a grid of 1,000 units per em. Try x-height 500, cap height 700, top 800 and bottom −200 as provisional values. Compare two x-heights in “minimum” at the same type size.',
            'Find the highest and lowest outlines in É and g at both weights. Separate design heights from line metrics. With 800, −200 and a line gap of 200, the baseline distance is 1,200 units.',
            'The Atelier uses the reference font’s metrics. Enter your own values in the UFO font info using a font editor. If you change the UPM of existing outlines, scale their coordinates and advances as well. Proof several lines to check spacing and clipping.',
        ],
    },
    figures: {
        title: 'Draw figures and punctuation',
        steps: [
            'Draw 0, 1 and 8 in the Figures group. Inspect the two counters of 8 and distinguish 0 from O. For a table, give all figures the same advance and balance the space around 1. For running text, try widths that suit each drawing.',
            'Use the full stop as a weight reference for : and !. Draw the comma below the baseline. Proof “10.80” and “18.01” in a column and “Where are you?” in a sentence. Check the marks at a small size.',
        ],
    },
    spacingLink: 'Set sidebearings and practise kerning in room 17',
    kerning: {
        title: 'Adjust a kerning pair',
        intro: 'Balance sidebearings in “HHHH” and “nonon” first. With this reference font, examine the gap in AV or To and move the second letter.',
        pair: 'Pair to adjust',
        adjust: 'Pair adjustment, in thousandths of an em',
        original: 'Sidebearings only',
        adjusted: 'Adjusted pair',
        reset: 'Reset adjustment to zero',
        feedback:
            'Compare the pair with the rest of the word. Back off if the white space is cramped or the letters touch. Check the value in small text.',
        output: 'Record the pair and value to enter in a font editor. The setting stays in this exercise. Atelier exports do not write it into GPOS.',
    },
    bold: {
        title: 'Draw a Bold for reading',
        copy: 'Compare “nonon” at 400 and 700. Thicken the stems, clear the join in n and keep the counter of o open. Widen a glyph a little if its counter closes and adjust its sidebearings. Check 550 too, where a join can distort even with compatible points.',
    },
    italic: {
        title: 'Produce an Italic cut',
        copy: 'Compare a, f and n with slanted roman. Open a separate Font project with the same family name as your roman. Draw the entry stroke of n and the exit stroke of f, then space them in words. In Compile, export the cut as Italic with the measured angle in degrees to the right. Import the OTF into Proof and check it at reading size.',
        angle: 'Rightward slant (°)',
        export: 'Export Italic as OTF',
        options: 'Export a project drawn in italic',
        error: 'The Italic cut could not be exported.',
    },
} as const satisfies LocaleShape<typeof drawingPracticeFr>;
