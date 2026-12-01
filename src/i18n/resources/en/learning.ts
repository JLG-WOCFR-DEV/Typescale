import type { LocaleShape } from '../../catalog-shape';
import { learningFr } from '../fr/learning';
import { evidenceEn } from './evidence';

export const learningEn = {
    evidence: evidenceEn,
    panel: {
        entryObjective: 'In this room:',
        title: 'Course brief',
        summary: '{{group}} · {{level}} · {{minutes}} min · {{completed}}/{{total}}',
        summaryWithoutLevel: '{{group}} · {{minutes}} min · {{completed}}/{{total}}',
        prerequisites: 'Prerequisites',
        noPrerequisite: 'None: this is an entry point.',
        objectives: 'Objectives',
        exercise: 'Exercise',
        deliverable: 'Evidence to keep',
        successCriteria: 'Success criteria',
        sources: 'Course sources',
        progress: 'Course progress: {{completed}} of {{total}} room(s)',
        markComplete: 'Mark this room as completed',
        markIncomplete: 'Remove this room from completed work',
        exportJson: 'Export progress as JSON',
        exportCsv: 'Export progress as CSV',
        reset: 'Reset progress',
        resetConfirm: 'Reset completed work for all {{total}} rooms in this browser?',
        completedStatus: 'completed',
    },
    groups: {
        observe: 'Observe',
        understand: 'Understand',
        compose: 'Compose',
        produce: 'Produce',
        horizon: 'Horizon',
        editorial: 'Lay out',
    },
    levels: {
        foundation: 'Foundation',
        production: 'Production',
        advanced: 'Advanced',
        horizon: 'Horizon',
    },
    rooms: {
        impression: {
            objective1:
                'Distinguish printing process, ink count, overprint and an additional print pass.',
            objective2:
                'Connect separations, halftones, registration and imposition to delivery decisions.',
            exercise:
                'Compare one and two inks, isolate their separations, observe a shifted knockout, then complete the sheet with an additional print pass.',
            deliverable: 'A comparison JSON, observations and declared prepress checks.',
            success1:
                'Inks and passes are identified without confusing RGB with an actual print run.',
            success2: 'The simulation’s limits and checks due with the printer are explicit.',
        },
        maquette: {
            objective1: 'Connect page size, margins and columns to reading area and rhythm.',
            objective2: 'Distinguish binding and outer margins from the baseline grid.',
            exercise:
                'Set the same text in one and two columns. Compare inner and outer margins on a facing spread.',
            deliverable:
                'A JSON proof with settings, text and observations, plus a spread capture.',
            success1: 'Margin and leading choices are justified for this text and page size.',
            success2: 'Preview scale and any substitute font are identified.',
        },
        livre: {
            objective1: 'Observe pagination, folios and running heads across successive pages.',
            objective2: 'Test widow, orphan and section opening constraints.',
            exercise:
                'Aim for an eight-page chapter by adjusting the layout. Compare paragraph protection on and off, then force a section opening.',
            deliverable: 'A JSON pagination proof and an observation about a reading break.',
            success1: 'No text is removed to reach the target page count.',
            success2: 'A right page, a left page and a paragraph ending are checked.',
        },
        edition: {
            objective1:
                'Distinguish first-line indents, spacing, other indents and initials in a paragraph.',
            objective2: 'Understand reading thresholds and the hierarchy of voices in text.',
            exercise:
                'Read the course and its annotated examples. The workshop on notes, captions and tables is an optional supplement.',
            deliverable:
                'No submission is required for the course. The workshop offers an optional JSON export.',
            success1: 'The purposes of indents, spacing and drop caps are distinguished.',
            success2: 'An editorial convention is distinguished from a universal rule.',
        },
        specimen: {
            objective1:
                'Describe a typeface through observable forms rather than a general impression.',
            objective2: 'Compare the stated model with the font file that is actually rendered.',
            exercise:
                'Annotate two specimens of the same sentence and justify three visible differences.',
            deliverable: 'A side-by-side capture with three verifiable observations.',
            success1: 'Every observation names a specific form, metric or use.',
            success2: 'Any substitute is explicitly distinguished from the typeface being studied.',
        },
        ductus: {
            objective1: 'Relate stroke order and direction to the structure of a letter.',
            objective2: 'Distinguish translation contrast from expansion contrast.',
            exercise:
                'Draw the same letter with a broad nib and an even stroke, then compare the counters.',
            deliverable: 'Two overlaid drawings and a short explanation of the resulting contrast.',
            success1: 'Nib angle and stroke order are consistent with the described result.',
            success2: 'The explanation does not reduce the difference to weight alone.',
        },
        histoire: {
            objective1:
                'Place monumental capitals and manuscript lowercase in two distinct lineages.',
            objective2: 'Relate one technical change to one formal change.',
            exercise:
                'Rebuild the proposed timeline, then choose and explain one break using a source.',
            deliverable: 'An annotated timeline with a primary or institutional source.',
            success1: 'Periods are ordered without presenting history as inevitable progress.',
            success2: 'The relationship between tool, support and form is argued.',
        },
        anatomie: {
            objective1: 'Name visible parts, internal spaces and metric lines on a glyph.',
            objective2: 'Recognize that one term can take different forms across families.',
            exercise: 'Identify six terms on three faces, then correct at least one first answer.',
            deliverable: 'An annotated sheet before and after correction.',
            success1: 'Annotations point to the exact area of the glyph.',
            success2: 'A counterexample is explained without inventing a missing part.',
        },
        classification: {
            objective1: 'Use Vox classification as a descriptive tool rather than a natural truth.',
            objective2: 'Support a class with several formal clues.',
            exercise: 'Classify six examples, flag two hybrids and revise one decision.',
            deliverable: 'A classification grid with clues, uncertainty and revision.',
            success1: 'Every choice cites at least two visible characteristics.',
            success2: 'The limits of the scheme are stated for hybrid cases.',
        },
        machine: {
            objective1:
                'Explain the relationship between a composing mechanism and character advance widths.',
            objective2:
                'Distinguish a historical mechanical constraint from a current digital convention.',
            exercise:
                'Compare proportional and monospaced lines in a reading and an alignment task.',
            deliverable: 'An annotated comparison showing the suitable use of each system.',
            success1: 'Advance width is not confused with the black width of the glyph.',
            success2: 'The argument separates readability, alignment and machine heritage.',
        },
        fichier: {
            objective1:
                'Connect outlines, font units and OpenType tables to the information they actually carry.',
            objective2: 'Read an advance and sidebearings without confusing them with UPM.',
            exercise:
                'Inspect i, a and m, then predict and verify their advances and sidebearings.',
            deliverable: 'A head/hmtx table comparing three glyphs.',
            success1: 'UPM, advance, LSB and RSB are correctly distinguished.',
            success2: 'Reported values come from the selected font file.',
        },
        raster: {
            objective1: 'Explain how a vector outline becomes a pixel grid.',
            objective2: 'Compare antialiasing, hinting and optical size without conflating them.',
            exercise:
                'Inspect one glyph at three sizes and record which rasterization decisions change.',
            deliverable: 'Three pixel-scale captures with annotations.',
            success1: 'Observed differences are tied to the grid rather than arbitrary zoom.',
            success2:
                'The possible role of hinting is bounded without attributing browser behavior to the font.',
        },
        espace: {
            objective1: 'Distinguish spacing, kerning pairs, tracking and leading.',
            objective2: 'Judge space through counters and rhythm rather than an isolated number.',
            exercise: 'Set an nnnn/nonon sequence and one difficult pair before changing tracking.',
            deliverable: 'A before/after comparison with the values used.',
            success1: 'Base spacing is handled before pair exceptions.',
            success2: 'The decision is checked in a word and a line, not only between two glyphs.',
        },
        echelle: {
            objective1: 'Connect a size scale to content roles and a real viewport.',
            objective2:
                'Evaluate hierarchy, vertical rhythm and reflow independently of the chosen ratio.',
            exercise:
                'Set the same content for mobile and desktop with no more than five type roles.',
            deliverable: 'Two layouts and a table of roles, sizes and line heights.',
            success1: 'Every role serves an identifiable reading function.',
            success2: 'Content remains readable at 320 px and 200% zoom.',
        },
        appariement: {
            objective1: 'Choose two families for the content, language and intended roles.',
            objective2: 'Create contrast and coherence without relying on classification alone.',
            exercise: 'Make two pairings for one article, defend the stronger one and revise it.',
            deliverable: 'Two A/B versions and a short decision log.',
            success1: 'Hierarchy works before the font names are revealed.',
            success2: 'The selected version is justified through observable, contextual criteria.',
        },
        figma: {
            objective1: 'Build a glyph that complies with the workshop grid and exchange contract.',
            objective2: 'Preserve contour direction, extrema and order during export.',
            exercise: 'Draw n and o, export them, fix one incompatibility and export again.',
            deliverable: 'The exported JSON and a capture of the corrected outlines.',
            success1: 'Contours are closed, oriented and placed within the intended metrics.',
            success2: 'A round trip changes neither glyph identity nor expected coordinates.',
        },
        fonte: {
            objective1: 'Turn outlines into structured, inspectable font sources.',
            objective2: 'Separate editable source, compiled binary and demonstration substitute.',
            exercise:
                'Draw e and E, compose é and É, refine their accents and export both their sources and the Regular OTF.',
            deliverable:
                'The project, the UFO package and the static OTF tested in the Proof room.',
            success1: 'Names, metrics and outlines survive the round trip.',
            success2:
                'The OTF retains the intended advance widths and missing letters are identified on the proof.',
        },
        variable: {
            objective1: 'Prepare two compatible masters for a weight axis.',
            objective2: 'Distinguish a master, a static instance and a variable font.',
            exercise: 'Fix one point incompatibility, then inspect three instances on the axis.',
            deliverable: 'Both masters, the designspace and three interpolation proofs.',
            success1: 'Corresponding contours share the same order and structure.',
            success2:
                'Extremes and the default instance are checked without unintended extrapolation.',
        },
        italique: {
            objective1: 'Treat italic as its own drawing and rhythm rather than a slanted roman.',
            objective2: 'Identify letters whose structure needs to change.',
            exercise:
                'Compare three letters with slanted roman, then draw and export a separate Italic cut from Font.',
            deliverable: 'An Italic OTF and an annotated comparison at reading size.',
            success1: 'The italic version shows identifiable structural decisions.',
            success2:
                'Spacing is reconsidered after drawing rather than carried over automatically.',
        },
        epreuve: {
            objective1: 'Test a font in a representative hierarchy and set of contents.',
            objective2: 'Distinguish a drawing flaw, a coverage gap and a composition problem.',
            exercise:
                'Set a headline, standfirst and body, then log five problems and one revision.',
            deliverable: 'Dated before/after proofs and a defect log.',
            success1: 'Each issue is classified and tied to a glyph, metric or composition rule.',
            success2: 'The second proof makes the stated corrections verifiable.',
        },
        composition: {
            objective1: 'Choose spaces, punctuation and conventions for the language and context.',
            objective2: 'Distinguish a Unicode character, rendered glyph and HTML entity.',
            exercise:
                'Correct a FR/EN page with bad spaces and quotes, then verify copy and paste.',
            deliverable: 'The corrected text, sensitive code points and a rendered capture.',
            success1: 'Selected characters match the convention that was explicitly stated.',
            success2:
                'Copied text retains the expected code points instead of relying on appearance alone.',
        },
        approche: {
            objective1: 'Establish coherent sidebearings from control letters.',
            objective2: 'Separate systematic spacing from kerning exceptions.',
            exercise: 'Set n, o, H and O before compiling. Try AV or To in the kerning exercise.',
            deliverable:
                'A value sheet, a justified pair adjustment and before/after control strings.',
            success1: 'Derived values maintain a coherent rhythm across several combinations.',
            success2: 'No kerning pair hides a general spacing flaw.',
        },
        optique: {
            objective1: 'Compare optical designs at a constant display size.',
            objective2: 'Distinguish an opsz axis, geometric scaling and automatic CSS behavior.',
            exercise: 'Set one text with two opsz values while keeping font size constant.',
            deliverable: 'A constant-size comparison with its CSS and OpenType settings.',
            success1: 'Drawing differences are described without attributing the effect to zoom.',
            success2: 'Automatic and manual modes are identified and reproducible.',
        },
        neural: {
            objective1:
                'Distinguish image generation, outline generation, axis prediction and assisted scripting.',
            objective2:
                'Evaluate provenance, rights and limitations before integrating an AI output.',
            exercise: 'Classify four AI demonstrations by output, data and remaining human work.',
            deliverable: 'A sourced critical sheet for each demonstration.',
            success1: 'No image or predicted instance is presented as a finished family.',
            success2: 'Unknowns in licensing, provenance and validation are explicitly flagged.',
        },
        shaping: {
            objective1:
                'Distinguish a code point, normalized form, grapheme, script run and rendered glyph.',
            objective2:
                'Identify what native segmentation exposes and what still requires a shaping engine.',
            exercise:
                'Compare an NFC/NFD accented letter, a ZWJ emoji sequence and Arabic text, then annotate each change of unit.',
            deliverable:
                'Three text → code point → grapheme → run traces with the rendering limits stated.',
            success1: 'Matching appearance is not treated as proof of identical code points.',
            success2:
                'Run direction is not confused with the complete bidi algorithm or a HarfBuzz result.',
        },
        interface: {
            objective1: 'Connect typographic roles, density and hierarchy to real interface tasks.',
            objective2:
                'Stress reflow, text enlargement, long content, RTL direction and system states.',
            exercise:
                'Compare the same interface at 320 and 1120 px, enlarge text to 200%, then correct the first reading failure you observe.',
            deliverable:
                'An annotated test matrix recording settings, observed failure and correction decision.',
            success1:
                'No information or action disappears at 320 px or when text is enlarged to 200%.',
            success2:
                'The decision distinguishes a typeface, composition, content or component problem.',
        },
    },
} as const satisfies LocaleShape<typeof learningFr>;
