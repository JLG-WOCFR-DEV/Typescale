import { bookCourseEn } from './book-course';
import { pageCourseEn } from './page-course';
import { productionEn } from './production';
import { editorialWorkshopEn } from './editorial-workshop';
import { printmakingEn } from './printmaking';
import { paragraphCourseEn } from './paragraph-course';
import { creationGuideEn } from './creation-guide';
import { historyAtlasEn } from './history-atlas';
import { hintingEn } from './hinting';
import { encodingJourneyEn } from './encoding-journey';
import { compositionExercisesEn } from './composition-exercises';
import { pairingWorkshopEn } from './pairing-workshop';
import { anatomyComparisonsEn } from './anatomy-comparisons';
import { glyphCreatorEn } from './glyph-creator';
import { glyphEditorEn } from './glyph-editor';
import type { LocaleShape } from '../../catalog-shape';
import { roomsFr } from '../fr/rooms';

export const roomsEn = {
    bookCourse: bookCourseEn,
    pageCourse: pageCourseEn,
    paragraphCourse: paragraphCourseEn,
    printmaking: printmakingEn,
    editorialWorkshop: editorialWorkshopEn,
    production: productionEn,
    creationGuide: creationGuideEn,
    historyAtlas: historyAtlasEn,
    hinting: hintingEn,
    encodingJourney: encodingJourneyEn,
    compositionExercises: compositionExercisesEn,
    pairingWorkshop: pairingWorkshopEn,
    anatomyComparisons: anatomyComparisonsEn,
    glyphEditor: glyphEditorEn,
    glyphCreator: glyphCreatorEn,
    ductus: {
        roomLabel: '01 · Ductus',
        title: 'The hand before metal type',
        controls: {
            nib: 'Broad nib',
            evenStroke: 'Even stroke',
            strokeType: 'Stroke type',
            angle: 'Angle',
            nibAngle: 'Nib angle',
            letters: 'Construction letters',
            letter: 'Draw the letter {{letter}}',
        },
        status: {
            loading: 'Reading font file…',
            fileError: 'The font file could not be read.',
            stress: 'Contrast axis on the real o: {{angle}}° from vertical, thick-to-thin ratio {{ratio}}{{suffix}}',
            weakStress: ' — too even to describe as pen stress.',
            measured: '.',
        },
        copy: {
            translation:
                'Ductus is the order and direction of strokes. Each numbered line begins where the tool touches the page and ends where you lift it.',
            expansion:
                'Translation: the nib is a segment, and thickness comes from the angle between its edge and the movement. Expansion: a pointed pen responds to pressure. That is the contrast associated with didones, not garaldes.',
            noPen: '{{className}} does not inherit the broad-pen model. The even ribbon is honest; turning the nib here is an anachronism that reveals what is missing.',
            pen: 'Suggested angle for {{faceName}}: {{angle}}° — compare it with the axis measured on the glyph at right{{substitute}}.',
            substitute: ' (substitute)',
            honesty:
                'Left: a construction. Right: the outline read from the WOFF2 file, not fillText.',
        },
    },
    writing: {
        roomLabel: '02 · Writing',
        title: 'From stone to roman type',
        eraNavigation: 'Periods',
        source: 'Source: {{label}}',
        sansBreak:
            '{{faceName}} does not descend from this line. It rejects the broad pen; it is not an accelerated Carolingian minuscule.',
        alphabetBody:
            'Our alphabet combines two traditions. Monumental capitals provide a durable reference, while lowercase letters mostly descend from manuscript practice. An OpenType file still contains both.',
        stoneHand: 'Stone · hand',
        keyboardHint: 'Use Left and Right Arrow to browse. {{current}} / {{total}}.',
        caroline: {
            ariaLabel: 'Documentary landmarks for Carolingian minuscule',
            corbie: 'Early examples · Maurdramne',
            tours: 'Reform and consolidation · Alcuin',
            noFacsimile: 'No reconstructed facsimile: consult the manuscript cited in the source.',
        },
        eras: {
            pierre: {
                year: '1st c.',
                title: 'Capitalis',
                gloss: 'Capitales carrées',
                honesty:
                    'Cinzel, OFL, is based on inscriptional forms. It is neither the lettering of Trajan’s Column nor Adobe Trajan.',
                body: 'Monumental capitals are our carved reference here. Square capitals also circulated in manuscripts. There is no lowercase, no distinct j or u, and little space between words.',
            },
            onciale: {
                year: '4th c.',
                title: 'Uncial',
                gloss: 'Onciale',
                honesty: 'A teaching diagram, not a historical uncial or a period typeface.',
                body: 'The broad pen moves faster. Angles become rounder and thick strokes more supple. We have left the chisel and entered the page.',
            },
            caroline: {
                year: '9th c.',
                title: 'Carolingian minuscule',
                gloss: 'Caroline',
                honesty:
                    'Documentary landmarks without a reconstructed facsimile. Carolingian minuscule is a book hand shaped by several traditions and centres.',
                body: 'Early examples appear at Corbie under Maurdramne, followed by reform and consolidation at Tours under Alcuin. This clear, regular minuscule later became a model for humanist writing.',
                sourceLabel: 'BnF · The Carolingian cultural renaissance',
            },
            gothique: {
                year: '13th c.',
                title: 'Textura',
                gloss: 'Gothique',
                honesty: 'A compression diagram, not Fraktur and not a missal Textura facsimile.',
                body: 'More books and less parchment. Writing becomes compressed, broken and textile-like. This is not regression; it is an economy of the page.',
            },
            humaniste: {
                year: '1465',
                title: 'Littera antiqua',
                gloss: 'Romain humaniste',
                honesty:
                    'Cormorant stands in for Jenson; it is not the Venetian punch. Humanists believed they were recovering antiquity while copying Carolingian forms.',
                body: 'Sweynheym and Pannartz printed a roman at Subiaco in 1465; Jenson made another in Venice in 1470. Humanists mistook Carolingian writing for an ancient model — a productive misunderstanding.',
            },
            romain: {
                year: '1530',
                title: 'Punchcut roman',
                gloss: 'Poinçon romain',
                honesty:
                    'The course roman, or its substitute. Italic is not this roman slanted; it is another, chancery-based hand cut by Griffo for Aldus.',
                body: 'Garamond, then much of Western text typography. Stone capitals and handwritten lowercase forms coexist in the same case, then the same file. Fifteen centuries in one glyph set.',
            },
        },
    },
    anatomy: {
        roomLabel: '03 · Anatomy',
        title: 'Naming the parts',
        termNavigation: 'Letter parts',
        modeNavigation: 'Study mode',
        progress: '{{current}} of {{total}}',
        previousTerm: 'Previous definition',
        nextTerm: 'Next definition',
        glyphLabel: 'Show glyph {{glyph}}',
        examples: {
            label: 'Examples · {{term}}',
            glyphs: 'Characters for this definition',
            compare: 'Compare typefaces',
            chooseStudy: 'Choose this example to study it',
            verifiedFiles:
                'These annotated examples retain the course files used to verify the guides. Switch to Explore to inspect the local fonts.',
            projectFace: 'Project typeface',
            roleHint: '{{role}} · {{explanation}}',
            inFamily: 'Show glyph {{glyph}} in {{family}}',
            returnToFace: 'Return to {{family}}',
            displayedFace: 'Displayed typeface: {{family}}',
            sources: 'Definition references',
            noSerif:
                'This sans serif has no serifs. Choose one of the roman examples above to inspect them.',
        },
        annotation: {
            exact: 'Guide verified on this design.',
            unavailable: 'This part cannot be isolated reliably in this example.',
            signedBearing:
                'Signed sidebearing: a negative value means the outline crosses its advance boundary.',
        },
        modes: {
            learn: {
                label: 'Learn',
                description:
                    'Follow the three chapters in order, moving from a canonical example to variations and counterexamples.',
            },
            explore: {
                label: 'Explore',
                description: 'Browse the concepts, characters and reference typefaces freely.',
            },
        },
        chapters: {
            visibleForms: {
                label: 'Visible forms',
                description: 'Strokes and parts that can be located directly in the drawing.',
            },
            spacesOpenings: {
                label: 'Spaces and openings',
                description:
                    'Counters, passages to the outside and distances to advance boundaries.',
            },
            linesMetrics: {
                label: 'Lines and metrics',
                description:
                    'Visible landmarks and font values correspond without always coinciding.',
            },
        },
        exampleRoles: {
            canonical: { label: 'Canonical example' },
            variant: { label: 'Variation' },
            counterexample: { label: 'Counterexample' },
        },
        view: {
            label: 'Glyph view',
            controls: 'Glyph zoom',
            level: 'Zoom level',
            zoomOut: 'Zoom out',
            zoomIn: 'Zoom in',
            fit: 'Fit',
            percent: '{{value}}%',
            fitHint: '100% · fitted view',
            panHint: 'Move: drag or arrow keys',
            showAllGuides: 'Show all font lines',
            focusGuides: 'Return to relevant lines',
        },
        status: {
            loading: 'Reading font file…',
            fileError: 'The font file could not be read.',
            missingGlyph: 'This character is not available in this typeface.',
        },
        metrics: {
            advance: 'Advance',
            leftBearing: 'Left bearing',
            rightBearing: 'Right bearing',
        },
        binocular: {
            yes: 'Double-storey g: a bowl above and a loop below. The lower loop may remain open.',
            no: 'This g has fewer than two closed counters. This alone cannot establish whether an ear or open loop is present; compare the three roman examples provided.',
        },
        footer: 'Outlines and metrics read from the font file{{family}}. A red annotation appears only when its placement has been verified for that glyph and face; otherwise no anatomical guide is drawn.',
        terms: {
            stem: {
                examples:
                    'H: two connected stems; n: two lowercase stems; l: an isolated stem. o is a counterexample: its curve has no distinct vertical stem.',
                exampleNotes: {
                    canonical:
                        'In EB Garamond H, two vertical stems carry the capital’s construction and are joined by a crossbar.',
                    variantA:
                        'In Libre Baskerville n, the two vertical stems establish the basic rhythm of the lowercase.',
                    variantB:
                        'In Bodoni Moda l, the isolated stem exposes its weight and serifs clearly.',
                    counterexample:
                        'EB Garamond o is built as a closed curve and has no distinct vertical stem.',
                },
                title: 'Stem',
                gloss: 'Aste',
                definition:
                    'The main, usually vertical stroke that carries a letter’s construction. The strokes in n and H are stems or uprights; ascender and descender name the portions extending beyond x-height and the baseline.',
            },
            bowl: {
                examples:
                    'o: an almost independent bowl; d: a bowl against a stem; B: two stacked bowls. The open c is a counterexample.',
                exampleNotes: {
                    canonical:
                        'EB Garamond o shows an almost independent bowl: a closed curved stroke around a counter.',
                    variantA:
                        'In Libre Baskerville d, the bowl closes against the stem and shares its join.',
                    variantB: 'Source Serif 4 B stacks two bowls with different proportions.',
                    counterexample:
                        'EB Garamond c remains open, so its curve does not form a fully closed bowl.',
                },
                title: 'Bowl',
                gloss: 'Panse',
                definition:
                    'A closed curved stroke enclosing a counter. In o, the bowl makes up almost the entire visible drawing.',
            },
            counter: {
                examples:
                    'o: a closed counter; c: an open counter; e: an eye beside an aperture. I has no counter.',
                exampleNotes: {
                    canonical:
                        'EB Garamond o encloses a closed counter, represented by an inner contour in the font file.',
                    variantA:
                        'Source Sans 3 c has an open counter whose white space communicates directly with the outside.',
                    variantB:
                        'In Libre Baskerville e, the eye is a closed counter beside the aperture below the bar.',
                    counterexample: 'EB Garamond I has space around it, but no interior counter.',
                },
                title: 'Counter',
                gloss: 'Contrepoinçon',
                definition:
                    'White space partially or entirely enclosed by a letterform. A closed counter often corresponds to an inner contour in the font file; an open counter such as c has no separate contour.',
            },
            serif: {
                examples:
                    'Garalde I: clearly isolated serifs; didone n: very fine serifs; slab E: heavy slabs. Inter n shows their absence.',
                exampleNotes: {
                    canonical:
                        'EB Garamond I clearly isolates its head and foot serifs, with visible bracketing.',
                    variantA:
                        'Bodoni Moda n pushes contrast toward very thin serifs at the ends of its stems.',
                    variantB: 'Roboto Slab E shows heavy, low-contrast slab serifs.',
                    counterexample: 'Inter n is a sans serif: its strokes end without serifs.',
                },
                title: 'Serif',
                gloss: 'Empattement',
                definition:
                    'A small finishing stroke added at the beginning or end of a main stroke. Its form ranges from a hairline to a slab; a sans serif has none.',
            },
            shoulder: {
                examples:
                    'n: one shoulder; h: a shoulder beside an ascender; m: two shoulders. The lower curve in u is not a shoulder.',
                exampleNotes: {
                    canonical:
                        'In EB Garamond n, the shoulder leaves the first stem and descends toward the second.',
                    variantA:
                        'In Libre Baskerville h, the shoulder unfolds beside a tall ascender.',
                    variantB:
                        'Source Serif 4 m repeats two shoulders, making their rhythm easy to compare.',
                    counterexample:
                        'EB Garamond u has a curved lower join, but not the upper shoulder found in n.',
                },
                title: 'Shoulder',
                gloss: 'Épaule',
                definition:
                    'The curved stroke unfolding from a stem in h, m or n. Its tension and join contribute to the typeface’s rhythm.',
            },
            aperture: {
                examples:
                    'Garalde c: a passage between terminals; humanist e: an aperture below the bar; neo-grotesque s: two apertures. o is closed.',
                exampleNotes: {
                    canonical:
                        'EB Garamond c shows the aperture between its two terminals: the interior white space communicates with the outside.',
                    variantA:
                        'In Source Sans 3 e, the aperture connects the counter to the outside below the bar.',
                    variantB: 'Inter s has two tighter apertures facing in opposite directions.',
                    counterexample:
                        'EB Garamond o encloses its counter completely and therefore has no aperture.',
                },
                title: 'Aperture',
                gloss: 'Ouverture',
                definition:
                    'The passage connecting a partially enclosed counter to the outside. Its width and direction vary strongly between typefaces.',
            },
            terminal: {
                examples:
                    'c: two terminals; s: directed endings; f: the end of the hook. On a serif I, the stroke endings are serifs.',
                exampleNotes: {
                    canonical:
                        'EB Garamond c exposes two free stroke endings, each with its own cut.',
                    variantA:
                        'Libre Baskerville s has two terminals whose directions balance the spine.',
                    variantB: 'Source Serif 4 f ends freely at the tip of its upper hook.',
                    counterexample:
                        'On EB Garamond I, the main stroke ends in serifs rather than plain terminals.',
                },
                title: 'Terminal',
                gloss: 'Terminaison',
                definition:
                    'The free end of a stroke that does not carry a serif. It may be ball-shaped, tapered, teardrop-shaped or cut.',
            },
            crossbar: {
                examples:
                    'H: a bar between stems; A: a bar between diagonals; e: an interior bar. In t, it is more precisely a cross stroke.',
                exampleNotes: {
                    canonical: 'In EB Garamond H, the horizontal crossbar joins two capital stems.',
                    variantA:
                        'In Libre Baskerville A, the crossbar connects two diagonals and controls the inner opening.',
                    variantB: 'In Source Serif 4 e, the bar crosses the form and borders the eye.',
                    counterexample:
                        'The horizontal stroke in EB Garamond t crosses a stem and is distinguished as a cross stroke in English glossaries.',
                },
                title: 'Crossbar',
                gloss: 'Barre',
                definition:
                    'A horizontal stroke joining two strokes or crossing a form, as in H, A or e. The stroke on t or f may be distinguished as a cross stroke.',
            },
            ear: {
                examples:
                    'Compare g in three romans: the ear changes in angle, length and join. The single-storey Jost g has none.',
                exampleNotes: {
                    canonical:
                        'The double-storey EB Garamond g has a clear ear at the upper right of its bowl.',
                    variantA:
                        'The ear of Libre Baskerville g changes angle and length while keeping the same anatomical position.',
                    variantB:
                        'In Source Serif 4, the quieter join between the ear and g provides a third comparison.',
                    counterexample:
                        'The single-storey Jost g has neither the upper bowl nor the ear of a double-storey g.',
                },
                title: 'Ear',
                gloss: 'Oreille',
                definition:
                    'A small projection from the bowl of g, usually at the upper right. Its presence depends on the design, not just the number of storeys.',
            },
            loop: {
                examples:
                    'Compare double-storey g forms: lower-lobe width, opening and link vary. The single-storey Jost g has no such construction.',
                exampleNotes: {
                    canonical:
                        'EB Garamond g has a lower lobe connected to the upper bowl by a narrow link.',
                    variantA:
                        'In Libre Baskerville, the lower loop changes in width, axis and connection.',
                    variantB:
                        'Source Serif 4 g shows that a loop may remain partly open while still belonging to a double-storey g.',
                    counterexample:
                        'The single-storey Jost g descends in one movement and lacks the lower loop of a double-storey g.',
                },
                title: 'Loop',
                gloss: 'Boucle',
                definition:
                    'The lower lobe of a double-storey g, connected to the upper bowl by a link. It often encloses a counter and may remain partly open.',
            },
            tail: {
                examples:
                    'Garalde Q and didone Q: very different tails; y: a descender that may act as a tail. j remains primarily a descender.',
                exampleNotes: {
                    canonical:
                        'In EB Garamond Q, the tail extends the oval and exits below the baseline.',
                    variantA:
                        'Bodoni Moda Q turns the tail into a more contrasting and spectacular gesture.',
                    variantB:
                        'The descender of Libre Baskerville y extends into a curved exit that some glossaries call a tail.',
                    counterexample:
                        'The descent of EB Garamond j is primarily a descender; not every descending part is automatically a tail.',
                },
                title: 'Tail',
                gloss: 'Queue',
                definition:
                    'An often descending and sometimes decorative extension, especially characteristic of Q. Depending on the glossary, the term may also cover y or the diagonal stroke of R.',
            },
            ascender: {
                examples:
                    'd: an ascender above the bowl; h: above the shoulder; l: an isolated ascender. Á shows why the hhea metric may sit higher.',
                exampleNotes: {
                    canonical:
                        'In EB Garamond d, the ascender is the visible portion of the stem above x-height.',
                    variantA:
                        'In Libre Baskerville h, the ascender rises above x-height before the shoulder begins.',
                    variantB:
                        'Source Serif 4 l isolates the ascender and makes its visible height easy to read.',
                    counterexample:
                        'The accent on Á may push vertical bounds and line-layout metrics higher without becoming a lowercase ascender.',
                },
                title: 'Ascender',
                gloss: 'Hampe',
                definition:
                    'The visible part of a lowercase letter rising above x-height. It must not be confused with hhea or OS/2 ascender values, which serve line layout and may sit higher.',
            },
            descender: {
                examples:
                    'p: a straight descender; y: a curved descent; g: a loop below the line. A Q tail is not a lowercase descender.',
                exampleNotes: {
                    canonical:
                        'In EB Garamond p, the descender extends the stem below the baseline.',
                    variantA:
                        'Libre Baskerville y descends below the baseline with a curved, diagonal stroke.',
                    variantB:
                        'In Source Serif 4 g, the loop occupies the descender zone below the baseline.',
                    counterexample:
                        'Bodoni Moda Q may extend below the baseline, but that capital extension is a tail rather than a lowercase descender.',
                },
                title: 'Descender',
                gloss: 'Jambage inférieur',
                definition:
                    'The visible part of a lowercase letter extending below the baseline. The hhea or OS/2 descender value is a separate line-layout metric.',
            },
            baseline: {
                examples:
                    'n and H: resting on the line; p: bowl above and descender below. o may overshoot slightly while appearing aligned.',
                exampleNotes: {
                    canonical:
                        'The feet of EB Garamond n’s stems align directly with the baseline.',
                    variantA:
                        'The flat base of Libre Baskerville H aligns with the same horizontal reference.',
                    variantB:
                        'In Source Serif 4 p, the bowl stays above while the descender crosses the baseline.',
                    counterexample:
                        'EB Garamond o may dip slightly below the baseline through optical overshoot while still appearing aligned.',
                },
                title: 'Baseline',
                gloss: 'Ligne de base',
                definition: 'The line on which letters sit: y = 0 in the font file.',
            },
            xheight: {
                examples:
                    'x: the reference letter; n: a top near the guide; e: a comparable height. o may overshoot slightly for optical correction.',
                exampleNotes: {
                    canonical:
                        'The flat top of EB Garamond x gives the most direct reference for x-height.',
                    variantA: 'The top of Libre Baskerville n’s shoulder sits around x-height.',
                    variantB:
                        'Source Serif 4 e compares the apparent height of a curved, barred form.',
                    counterexample:
                        'EB Garamond o may rise slightly above x-height; this optical overshoot does not change the metric.',
                },
                title: 'x-height',
                gloss: 'Hauteur d’x',
                definition:
                    'The vertical reference from the baseline to the top of unextended lowercase forms. When present, OS/2 sxHeight defines that value in the font; otherwise the outline height of x serves as a fallback observation.',
            },
            capheight: {
                examples:
                    'H, E and T: flat tops; O: a round top that may overshoot the guide to appear equally tall.',
                exampleNotes: {
                    canonical: 'EB Garamond H measures cap height from the baseline to a flat top.',
                    variantA:
                        'Libre Baskerville E confirms the same guide with another flat-topped capital.',
                    variantB: 'Source Serif 4 T gives a third flat reading of cap height.',
                    counterexample:
                        'Bodoni Moda O may overshoot the guide for optical correction without defining a different cap height.',
                },
                title: 'Cap height',
                gloss: 'Hauteur de capitale',
                definition:
                    'The vertical reference from the baseline to the top of flat capitals. When present, OS/2 sCapHeight defines that value in the font; otherwise the outline height of a flat capital such as H serves as a fallback observation. It remains distinct from visible ascender height: depending on the typeface, d may rise above H.',
            },
            sidebearing: {
                examples:
                    'A and H: bearings around oblique or straight sides; T: a sometimes very tight or negative bearing. V distinguishes bearings from pair kerning.',
                exampleNotes: {
                    canonical:
                        'EB Garamond A shows two signed lateral distances between its oblique outlines and the advance boundaries.',
                    variantA:
                        'Libre Baskerville H shows sidebearings set around two straight stems.',
                    variantB:
                        'Bodoni Moda T may have a very small or negative bearing, with ink crossing an advance boundary.',
                    counterexample:
                        'Source Serif 4 V has its own sidebearings; correcting the gap in a pair such as AV is kerning.',
                },
                title: 'Sidebearing',
                gloss: 'Approche',
                definition:
                    'The signed distance between the ink and each advance boundary of a glyph. It may be positive, zero or negative. Kerning is an additional correction applied to a pair.',
            },
        },
    },
    classification: {
        roomLabel: '04 · Classification',
        title: 'Vox, without naivety',
        currentClass: '{{faceName}}, according to the system: {{className}}.',
        belongs: ' This is its entry.',
        different: ' The open entry is {{className}}.',
        methodology:
            'Maximilien Vox, 1954. ATypI used the system and retired it in 2021: it is too Latin-centred, too deaf to hybrids and too weak once a font becomes variable. We keep it as a workshop lens, not a law.',
        courseHits: 'In the course: {{faces}}{{substitute}}.',
        substitute: ' (substitute)',
        exampleAbbr: 'ex.',
        exercise: 'Exercise: classify five letters',
        entries: {
            humane: {
                period: 'Venice, 1470',
                cue: 'Pen stress, oblique e crossbar, low contrast.',
                definition:
                    'One of the major early Venetian romans. Jenson, 1470: handwriting still visible in metal type.',
                missing: 'No example is available.',
            },
            garalde: {
                period: 'Paris / Venice, 16th c.',
                cue: 'Oblique stress, clearer contrast, independent italic.',
                definition: 'Aldus, Griffo and Garamond: a vehicle for printed French.',
                missing: 'No example is available.',
            },
            reale: {
                period: '18th–20th c.',
                cue: 'A more upright axis, greater contrast, living irregularities.',
                definition:
                    'Baskerville, then Times: a transitional text face, not a garalde in disguise.',
                missing: 'No example is available.',
            },
            didone: {
                period: 'Empire',
                cue: 'Vertical axis, hairline serifs, strong contrast.',
                definition:
                    'Didot and Bodoni. Sovereign display faces whose text legibility depends heavily on cut and optical size.',
                missing: 'No example is available.',
            },
            mecane: {
                period: '1815',
                cue: 'Slab serifs and an industrial construction.',
                definition:
                    'The Egyptian arrives in posters. Figgins shows one of the earliest known slab-serif display faces.',
                missing: 'No example is available.',
            },
            linealeGrotesque: {
                period: '19th c.',
                cue: 'No serifs, an awkward g and irregular drawing.',
                definition: 'Akzidenz and Franklin: the early sans serifs, still visibly handmade.',
                missing: 'No example is available.',
            },
            linealeNeo: {
                period: '1957',
                cue: 'Horizontal terminals, closed a, regular rhythm.',
                definition:
                    'Helvetica and Univers. Neutrality as a programme — debatable, which is part of the lesson.',
                missing: 'No example is available.',
            },
            linealeGeometric: {
                period: '1927',
                cue: 'Circle, square and triangle. No ductus.',
                definition: 'Futura: an o that does not descend from the broad pen.',
                missing: 'No example is available.',
            },
            linealeHumanist: {
                period: '1928–1975',
                cue: 'Open apertures, double-storey g or calligraphic R; anti-grotesque.',
                definition: 'Gill, then Frutiger: legible in motion, not a softened Helvetica.',
                missing: 'No example is available.',
            },
            incise: {
                period: 'stone → 20th c.',
                cue: 'Flared terminals, as if carved.',
                definition:
                    'Trajan and Optima. Incised faces are neither sans serifs nor garaldes.',
                missing:
                    'Optima / Trajan still need to be supplied. Cinzel in Writing is not an incised text face.',
            },
            scripte: {
                period: 'chancery',
                cue: 'Linked letters and a writing slope.',
                definition: 'Scripts imitate a connected hand. They are not slanted romans.',
                missing: 'The course library contains no script face.',
            },
            manuaire: {
                period: 'formal hand',
                cue: 'Decorated-letter drawing rather than joined cursive.',
                definition:
                    'Manual faces evoke the hand one letter at a time, like decorated capitals.',
                missing: 'The course library contains no manual face.',
            },
            mono: {
                period: '1855 / 1955',
                cue: 'One advance width and no kerning.',
                definition:
                    'The machine imposes the grid. Courier is not a free-spaced slab serif.',
                missing: 'No example is available.',
            },
        },
        drill: {
            completion:
                'The system helps you see. It lies as soon as a face is hybrid, or when a substitute is not the original. That is the lesson.',
            restart: 'Try again',
            back: 'Back to the grid',
            substitute: 'Substitute: {{cssFamily}}, not {{faceName}}. {{trap}}',
            question: 'Which Vox class is intended?',
            correct: 'Yes.',
            incorrect: 'No — {{className}}.',
            abandon: 'Leave exercise',
            showScore: 'Show score',
            nextLetter: 'Next letter',
            traps: {
                garaldeA: 'Look at the stress and the construction of a.',
                didoneO: 'Look at the vertical axis and contrast.',
                geoO: 'Classify the form, not the commercial name.',
                grotG: 'The still-awkward g points to the nineteenth century, not Haas in 1957.',
                neoR: 'The leg of R already gives it away.',
                monoM: 'Even m must fit the single advance width.',
            },
        },
    },
    machine: {
        roomLabel: '05 · Machine',
        title: 'The carriage advances one unit',
        labels: {
            machine: 'Typewriter',
            romanGaramond: 'Roman (Garamond)',
            substituteAbbr: 'sub.',
            input: 'Type',
            inspectCharacter: 'Inspect character',
            chooseCharacter: 'Choose a character',
            fixedPitch: 'Fixed pitch',
            gloss: 'Chasse fixe',
            space: 'space',
            units: 'font units',
        },
        samples: { mm: 'millimetre', im: 'i / m', av: 'AV', ham: 'Quick fox' },
        copy: {
            body: 'IBM, Howard Kettler, 1955. Every character pays the same rent: narrow i and wide m, period and W. The carriage cannot move back half an em. There is no kerning because the metal typebars would collide.',
            selectric:
                'The Selectric (1961) replaces typebars with a ball. The gesture changes, the pitch does not. Its exception — the Composer, 1966 — is already a different machine because it becomes proportional again.',
            honesty:
                'Courier Prime, OFL. It is neither IBM Courier nor a Selectric ball. It is accurate enough to teach fixed pitch.',
            next: 'Kerning corrects roman type, not the typewriter. Room 08.',
        },
        status: { loading: 'Reading font file…', advance: '{{character}}, advance {{advance}}' },
        metrics: {
            pair: 'Typewriter i: {{iM}} em. The m: {{mM}} em. Same pitch. In {{faceName}}{{substitute}}: {{iR}} / {{mR}}.',
            ratio: '‘{{text}}’ occupies {{ratio}} of the typewriter line. Both rows are set glyph by glyph from the hmtx table, without kerning.',
        },
    },
    file: {
        roomLabel: '06 · File',
        title: 'The file is not the letter',
        layerNavigation: 'Font-file layers',
        glyphLabel: 'Show glyph {{glyph}}',
        selectionGroups: { glyphs: 'Glyphs to inspect' },
        status: {
            loading: 'Reading font file…',
            fileError: 'The font file could not be read.',
        },
        layers: {
            contours: {
                title: 'Outlines',
                gloss: 'Contours',
                copy: 'Move a square to change an outline point. Move a red circle to bend the curve. TrueType uses quadratic curves; CFF uses cubic curves. WOFF2 can wrap either format.',
            },
            tables: {
                title: 'Tables',
                gloss: 'Tables',
                copy: 'An OpenType font is a directory: name, OS/2, hmtx, glyf or CFF, and GPOS. We read what is in this file, not a generic diagram.',
            },
            variable: {
                title: 'Variable',
                gloss: 'Variable',
                copy: 'A variable font contains a design space. Adjust its axes and compare the result with a fixed instance: the browser interpolates the shapes defined by the designer.',
            },
        },
        outline: {
            quadratic: 'TrueType · quadratic',
            cubic: 'CFF · cubic',
            mixed: 'Mixed',
            empty: 'No outline',
        },
        summaries: {
            plot: '{{outline}}. {{quadratic}} quadratic curves, {{cubic}} cubic curves and {{lines}} line segments on this {{char}}.',
            file: '{{postscriptName}}. {{glyphs}} glyphs, {{units}} font units.',
            sheet: '{{familyName}} · {{glyphs}} glyphs{{points}}',
            points: ' · {{count}} points on this glyph',
        },
        tables: {
            envelope: 'Container. It is not a third outline format.',
            outlines: 'Outlines',
            quadratic: 'TrueType: one control point per curve.',
            cubic: 'PostScript: two handles per curve.',
            head: 'Em square: {{units}} font units.',
            hmtx: '“{{glyph}}”: {{advance}}-unit advance, LSB {{left}}, RSB {{right}}.',
            hmtxUnavailable: 'No readable horizontal metrics for this glyph.',
            os2: 'Declared heights when available; otherwise the parser measures H and x.',
            noFeatures: 'No features are declared.',
            noFvar: 'The parser announces no axis. Check the directory for fvar presence.',
        },
        editor: {
            instruction: 'Drag a point or handle to try it.',
            reset: 'Reset drawing',
            canvas: 'Editable outline of glyph {{char}}',
            selection: 'Selected point',
            point: '{{kind}} {{index}}',
            anchor: 'Outline point',
            handle: 'Handle',
            x: 'Point X coordinate',
            y: 'Point Y coordinate',
            original: 'Compare with original outline',
            legend: '■ outline point · ○ handle',
            keyboard:
                'Keyboard: choose a point, then adjust X and Y. On the drawing: arrows = 1 unit, Shift = 10.',
            local: 'Local experiment: the font file stays intact. Changing glyph or view resets the drawing.',
        },
        variable: {
            opticalSize: 'Optical size',
            text: '9 · text',
            display: '144 · display',
            family: 'Fraunces · one file, four axes',
            fixed: 'Fixed reference',
            live: 'Variable instance',
            sample: 'Text to compare',
            weight: 'Weight',
            softness: 'Softness',
            wonk: 'Quirks',
            size: 'Shared display size',
            axes: 'Variation axes',
            reset: 'Reset axes',
            fontError: 'Fraunces Variable could not be loaded.',
            comparison:
                'Same file, same text, same display size. Left: an instance fixed at 400 / 72. Right: your settings. Optical size changes the drawing, not its displayed size.',
            staticExplanation:
                'Static: each face has a fixed drawing. A family is generally distributed as several files, such as Regular and Bold.',
            variableExplanation:
                'Variable: one file contains axes and variation data. Intermediate positions are calculated within the bounds defined by the designer.',
            axisExplanation:
                'wght controls weight; opsz adapts the drawing to its intended size. SOFT and WONK are specific to Fraunces: softer shapes and quirks enabled at 1. fvar declares the axes; gvar or CFF2 carry outline variations.',
            standard: 'Understand the OpenType Variations standard',
        },
        honesty:
            'Demonstration in Fraunces Variable, OFL (Undercase Type), regardless of the course family. The fixed reference uses the same variable file to isolate the effect of the axes. OpenType Variations has been a standard since 2016; static fonts remain valid.',
        next: 'Aliasing and hinting are in room 07. The opsz axis is not zoom.',
    },
    raster: {
        roomLabel: '07 · Raster',
        title: 'The screen is not metal type',
        layerNavigation: 'Raster layers',
        glyphLabel: 'Show glyph {{glyph}}',
        sizeLabel: '{{size}} CSS pixels',
        selectionGroups: {
            glyphs: 'Glyphs to rasterize',
            sizes: 'Rasterization sizes',
        },
        layers: {
            pixels: {
                title: 'Pixels',
                gloss: 'Aliasing',
                copy: 'The outline is continuous; the display is a grid. At 11 px a letter is a handful of squares. Grey is not ink: it is browser antialiasing.',
            },
            hinting: {
                title: 'Hinting',
                gloss: 'Hinting',
                copy: 'Hinting adjusts outlines to the grid during rasterisation. This Canvas view cannot inspect the current file’s instructions. Its threshold is an educational binary simulation. The FreeType comparison below uses identified files and settings.',
            },
            opsz: {
                title: 'opsz',
                gloss: 'Taille optique',
                copy: 'The same CSS size can use a different drawing. opsz 9 at 11 px is a text cut; opsz 144 at 11 px is an overly thin display cut, not zoom. The axis follows size when allowed; forcing it is a text-setting error.',
            },
        },
        labels: {
            browser: 'Browser',
            threshold: '45% threshold',
            stem: 'The n stem measures {{stem}} CSS px at {{size}} px. Below two pixels is exactly where hinting used to help.',
            honesty:
                'One square represents one CSS pixel, not one display pixel. This screen’s dpr is {{dpr}}. This view uses Canvas 2D; its underlying system engine is not identified by this API.',
            rasterError: 'Rasterisation failed',
            canvas: '{{char}} at {{size}} CSS pixels{{threshold}}',
            thresholdSuffix: ', thresholded',
            bodySize: '{{size}} px body',
            auto: 'opsz auto ({{size}})',
            forced: 'opsz 144 forced',
        },
        next: 'Sidebearings and kerning are in room 08. We do not yet have the space between letters here, only the space between pixels.',
    },
    spacing: {
        roomLabel: '08 · Spacing',
        title: 'White space is part of the drawing',
        layerNavigation: 'Spacing layers',
        layers: {
            approche: {
                title: 'Sidebearings',
                gloss: 'Approche',
                copy: 'Sidebearings are stored in the file: the white space to the left and right of each letter. Tracking (letter-spacing) is a uniform addition made afterwards. It is not kerning.',
            },
            crenage: {
                title: 'Kerning',
                gloss: 'Crénage',
                copy: 'Kerning is not tracking. It belongs to a pair — A followed by V — rather than every letter. Here we read the WOFF2’s GPOS kern data with fontkit, not HarfBuzz or the browser’s CSS font-kerning.',
            },
            interligne: {
                title: 'Leading',
                gloss: 'Interlignage',
                copy: 'Leading is not padding. It is the distance between baselines. The file metric is ascent − descent + lineGap. A CSS line-height of 1.2 is not that metric.',
            },
        },
        controls: {
            customText: 'Custom text',
            customTextPlaceholder: 'Enter a word or short phrase…',
            tracking: 'Tracking {{value}}',
            trackingLabel: 'Tracking',
            leading: 'Leading {{value}} em',
            leadingLabel: 'Leading',
            metric: 'font metric',
            kernOn: 'kern on',
            kernOff: 'kern off',
            noKern: 'no kern data',
        },
        status: { loading: 'Reading font file…', fileError: 'The font file could not be read.' },
        details: {
            glyph: '{{char}} · left bearing {{left}} · right bearing {{right}} · advance {{advance}}',
            tracking: 'Tracking {{value}} on every pair — not a kerning table.',
            pair: 'Pair {{pair}}: {{delta}}. Ink gap {{raw}} without kerning{{kerned}}',
            pairKerned: ', {{gap}} with it.',
            pairNoKern:
                'This file has no kern table. Pair {{pair}} keeps its hmtx advances, as in room 05.',
            leading:
                'Font metric {{metric}} em · ascent {{ascent}}, descent {{descent}}, lineGap {{lineGap}} / {{units}}. {{collision}}',
            collision: 'Descenders cross ascenders: too tight for text.',
            honesty:
                'Ligatures are disabled to isolate kerning. Unkerned advance widths were room 05; the listed kern table was room 06. Here we apply it.',
            next: 'Hierarchy and rhythm are in room 09. We do not yet have scale here, only the space between letters and lines.',
        },
        stages: {
            runAria: 'Glyph sidebearings',
            selectGlyph: 'Select glyph {{char}}',
            kernAria: 'Pair with and without kerning',
            lines: [
                'Write to be read, not merely seen.',
                'The white between lines is not empty.',
                'It is the breathing room of text.',
            ],
            leading: '{{size}} px body · {{line}} px between baselines{{suffix}}',
            metricSuffix: ' · font metric',
            cssSuffix: ' · common CSS default',
            tightSuffix: ' · one em, too tight',
        },
    },
    scale: {
        roomLabel: '09 · Scale',
        title: 'Display type is not enlarged body text',
        layerNavigation: 'Scale layers',
        layers: {
            roles: {
                title: 'Roles',
                gloss: 'Rôles',
                copy: 'Hierarchy is not zoom. One face and one weight can play three roles: display, deck and body. Display spacing tightens while body leading opens. Two typefaces belong to room 10.',
            },
            rapport: {
                title: 'Ratio',
                gloss: 'Rapport',
                copy: 'Sizes are related by a ratio, not chosen as three random values. A perfect fifth of 1.5 turns 12 px body into 18 px deck and 27 px display. This is neither a foundry scale nor room 07’s opsz axis; it is a compositor’s interval.',
            },
            mesure: {
                title: 'Measure',
                gloss: 'Mesure',
                copy: 'A classic measure holds about 45 to 75 characters. CSS ch is the advance of zero, not an average letter or a space. In a monospaced face 66 ch means 66 characters; in a garalde zero is wider than the average body-text character.',
            },
        },
        modes: {
            plat: {
                title: 'Flat',
                gloss: 'Plat',
                detail: 'Everything uses the body size: a page without a voice.',
            },
            zoom: {
                title: 'Zoomed',
                gloss: 'Agrandi',
                detail: 'Sizes follow the ratio but spacing and leading do not. This is zoom.',
            },
            roles: {
                title: 'Roles',
                gloss: 'Rôles',
                detail: 'The weight stays the same. Display spacing tightens while body leading opens.',
            },
        },
        ratios: {
            seconde: { title: 'Major second', gloss: 'Seconde' },
            tierceM: { title: 'Minor third', gloss: 'Tierce m.' },
            tierceMajor: { title: 'Major third', gloss: 'Tierce M.' },
            quarte: { title: 'Perfect fourth', gloss: 'Quarte' },
            quinte: { title: 'Perfect fifth', gloss: 'Quinte' },
            or: { title: 'Golden ratio', gloss: 'Nombre d’or' },
        },
        controls: {
            measure: 'Measure {{value}} ch',
            measureLabel: 'Measure in ch',
            modeOptions: 'Hierarchy mode',
            ratioOptions: 'Scale ratio',
            baseOptions: 'Base size',
            measureOptions: 'Measure presets',
        },
        page: {
            title: 'Write to be read',
            deck: 'A page has three voices, not three typefaces. Display type is not enlarged body text.',
            body: 'A book is not set like a screen. French text expects accented capitals, a narrow space before a colon and typographic quotation marks. A text Garamond is not a display Garamond: weight and spacing change, while the italic still carries the pen.',
        },
        details: {
            ratio: '{{title}} · {{gloss}} · {{value}} → {{sizes}}. Body × ratio⁰,¹,².',
            measure:
                'Zero {{zero}} em · mean body-text character {{mean}} em. {{ch}} ch ≈ {{signs}} characters of this text. For 66 characters, use {{for66}} ch.',
            honesty:
                'A CSS scale (base × ratioⁿ) is not a Didot point size. The same file is merely enlarged here. Display may escape the measure; body text may not.',
            next: 'Font pairing is in room 10. Here one face plays three roles.',
        },
    },
    pairing: {
        roomLabel: '10 · Font pairing',
        title: 'Two families, one page',
        layerNavigation: 'Font-pairing layers',
        layers: {
            voix: {
                title: 'Voices',
                gloss: 'Voix',
                copy: 'Pairing distributes heading and text roles. Compare size, weight, proportions and texture. Two serifs can work when their roles remain clear; classification alone does not decide.',
            },
            xheight: {
                title: 'x-height',
                gloss: 'Hauteur d’x',
                copy: 'The same CSS size does not produce the same x-height. Align the x forms, not the pixel values. The figures come from these WOFF2 files’ OS/2 tables, not visual guessing.',
            },
            pieges: {
                title: 'Traps',
                gloss: 'Pièges',
                copy: 'Examine three situations: one file under two names, similar textures, and fine details at small sizes. The result depends on the file, settings and output medium.',
            },
        },
        controls: {
            partner: 'Partner face',
            substituteAbbr: 'sub.',
            swap: 'Swap roles',
            matched: 'x-heights aligned',
            sameSize: 'same size',
            sizePair: '{{faceA}} at {{sizeA}} px · {{faceB}} at {{sizeB}} px',
        },
        traps: {
            fichier: {
                title: 'Same file',
                verdict:
                    'The course’s Gill Sans and Frutiger both load Source Sans 3. This is a study of different roles within one family.',
            },
            cousins: {
                title: 'Same colour',
                verdict:
                    'Two romans with similar textures need a clear hierarchy. Try different roles, sizes, weights and spacing before reaching a conclusion.',
            },
            corps: {
                title: 'Didot body text',
                verdict:
                    'At small sizes, this file’s fine strokes may lose definition. Check the actual rendering and consider an optical cut designed for text.',
            },
        },
        page: {
            title: 'Making typefaces coexist',
            body: 'A book is not set like a screen. French text expects accented capitals, a narrow space before a colon and typographic quotation marks. Two families can converse when one displays and the other reads — not when they fight for the same role.',
            pairing: '{{title}}{{titleSubstitute}} → {{body}}{{bodySubstitute}}',
        },
        status: {
            loading: 'Reading font files…',
            fileError: 'One of the font files could not be read.',
            noGlyph: 'No n glyph.',
        },
        details: {
            voices: 'Display {{title}} ({{titleClass}}) · body {{body}} ({{bodyClass}}).{{note}} {{substitute}}',
            localReference:
                'A local reference changes this example. The course verdict applied to the bundled fonts: compare the files actually loaded now.',
            oneFace: ' One face only: that was room 09.',
            sameFile: ' The same file is used under two names.',
            substitute: '{{face}} is rendered with {{cssFamily}}.',
            xheight:
                '{{faceA}} {{xA}} em · {{faceB}} {{xB}} em. To align x-heights, set {{faceB}} at {{matched}} px when {{faceA}} is {{base}} px{{sameFile}}',
            sameFileRatio: '. Same file: the ratio is 1.',
            period: '.',
            honesty:
                'Jost is not Futura and Inter is not Helvetica. The course’s Gill and Frutiger share one file. No pairing algorithm is involved.',
            next: 'Build a glyph in room 11. Nothing was drawn here; the faces were made to coexist.',
            xheightAria: 'n in {{faceA}} and {{faceB}}{{mode}}',
            aligned: ', x-heights aligned',
            cssSize: ', same CSS size',
        },
    },
    figmaRoom: {
        roomLabel: '11 · To Figma',
        title: 'Where to begin',
        layerNavigation: 'Figma layers',
        layers: {
            cadran: {
                title: 'Em square',
                gloss: 'Cadran',
                copy: 'Do not draw a–z all at once. Each family has reference letters, shown in order in the Reference tab. The frame is advance width × em size. Use a UPM grid, snap to pixels and keep overshoots on dashed guides.',
            },
            calques: {
                title: 'Layers',
                gloss: 'Regular / Bold',
                copy: 'Begin with the reference letters in Regular, then Bold. Keep the same number of points. Bold thickens the stems. The word under the em square is not Hamburgevons; it is the word that tests this family.',
            },
            exporter: {
                title: 'Workshop kit',
                gloss: 'Kit TD',
                copy: 'The kit contains a three-hour SESSION.txt tailored to this family, a checklist and atelier-figma.json. In the plugin, import the character set and draw the reference letters first. Then export atelier.json to room 12.',
            },
        },
        controls: {
            copied: 'Copied',
            clipboardDenied: 'Clipboard denied',
            copySvg: 'Copy SVG',
            kit: 'Workshop kit',
            charset: 'Character set',
            pack: 'SVG pack',
        },
        status: { loading: 'Reading font file…', fileError: 'The font file could not be read.' },
        metrics: {
            frame: 'Frame',
            grid: 'Grid',
            baseline: 'Baseline',
            bearings: 'Sidebearings',
            advance: 'advance',
        },
        details: {
            grid: 'Figma → Layout grid → Grid → {{unit}}. Snap to pixel.',
            topology:
                'Use matching Regular / Bold topology on these reference letters first. Bold thickens stems; do not add points.',
            outsideCharset: 'Outside the character set.',
            honesty:
                'The ghost is the course substitute. Figma draws; Fontra validates and exports the TTF.',
            next: 'Draw the reference letters, then derive the rest. Italics are in room 14, after the roman.',
        },
    },
    variableRoom: {
        roomLabel: '13 · Variable',
        title: 'Two drawings, one axis',
        layerNavigation: 'Variable-font layers',
        layers: {
            masters: {
                title: 'Masters',
                gloss: 'Masters',
                copy: 'Interpolate the family’s reference letters first. Bold is a second compatible master, not an independent drawing: contours, order, point types and corresponding components must match. “+ New glyph” adds a letter to both masters at once.',
            },
            axe: {
                title: 'Axis',
                gloss: 'Axe',
                copy: 'The slider travels through a real variable font, compiled here from your two masters: one file, every weight from 400 to 700. The proof word changes with the family. An OTF instance freezes one weight.',
            },
            fontmake: {
                title: 'fontmake',
                gloss: 'Compile',
                copy: 'The variable .ttf compiled here is enough to try the font. A family you can ship needs more (kerning, hinting, complete names): open the zip in Fontra Pak, verify that the reference letters interpolate, then export TTF. Windows and macOS install the same file.',
            },
        },
        controls: {
            regular: 'Regular 400',
            bold: 'Bold 700',
            instance: 'OTF instance',
            variableFont: 'Variable font .ttf',
            glyph: 'Master glyph',
            newGlyph: '+ New glyph',
            removeGlyph: 'Delete “{{char}}”',
            quickWeight: 'Axis preview: weight {{value}}',
            copied: 'Copied',
            copyFontmake: 'Copy fontmake',
            package: 'UFO + designspace',
            import: 'SVG / atelier.json',
            reset: 'Return to constructed n',
            weight: 'Weight {{value}}',
        },
        status: {
            loading: 'Reading font file…',
            fileError: 'The font file could not be read.',
            noMaster: 'No master.',
            unreadable: 'Unreadable file.',
            fileTooLarge: 'This file exceeds the {{max}} MiB import limit.',
            incompatibleCount:
                'The command counts differ ({{regular}} / {{bold}}), so interpolation breaks.',
            incompatibleTypes: 'Point types do not match. Both masters need the same topology.',
        },
        details: {
            compatible: 'n: {{count}} compatible commands. o: {{o}}{{source}}',
            yes: 'compatible',
            figmaSource: ' · Figma masters from room 12.',
            frozen: 'Weight {{weight}}: one position on the axis, read from the same file. “OTF instance” freezes it into a static file.',
            honesty:
                'If Figma added points to Bold, Fontra will reject the axis. Correct the layers and export atelier.json again.',
            next: 'Italic is not a slanted roman. Room 14.',
        },
    },
    variableFile: {
        live: 'Variable font compiled here',
        liveNote: 'One file; the slider only moves a position along its axis.',
        unavailable: 'This browser cannot load the compiled font; you can still download it.',
        instances: 'The named instances of the file',
        inside: 'Inside the file',
        insideIntro:
            'Only one drawing is stored in full: the Regular. The Bold exists only as offsets, point by point.',
        size: '{{bytes}} bytes · {{glyphs}} glyphs · {{points}} points',
        tableBytes: '{{value}} B',
        tables: {
            glyf: 'The Regular outline, as quadratic curves.',
            gvar: 'For each point, its move towards the Bold.',
            fvar: 'The wght axis, from 400 to 700, and its named instances.',
            HVAR: 'How advance widths vary along the axis.',
            STAT: 'The style names shown in font menus.',
        },
        frozenTitle: 'Glyphs frozen on the axis',
        frozen: {
            'missing-bold': '“{{char}}”: no drawing in the Bold master.',
            incompatible: '“{{char}}”: the two masters do not share a structure.',
        },
    },
    spacingWorkshop: {
        roomLabel: '17 · Sidebearings',
        title: 'n is the unit',
        layerNavigation: 'Sidebearing layers',
        layers: {
            n: {
                title: 'n',
                gloss: 'Control',
                copy: 'Do not space by vague visual instinct; begin with n. The white between two n forms should hold the counter of n — a little less, never more. nnnn is a stave, not a word.',
            },
            preuve: {
                title: 'nonon',
                gloss: 'Proof',
                copy: 'nonon is the proof: stem against round. If nnnn and oooo hold but nonon shows stripes, n–o is too open. A straight next to a curve needs less white.',
            },
            capitale: {
                title: 'H',
                gloss: 'Caps',
                copy: 'Use the same method at another scale. H is the capital n; HOHO is the capital nonon. Do not copy n’s sidebearings because capitals have their own unit.',
            },
        },
        status: { loading: 'Reading font file…', fileError: 'The font file could not be read.' },
        metrics: {
            counter: '{{char}} counter',
            left: 'Left bearing',
            right: 'Right bearing',
            gap: '{{pair}} gap',
            units: 'units',
        },
        calls: {
            tooOpen: 'Too open — the word falls apart.',
            tooTight: 'Too tight — the colour becomes dark.',
            wide: 'A little wide. It can tighten.',
            tight: 'A little tight. The counter spills over.',
            holds: 'The rhythm holds.',
            ratio: 'gap / counter = {{ratio}} — a threshold, not a law',
            mixed: '{{pair}} is as open as {{reference}}. The round should tighten.',
            monospaced:
                'Fixed pitch. n is not a unit because every letter has the same advance. This is not sidebearing design.',
        },
        stage: { aria: 'Sidebearing rhythm', selectGap: 'Select the {{pair}} gap' },
        honesty:
            'This is not a formula. Counter = gap is a starting point, not a law. Didones tighten and geometric faces equalise. Kerning is disabled here: sidebearings come before the kern table. Room 08 measured them; here they are designed.',
        next: 'The optical axis is in room 18. Here n supplied the unit.',
    },
    optical: {
        roomLabel: '18 · Optical size',
        title: 'It is not zoom',
        layerNavigation: 'Optical-size layers',
        layers: {
            zoom: {
                title: 'Zoom',
                gloss: 'Scale',
                copy: 'The same drawing at another size: n at 12 px and n at 72 px are geometrically similar. Enlarging body text does not make display type.',
            },
            paire: {
                title: 'Pair',
                gloss: 'opsz',
                copy: 'Two drawings at the same CSS size. opsz 9 has more body, a taller x-height and open counters. opsz 144 becomes finer, more contrasted and tighter. Display type is not photographed body text.',
            },
            approche: {
                title: 'nnnn',
                gloss: 'Spacing',
                copy: 'The n unit changes with optical size. nnnn at opsz 9 does not share the sidebearings of nnnn at opsz 144. Space each master; do not inherit them.',
            },
        },
        captions: {
            small: '12 px · same drawing',
            large: '72 px · geometric scaling, not display type',
            text: 'opsz 9 · text cut, enlarged',
            display: 'opsz 144 · display cut',
            textSpacing: 'opsz 9 · text spacing',
            displaySpacing: 'opsz 144 · display spacing',
        },
        honesty:
            'Fraunces OFL with a real opsz axis; it is not the course Garamond. Room 06 showed the slider and room 07 the pixel. Here we judge the drawing. fontkit does not produce these outlines; the browser interpolates them.',
        next: 'Networks are in room 19. Here zoom was separated from optical design.',
        zoomCode: '<p style="font-size:12px">editing</p>\n<p style="font-size:72px">editing</p>',
        opszCode:
            '<p style="font-size:72px;font-variation-settings:\'opsz\' 9">nnnn</p>\n<p style="font-size:72px;font-variation-settings:\'opsz\' 144">nnnn</p>',
    },
    neural: {
        roomLabel: '19 · Neural',
        title: 'It is not a punch',
        layerNavigation: 'Neural layers',
        layers: {
            reve: {
                title: 'Dream',
                gloss: 'Image',
                copy: 'Midjourney draws an image of letters, not a font. In Zetafonts’ Deep Dream (2022), a poster is fished out, its DNA traced, and rhythm, sidebearings and character set imposed. The prompt starts the conversation; the craft systematises the noise.',
            },
            glyphe: {
                title: 'Glyph',
                gloss: 'Outlines',
                copy: 'Mixfont emits outlines. Gothic Gumdrop, discussed on TypeDrawers, is a fully network-generated Latin family for Google. The idea holds; spacing, diacritics and spatial frequency do not. Training-font provenance must be verified. In the EU, protection depends on human contribution and is assessed case by case; a licence presumes rights the author can grant.',
            },
            niv: {
                title: 'NIV',
                gloss: 'Deltas',
                copy: 'NIV (Benedek, Shamir, Fried, 2026) takes one static Regular and outputs a variable TTF. For every point the network predicts a displacement (Δx, Δy) along wght, wdth, slnt and opsz, learned from variable Google Fonts. It does not draw Bold. It handles neither kerning, global spacing nor hinting. Arial, Calibri and Times from the paper are outside this course.',
            },
            script: {
                title: 'Script',
                gloss: 'Python',
                copy: 'Counterpunch’s editor is GPLv3 while its hosted assistant is paid. The AI does not receive outlines; it writes Python that runs locally. The same gesture can use our models and the API documentation without their site. It is alpha software with no export and minimal outline support. Fontra remains the workshop.',
            },
        },
        stages: {
            reve: {
                kicker: 'Zetafonts · Deep Dream',
                line: 'fish, then cut',
                note: 'Canovaro traces an ‘eighties movie’ Midjourney logo. The it ligature comes from the image; the rest is a character set, sidebearings and a voice that survives a paragraph.',
            },
            glyphe: {
                kicker: 'Mixfont · Gothic Gumdrop',
                line: 'emitting is not composing',
                note: 'Hudson’s point is that the network establishes an idea, not optical correction. Human contribution, provenance and rights must be documented. Google Fonts’ public requirements concern technical quality here, without a general AI-disclosure rule.',
            },
            niv: {
                kicker: 'arxiv.org/abs/2606.05261',
                line: 'moving is not drawing',
                note: 'One Regular, point deltas and an automatically written gvar. Room 13 interpolates two drawings you control; room 18 shows a cut opsz master. NIV statisticalises Bold from Google Fonts. Critique it on your OFL TTF, not Arial.',
            },
            script: {
                kicker: 'Counterpunch · GPLv3',
                line: 'write, do not cut',
                note: 'The editor is free software; the site assistant uses a Worker and Stripe. Forking it and connecting our keys is possible, not a checkbox. Embedding the editor would bring the GPL with it, so it stays outside.',
            },
        },
        compare: [
            { dt: 'Workshop · 13', dd: 'Two masters with matching points. You interpolate.' },
            { dt: 'NIV', dd: 'One Regular. The network invents the deltas.' },
            { dt: 'Workshop · 18', dd: 'A drawn opsz axis: text versus display.' },
            { dt: 'NIV', dd: 'A statistical opsz learned from Google Fonts.' },
            { dt: 'Out of scope', dd: 'Kerning, global sidebearings, hinting and GPOS.' },
        ],
        captions: {
            regular: '400 · the Regular. NIV has only this.',
            bold: '700 · a second drawing, or an invented delta. They are not the same.',
        },
        sources: {
            nivPaper: 'NIV — research paper',
            nivDemo: 'NIV — demonstration',
            deepDream: 'Zetafonts — Deep Dream',
            typeDrawers: 'TypeDrawers — Gothic Gumdrop',
            counterpunch: 'Counterpunch — source code',
        },
        honesty:
            'Four families and four limits. An image is not a glyph. An emitted glyph is not a family. A predicted axis is not two masters. A script is not a punch. NIV is not bundled and Counterpunch is not integrated.',
        next: 'Room 20 follows text before it reaches the font. Here we named what the network does not do.',
        html: {
            reve: '<!-- an image is not a font -->\n<img src="poster.png" alt="dreamed letters">',
            glyphe: '<!-- EU: assess human contribution case by case -->\n<!-- verify rights, provenance and licence before release -->',
            niv: '<p style="font-weight:400">editing</p>\n<p style="font-variation-settings:\'wght\' 700">editing</p>\n<!-- NIV has only the first line. It invents the second. -->',
            script: '# the file never leaves the machine\nglyph.left_bearing += 50\n# Cursor, Claude or a local model: the same gesture\n# Fontra + fontTools, not their Stripe relay',
        },
    },
    italic: {
        roomLabel: '14 · Italic',
        title: 'Another form of writing',
        selectionGroups: { glyphs: 'Reference glyphs' },
        glyphLabel: 'Step {{step}}: glyph {{glyph}}',
        layerNavigation: 'Italic layers',
        layers: {
            paire: {
                title: 'Pair',
                gloss: 'Romain / italique',
                copy: 'Italic is not a slanted roman. In 1501 Griffo cut a cursive companion to roman for Aldus. Compare the same character’s construction, advance and stroke exits.',
            },
            penche: {
                title: 'Slanted',
                gloss: 'Romain penché',
                copy: 'Skewing the roman does not make an italic. The a, f and e change construction. If both silhouettes overlap, the result is an oblique — sometimes honest, as in Futura or Courier, and often misleading.',
            },
            reference: {
                title: 'Reference',
                gloss: 'Départ',
                copy: 'Draw italic after roman, in this order. The same rules apply: Regular then Bold, with matching points. The word tests this cut, not Hamburgevons.',
            },
        },
        kinds: {
            italic: 'Italic',
            chancery: 'Italic (chancery)',
            oblique: 'Oblique (slanted roman)',
            none: 'No italic in this file',
        },
        status: {
            loading: 'Reading font file…',
            fileError: 'The font file could not be read.',
            noGlyph: 'This file has no ‘{{char}}’ glyph.',
        },
        details: {
            chancerySlant: 'Red: roman skewed 12°. Black: the file’s italic.',
            localStyle: 'Local file assigned to italic · inspect its construction',
            localReference:
                'Local reference: the course’s historical observations concern the bundled fonts. Inspect the uploaded file’s construction; assigning it to the italic slot does not establish that it is a true italic.',
            obliqueSlant:
                'Here the ‘italic’ file is already an oblique. The skew and file resemble each other, which is honest for this family.',
            noItalic: 'There is no italic WOFF2. Do not invent a false slant.',
            roman: 'roman',
            italic: 'italic',
            honesty:
                'The italic file is a substitute when one exists. A poster slab serif may have no italic at all; we do not invent one.',
            next: 'Set a French page with the exported font in room 15.',
        },
        entries: {
            garamond: {
                why: [
                    'Often a different construction with its own history.',
                    'Eye and pen exit.',
                    'A descender absent from the roman.',
                    'Double- or single-storey, but a different drawing.',
                ],
                wordNote: 'f, e and r show pen entries and exits, not a slanted Garamond.',
                honesty:
                    'EB Garamond Italic follows the specimen; it is not Adobe Garamond Italic.',
            },
            jenson: {
                why: [
                    'A crossbar still close to chancery writing.',
                    'A different a from the Venetian roman.',
                    'The descending stem.',
                    'Entry and exit rather than a tilted n.',
                ],
                wordNote: 'Griffo cut an italic for Aldus’s small-format books in 1501.',
                honesty: 'Cormorant Italic is a display face, not Griffo’s italic.',
            },
            baskerville: {
                why: [
                    'Often a different construction with its own history.',
                    'Eye and pen exit.',
                    'A descender absent from the roman.',
                    'Double- or single-storey, but a different drawing.',
                ],
                wordNote: 'V, g and e show Baskerville’s italic, more upright than Garamond.',
                honesty: 'Libre Baskerville Italic is wider than Monotype’s.',
            },
            times: {
                why: [
                    'A compact text italic.',
                    'A short descender and newspaper advance.',
                    'A narrow eye.',
                    'A tight rhythm.',
                ],
                wordNote: 'Use the same word as the roman to judge the change in drawing.',
                honesty: 'Source Serif Italic does not have Times’s advance widths.',
            },
            didot: {
                why: [
                    'More cursive than the imperial roman.',
                    'Hairline and descender.',
                    'Didone contrast with another construction.',
                    'A tail for italic display.',
                ],
                wordNote: 'O, d and a reveal hairlines. Display, not text.',
                honesty: 'Bodoni Moda Italic is a screen Bodoni, not a Parisian Didot.',
            },
            slab: {
                why: [
                    'The poster Egyptian had no italic.',
                    'Do not tilt a slab to invent handwriting.',
                    'Three slabs; an oblique would be dishonest.',
                    'A sign-painter’s round.',
                ],
                wordNote: 'There is no italic in the file. The poster shouts in roman.',
                honesty: 'Roboto Slab includes no italic. Do not fabricate a false slant.',
            },
            franklin: {
                why: [
                    'The grotesque g, merely inclined.',
                    'Rarely a different construction.',
                    'A skewed stem, not a pen entry.',
                    'A still-nineteenth-century leg, tilted.',
                ],
                wordNote: 'Early grotesques supplied an oblique; a true italic came later.',
                honesty: 'Libre Franklin Italic is not Franklin Gothic Italic.',
            },
            futura: {
                why: [
                    'The circle remains a circle — or a tilted oval.',
                    'Geometric and rarely chancery-based.',
                    'An inclined arch rather than a pen entry.',
                    'A triangle: oblique, not Aldine italic.',
                ],
                wordNote:
                    'Jost ‘italic’ is an oblique. Renner eventually cut a true italic, but it is not this file.',
                honesty: 'Jost Italic is not Futura Italic from Neufville.',
            },
            helvetica: {
                why: [
                    'Inter has an italic; Helvetica long used an oblique.',
                    'Still-horizontal terminals, merely inclined.',
                    'The curved leg tilted, still neo-grotesque.',
                    'An inclined tube.',
                ],
                wordNote: 'Haas first supplied an oblique; a true italic came later.',
                honesty: 'Inter Italic is not Helvetica Italic.',
            },
            gill: {
                why: [
                    'A humanist pen entry.',
                    'A double-storey italic g: a key Gill test.',
                    'A descender.',
                    'A still-calligraphic leg.',
                ],
                wordNote:
                    'Gill Sans is close to Johnston, but Johnston is the London Underground typeface.',
                honesty: 'Source Sans Italic stands in for both course humanists; it is not Gill.',
            },
            frutiger: {
                why: [
                    'The same open-aperture programme as the roman.',
                    'Legible in motion even when inclined.',
                    'A clear stem.',
                    'It must remain distinct from I.',
                ],
                wordNote: 'An airport needs a legible italic, not luxury chancery writing.',
                honesty: 'Source Sans Italic is not Frutiger Italic.',
            },
            courier: {
                why: [
                    'The same advance, merely inclined.',
                    'Skewed typewriter serifs.',
                    'Still one carriage unit.',
                    'Not a chancery descender.',
                ],
                wordNote: 'The carriage does not write chancery; this is a slanted roman.',
                honesty: 'Courier Prime Italic is a fixed-pitch oblique.',
            },
            inter: {
                why: [
                    'Compare the construction of the roman and italic a.',
                    'Observe the shoulder and terminals.',
                    'Compare the leg of the capital.',
                    'Observe the curve and its inclination.',
                ],
                wordNote: 'Compare the Inter cuts with the simulated slanted roman.',
                honesty: 'The Inter Italic file is loaded directly.',
            },
            fraunces: {
                why: [
                    'A wonky italic, even more display-oriented.',
                    'An exuberant double-storey form.',
                    'A descender.',
                    'Useful for setting the sidebearings.',
                ],
                wordNote: 'An italic flounce, not a skewed roman.',
                honesty: 'Fraunces Italic is in the file; opsz changes the italic too.',
            },
        },
    },
    proof: {
        roomLabel: '15 · Proof',
        title: 'Set type to be read',
        layerNavigation: 'Proof layers',
        layers: {
            page: {
                title: 'Page',
                gloss: 'Épreuve',
                copy: 'A proof is not a specimen. It is a French page with title, deck and body. If the font comes from Fontra or the draft, it is the student’s font; otherwise it is the disclosed substitute.',
            },
            convention: {
                title: 'Conventions',
                gloss: 'Français',
                copy: 'A US keyboard is not a French editorial convention. The faulty version is at left and the correct one at right. Narrow spaces, guillemets and accented capitals belong to the language, not decoration.',
            },
            manques: {
                title: 'Missing',
                gloss: 'Manques',
                copy: 'List every character the page requires. A missing glyph falls to .notdef or a substitute. Drawing n and o is not enough to set ‘L’édition’.',
            },
        },
        sources: { cours: 'Course', brouillon: 'Draft', fichier: 'TTF / OTF file' },
        controls: { dropTtf: 'Load a TTF / OTF', html: 'HTML' },
        status: {
            fontStored: '{{name}} is stored with this project on this device.',
            fontMemory: '{{name}} remains in memory for this session only.',
            fontTooLarge: 'This font exceeds the {{max}} MiB import limit.',
            fontUnreadable: 'This font could not be read. The previous file was kept.',
        },
        labels: {
            faulty: 'Faulty',
            correct: 'Correct',
            present: 'present',
            absent: 'missing',
            missing: 'Missing: {{chars}}',
        },
        pages: {
            correct: {
                title: 'French editing is not US typing',
                deck: 'In Paris, accented capitals remain mandatory: É, À and Î. French quotation marks do not come from a US keyboard.',
                body: 'Write : « The eye expects a narrow no-break space. » The years 1972–2026 ; the price : €1,234.56. A typographer’s work — not a software product… A student who has cut only n, o, H and a will see .notdef here. That is the proof.',
                signature: 'Workshop proof · Contemporary publishing MA',
            },
            faulty: {
                title: 'French editing is not US typing',
                deck: 'In Paris accented capitals stay mandatory: E, A and I. The "quotation marks" come from a US keyboard.',
                body: 'Write: "The eye expects a narrow no-break space." The years 1972-2026; the price: EUR 1234.56. A typographer\'s work - not a software product... A student who has cut only n, o, H and a will see .notdef here. That is the proof.',
                signature: 'Workshop proof · Contemporary publishing MA',
            },
        },
        conventions: {
            guillemets: {
                title: 'Guillemets',
                gloss: 'Guillemets',
                body: 'French angle quotes with a narrow space inside, not " " or “ ”.',
            },
            fine: {
                title: 'Narrow space',
                gloss: 'Espace fine',
                body: 'Imprimerie nationale uses a no-break space (U+00A0) before a colon and a narrow no-break space (U+202F) before ; ! ? and inside « ». A digital house style may use narrow spaces throughout. See room 16.',
            },
            apostrophe: {
                title: 'Apostrophe',
                gloss: 'Apostrophe',
                body: 'Use the typographic apostrophe (’). The straight keyboard mark belongs to the typewriter.',
            },
            dashes: {
                title: 'Dashes',
                gloss: 'Tirets',
                body: 'Use an em dash — for an aside and an en dash – for ranges such as 1972–2026. A hyphen is neither.',
            },
            caps: {
                title: 'Capitals',
                gloss: 'Capitales',
                body: 'French capitals take accents: ÉDITION, not EDITION. Imprimerie nationale never said otherwise.',
            },
            ellipsis: {
                title: 'Ellipsis',
                gloss: 'Suspension',
                body: 'Use one … glyph, not three periods. Œ and œ are letters, not o+e.',
            },
        },
        details: {
            course: 'Course substitute. Load the project TTF / OTF to judge it.',
            draft: 'Workshop draft: {{glyphs}}. No GPOS.',
            empty: 'empty',
            file: 'Loaded file. Check its provenance and version before comparing or installing it.',
            missingCount: '{{count}} characters are missing from this cut.',
            complete: 'The page is covered. It still has to hold together.',
            honesty:
                'The OTF compiled here has no GPOS. A loaded Fontra export is the font to judge. The italic deck exists only in the course substitute.',
            next: 'Name the spaces: no-break, narrow no-break and guillemet spacing. Room 16.',
        },
    },
    specimen: {
        comparison: {
            title: 'A/B comparison',
            startHint: 'Pin this typeface, then choose a second family to compare.',
            activeHint: 'A keeps the pinned typeface. B follows the active course family.',
            pin: 'Pin as A',
            repin: 'Replace A with B',
            swap: 'Swap A and B',
            exportPng: 'Export as PNG',
            exportPdf: 'Export as PDF',
            exportingPdf: 'Creating PDF…',
            exportedPdf: 'PDF download started.',
            exportPdfError:
                'The PDF could not be created. Check that both fonts can load, then try again.',
            exporting: 'Exporting…',
            exported: 'PNG download started.',
            exportError:
                'The PNG could not be created. Check that both fonts can load, then try again.',
            clear: 'Close comparison',
            pinned: 'A · Pinned',
            current: 'B · Compare',
            chooseB: 'Typeface B',
            text: 'Shared text for A and B',
            size: 'Shared size',
            settings: 'Roman · line height 1.4 · tracking 0',
            rendered: 'Rendered font: {{family}}',
            local: 'imported file',
            substitute: 'course substitute',
            bundled: 'bundled font',
            sameFile:
                'A and B use the same font file. Choose another typeface to see a difference.',
            session:
                'Comparison saved in this browser: both typefaces, text and size will be restored after reloading.',
            restoring: 'Restoring comparison…',
            saving: 'Saving comparison…',
            saveError: 'The latest changes have not been saved. They may be lost after reloading.',
            restoreError:
                'The saved comparison could not be restored. Try again or pin a new comparison.',
            retryStorage: 'Retry local storage',
            retryRestore: 'Retry restoring',
            loading: 'Loading font…',
            error: 'The font could not be loaded. Try again to display the specimen.',
            retry: 'Try again',
            empty: 'Enter shared text to compare the two typefaces.',
        },
        customText: 'My specimen text',
        customTextPlaceholder: 'Enter a title, phrase or test word…',
        customTextHint:
            'This text is saved in the active project and replaces the headline and size waterfall.',
        judgmentPhrases: 'Judgement phrases',
        frenchDiacritics: 'French · diacritics',
        waterfall: 'Waterfall',
        bodyText: 'Text setting',
        note: 'Note',
        testWordLabel: 'Typographic pangrams · full alphabet',
        testWordBody:
            'A pangram such as “The quick brown fox jumps over the lazy dog.” or its French counterpart “Portez ce vieux whisky au juge blond qui fume.” exercises every letter in real reading rhythm to evaluate proportions, spacing and diacritics.',
        samples: {
            hamburge: 'Test word',
            hamburgevons: 'Test word',
            handgloves: 'English test word',
            whisky: 'Pangram',
            voix: 'Diacritics',
            noel: 'Accented pangram',
            bachez: 'Pangram',
            jack: 'Pangram',
            fox: 'English pangram',
            sphinx: 'English pangram',
            box: 'English pangram',
            diacritics: 'Diacritics',
            guillemets: 'French punctuation',
            figures: 'Figures',
            'body-fr': 'French text setting',
        },
    },
    fonte: {
        roomLabel: '12 · Font',
        title: 'From SVG to font',
        layerNavigation: 'Font layers',
        layers: {
            importer: {
                title: 'Import',
                gloss: 'Importer',
                copy: 'Begin by importing the family’s reference letters from the Reference tab, either as atelier.json or SVG. The _guides layers and ghost outline are ignored. Without a file, create the glyph in place: it is born in Regular and in Bold, with the same points. Room 13 links the two masters with an axis.',
            },
            ufo: {
                title: 'UFO',
                gloss: 'Source',
                copy: 'The zip is a Fontra package containing UFOs and a designspace. Drop Atelier.designspace onto Fontra Pak on macOS or Windows. Fontra reloads when the folder changes.',
            },
            compile: {
                title: 'Compile',
                gloss: 'OTF',
                copy: 'This is an OpenType/CFF (.otf) preview with a few glyphs. For delivery, complete and check sources in Fontra or a native pipeline, then test TTF/OTF files on target systems. WOFF2 is for the web.',
            },
        },
        controls: {
            open: 'Open SVG / atelier.json',
            construct: 'Workshop construction',
            remove: 'Remove {{char}}',
            fontraPackage: 'Fontra package',
            downloadUfo: 'Download UFO',
            downloadTtf: 'Download demonstration OTF',
        },
        status: {
            emptyFigma:
                'This is the empty character set (atelier-figma.json). Draw in Figma, then export atelier.json.',
            unreadableFile: 'Unreadable file.',
            fileTooLarge: 'This file exceeds the {{max}} MiB import limit.',
            noGlyph: 'No glyph yet. Import atelier.json or SVG, or use the workshop construction.',
            reading: 'Reading font file…',
            pasteSvg: 'Paste a Figma SVG.',
            imported: 'Glyph ‘{{char}}’ imported with {{count}} commands.',
            constructed: 'Glyph ‘{{char}}’ uses the workshop construction, not a Figma drawing.',
            dropHint:
                'Drop atelier.json or an SVG, or create the glyph alongside from the course outline, a glyph already drawn or a base shape.',
            saved: 'Saved locally',
            memory: 'Memory only — export the project before leaving.',
            recovered:
                'The local draft was unreadable, so an empty project was opened. Export it after your next changes.',
            projectFaceMismatch:
                'This backup belongs to the “{{face}}” face. Open that face before importing it.',
            outlineError: 'The font file for {{face}} could not be read.',
            svgUnreadable: 'Unreadable SVG.',
            svgTooLarge: 'This SVG exceeds the 2 MB limit.',
            svgTooComplex: 'This SVG contains too many paths or commands.',
            strokeIgnored: 'An unfilled stroke was ignored. Draw the glyph as filled shapes.',
            ghostIgnored:
                'This is the workshop ghost, not your drawing. Draw over it in Figma, then paste the n layer.',
            noFilledContour:
                'No filled contour was found. Export the glyph layer, not only the guides.',
            workspaceFull:
                'The {{max}}-project limit has been reached. Delete one before creating or importing another.',
        },
        project: {
            managerTitle: 'Workspace',
            activeProject: 'Active project',
            familyName: 'Project / family name',
            untitled: 'Untitled',
            create: 'New project',
            defaultName: 'Project {{count}}',
            duplicate: 'Duplicate',
            copyName: '{{name}} — copy',
            delete: 'Delete',
            deleteConfirm:
                'Permanently delete project “{{name}}” and its locally stored font file?',
            download: 'Export JSON',
            clearConfirm: 'Clear this project’s Regular and Bold glyphs?',
            milestoneLabel: 'Milestone name',
            milestonePlaceholder: 'E.g. before correcting curves',
            saveMilestone: 'Create milestone',
            defaultMilestone: 'Milestone from {{date}}',
            history: 'History',
            noMilestones: 'No milestone for this project yet.',
            restore: 'Restore',
            restoreConfirm:
                'Restore “{{name}}”? The current state will be kept as an automatic milestone.',
            beforeRestore: 'Before restore',
            capacity:
                'The {{max}}-project limit has been reached. Delete one before creating another.',
        },
        aside: {
            pipeline: 'atelier.json → Fontra → TTF',
            copyCommand: 'Copy fontmake -u',
            copied: 'Copied',
            clear: 'Clear',
            honesty:
                'Figma draws on the grid. Fontra validates interpolation, then exports the TTF.',
            next: 'The wght axis is in room 13. Italics are in room 14, after the roman.',
        },
        proof: {
            missing: 'Missing letters → .notdef. This OTF is only a preview.',
            live: 'Live compiled OTF preview · {{master}}',
            liveSample: 'Live font preview text',
        },
        ufo: {
            commandCount: 'glyph name="n" · {{count}} cmd · advance {{advance}}',
            noN: 'No n yet.',
        },
        orders: {
            garamond: {
                why: [
                    'Stem and shoulder: the rhythm of the roman.',
                    'Still-oblique stress and the counterpunch’s overshoot.',
                    'A garalde a, not a grotesque a.',
                    'Crossbar and eye: this is where Garamond reveals itself.',
                ],
                derive: 'Build h u m from n, and b d p q from o. Then draw a double-storey g and a tailed Q.',
                wordNote: 'œ, e, f, b: the garalde eye and the joins between stems.',
            },
            jenson: {
                why: [
                    'The oblique crossbar is the humanist signature.',
                    'A stem still close to the pen.',
                    'Inclined stress and low contrast.',
                    'The Venetian a, not yet a garalde form.',
                ],
                derive: 'Build h u from n and b d from o. The g follows the e.',
                wordNote:
                    'V, e, n, i: Jenson in Venice in 1470, distinct from Griffo’s Aldine italic.',
            },
            baskerville: {
                why: [
                    'A more upright stem than in a garalde.',
                    'Rising contrast with a clear overshoot.',
                    'A capital whose serifs remain slightly irrational.',
                    'The tail is where Baskerville shows itself.',
                ],
                derive: 'Build O from o and I from H. Then draw g and J.',
                wordNote: 'He printed Virgil. V, g, e reveal contrast and tail forms.',
            },
            times: {
                why: [
                    'A narrow stem designed to save paper.',
                    'A compressed round, not a circle.',
                    'A compact text a.',
                    'A short crossbar and tight advance.',
                ],
                derive: 'Build h u m from n, followed by the narrow f and r.',
                wordNote: 't, a, i, l: a newspaper transitional, not a Garamond.',
            },
            didot: {
                why: [
                    'Extreme contrast: vertical thick strokes and horizontal hairlines.',
                    'Hairline serifs. If they break in Bold, they were made too thin.',
                    'Stem and shoulder under didone logic.',
                    'An imperial tail: display before text.',
                ],
                derive: 'Build O from o and I from H. Avoid 9-point text.',
                wordNote: 'O, d, a, q: hairlines and tails. Display, not text.',
            },
            slab: {
                why: [
                    'Slabs first: the Egyptian begins as a poster capital.',
                    'The same slab in lowercase, on an industrial stem.',
                    'Three slabs and a poster-like advance.',
                    'A slab-serif round, not a book o.',
                ],
                derive: 'Build I L T from H and m from n, then the sign-painter’s figures.',
                wordNote: 'W, E, S, T: slabs colliding. This is display lettering.',
            },
            franklin: {
                why: [
                    'Still awkward: that is part of a grotesque.',
                    'An irregular stem, not Helvetica’s tube.',
                    'A straighter leg than Haas: nineteenth century, not 1957.',
                    'A double-storey form, more open than a neo-grotesque a.',
                ],
                derive: 'Build h u m from n, then G. Do not regularise everything: the irregularity is the style.',
                wordNote: 'F, R, N, K: Benton 1902, not Miedinger 1957.',
            },
            futura: {
                why: [
                    'The circle: everything else is measured against it.',
                    'Stem plus arch: geometry, not pen logic.',
                    'Renner corrected the overly conceptual a. Keep that correction.',
                    'A triangle. Futura is judged in capitals.',
                ],
                derive: 'b d p q = o + stem. O = o. Build M W from A.',
                wordNote: 'S, E, L, N: Moon, NASA and capitals. No ductus.',
            },
            helvetica: {
                why: [
                    'Horizontal terminals and an even rhythm.',
                    'A closed round, almost a tube.',
                    'A closed a: Helvetica, not Frutiger.',
                    'A curved leg. The R gives away a neo-grotesque.',
                ],
                derive: 'Build h u m from n, then G and s with their narrow apertures.',
                wordNote: 'G, R, S, K: Haas, not Akzidenz. Its neutrality is debatable.',
            },
            gill: {
                why: [
                    'A humanist stem, not a tube.',
                    'A calligraphic leg: Gill before Frutiger.',
                    'Double-storey. Miss it and the result is no longer Gill.',
                    'An open a related to the pen.',
                ],
                derive: 'Draw o after n, Q from O, then J.',
                wordNote:
                    'H, U, M, A, n: Gill Sans is close to Johnston without being the Underground typeface.',
            },
            frutiger: {
                why: [
                    'A wide aperture: anti-Helvetica.',
                    'A clear stem, legible in motion.',
                    'It must remain distinct from I and 1.',
                    'A straight capital. If l = I, Roissy becomes unreadable.',
                ],
                derive: 'Draw o and e for their apertures, then develop 1 and l together.',
                wordNote: 'R, o, i, s, y: an airport, not a Swiss poster.',
            },
            courier: {
                why: [
                    'The narrowest letter reveals the fixed pitch.',
                    'A stem with typewriter serifs.',
                    'The widest letter forced into the same unit.',
                    'A capital with the same advance as i. The collision is accepted.',
                ],
                derive: 'There is no kerning. Every glyph uses n’s advance.',
                wordNote: 'T, E, L, Y: the carriage moves one unit. No kerning.',
            },
            inter: {
                why: [
                    'Stem, shoulder and rhythm of the lowercase.',
                    'Round form and optical overshoot.',
                    'X-height and proportions for screens.',
                    'Crossbar and counter opening.',
                ],
                derive: 'Compare h u m with n, then b d p q with o.',
                wordNote: 'Interface: observe the rhythm, openings and x-height.',
            },
            fraunces: {
                why: [
                    'In this wonky oldstyle, a leads the optical axis.',
                    'An exuberant double-storey g: display, not text.',
                    'A real stem remains to establish sidebearings.',
                    'The tail matters. Judge Fraunces at display size.',
                ],
                derive: 'Use o for the overshoot, then explore opsz: the same n becomes heavier at small sizes.',
                wordNote: 'F, L, O, U, C, E: a flounce, not Hamburgevons.',
            },
        },
    },
    composition: {
        roomLabel: '16 · Composition',
        title: 'Spaces that must not break',
        layerNavigation: 'Composition layers',
        selectionGroups: {
            spaces: 'Space types',
            quotes: 'Quotation styles',
            languages: 'Language conventions',
            houses: 'House styles',
            rules: 'Composition rules',
        },
        layers: {
            noms: {
                title: 'Names',
                gloss: 'Noms',
                copy: 'Three spaces, three names. The word space justifies and can break. The no-break space has the same advance but holds. The narrow no-break space is smaller and also holds. U+2009, the breakable thin space, does not belong before an exclamation mark.',
            },
            guillemets: {
                title: 'Quotation marks',
                gloss: 'Guillemets',
                copy: '« L’édition » is neither “editing” nor "editing". French guillemets take a narrow space inside. An English quotation inside French text may use curly quotes, but they are not the book’s main voice.',
            },
            regles: {
                title: 'Rules',
                gloss: 'Règles',
                copy: 'Two house styles. Imprimerie nationale uses a full no-break space before the colon and a narrow space before ; ! ?, and inside « ». The digital style uses a narrow space throughout. Choose one and do not mix them on the same page.',
            },
            langues: {
                title: 'Languages',
                gloss: 'Langues',
                copy: 'Five voices, the same principle. Bars reveal where a space occurs and which one. Spanish attaches ¿ ¡. German opens low. Italian keeps caporali but drops the narrow space. English uses none. Only French holds spaces before high punctuation.',
            },
        },
        spaces: {
            mot: {
                title: 'Word space',
                gloss: 'Espace mot',
                wrap: 'Breakable',
                body: 'This space justifies. Browsers, InDesign and metal type may break the line here. It does not belong before : ; ! ?.',
            },
            insec: {
                title: 'No-break space',
                gloss: 'Espace insécable',
                wrap: 'No-break',
                body: 'Usually the same advance as a word space, but it cannot break. Imprimerie nationale uses it before a colon.',
            },
            fine: {
                title: 'Narrow no-break space',
                gloss: 'Fine insécable',
                wrap: 'No-break',
                body: 'Narrower and non-breaking. Used before ; ! ? and inside « ». &nnbsp; is not portable; use &#8239;. Many fonts lack the glyph.',
            },
            fineSecable: {
                title: 'Thin space',
                gloss: 'Fine sécable',
                wrap: 'Breakable',
                body: 'A narrow space that may break. It is not the space for French punctuation and should not appear before : ; ! ?.',
            },
        },
        quotes: {
            fr: {
                title: 'Guillemets',
                gloss: 'Chevrons',
                body: 'French quotation marks, with a narrow no-break space after « and before ». They are not mathematical angle brackets.',
            },
            en: {
                title: 'English',
                gloss: 'Anglais',
                body: 'Curly double quotation marks. Used in English, or sometimes for a quotation inside a French quotation. They are not the primary voice of a French book.',
            },
            machine: {
                title: 'Typewriter',
                gloss: 'Machine',
                body: 'Straight keyboard quotes. They belong to a typewriter, not edited text.',
            },
        },
        houses: {
            in: 'Imprimerie nationale',
            numerique: 'Digital house style',
        },
        rules: {
            colon: {
                title: 'Colon',
                gloss: 'Deux-points',
                note: 'Imprimerie nationale uses a full no-break space. Many digital house styles use a narrow one. Both are non-breaking.',
            },
            semi: {
                title: 'Semicolon',
                gloss: 'Point-virgule',
                note: 'Use a narrow no-break space: neither a word space nor no space.',
            },
            excl: {
                title: 'Exclamation mark',
                gloss: 'Exclamation',
                note: 'Use a narrow no-break space. ‘Non !’ must not break.',
            },
            quest: {
                title: 'Question mark',
                gloss: 'Interrogation',
                note: 'Use a narrow no-break space, as with the exclamation mark.',
            },
            guillemets: {
                title: 'Guillemets',
                gloss: 'Guillemets',
                note: 'Use a narrow space after « and before ». The inner text justifies while the narrow spaces hold the marks.',
            },
            mille: {
                title: 'Thousands',
                gloss: 'Milliers',
                note: 'French composition uses a narrow or no-break space between digit groups. German commonly uses a full stop; English does not.',
            },
            percent: {
                title: 'Percent',
                gloss: 'Pour cent',
                note: 'Use a narrow space before %. The line must not break between 50 and %.',
            },
            numero: {
                title: 'Number',
                gloss: 'Numéro',
                note: 'In n° 12, the degree sign may take a narrow space when decomposed, followed by a no-break space before the number.',
            },
        },
        languages: {
            fr: {
                title: 'French',
                gloss: 'Français',
                punct: 'No-break before : · narrow before ; ! ? and inside guillemets',
                body: 'Outward-pointing guillemets with narrow spaces inside. The colon is held in the IN convention. ‹ › marks a quotation inside a quotation. Œ is not o+e.',
            },
            en: {
                title: 'English',
                gloss: 'Anglais',
                punct: 'Nothing before : ; ! ? · comma for thousands, full stop for decimals',
                body: 'Curly 66–99 forms. No space before high punctuation. An em dash is closed up—like this. This is not « editing ».',
            },
            es: {
                title: 'Spanish',
                gloss: 'Espagnol',
                punct: '¿ and ¡ touch the word · « » without narrow spaces · nothing before : ?',
                body: 'RAE style attaches ¿ ¡ to the word: ¿Qué? No space. In Spain, guillemets do not take the French narrow spaces. Curly quotes are common in the Americas.',
            },
            it: {
                title: 'Italian',
                gloss: 'Italien',
                punct: 'Nothing before : ; ! ? · caporali without narrow spaces · apostrophe joins',
                body: 'Caporali « » have no inner narrow spaces: the same marks, a different space. Modern usage has dropped the older French-style space before punctuation. The apostrophe joins the article: l’aquila, un’ora.',
            },
            de: {
                title: 'German',
                gloss: 'Allemand',
                punct: 'Nothing before : ; ! ? · full stop for thousands · ß',
                body: 'Low–high „Text“ quotation marks in Germany. Swiss federal guidance uses «Text», while some publishers follow other conventions. No space precedes punctuation.',
            },
        },
        status: {
            missingGlyph: '{{char}} missing from the file',
            allPresent: 'All these characters are present in the file.',
            absent: 'missing from the file',
            wordSpace: 'space',
        },
        honesty:
            'This is not the sidebearing work from room 08. Here a space is a Unicode character, not a sidebearing. The bars sit under real glyphs: copying carries U+0020, U+00A0, U+202F and U+2009. Many WOFF2 files lack U+202F, „ or ¿; the browser substitutes a glyph rather than showing the font’s drawing. UTF-8 carries letters. Entities carry spaces and quotation marks. &nnbsp; is not portable; use &#8239;.',
        next: 'Drawn sidebearings follow in room 17. Here we have named the language’s spaces.',
    },
    shaping: {
        roomLabel: '20 · Shaping',
        title: 'Text is not a glyph yet',
        inputTitle: 'Change the string, inspect the units',
        inputLabel: 'Text to inspect',
        inputHelp: 'Maximum 120 code points. Results update without changing the copied text.',
        samplesLabel: 'Demonstration corpus',
        samples: {
            nfc: 'NFC / NFD accent',
            ligature: 'Latin ligature',
            arabic: 'Arabic',
            devanagari: 'Devanagari',
            bidi: 'Latin + Arabic',
            emoji: 'Emoji + ZWJ',
        },
        status: '{{codePoints}} code points, {{graphemes}} graphemes, {{runs}} runs.',
        empty: 'No text to analyse.',
        steps: {
            codePoints: {
                title: 'Code points',
                note: 'Each U+… value is a Unicode unit. One perceived character can contain several.',
            },
            normalization: {
                title: 'Normalization',
                note: 'NFC composes where a canonical form exists; NFD decomposes. Appearance may remain identical.',
            },
            graphemes: {
                title: 'Graphemes',
                note: 'Intl.Segmenter approximates the units that cursor movement and deletion should keep together under UAX #29.',
            },
            runs: {
                title: 'Script runs',
                note: 'This detection only shows script changes and a strong direction hint; it is not UAX #9.',
            },
            shaping: {
                title: 'Glyphs and positions',
                note: 'For tagged samples, a reference trace exposes HarfBuzz’s final buffer. Rendering with the selected face still belongs to the browser.',
            },
        },
        trace: {
            title: 'Reference HarfBuzz trace',
            summary:
                'hb-shape {{version}} · {{family}} {{packageVersion}} ({{license}}) · {{direction}} · {{script}} · {{language}}',
            clusterNote:
                'Cluster = source Unicode character index. Advance and offset = x / y in font units. Several glyphs can share one cluster; one glyph can cover several characters.',
            tableCaption: 'Glyph buffer produced by HarfBuzz',
            cluster: 'Cluster',
            advance: 'Advance x / y',
            offset: 'Offset x / y',
            unavailable:
                'No frozen trace exists for this free text. Choose Accent, Ligature, Arabic or Devanagari to compare a reproducible result.',
            browserTitle: 'Browser rendering',
            browserNote:
                'The line below uses {{family}}. It may therefore differ from the trace, which was generated with a fixed OFL font.',
        },
        scripts: {
            latin: 'Latin',
            arabic: 'Arabic',
            hebrew: 'Hebrew',
            devanagari: 'Devanagari',
            han: 'Han',
            hiragana: 'Hiragana',
            katakana: 'Katakana',
            common: 'Common / undetermined',
        },
        aside: {
            title: 'What the reader sees',
            body: 'Compare the displayed word with the letters you typed. An accent can be positioned over its letter, and several letters can share a single drawing. Selection and copy still use the underlying text.',
            honesty:
                'The recorded examples list glyphs and positions for one specific font. They were calculated with HarfBuzz {{version}}. When you edit the text freely, your browser updates its rendering.',
            segmentation: 'Active segmentation',
            intl: 'Intl.Segmenter · grapheme',
            fallback: 'Code-point fallback · less precise',
            nextTitle: 'Try this',
            next: 'Select a word that mixes two scripts. Watch the cursor move, then copy the letters and inspect their order.',
        },
    },
    interfaceLab: {
        roomLabel: '21 · Interface',
        title: 'Typography meets the product test',
        controlsTitle: 'Test matrix',
        previewNavigation: 'Product preview navigation',
        previewCurrentPage: 'Overview',
        metricsLabel: 'Primary metrics',
        viewport: {
            label: 'Width',
            phone: 'Mobile',
            tablet: 'Tablet',
            desktop: 'Desktop',
        },
        content: {
            label: 'Content',
            standard: 'Default',
            long: 'Long',
            rtl: 'Arabic RTL',
        },
        density: {
            label: 'Density',
            comfortable: 'Comfort',
            compact: 'Compact',
        },
        state: {
            label: 'State',
            ready: 'Ready',
            empty: 'Empty',
            error: 'Error',
        },
        textScale: 'Text size',
        textScaleLabel: 'Product preview text enlargement',
        spacingStress:
            'Apply the WCAG spacing test: 1.5 line height; 2 em paragraphs; 0.12 em letters; 0.16 em words.',
        diagnostics: {
            title: 'Reading the proof',
            viewport: 'Maximum width',
            renderedWidth: 'Rendered width',
            body: 'Body size',
            direction: 'Direction',
            spacing: 'WCAG spacing',
            active: 'Active',
            inactive: 'Inactive',
            rtlFallback:
                '{{family}} is studied here as a Latin face: Arabic is rendered by a system fallback. Latin tracking is not imposed on it.',
            densityWarning:
                'Compact + large text creates useful tension: check targets, reading and reflow before preserving density.',
            honesty:
                'This bench changes CSS font sizes inside a frame capped by the chosen width and available space. Columns follow its rendered width. It does not replace browser zoom, a screen reader or a contrast audit.',
            next: 'Keep one capture per failure, its exact setting and the issue category — typeface, composition, content or component.',
        },
        webfont: {
            title: 'Web loading',
            displayLabel: 'font-display',
            recipeLabel: 'Recipe',
            display: {
                block: 'block',
                swap: 'swap',
                fallback: 'fallback',
                optional: 'optional',
            },
            recipe: {
                'static-regular': '1 cut',
                'static-family': '3 cuts',
                variable: 'Variable',
            },
            bytes: 'Bytes',
            requests: 'Requests',
            foit: 'FOIT',
            fout: 'FOUT',
            shift: 'Advance mismatch',
            present: 'yes',
            absent: 'no',
            unlimited: 'unlimited',
            blockPeriod: 'Block period',
            swapPeriod: 'Swap period',
            kindStatic: 'Static Latin subset',
            kindVariable: 'Latin-full variable — heavier here than 3 static cuts',
            probeFallback: 'Fallback',
            probeLoaded: 'Target',
            honesty:
                'Byte counts are the OFL files in this repo, not a live network trace. Advance mismatch is a CLS proxy, not a Lighthouse score. Course fonts are already loaded with swap.',
        },
        product: {
            submitted: 'Invitation prepared.',
            itemHeader: 'Workshop',
            ownerHeader: 'Owner',
            statusHeader: 'Status',
            emptyTitle: 'No workshops to display',
            emptyBody: 'The next workshop will appear here as soon as it is published.',
            error: 'Enter a complete address, for example name@example.com.',
            rtlCommon: {
                navigation: 'التنقل في معاينة المنتج',
                currentPage: 'نظرة عامة',
                metrics: 'المؤشرات الرئيسية',
                submitted: 'تم إعداد الدعوة.',
                itemHeader: 'الورشة',
                ownerHeader: 'المسؤول',
                statusHeader: 'الحالة',
                emptyTitle: 'لا توجد ورش لعرضها',
                emptyBody: 'ستظهر الورشة التالية هنا عند نشرها.',
                error: 'أدخل عنوانًا كاملًا، مثل name@example.com.',
            },
            standard: {
                brand: 'Nadir Workshop',
                eyebrow: 'Season · September — December',
                title: 'Track registrations without losing the thread.',
                intro: 'A working view for allocating seats, inviting someone and checking what needs a decision.',
                heroLabel: 'Confirmed registrations',
                heroValue: '184',
                heroContext: '+18% over the last 30 days',
                secondaryLabel: 'Published capacity',
                secondaryValue: '184 / 240 seats',
                formTitle: 'Invite someone',
                fieldLabel: 'Email address',
                fieldHint: 'One invitation will be prepared before it is sent.',
                placeholder: 'name@example.com',
                submit: 'Prepare invitation',
                tableTitle: 'Workshops to watch',
                tableCaption: 'Workshop, owner and status list',
                rows: {
                    1: { item: 'Introduction to letterforms', owner: 'Mina', status: 'Full' },
                    2: { item: 'Variable fonts', owner: 'Samir', status: '18 seats' },
                    3: { item: 'Editorial proofing', owner: 'Lou', status: 'Review' },
                },
            },
            long: {
                brand: 'Interdisciplinary programme for typographic knowledge sharing',
                eyebrow: 'Public cycle · registration open until September 30',
                title: 'Coordinate a programme whose labels, instructions and people exceed every ideal case.',
                intro: 'This variant forces line wraps and unexpected heights to reveal components built around artificially short content.',
                heroLabel: 'Participants confirmed after the validation process',
                heroValue: '1,284',
                heroContext: '+118 confirmations since the last coordination meeting',
                secondaryLabel: 'Capacity distributed across all partner locations',
                secondaryValue: '1,284 / 1,640 available seats',
                formTitle: 'Invite someone from outside the programme',
                fieldLabel: 'Professional or personal email address',
                fieldHint: 'They will receive a detailed summary before confirming participation.',
                placeholder: 'first.last@example-organisation.org',
                submit: 'Prepare and review the invitation',
                tableTitle: 'Workshops requiring particular attention',
                tableCaption: 'Long workshop, owner and status list',
                rows: {
                    1: {
                        item: 'A historical introduction to printed forms and their contemporary uses',
                        owner: 'Mina Ben Youssef',
                        status: 'Waiting list',
                    },
                    2: {
                        item: 'Prototyping a multiscript variable family with documented axes',
                        owner: 'Samir Okafor',
                        status: '118 seats',
                    },
                    3: {
                        item: 'Multilingual editorial proofing for print and interface contexts',
                        owner: 'Lou Martin-Rodriguez',
                        status: 'Decision needed',
                    },
                },
            },
            rtl: {
                brand: 'مشغل نادر',
                eyebrow: 'الموسم · سبتمبر — ديسمبر',
                title: 'متابعة التسجيلات من دون فقدان السياق.',
                intro: 'واجهة عمل لتوزيع المقاعد ودعوة مشارك ومراجعة العناصر التي تحتاج إلى قرار.',
                heroLabel: 'التسجيلات المؤكدة',
                heroValue: '١٨٤',
                heroContext: 'زيادة ١٨٪ خلال الثلاثين يومًا الماضية',
                secondaryLabel: 'السعة المنشورة',
                secondaryValue: '١٨٤ / ٢٤٠ مقعدًا',
                formTitle: 'دعوة مشارك',
                fieldLabel: 'البريد الإلكتروني',
                fieldHint: 'سيتم إعداد دعوة واحدة قبل الإرسال.',
                placeholder: 'name@example.com',
                submit: 'إعداد الدعوة',
                tableTitle: 'ورش تحتاج إلى متابعة',
                tableCaption: 'قائمة الورش والمسؤولين والحالات',
                rows: {
                    1: { item: 'مقدمة في أشكال الحروف', owner: 'مينا', status: 'مكتمل' },
                    2: { item: 'الخطوط المتغيرة', owner: 'سمير', status: '١٨ مقعدًا' },
                    3: { item: 'اختبار النشر', owner: 'لو', status: 'للمراجعة' },
                },
            },
        },
    },
} as const satisfies LocaleShape<typeof roomsFr>;
