import type { LocaleShape } from '../../catalog-shape';
import type { historyAtlasExtensionFr } from '../fr/history-atlas-extension';

export const historyAtlasExtensionEn = {
    baskerville: {
        name: 'Baskerville',
        subtitle: 'A workshop, evolving punches and distinct reinterpretations',
        timeline: {
            first: '1757 is the approximate design date in a Monotype specimen held at Cambridge, rather than an established day of creation.',
            second: '1763 dates Baskerville’s Cambridge folio Bible, not the single birth of the typeface.',
            third: 'In February 2026, Cambridge University Library put scientific images of the historical punches online.',
        },
        sections: {
            context:
                'Baskerville pursued precise books through connected experiments in letters, casting, presses, paper and ink. Their relationship matters when interpreting the resulting letterforms.',
            people: 'John Baskerville led the Birmingham workshop and became Cambridge’s University Printer in 1758; engravers and workers also shaped production.',
            production:
                'A hardened steel punch formed a copper matrix used to cast type. Imaging reveals successive alterations.',
            uses: 'The 1763 Bible documents generous, prestigious composition, rather than a universal rule for reading on screens. It records one material and editorial setting.',
            versions:
                'Libre Baskerville is the default substitute. Its authors began with American Type Founders’ 1941 Baskerville and enlarged x-height and counters for screens.',
            myth: 'There is no neutral digital “original Baskerville”: punches and reinterpretations answer different models, scales and processes.',
        },
        observation:
            'In the default substitute, Libre Baskerville, observe x-height, counters of a and e, and contrast in n, then compare them with historical documents.',
    },
    times: {
        name: 'Times',
        subtitle: 'A newspaper commission, distinct from the serif on display',
        timeline: {
            first: '1930 dates Stanley Morison’s criticism to The Times publishers: the documented start of the commission, not its release.',
            second: 'Monotype dates the new family’s Times debut to 3 October 1932; Microsoft confirms the year.',
            third: '4 March 2021 dates Adobe’s Source Serif 4 announcement, concerning the default substitute rather than a Times version.',
        },
        sections: {
            context:
                'The project addressed a daily newspaper’s density and renewed identity. Economy of space was only one constraint. The newspaper’s production conditions shaped the brief.',
            people: 'Morison directed; Victor Lardent drew at The Times; Monotype’s drawing office continued the work. These roles are distinct.',
            production:
                'Microsoft notes experiments with Perpetua and Plantin, followed by adaptation for legibility and economy before Monotype production.',
            uses: 'Initially exclusive to The Times, the type was later distributed by Monotype. Later success does not guarantee universal suitability.',
            versions:
                'Source Serif 4, the default substitute, is Frank Grießhammer’s Adobe design, based on Fournier’s transitional types and equipped with optical sizes.',
            myth: '“Times” means neither every newspaper serif nor Source Serif 4: their lineages and proportions differ.',
        },
        observation:
            'In the default substitute, Source Serif 4, observe n width, x-height and serifs; study Times New Roman separately through the sources.',
    },
    didot: {
        name: 'Didot',
        subtitle: 'A family history that Bodoni Moda does not replace',
        timeline: {
            first: '“Late eighteenth century” locates Firmin’s types used by Pierre Didot; the BnF does not establish one creation year.',
            second: 'September 1801 dates the BnF stereotype-editions catalogue; its record calls Firmin their type cutter and founder.',
            third: '1951 dates Deberny & Peignot’s specimen devoted to Firmin-Didot 1764–1836, not a new design by Firmin.',
        },
        sections: {
            context:
                'The Didots contributed to high-contrast neoclassical typography involving wove paper, black ink and spare pages. The name covers a family business rather than one file or cut.',
            people: 'Firmin cut and cast type; his brother Pierre printed. BnF records distinguish their roles.',
            production:
                'The result joined punch, casting, ink, paper and pressure. The 1801 catalogue also documents stereotyping.',
            uses: 'The BnF describes classics and monumental editions on several papers; this does not confine every didone to display.',
            versions:
                'The 1951 specimen is already a mediation. Bodoni Moda, the default substitute, is Owen Earl’s Bodoni project, not a Didot digitization.',
            myth: 'Didot and Bodoni inform the didone category, but similar contrast and serifs do not make their names interchangeable.',
        },
        observation:
            'In the default substitute, Bodoni Moda, observe contrast, n serifs, a’s ball terminal and e’s aperture without assigning these details to historical Didot.',
    },
    jenson: {
        name: 'Jenson',
        subtitle: 'Specific Venetian books, not a generic old style',
        timeline: {
            first: '1470 dates the vellum Rhetorica ad Herennium that the Library of Congress attributes to printer Nicolas Jenson in Venice.',
            second: '1479 dates Jenson’s Bible presented by the Library of Congress; this milestone documents another book, not a new typeface.',
            third: '11 August 2015 is Cormorant’s first GitHub release as recorded in its FONTLOG.',
        },
        sections: {
            context:
                'The records connect Jenson with Venetian printing of Latin incunabula, from rhetoric to biblical texts.',
            people: 'The Library of Congress names Nicolas Jenson as printer. That credit does not prove he personally performed every stage of type production.',
            production:
                'The 1470 copy is printed on vellum; its surviving page remains the observable evidence of the material result.',
            uses: 'Rhetorica ad Herennium and the 1479 Bible establish specific scholarly and religious uses, rather than a universal function.',
            versions:
                'The Library of Congress connects Bruce Rogers’s Centaur with Jenson’s 1470 Eusebius. Cormorant Garamond, the default substitute, instead claims Garamont inspiration.',
            myth: 'An old appearance does not establish lineage. Cormorant is a contemporary display project, not a digitization of Jenson’s pages.',
        },
        observation:
            'In the default Cormorant Garamond, observe o’s axis, e’s bar and serifs, then compare a specific page without conflating the objects.',
    },
    franklin: {
        name: 'Franklin',
        subtitle: 'From ATF drawings to the separate Libre Franklin project',
        timeline: {
            first: '1902 is the Smithsonian’s date for the Franklin Gothic drawings: Morris Fuller Benton designed and ATF manufactured.',
            second: '1912 dates the ATF specimen the Smithsonian uses to compare printed letters with production drawings.',
            third: 'March 2018 dates added Cyrillic and Latin characters in Libre Franklin’s official log, rather than the historical design’s creation.',
        },
        sections: {
            context:
                'ATF made metal type for American industrial and commercial needs; drawings on paper guided the foundry.',
            people: 'Morris Fuller Benton is credited as designer and ATF as maker. Libre Franklin credits Impallari, Fuenzalida, Nguyen and Vanyashin.',
            production:
                'Annotations, corrections and date stamps reveal a collective process before metal casting. The digital file follows another process.',
            uses: 'The Smithsonian documents this bold sans serif’s industrial and commercial uses in the early twentieth century.',
            versions:
                'Libre Franklin, the default substitute, describes itself as an interpretation and expansion of Benton’s 1912 model under an open licence.',
            myth: 'Libre Franklin is neither the 1902 ATF drawing nor Akzidenz-Grotesk. A shared name does not erase changes in repertoire and production.',
        },
        observation:
            'In the default Libre Franklin, observe g, R, n width and weight regularity; attach every finding to the current file.',
    },
    courier: {
        name: 'Courier',
        subtitle: 'Fixed metrics across distinct technical objects',
        timeline: {
            first: '1955 is John August’s date for Howard Kettler’s Courier; Microsoft more cautiously gives 1955 or 1956.',
            second: 'In July 2012, John August commissioned Alan Dague-Greene to make a screenplay design compatible with Courier metrics.',
            third: 'On 28 January 2013, August publicly introduced Courier Prime under an open licence.',
        },
        sections: {
            context:
                'Courier originated for IBM typewriters. Its fixed advance aligns every character and stabilizes line length. That constraint supports comparison, not guaranteed reading speed.',
            people: 'Howard “Bud” Kettler designed Courier; Microsoft later names Adrian Frutiger’s input on Selectric revisions. Alan Dague-Greene designed Courier Prime for John August.',
            production:
                'The mechanical design was adapted for Selectric and then digital systems. Courier Prime went through 25 builds and blinded comparisons with screenwriters.',
            uses: 'Screenplays use 12-point Courier to retain pagination estimates; August presents one minute per page as an approximation.',
            versions:
                'Courier Prime, the default substitute, keeps compatible metrics while opening counters, strengthening bold and drawing a true italic.',
            myth: '“Monospace” describes equal advance, not one design. Courier, Courier New and Courier Prime have different outlines and production histories.',
        },
        observation:
            'In the default Courier Prime, compare i, m, 0/O and the italic while checking that character advances remain equal.',
    },
    slab: {
        name: 'Egyptian',
        subtitle: 'A nineteenth-century genre, not one type family',
        timeline: {
            first: '1815 is the title-page date of the Figgins specimen showing “Antique”; Mosley notes that the relevant leaves carry an 1817 watermark.',
            second: 'In 1821, Thorowgood used “Egyptian” for this genre; the change of name does not identify one type family.',
            third: '10 April 2013 is Roboto Slab’s Google Fonts catalogue date, rather than a direct revival of Figgins’s metal types.',
        },
        sections: {
            context:
                'Heavy types with rectangular serifs emerged with British display faces. Antique, Egyptian and slab serif are shifting historical categories.',
            people: 'The surviving specimen attributes the types to Vincent Figgins’s foundry. Scarce surviving books prevent naming an absolute sole inventor of the genre.',
            production:
                'Specimens printed metal types at display sizes. A title-page date, paper stock and leaves added later can belong to different moments.',
            uses: 'Heavy capitals served posters and advertising; that origin determines neither every later form nor its suitability for continuous text.',
            versions:
                'Roboto Slab, the default substitute, is Christian Robertson’s digital project, added to Google Fonts in 2013 with its own design and repertoire.',
            myth: '“Egyptian” names a genre here, not a historical family file. Figgins is the earliest known type specimen evidence, not proof of solitary invention.',
        },
        observation:
            'In the default Roboto Slab, inspect serif weight and joins, contrast in n and apertures; attribute those details to the current file.',
    },
    gill: {
        name: 'Gill Sans',
        subtitle: 'The Monotype project and a distinct working substitute',
        timeline: {
            first: '1928 dates Monotype Series 231, “Eric Gill’s Sans Serif”, and the initial release reported by Monotype.',
            second: '1930 dates Gill Sans composition specimens catalogued at Cambridge; these are printed uses, not one new design event.',
            third: 'On 2 August 2012 Adobe released Source Sans Pro, now Source Sans 3: the default substitute claims no Gill lineage.',
        },
        sections: {
            context:
                'Monotype developed Gill Sans within its machine-composition type programme, drawing on Eric Gill’s lettering work.',
            people: 'Eric Gill is the historical designer; the archive also records Monotype’s roles in commissioning, technical drawing and production.',
            production:
                'Original drawings, correspondence, specimen sheets and matrix series document a collective passage from drawn letter to composition type.',
            uses: 'The 1928 and 1930 specimens show display and text at several sizes. That distribution does not make every cut identical.',
            versions:
                'Gill Sans Nova is a contemporary Monotype extension. Source Sans 3, the default substitute, is Paul D. Hunt’s separate open-source interface project.',
            myth: 'A shared humanist structure does not make Source Sans 3 equivalent to Gill Sans. Names, drawings, metrics and rights remain distinct.',
        },
        observation:
            'In the default Source Sans 3, inspect a, g, R, n width and terminals; these findings describe the substitute, not historical Gill Sans types.',
    },
    frutiger: {
        name: 'Frutiger',
        subtitle: 'From Roissy wayfinding to a family for text',
        timeline: {
            first: '1968 dates Adrian Frutiger’s commission for the directional system of the new Charles de Gaulle airport at Roissy.',
            second: 'In 1976 Frutiger completed and expanded the family for Stempel and Linotype; it then took his name for typographic distribution.',
            third: '2 August 2012 dates Adobe’s Source Sans Pro release, the default substitute and a separate design from Frutiger.',
        },
        sections: {
            context:
                'The design first answered rapid recognition of signs seen from different distances and angles within a particular building and route system.',
            people: 'Adrian Frutiger designed the Roissy system and lettering, then developed the family distributed under his name with Stempel and Linotype.',
            production:
                'Wayfinding lettering was adapted and spaced as a family for print. That change of medium transformed the initial project.',
            uses: 'Clarity sought for the airport later encouraged other wayfinding and text uses; it does not guarantee superiority in every setting.',
            versions:
                'Neue Frutiger World officially extends the family. Source Sans 3, the default substitute, is Paul D. Hunt’s separate open interface design.',
            myth: 'Roissy lettering and the Frutiger family are related but not identical at every stage. Source Sans 3 is neither a digitization nor an open version of Frutiger.',
        },
        observation:
            'In the default Source Sans 3, inspect apertures of e and c and the forms of a and g, then keep those measurements separate from Frutiger history.',
    },
} satisfies LocaleShape<typeof historyAtlasExtensionFr>;
