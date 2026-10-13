import type { LocaleShape } from '../../catalog-shape';
import type { pantoneFr } from '../fr/pantone';

export const pantoneEn = {
    jump: 'Explore Pantone: colours and history',
    title: 'Pantone, naming colour',
    intro: 'A “bright red” leaves room for interpretation. A shared reference lets the designer, ink maker and printer discuss the same target. This is the role of the Pantone Matching System (PMS).',
    paletteTitle: 'A palette to explore',
    paletteLabel: 'Study palette colour',
    paletteNote:
        'A study palette inspired by the presentation of colour guides. These six sRGB colours were created for Atelier: they do not reproduce a Pantone catalogue and are not certified matches.',
    sample: 'Colour is a shared language.',
    selected: 'Selected colour',
    rgb: 'RGB',
    swatches: {
        red: 'Carmine red',
        orange: 'Vermilion orange',
        yellow: 'Sun yellow',
        green: 'Deep green',
        blue: 'Ultramarine blue',
        violet: 'Muted violet',
    },
    principlesTitle: 'From ink to screen',
    principles: {
        spot: {
            title: 'Spot colour: an identified ink',
            text: 'In spot-colour printing, a prepared ink is printed on its own separation. Pantone provides a reference system; “spot colour” describes a printing method. Not every spot ink is a Pantone colour.',
        },
        process: {
            title: 'CMYK: four inks build the colour',
            text: 'Process printing overlays halftones of cyan, magenta, yellow and black. Converting a spot colour to CMYK changes how it is produced and may reduce its vibrancy. The profile, paper and press determine the result; there is no universal recipe.',
        },
        paper: {
            title: 'C and U: paper is part of the reference',
            text: 'In Solid guides, C means Coated paper and U means Uncoated. The same ink formula can look different on these two surfaces. PANTONE 186 C and 186 U therefore also specify the conditions for comparison.',
        },
        screen: {
            title: 'HEX: a screen value',
            text: 'Here, a HEX code describes an sRGB colour, not an ink mixture. A screen emits light; paper reflects it. Selecting a colour on screen cannot replace checking a suitable physical guide and a proof.',
        },
    },
    timelineTitle: 'From printed guide to licensed library',
    timeline: {
        origin: {
            date: '1963',
            title: 'Lawrence Herbert and the PMS',
            text: 'Lawrence Herbert launches the Pantone Matching System to standardise colour identification and communication in the graphic arts. Numbered references and printed samples become a shared language between design and production.',
        },
        desktop: {
            date: '1990s',
            title: 'The colour guide enters Adobe software',
            text: 'According to Pantone, its Adobe partnership begins in the 1990s. Bundled libraries connect digital colour selection with printing references. Their inclusion in the software depends on an agreement between two companies.',
        },
        culture: {
            date: '2000',
            title: 'Colour also becomes a cultural event',
            text: 'Cerulean is the first Pantone Color of the Year, for 2000. This trend programme broadens the brand’s visibility. Its role differs from the PMS: it proposes a cultural narrative rather than specifying an ink for a print run.',
        },
        stale: {
            date: '2010–2022',
            title: 'The bundled libraries grow outdated',
            text: 'In its transition FAQ, Pantone says that the Adobe libraries had not been updated since 2010. This is Pantone’s account; Adobe describes a licensing change in early 2022.',
        },
        withdrawal: {
            date: '16 August 2022',
            title: 'The phased removal begins',
            text: 'Adobe dates the start of the removal of preloaded libraries to Illustrator, InDesign and Photoshop updates released from this day. The transition spans several releases: everything does not disappear at once.',
        },
        complete: {
            date: 'October 2023',
            title: 'The last three libraries are removed',
            text: 'The October releases also remove Pantone + CMYK Coated, CMYK Uncoated and Metallic Coated. Catalogue access moves to Pantone Connect with a separate licence. Spot-colour tools remain available.',
        },
    },
    adobeTitle: 'What actually disappeared from Adobe?',
    adobeIntro:
        'The change concerns the Pantone libraries bundled with Illustrator, InDesign and Photoshop. It does not remove colours from the screen or the ability to print with spot inks.',
    adobe: {
        access: {
            title: 'Bundled access becomes a separate service',
            text: 'Adobe directs users to the Pantone Connect extension and a Pantone licence to access these libraries. A Creative Cloud subscription alone no longer includes that access. A physical colour guide and a software library are separate resources.',
        },
        documents: {
            title: 'Existing files do not all turn black',
            text: 'Adobe says that swatches in existing Illustrator and InDesign documents continue to work. Existing Photoshop files are also supported in Photoshop versions released from November 2022.',
        },
        links: {
            title: 'The specific case of linked Photoshop files',
            text: 'Spot channels in linked Photoshop files could appear grey or black in Illustrator and InDesign when their library was missing. Their FAQs date the fix to February 2023 releases and later. The application, version and content type matter.',
        },
    },
    takeawayTitle: 'For an editorial project',
    takeaway:
        'Keep the full reference, suffix, substrate and intended separation. Agree on a spot ink or CMYK conversion with the printer, then check the proof. Renaming a HEX swatch “Pantone” gives it neither the formulation nor the fidelity of a physical reference.',
    sourcesTitle: 'Chapter sources',
    sourceLink: 'Source',
    sourcesNote:
        'References checked on 11 October 2026. Pantone’s historical FAQ initially announced March 2022; the removal dates above follow Adobe’s pages documenting the actual rollout.',
    sources: {
        origins: 'Pantone — origins of the system (1963)',
        paper: 'Pantone — Coated and Uncoated substrates (PDF)',
        culture: 'Pantone — Cerulean, the first Color of the Year',
        partnership: 'Pantone — historical Adobe transition FAQ (Spanish)',
        illustrator: 'Adobe — Pantone libraries in Illustrator',
        indesign: 'Adobe — Pantone libraries in InDesign',
        photoshop: 'Adobe — Pantone libraries in Photoshop',
    },
} satisfies LocaleShape<typeof pantoneFr>;
