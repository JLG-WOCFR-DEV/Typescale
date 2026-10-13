import type { LocaleShape } from '../../catalog-shape';
import type { printmakingFr } from '../fr/printmaking';
import { pantoneEn } from './pantone';
export const printmakingEn = {
    pantone: pantoneEn,
    title: 'From page to inks',
    label: '25 · Printing',
    intro: 'Compare an initial print with an additional print pass. Isolate inks, then shift registration to see what overlaps.',
    sample: 'Read',
    defaultReprint: 'October edition · fictional example',
    canvas: 'Schematic ink proof',
    limits: 'Geometric simulation on an RGB screen, without an ICC profile, dot gain or paper absorption. Colours and halftones do not predict a print run. Schematic area: 148 × 110 mm, displayed at a reduced scale.',
    modes: {
        mono: 'Black and white',
        spot: 'Two spot inks',
        cmyk: 'CMYK process colour',
        rich: 'Compare a rich black',
    },
    mode: 'Inks of the initial print',
    modeNotes: {
        mono: 'One black ink: greys are tints of that ink. White is the paper here, rather than white ink.',
        spot: 'Two example inks, blue and red, with no commercial reference. Isolate blue: knockout removes ink under the title; overprint preserves it.',
        cmyk: 'Cyan, magenta, yellow and black have distinct separations. This fictional design lets you inspect them individually; their RGB equivalents are indicative.',
        rich: 'Fictional title C50 M30 Y30 K100, compared with text in black only. This mixture demonstrates four separations; it is not a recipe. Small text, total ink, press and paper require agreement with the printer. Rich black is different from registration black.',
    },
    view: 'Displayed separation',
    all: 'All inks',
    inks: {
        k: 'Black',
        blue: 'Blue spot ink',
        red: 'Red spot ink',
        c: 'Cyan',
        m: 'Magenta',
        y: 'Yellow',
        reprint: 'Black of the additional pass',
    },
    overprint: 'Preserve inks beneath the title (overprint)',
    knockout:
        'Knockout: the initial print reserves the title in the background. A shift reveals the paper.',
    overlap: 'Overprint: the background remains beneath the title. Inks combine in the preview.',
    shift: 'Simulated registration error',
    shiftUnit: 'mm in the diagram',
    shiftNote:
        'The background and initial black ink remain fixed; other inks and the additional pass shift. The error is exaggerated for observation. With black only, title and background share a separation.',
    pass: 'Displayed print pass',
    passes: {
        combined: 'Combined result',
        base: 'Initial print only',
        reprint: 'Additional pass only',
    },
    reprintTitle: 'Print onto a printed sheet',
    reprintCopy:
        'An additional print pass adds an impression to an already printed sheet. Here, black text is added in a white reserve. It can complete a print run; it is distinct from an object’s overprint setting.',
    reprintText: 'Text added in the second pass',
    reprintEmpty: 'No additional text: the second pass is empty.',
    tone: 'Background tint',
    pitch: 'Enlarged halftone pitch',
    pitchUnit: 'diagram units',
    halftoneTitle: 'From grey to dots',
    halftoneCopy:
        'At a constant pitch, dot size varies with tint. At 100%, dots meet their neighbours and fill the cell. This enlarged AM halftone specifies neither press screen ruling nor image resolution; FM halftones work differently.',
    tint: 'Continuous screen tint',
    dots: 'Enlarged AM halftone',
    exercise: 'Your comparison',
    task: 'Compare black only and two spot inks. Isolate the background, switch from overprint to knockout, then add a 1 mm error. Show the two print passes separately. Record what changes and one limitation of the simulation.',
    observations: 'My printing observations',
    count: '{{count}} / {{max}} characters',
    error: 'This change could not be retained. The previous value remains available; respect the limits or export your project.',
    export: 'Export JSON',
    exported: 'The comparison has been prepared for download.',
    exportHint:
        'Settings, observations, editorial text and declared checks. This JSON contains no printable separations or PDF/X.',
    editionLink: 'Return to Editing with this family',
    processTitle: 'Choose a printing process',
    processIntro:
        'Ink count is a separate decision from the printing process. Discuss the same project with different workshops; run length, stock and appearance guide the choice.',
    processes: {
        letterpress: {
            title: 'Letterpress',
            text: 'A raised printing form carries ink and prints directly onto the stock. Check the type design, fine strokes and paper on a proof. Deep impression is not a requirement for quality.',
        },
        offset: {
            title: 'Offset',
            text: 'The plate image transfers to the stock through a blanket. Process colours and spot inks require their separations. Registration aligns these impressions.',
        },
        digital: {
            title: 'Digital printing',
            text: 'The file drives output, for example toner or inkjet, without an offset plate. Personalisation and additional print passes are possible uses; paper compatibility and appearance still need proofing.',
        },
        screen: {
            title: 'Screen printing',
            text: 'A squeegee pushes ink through the open areas of a screen. A colour and its screen form a stage of the job; opacity, mesh and stock affect detail.',
        },
        riso: {
            title: 'Risograph',
            text: 'The duplicator makes a perforated master mounted on a drum, then pushes ink through it. Inks and passes are prepared separately. Some machines print two colours in one pass: two inks do not always mean two passes.',
        },
    },
    foldTitle: 'From reading order to imposition',
    foldCopy:
        'Example of a left-bound saddle-stitched booklet, with nested sheets folded once. A double-sided sheet carries four pages. The table shows pairs, not your printer’s turnover direction or creep compensation.',
    sheets: 'Sheets in the booklet',
    sheet: 'Sheet',
    front: 'Front',
    back: 'Back',
    foldNote:
        'Book spreads are in reading order. Do not deliver an imposition without the printer’s agreement; format, folding, binding and turnover determine the actual arrangement.',
    prepressTitle: 'Before delivery to the printer',
    declared:
        'These ticks record your declared checks. The app does not inspect a PDF or grant approval to print.',
    checks: {
        paper: 'Finished format, stock, bleed and crop marks agreed',
        inks: 'Inks, blacks, profiles and ink coverage checked in separations',
        overprint: 'Overprints and knockouts inspected, especially white objects',
        fonts: 'Fonts, rights, embedding and content checked in the delivered file',
        fold: 'Page order, folding and binding confirmed with the printer',
        proof: 'Proof read and print approval addressed with the people involved',
    },
    checked: '{{count}} / {{total}} declared checks',
    sourcesTitle: 'References and limitations',
    sourcesCopy:
        'Technical sources consulted on 2 October 2026. Diagrams and exercises belong to this workshop; they do not replace the provider’s specifications.',
} as const satisfies LocaleShape<typeof printmakingFr>;
