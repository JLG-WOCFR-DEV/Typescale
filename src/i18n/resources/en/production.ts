import type { LocaleShape } from '../../catalog-shape';
import type { productionFr } from '../fr/production';
export const productionEn = {
    title: 'Prepare a production dossier',
    intro: 'Connect sources, proofs and checks. The inventory below reads the project outlines; it validates neither the final binary nor the design quality.',
    profile: 'Target repertoire',
    profiles: {
        discovery: 'Discovery · n, o and space',
        editorial: 'French editorial · declared repertoire',
    },
    repertoire: 'Exact repertoire and omissions',
    repertoireNote:
        'The editorial profile adds non-breaking spaces, quotation marks, symbols and five combining accents to the workshop set. This brief does not cover every use of French. Italics, small caps, alternate figures and other scripts require further work.',
    combining:
        'Zero-width combining accents, anchors and components belong in the specialised editor. This app’s drawing model does not yet store those data. A precomposed letter does not demonstrate placement of its NFD form.',
    sourcesTitle: 'What the project sources can establish',
    coverage:
        '{{style}}: {{present}} / {{required}} characters with outlines, or space planned at export',
    missing: 'To build: {{chars}}',
    empty: 'Empty outlines or invalid advances: {{chars}}',
    noBold: 'No Bold master saved.',
    unpaired: 'Present in only one master: {{chars}}',
    incompatible: 'Incompatible command sequences: {{chars}}',
    compatible:
        'Shared glyphs have the same command sequence. Also check contour starts and direction, corresponding points and intermediate shapes.',
    inspectionLimit:
        'Export adds .notdef and, if needed, space U+0020. Complete coverage proves neither spacing, substitutions nor collision-free placement. Compatible commands alone cannot validate interpolation.',
    complete: 'No character in this repertoire is missing from this inventory.',
    gatesTitle: 'Keep evidence for each external check',
    gatesIntro:
        'These states are your declarations. Record the file, version, tool, system, result and limits. Without evidence, the report keeps “to check”. An exception remains an exception.',
    gates: {
        construction: {
            title: 'Construction and spacing',
            action: 'In Fontra, inspect counters, extrema and overlaps. Set sidebearings before kerning pairs/classes. Build accents with components and anchors; proof accented capitals.',
        },
        layout: {
            title: 'Substitution and positioning',
            action: 'On the binary, compare kern and liga on/off, then NFC/NFD and stacked marks for mark/mkmk. Promise a feature only after checking its glyphs, rules and observed effect.',
        },
        binary: {
            title: 'Files, styles and metrics',
            action: 'With fontTools and your chosen FontBakery profile, examine names, versions, Regular/Bold/Italic links, vertical metrics and clipping. Retain errors, warnings and decisions, then test rendering in target applications.',
        },
        delivery: {
            title: 'Installation and delivery',
            action: 'Try installation on macOS and Windows; record versions and applications. Deliver sources, binaries, WOFF2 if planned, specimen, CSS, provenance/licence, commands and report. Importing a local reference does not establish its reuse rights.',
        },
    },
    status: 'Declared state',
    statuses: {
        pending: 'To check',
        observed: 'Checked by me',
        failed: 'Observed failure',
        exception: 'Documented exception',
    },
    evidence: 'Evidence and limits',
    provenance: 'Origin of outlines and chosen licence',
    provenanceHelp:
        'Distinguish your drawings from reused material and its permissions. A project note does not replace an applicable licence.',
    proofs: 'Strings to proof',
    proofNote:
        'These strings are test inputs; they are not rendered here with the project font. Compare NFC and NFD versions in the editor and in Proof.',
    proofLink: 'Open Proof with this project',
    export: 'Export ZIP',
    exportReady:
        'The ZIP contains project JSON, available UFO/designspace sources, proof strings and this report. No reference font file is included. Sources retain metrics from the current course file: check them before compiling.',
    exportLimited:
        'Without Regular outlines and readable metrics, the ZIP contains project JSON, strings and the report; UFO sources are omitted.',
    exportNext:
        'Next: open the sources in Fontra, complete missing data and compile locally. This page runs neither fontmake nor FontBakery; this button produces no TTF/OTF/WOFF2.',
    exported: 'Dossier prepared for download.',
    error: 'The dossier could not be prepared. Your drawings remain in the project; try again.',
    references: 'Checking references',
    readme: 'PRODUCTION DOSSIER — sources and evidence\n\nImport project JSON back into the Font room. dossier.json describes source coverage and your declarations, not binary validation. proofs.txt contains the strings to test.\n\nUFOs and designspace, when included, contain project drawings. Open them in Fontra; add missing anchors, components, kerning, features and metadata. BUILD.txt and make_font.py describe the local demonstration build; with two masters the script produces a VF. Extend this pipeline for static styles and WOFF2. No native tool ran in the browser.\n\nKeep tool versions, commands, hashes, fontTools/FontBakery reports and decisions. Check NFC/NFD proofs, clipping, styles, macOS/Windows installation and rights before distribution. Local workshop reference fonts are not included.\n',
} satisfies LocaleShape<typeof productionFr>;
