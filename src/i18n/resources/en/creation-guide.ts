import type { LocaleShape } from '../../catalog-shape';
import type { creationGuideFr } from '../fr/creation-guide';

export const creationGuideEn = {
    open: 'Create your first typeface',
    eyebrow: 'Creation guide · 8 milestones',
    title: 'From intent to a testable file',
    introduction:
        'This path organizes the work without claiming to validate a font. You declare each milestone yourself, and it stays connected to the project observations.',
    close: 'Close guide',
    modeLabel: 'Working mode',
    modes: {
        discovery: {
            label: 'Discovery',
            description: 'A short first pass to understand the chain and keep useful trials.',
        },
        editorial: {
            label: 'Editorial project',
            description: 'A documented pass guided by a use, a corpus and stated criteria.',
        },
    },
    stageNavigation: 'Project milestones',
    step: 'Milestone {{current}} of {{total}}',
    doneShort: 'declared done',
    openRoom: 'Open the {{room}} room',
    explanation: 'Why this milestone',
    action: 'Suggested action',
    expected: 'Expected result',
    commonError: 'Common error',
    checkpoint: 'Checkpoint',
    artifact: 'Record to keep',
    observationLabel: 'Observation for this milestone',
    observationPlaceholder: 'Record a decision, doubt or visible result…',
    completionLabel: 'I declare this milestone complete',
    completionNote:
        'This checkbox stores your progress. It checks neither outlines, tables nor font installation.',
    previous: 'Previous milestone',
    next: 'Next milestone',
    export: 'Export guide JSON',
    exportNote:
        'The JSON contains settings, declarations and your observations. It contains no font file.',
    sources: 'Primary documentation',
    sourcesNote:
        'The links describe external formats or tools. The workshop prompts below are original advice; they do not simulate any operation in those tools.',
    stages: {
        brief: {
            title: 'Write the brief',
            explanation:
                'A design can be assessed when its use, tone and constraints are named before detailed corrections begin.',
            action: {
                discovery:
                    'Choose one use and three character words. Add one constraint you will not negotiate.',
                editorial:
                    'Describe medium, readers, languages, sizes, reading duration and production conditions.',
            },
            expected: {
                discovery: 'One intent sentence and three observable criteria.',
                editorial: 'A dated brief with priority uses and criteria for trade-offs.',
            },
            commonError: 'Stacking adjectives without connecting each one to a reading situation.',
            checkpoint: 'Another person can explain what the font is meant to do.',
            artifact: {
                discovery: 'A short note in the project.',
                editorial: 'The brief and a corpus representative of real content.',
            },
        },
        charset: {
            title: 'Define the character set',
            explanation:
                'The scope of languages, signs and figures affects drawing, components and production time.',
            action: {
                discovery:
                    'List the basic letters, figures and punctuation needed for your test phrase.',
                editorial:
                    'Inventory the real corpus and mark required accents, currencies, symbols and variants.',
            },
            expected: {
                discovery: 'A small but explicit core.',
                editorial: 'A list traceable by language and use.',
            },
            commonError: 'Promising language support from only a few accented letters.',
            checkpoint: 'Every requested character comes from an identified need.',
            artifact: {
                discovery: 'The core list and deferred additions.',
                editorial: 'The inventory with priorities and missing characters.',
            },
        },
        proportions: {
            title: 'Set proportions',
            explanation:
                'X-height, capitals, ascenders, descenders and width give glyphs a shared system.',
            action: {
                discovery:
                    'Measure the heights in Anatomy, then try the metric grid in the Font exercise.',
                editorial:
                    'Set provisional relationships, then test them at the sizes and measures in the brief.',
            },
            expected: {
                discovery: 'A coherent direction that can still change.',
                editorial: 'Documented proportions and their effects on density and rhythm.',
            },
            commonError: 'Assuming one chosen metric looks identical at every size.',
            checkpoint:
                'The relationships remain legible in a word, not only on an isolated glyph.',
            artifact: {
                discovery: 'A comparison capture and provisional choice.',
                editorial: 'The chosen measurements and a proof at target sizes.',
            },
        },
        controlGlyphs: {
            title: 'Draw control glyphs',
            explanation:
                'A few related forms expose decisions about curves, contrast, endings and width.',
            action: {
                discovery: 'Work on n, o, H and O, then test them in repeated sequences.',
                editorial:
                    'Add glyphs that carry the brief’s distinctive traits and compare them with the base system.',
            },
            expected: {
                discovery: 'A small alphabet of reusable decisions.',
                editorial: 'Witness forms covering curves, stems, diagonals and counters.',
            },
            commonError:
                'Finishing one spectacular letter before stabilizing relationships between forms.',
            checkpoint: 'The glyphs share a logic without becoming mechanically identical.',
            artifact: {
                discovery: 'The witness outlines and a short comment.',
                editorial: 'A dated proof of control glyphs and decisions.',
            },
        },
        spacing: {
            title: 'Build spacing',
            explanation:
                'Sidebearings form the running rhythm; kerning then addresses particular relationships.',
            action: {
                discovery:
                    'Set n and o before compiling. In Sidebearings, compare nonon and try kerning AV or To.',
                editorial:
                    'Proof sidebearings in words, lines and target sizes before opening a pair list.',
            },
            expected: {
                discovery: 'A regular rhythm across a small set.',
                editorial: 'Stable sidebearings and a limited list of cases needing a pair.',
            },
            commonError: 'Using kerning to correct base spacing that is still unstable.',
            checkpoint: 'The spaces feel as systematic as the strokes.',
            artifact: {
                discovery: 'An annotated nonon / nnnn proof.',
                editorial: 'A word proof and a reasoned list of pairs to revisit.',
            },
        },
        remainingGlyphs: {
            title: 'Extend the design',
            explanation:
                'Extending the set reveals whether the initial rules adapt to accents, figures, signs and exceptions.',
            action: {
                discovery:
                    'In Font, open “Draw a character set”. Build é and É from e and E, then draw numerals and signs.',
                editorial:
                    'Produce in groups, check components and Unicodes, and return regularly to the corpus.',
            },
            expected: {
                discovery: 'A set testable beyond its witness glyphs.',
                editorial: 'The priority set covered, with gaps and exceptions visible.',
            },
            commonError: 'Copying a construction recipe without checking the optical result.',
            checkpoint: 'New glyphs work in text and remain traceable in the source file.',
            artifact: {
                discovery: 'The added glyph list and open problems.',
                editorial: 'A coverage report and exception log.',
            },
        },
        proof: {
            title: 'Proof in context',
            explanation:
                'A proof confronts the design with its intended size, medium, language and reading length.',
            action: {
                discovery:
                    'Set a heading, paragraph and figures, then name three visible problems.',
                editorial:
                    'Test the corpus at target sizes and on planned media with a dated version.',
            },
            expected: {
                discovery: 'A short, ranked correction list.',
                editorial: 'A versioned proof and decisions connected to the brief.',
            },
            commonError: 'Correcting at editor zoom without revisiting text at its use size.',
            checkpoint: 'Every correction answers a reproducible observation.',
            artifact: {
                discovery: 'One proof and three annotations.',
                editorial: 'Dated outputs, reading conditions and recorded decisions.',
            },
        },
        exportInstall: {
            title: 'Export and install for testing',
            explanation:
                'The source and compiled font serve different roles. Their structure depends on the actual tool and format in use.',
            action: {
                discovery:
                    'Read your tool documentation, export a test version and record any displayed errors.',
                editorial:
                    'Archive the source, export from a documented recipe, then test naming, characters and features in target software.',
            },
            expected: {
                discovery: 'An identifiable test file with a provenance note.',
                editorial: 'A versioned, reproducible output tested in the stated contexts.',
            },
            commonError:
                'Treating successful installation as proof that the file and every glyph are correct.',
            checkpoint: 'The version, source and limits of the test are explicit.',
            artifact: {
                discovery: 'The output name, its date and encountered errors.',
                editorial: 'The export recipe, test report and files archived outside this guide.',
            },
        },
    },
} as const satisfies LocaleShape<typeof creationGuideFr>;
