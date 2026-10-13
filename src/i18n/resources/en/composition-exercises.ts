import type { LocaleShape } from '../../catalog-shape';
import { compositionExercisesFr } from '../fr/composition-exercises';

export const compositionExercisesEn = {
    eyebrow: '5 exercises · compare A / B',
    title: 'Compose, observe, explain',
    introduction:
        'Each exercise keeps the content constant and changes one variable. Describe what that decision does here without turning it into a universal rule.',
    exerciseLabel: 'Composition exercise',
    comparisonA: 'A · reference',
    comparisonB: 'B · setting',
    observationLabel: 'Your observation',
    observationCount: '{{count}} / {{max}} characters',
    observationPlaceholder: 'Name one visible difference and its possible effect…',
    export: 'Export JSON',
    sources: 'Further reading',
    sourcesNote:
        'General readings that informed these exercises. The prompts are original and quote no passage or page number.',
    featureStatus: {
        loading: 'Reading the file tables…',
        announced:
            'Feature {{tag}} is announced in the file. This does not prove that every character in this example changes when rendered.',
        unavailable:
            'Feature {{tag}} is not announced in this file. Panel B shows the CSS request without simulating a result.',
    },
    exercises: {
        microtype: {
            title: 'French / English microtypography',
            variable: 'Variable: editorial convention and language',
            guidance:
                'Compare quotation marks, apostrophe, thousands separator and no-break spaces. A convention is declared for a project; it does not apply to every publisher.',
            control: 'Convention',
            options: { fr: 'French', en: 'English' },
            aLabel: 'Raw keyboard input',
            bLabel: 'Selected convention',
        },
        features: {
            title: 'Figures and small capitals',
            variable: 'Variable: requested OpenType feature',
            guidance:
                'Request one CSS feature and observe the same text. A feature announced by the table suggests availability; it does not prove the browser substituted every expected glyph.',
            control: 'Requested feature',
            options: {
                tnum: 'Tabular figures · tnum',
                onum: 'Oldstyle figures · onum',
                frac: 'Fractions · frac',
                smcp: 'Real small capitals · smcp',
            },
            sample: 'EDITION 2026 · 1234567890 · 3/8 · €42',
        },
        paragraph: {
            title: 'Paragraph and rag',
            variable: 'Variable: alignment or browser hyphenation',
            guidance:
                'Look for uneven spaces, very short lines and word breaks. CSS hyphenation depends on the browser, language and its dictionaries; it is not a reproducible printer’s composition.',
            control: 'Panel B treatment',
            options: { justify: 'Justified', hyphenate: 'Ragged with auto hyphenation' },
            sample: 'Composing a paragraph means distributing words, spaces and breaks within a given measure. Its colour changes with width, language and justification decisions.',
        },
        page: {
            title: 'Page and columns',
            variable: 'Variable: one or two columns at constant overall width',
            guidance:
                'Compare line length, frequency of returns and reading continuity. Two columns shorten the measure, but their value depends on content and medium.',
            control: 'Columns in panel B',
            options: { one: 'One column', two: 'Two columns' },
            sample: 'A page distributes text within finite space. Measure, margins and columns organise the path of the eye. A caption or note belongs to that hierarchy and should not become unreadable merely to save space.',
        },
        reading: {
            title: 'Size and reading distance',
            variable: 'Variable: text size in CSS pixels',
            guidance:
                'Compare effort, density and line count at a constant distance. This test does not rank serif and sans typefaces universally; it observes the current file, size and context.',
            control: 'Panel B size',
            options: { px16: '16 px', px20: '20 px', px24: '24 px' },
            sample: 'Long reading benefits from stable rhythm, distinct forms and an appropriate measure. Increasing size also changes how much text remains visible and how often lines break.',
        },
    },
} as const satisfies LocaleShape<typeof compositionExercisesFr>;
