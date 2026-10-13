import type { LocaleShape } from '../../catalog-shape';
import { anatomyComparisonsFr } from '../fr/anatomy-comparisons';

export const anatomyComparisonsEn = {
    title: 'Compare the drawings',
    corpus: '{{studies}} studies · {{families}} families',
    introduction:
        'The same sign, two real outlines. Choose a study, observe first, then name one difference and explain a possible effect.',
    studyLabel: 'Comparison study',
    scaleLabel: 'Scale',
    recommendedScale: 'Recommended for this study',
    italic: 'Italic',
    bundledItalicFile: 'Bundled OFL file · regular italic',
    scales: {
        equalCapHeight: 'Equal cap height',
        equalEm: 'Same body size · equal em',
        equalXHeight: 'Equal x-height',
    },
    heightFallback:
        'The requested height is unavailable in one file: the comparison is shown at the same body size.',
    outlineLabel: '{{characters}} · {{family}} · file outline',
    bundledFile: 'Bundled OFL file · regular roman',
    localFile:
        'Local file shown. The prompt describes the bundled OFL file and does not validate this replacement.',
    loading: 'Reading both files…',
    fileError: 'This font file could not be read.',
    missingGlyph: 'The {{family}} file does not contain every sign in “{{characters}}”.',
    sources: 'Vocabulary and measurements',
    observation: 'Look for',
    studies: {
        terminalRound: {
            label: 'ar · rounded terminals',
            prompt: 'Compare the upper end of a and the exit of r: follow their rounding, taper and join. One family can use several terminal shapes.',
        },
        terminalCut: {
            label: 'ar · terminal cuts',
            prompt: 'Compare the stroke endings in Source Serif 4 and Inter. Distinguish a straight cut, a rounded end and a serif.',
        },
        shoulders: {
            label: 'nm · shoulders and joins',
            prompt: 'Follow the shoulder of n, then both shoulders of m. Compare their tops and the height at which they join the next stem.',
        },
        shouldersGeometric: {
            label: 'nm · curves and rhythm',
            prompt: 'Compare the transition from stem to shoulder. Observe how the curve repeats in m and how width and contrast vary.',
        },
        barPosition: {
            label: 'AH · crossbar height',
            prompt: 'At equal cap height, compare the crossbars of A and H. Observe their thickness and the shapes of the spaces above and below.',
        },
        contrast: {
            label: 'o · contrast and axis',
            prompt: 'Locate the thinnest and thickest parts of o. Compare their orientation around the oval without confusing contrast, weight and width.',
        },
        proportions: {
            label: 'Hxh · size and proportions',
            prompt: 'At the same body size, compare the heights of H, x and h. Switch to equal x-height to observe how this normalization changes the capitals and ascenders.',
        },
        capitalQOld: {
            label: 'Q · tail entry and exit',
            prompt: 'Compare where the tail leaves the oval, its curvature and its length below the baseline. Distinguish the tail from the bowl of Q.',
        },
        lowercaseGSerif: {
            label: 'g · closed or open loop',
            prompt: 'Both g forms have two storeys. Follow the lower loop: it is closed in EB Garamond and open in Libre Baskerville. Also compare the link and ear.',
        },
        romanItalicA: {
            label: 'a · roman and italic',
            prompt: 'Within this family, the roman a has two storeys and the italic a has one. Follow the bowl and entry stroke: the italic is a different drawing, not a slanted roman.',
        },
        serifJoin: {
            label: 'I · join and contrast',
            prompt: 'Compare the transition between stem and serifs. Also locate the thinnest strokes in each drawing.',
        },
        serifMass: {
            label: 'I · fine or massive serif',
            prompt: 'Compare serif thickness with stem thickness, then look for the presence or absence of a curved bracket.',
        },
        serifAbsence: {
            label: 'I · serif or terminal',
            prompt: 'Describe how the stem ends in each drawing. Go beyond the word “serif”: observe width and proportions.',
        },
        lowercaseA: {
            label: 'a · structure and terminal',
            prompt: 'Both a forms have two storeys here. Compare the bowl, upper stroke and exit terminal. Jost differs from Futura: its single-storey alternate a is absent from the bundled file.',
        },
        lowercaseG: {
            label: 'g · bowls, link, ear',
            prompt: 'Count the enclosed parts that are actually present. If a link or ear appears, describe its direction without assuming it exists in every cut.',
        },
        capitalQ: {
            label: 'Q · tail and counter',
            prompt: 'Follow the tail from the counter to its exit. Then compare contrast and the width of the oval.',
        },
        capitalR: {
            label: 'R · leg and shoulder',
            prompt: 'Find where the leg leaves the bowl, its angle and its ending. Also compare the opening beneath the shoulder.',
        },
        apertureE: {
            label: 'e · eye and aperture',
            prompt: 'At equal x-height, compare the eye, the crossbar and the space connecting the counter to the outside.',
        },
        apertureC: {
            label: 'c · aperture and terminals',
            prompt: 'Compare the opening between terminals, their angle and the distribution of internal white space.',
        },
        digitOne: {
            label: '1 · recognition and advance',
            prompt: 'Look for flag, base and advance width. Courier Prime’s fixed advance appears in the available space as well as the outline.',
        },
        capitalILowercaseL: {
            label: 'I / l · distinguish signs',
            prompt: 'Compare capital I and lowercase l in each file: do serifs, length, width and advance provide enough clues?',
        },
        zeroCapitalO: {
            label: '0 / O · digit and capital',
            prompt: 'Compare width, roundness and contrast in zero and O. Do not infer a universal distinction; describe the cues visible here.',
        },
    },
} as const satisfies LocaleShape<typeof anatomyComparisonsFr>;
