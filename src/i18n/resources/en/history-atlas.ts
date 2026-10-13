import type { LocaleShape } from '../../catalog-shape';
import type { historyAtlasFr } from '../fr/history-atlas';
import { historyAtlasExtensionEn } from './history-atlas-extension';

export const historyAtlasEn = {
    open: 'Historical atlas',
    close: 'Close atlas',
    title: 'Names, drawings and histories',
    intro: 'Dossiers connect people, processes and uses. Each date links to a source. The outline, when there is one, comes from the dossier’s specimen, not from another import.',
    select: 'Family to study',
    pilot: 'Sources checked · learning validation pending',
    timeline: 'Historical milestones',
    sources: 'Dossier bibliography',
    consulted: 'Accessed {{date}}',
    kinds: {
        context: 'Context',
        creation: 'Design and release',
        development: 'Design development',
        diffusion: 'Distribution',
        research: 'Historical research',
        digital: 'Digital project',
    },
    sections: {
        context: 'The initial problem',
        people: 'People and roles',
        production: 'Production changes the drawing',
        uses: 'A documented use',
        versions: 'Reinterpretations and available file',
        myth: 'An assumption to reconsider',
    },
    observe: 'Observe the workshop file',
    glyph: 'Character to observe',
    rendered: 'Family actually loaded: {{family}}',
    sampleLimit:
        'Outline fitted to its frame, without a comparative scale. This digital file is a study object distinct from the historical type.',
    local: 'A local reference replaces the usual file. Its name alone cannot authenticate a historical edition; dossier sources describe the family, not this import.',
    bundled: 'Outline from a file bundled for this dossier, not from another reference’s import.',
    unavailable:
        'No file for this family is bundled. Another reference’s outline is not shown in its place.',
    loading: 'Reading the outline…',
    error: 'This font outline is unavailable.',
    missing: 'This file does not contain the selected character.',
    sourceLabel: 'Source',
    dossiers: {
        ...historyAtlasExtensionEn,
        fraunces: {
            name: 'Fraunces',
            subtitle: 'A contemporary design with several dimensions',
            timeline: {
                first: 'Google Fonts commissions a display typeface from Undercase Type.',
                second: 'Damien Correll contributes to Google’s feedback on the design.',
                third: 'Copyright year shown on the official specimen; it does not date every distributed file.',
            },
            sections: {
                context:
                    'The commission seeks expressive display typography using variable fonts, with references to Windsor, Souvenir and Cooper.',
                people: 'Phaedra Charles and Flavia Zimbardi design Fraunces; Ethan Cohen and Andy Clymer contribute. Alphabet handles font mastering.',
                production:
                    'Four axes shape the project: weight, optical size, softness and WONK. Their effects go beyond changing weight.',
                uses: 'The interactive specimen presents headings and paragraphs, with and without optical sizing. It is the authors’ demonstration, not independent reading research.',
                versions:
                    'The default Fraunces file in this preview is static. Do not automatically attribute the variable project’s capabilities to it; a local import may replace this file.',
                myth: 'A variable font can have an expressive voice. Interpolation does not imply regular geometry.',
            },
            observation:
                'Describe terminals and contrast in this outline. To study variation, then compare identified instances in the official specimen.',
        },
        garamond: {
            name: 'Garamond',
            subtitle: 'A lineage rather than a single origin',
            timeline: {
                first: 'Romans close to the later Garamond style appear in Robert Estienne’s printing.',
                second: 'Conrad Berner distributes a specimen for printers.',
                third: 'Beatrice Warde publishes a study distinguishing Garamont and Jannon lineages.',
            },
            sections: {
                context:
                    'French roman type develops within sixteenth-century humanist culture. The style called Garamond predates Claude Garamont’s career: several people contribute to this change.',
                people: 'Garamont cuts romans; Granjon supplies italics included in the Berner specimen. Warde later contributes historical research under the name Paul Beaujon.',
                production:
                    'Punches and fonts move between workshops. The 1592 specimen brings together romans named Garamond and italics attributed to Granjon.',
                uses: 'Robert Estienne’s 1530 edition of Cicero’s Orationes partitiones is an example cited by the French Ministry of Culture when discussing the emergence of this style.',
                versions:
                    'Georg Duffner’s EB Garamond project uses the 1592 Berner specimen as its model. A digital project entails decisions about drawing, character sets and features; its name alone does not identify each file version.',
                myth: 'Garamond designs do not all descend from one model. Warde distinguishes reinterpretations derived from Garamont from others related to Jean Jannon: names alone cannot settle an attribution.',
            },
            observation:
                'Describe the counter, terminal and aperture in a and e. Record what this outline shows; avoid inferring the exact shape of an old punch from it.',
        },
        helvetica: {
            name: 'Helvetica',
            subtitle: 'From metal to different digital families',
            timeline: {
                first: 'Eduard Hoffmann commissions a new grotesque from Max Miedinger.',
                second: 'The design appears as Neue Haas Grotesk.',
                third: 'Monotype begins the Helvetica Now project; this marks the start of work, not its release.',
            },
            sections: {
                context:
                    'Haas seeks a commercial response to a competing grotesque. The name Helvetica follows Neue Haas Grotesk as Stempel distributes the design.',
                people: 'Miedinger draws; Hoffmann, Haas’s director, guides the commission. One person’s name does not describe all the work of a foundry.',
                production:
                    'Moving from hand composition to Linotype matrices changes widths and spacing. Photographic and digital versions continue this process of adaptation.',
                uses: 'Monotype discusses Helvetica in the New York subway and corporate identities. These examples document distribution; they do not guarantee suitability for every text.',
                versions:
                    'Helvetica Now distinguishes Micro, Text and Display. Inter, shown here by default, is a separate Rasmus Andersson project begun in 2016: this teaching substitute is not a Helvetica digitization.',
                myth: 'Neutrality does not mean having no history. Helvetica’s widespread use and cultural associations affect its reception; the judgement depends on context.',
            },
            observation:
                'Observe a, g and R in the loaded file. Then compare a historical specimen linked in the sources: differences belong first to those two specific objects.',
        },
        futura: {
            name: 'Futura',
            subtitle: 'Geometry as a project, not a mechanical recipe',
            timeline: {
                first: 'Start of the design period stated in Bauer’s specimen.',
                second: 'Bauersche Giesserei releases Paul Renner’s Futura.',
                third: 'Bauer dates the Neufville Digital digitization in its catalogue to 1998.',
            },
            sections: {
                context:
                    'Futura belongs to the search for modern forms between the wars. It combines classical proportions and geometric thinking within Bauer’s publishing and industrial context.',
                people: 'Paul Renner is the designer. The Jost account also highlights Heinrich Jost’s role in realizing the project at Bauer.',
                production:
                    'The type released for metal in 1927 and the 1998 digital version represent different stages of production.',
                uses: 'Bauer’s Futura ND specimen presents multiple weights, condensed styles and continuous text. It is a commercial specimen, distinct from independent evidence of readability.',
                versions:
                    'Jost* pursues Futura’s spirit rather than its exact design. Its author describes a larger x-height and rebalanced capitals. The workshop’s Jost file therefore needs to be identified by its own name.',
                myth: 'A different a in Jost does not prove a mistake in Futura. Jost includes a stylistic alternative for a; activating it depends on the available file and features.',
            },
            observation:
                'In a, e and R, compare apparent circularity, counters and joins. Describe the outline actually present, then separate that observation from your interpretation of its geometry.',
        },
        bodoni: {
            name: 'Bodoni',
            subtitle: 'A Parma workshop, distinct from Didot and from the modern file',
            timeline: {
                first: 'February 1768: the Museo Bodoniano dates the call to Parma to run the ducal printing office. Its English translation elsewhere mixes this year with Rome; that is not treated as fact.',
                second: '1788 dates the first Manuale tipografico: one hundred romans, fifty italics, twenty-eight Greek alphabets, according to the museum.',
                third: '1818: Margherita Dall’Aglio publishes the posthumous two-volume Manuale. The museum and the Library of Congress document the object.',
            },
            sections: {
                context:
                    'In Parma Bodoni cuts, casts and prints. The museum ties letterforms to manuals, paper and the page, not to an isolated drawing.',
                people: 'Giambattista directs; his brother Giuseppe is named at the foundry. In 1791 he marries Margherita Dall’Aglio, who continues the shop after 1813.',
                production:
                    'Royal office, about twenty workers; private shop of 1791, no more than twelve. Punch, casting and press remain separate trades.',
                uses: 'The 1788 Manuale shows alphabets; 1818 gathers, according to the museum, romans, capitals, Greek, oriental types and flourishes. Workshop specimens, not a display rule.',
                versions:
                    'Bodoni Moda, observed here, is Owen Earl’s project. It is loaded outside the Didot slot: neither the 1818 Manuale nor a digitized Didot.',
                myth: 'Related didones do not make the names interchangeable. A local Didot import does not become this outline; 1768 does not date the departure for Rome.',
            },
            observation:
                'In Bodoni Moda, observe contrast, hairline serifs and the aperture of c, without attributing them to the 1788 or 1818 punches.',
        },
        univers: {
            name: 'Univers',
            subtitle: 'A family planned as a system, with no commercial file here',
            timeline: {
                first: '1954: Deberny & Peignot wants a linear sans for Lumitype. Frutiger proposes a new alphabet rather than adapting Futura.',
                second: '1957 dates the release by Deberny & Peignot, according to Linotype and Ulrich.',
                third: '1997: Frutiger and Linotype complete Univers Next, 59 weights plus 4 typewriter versions — a project distinct from 1957.',
            },
            sections: {
                context:
                    'The commission seeks a text sans for phototypesetting. Ulrich notes the refusal of Futura-like geometry.',
                people: 'Adrian Frutiger draws; Charles Peignot directs. Ulrich attributes the diagram to Rémy Peignot, a simplified version to Bruno Pfäffli.',
                production:
                    '21 styles planned from the start, two-digit numbers: thickness, then width and slope (odd = roman, even = oblique). 55 = regular roman. A production convention, not a slogan.',
                uses: 'Ulrich dates a 1957 diagram in Typographische Monatsblätter no. 5. The 1964 specimen uses it to locate weights.',
                versions:
                    'Haas acquires Deberny & Peignot in 1972, then Stempel/Linotype in 1985/1989. The current 27-style package is not the 1957 count. No Univers file is bundled.',
                myth: 'Univers is neither Roissy Frutiger nor Source Sans 3. A Gill/Frutiger outline does not become it; “almost any use” remains catalogue copy.',
            },
            observation:
                'No outline is shown. Compare an identified foundry specimen, not the course Source Sans 3.',
        },
        kare: {
            name: 'Chicago',
            subtitle: 'Screen bitmap face, not an icon',
            timeline: {
                first: '1983: Kare at Apple.',
                second: '1984: Chicago, first Elefont, capitals nine pixels tall.',
                third: '1982–1983 MoMA sketches (no. 113.2015.5): grid, not file.',
            },
            sections: {
                context: 'Monochrome screen. Draw on graph paper first.',
                people: 'Kare draws. Chicago comes from Elefont.',
                production: 'H/V/45° strokes. Icons 32×32. Letters get another budget.',
                uses: 'Mac menus, then the iPod.',
                versions: 'A later TrueType is not 1984.',
                myth: 'A MoMA icon is not Chicago.',
            },
            observation: 'No outline. Compare the sketches, not a course sans.',
        },
        twombly: {
            name: 'Trajan',
            subtitle: 'A reading of an inscription, not “Roman capitals”',
            timeline: {
                first: '1988: Twombly at Adobe Originals.',
                second: '1989: Trajan. Adobe: Trajan’s Column, brush then carving.',
                third: '1994: Peignot prize (first woman, Adobe notice).',
            },
            sections: {
                context: 'Adobe Originals (1989). Trajan is display, not text.',
                people: 'Twombly draws 1989. Slimbach later adds Greek and weights.',
                production: 'Capitals after stone. No monumental lowercase.',
                uses: 'Posters and books, per Adobe.',
                versions: 'Trajan Pro is not 1989.',
                myth: 'Neither “the” capitalis nor Adobe Garamond.',
            },
            observation: 'No outline. Compare the Adobe specimen or the column.',
        },
        noto: {
            name: 'Noto',
            subtitle: 'A collection by script, not one font',
            timeline: {
                first: 'Google dates Noto to 2012. Name: tofu, missing glyph.',
                second: '2017: Beazley Designs of the Year (Google blog).',
                third: '23 November 2020: sources by script. Page read: 205 families.',
            },
            sections: {
                context: 'Unicode needs many files.',
                people: 'Google Fonts, Monotype, Adobe. Matteson for Latin.',
                production: 'One script, one repo. CJK = Source Han. Latin does not carry han.',
                uses: '2020 blog: Cherokee on phones. One use, not every language.',
                versions: '205 families: figure from the page read. Source Sans 3 is not Noto.',
                myth: '“Every writing system” is not one outline.',
            },
            observation: 'No outline. A course Latin does not validate Noto.',
        },
    },
} satisfies LocaleShape<typeof historyAtlasFr>;
