import type { LocaleShape } from '../../catalog-shape';
import { courseFr } from '../fr/course';

export const courseEn = {
    rooms: {
        impression: { title: 'Printing', blurb: 'Inks, passes and prepress.' },
        maquette: { title: 'Layout', blurb: 'Build a facing spread.' },
        livre: { title: 'Book', blurb: 'Guide a long reading.' },
        edition: { title: 'Editing', blurb: 'Paragraphs and voices of text.' },
        specimen: { title: 'Specimen', blurb: 'Assess a typeface.' },
        ductus: { title: 'Ductus', blurb: 'The hand before metal type.' },
        histoire: { title: 'Writing', blurb: 'From stone to roman type.' },
        anatomie: { title: 'Anatomy', blurb: 'Name the parts.' },
        classification: { title: 'Classification', blurb: 'Vox, critically.' },
        machine: { title: 'Machine', blurb: 'Fixed pitch and Selectric.' },
        fichier: { title: 'Font file', blurb: 'Béziers, tables and variables.' },
        raster: { title: 'Raster', blurb: 'Aliasing, hinting and opsz.' },
        espace: { title: 'Spacing', blurb: 'Sidebearings, kerning and leading.' },
        echelle: { title: 'Scale', blurb: 'Hierarchy and rhythm.' },
        appariement: { title: 'Type pairing', blurb: 'Make typefaces coexist.' },
        figma: { title: 'Into Figma', blurb: 'Build a glyph.' },
        fonte: { title: 'Font', blurb: 'From SVG to font.' },
        variable: { title: 'Variable', blurb: 'Two masters, one axis.' },
        italique: { title: 'Italic', blurb: 'A different hand.' },
        epreuve: { title: 'Proof', blurb: 'Compose a page.' },
        composition: { title: 'Composition', blurb: 'Spaces and languages.' },
        approche: { title: 'Sidebearings', blurb: 'nnnn, nonon.' },
        optique: { title: 'Optical size', blurb: 'Text type is not display type.' },
        neural: { title: 'Neural', blurb: 'Image, deltas and script.' },
        shaping: { title: 'Shaping', blurb: 'From text to glyphs.' },
        interface: { title: 'Interface', blurb: 'Test type in a product.' },
    },
    vox: {
        humane: 'Humanist',
        garalde: 'Garalde',
        reale: 'Transitional',
        didone: 'Didone',
        mecane: 'Slab serif',
        linealeGrotesque: 'Grotesque sans',
        linealeNeo: 'Neo-grotesque sans',
        linealeGeometric: 'Geometric sans',
        linealeHumanist: 'Humanist sans',
        incise: 'Glyphic',
        scripte: 'Script',
        manuaire: 'Handwriting',
        mono: 'Slab / monospaced',
    },
    faces: {
        garamond: {
            name: 'Garamond',
            anecdote:
                'A sixteenth-century Parisian roman made for the French language under Francis I. EB Garamond follows the 1592 Egenolff-Berner specimen, not Adobe Garamond.',
            substituteNote:
                'An Egenolff-Berner revival. Its e, a and italics differ from Adobe cuts.',
        },
        jenson: {
            name: 'Jenson',
            anecdote:
                'A major Venetian roman from 1470, with pen stress and a slanted crossbar on the e. Cormorant echoes it but does not reproduce the punches.',
            substituteNote: 'Cormorant is a display face with more contrast than a text humanist.',
        },
        baskerville: {
            name: 'Baskerville',
            anecdote:
                'The stress becomes upright and contrast increases. Baskerville commissioned and popularised Whatman wove paper, and developed an exceptionally black ink.',
            substituteNote: 'Libre Baskerville is wider and cut for screens.',
        },
        times: {
            name: 'Times',
            anecdote:
                'Commissioned by The Times: a narrow text face designed to save paper. Source Serif does not share its widths.',
            substituteNote:
                'Different widths and italics. Tinos would be more metrically compatible.',
        },
        didot: {
            name: 'Didot',
            anecdote:
                'Franco-Italian rivalry, Empire aesthetics and hairline serifs. This static cut is fragile at 9 pt; optical sizes can make a didone suitable for text.',
            substituteNote: 'Bodoni Moda is a screen-oriented Bodoni, not a Parisian Didot.',
        },
        slab: {
            name: 'Slab serif',
            anecdote:
                'The earliest known presentation of a display slab serif, created for posters and advertising.',
            substituteNote: 'No separate substitute is used for this typeface.',
        },
        franklin: {
            name: 'Franklin',
            anecdote:
                'An American grotesque for text: irregular, with an awkward g and a straighter R than Helvetica. Libre Franklin is an echo, not the ATF punches.',
            substituteNote:
                'Impallari’s revival is more regular than Benton’s 1902 design. It is not Akzidenz.',
        },
        futura: {
            name: 'Futura',
            anecdote:
                'Circle, square and triangle. Renner corrected the overly conceptual a. NASA carried it to the Moon — in capitals.',
            substituteNote: 'Jost draws on Futura. Its a, j and proportions are not Renner’s.',
        },
        helvetica: {
            name: 'Helvetica',
            anecdote:
                'Neue Haas Grotesk, then the world. Horizontal terminals, closed a and a curved leg on R. Inter is a screen face, not a refined Akzidenz.',
            substituteNote:
                'Inter has a much taller x-height, more open terminals and a different R.',
        },
        gill: {
            name: 'Gill Sans',
            anecdote:
                'A British humanist sans, with a calligraphic R and double-storey g. Source Sans 3 is used here as a working substitute, without a claimed lineage from Gill Sans.',
            substituteNote:
                'There is no faithful OFL equivalent. Source Sans 3 serves as a working humanist sans.',
        },
        frutiger: {
            name: 'Frutiger',
            anecdote:
                'Designed to be read while moving through an airport. Open forms, differentiated glyphs and an anti-Helvetica stance.',
            substituteNote:
                'Source Sans 3 is a working humanist sans, not a declared derivative of Frutiger.',
        },
        courier: {
            name: 'Courier',
            anecdote:
                'Fixed pitch lets the carriage move by one unit each time. There is no kerning because metal sorts would collide.',
            substituteNote: 'No separate substitute is used for this typeface.',
        },
        inter: {
            name: 'Inter',
            anecdote:
                'A contemporary sans designed for screens, with a tall x-height. The Inter files are bundled directly in roman, italic and bold.',
            substituteNote: 'The Inter family is loaded directly, without substitution.',
        },
        fraunces: {
            name: 'Fraunces',
            anecdote:
                'A contemporary wonky oldstyle. Its opsz axis shows why display type is not simply enlarged text type.',
            substituteNote: 'The original variable font is loaded directly.',
        },
    },
} as const satisfies LocaleShape<typeof courseFr>;
