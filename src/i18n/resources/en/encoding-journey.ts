import type { LocaleShape } from '../../catalog-shape';
import type { encodingJourneyFr } from '../fr/encoding-journey';

export const encodingJourneyEn = {
    open: 'Explore the text → glyphs journey in Shaping',
    title: 'From text to file, then rendering',
    intro: 'Five cases connect Unicode units, the file’s nominal mapping and layout operations. Each result says whether it comes from the browser, the current file or a frozen trace.',
    casesLabel: 'Cases to inspect',
    cases: {
        normalization: {
            title: 'NFC / NFD accent',
            question: 'The same visible grapheme can have different sequences and bytes.',
        },
        ligature: {
            title: 'ffi ligature',
            question: 'Three characters can become fewer glyphs after substitution.',
        },
        kerning: {
            title: 'AV kerning',
            question: 'The glyphs remain distinct, but their positions may change.',
        },
        missingGlyph: {
            title: 'Missing glyph',
            question: 'Nominal file coverage does not guarantee final rendered coverage.',
        },
        naming: {
            title: 'Naming and styles',
            question: 'File names describe a resource; they are not code points.',
        },
    },
    sections: {
        string: '1 · String, code points and graphemes',
        encoding: '2 · Transport encodings',
        cmap: '3 · Current file’s nominal mapping',
        tables: '4 · Tables and declared information',
        shaping: '5 · Shaping and rendering',
        sources: 'Versioned references',
    },
    labels: {
        input: 'Inspected string',
        nfc: 'NFC',
        nfd: 'NFD',
        graphemes: 'Graphemes',
        segmentation: 'Segmentation',
        utf8: 'UTF-8 · bytes',
        utf16: 'UTF-16 · code units',
        present: 'nominal mapping found',
        missing: 'absent from nominal mapping',
        currentFile: 'Current file',
        format: 'Container / outlines',
        styleVersion: 'Declared subfamily and version',
        names: 'Exposed names',
        metrics: 'Metrics',
        tablesToInspect: 'Tables relevant to this case — compare with the directory above',
        declaredFeatures: 'Features declared by the parser',
        announced: '{{tag}} declared',
        notAnnounced: '{{tag}} not declared',
        noFeature: 'No feature is expected for this case.',
        frozenTrace: 'Frozen HarfBuzz trace',
        currentObservation: 'Current-file observation',
        browserRender: 'Current browser rendering',
    },
    nominalGlyph: 'GID {{id}} · glyph name: {{name}}',
    unknown: 'not exposed',
    styleVersion: '{{style}} · {{version}}',
    metadataUnavailable: 'Metadata unavailable: retry reading the file.',
    loading: 'Reading the current file…',
    error: 'The current file cannot be inspected: {{message}}',
    retry: 'Retry reading',
    segmentation: {
        intl: 'Browser Intl.Segmenter · Unicode data version not exposed',
        fallback: 'Code-point fallback · this is not full grapheme segmentation',
    },
    format: {
        sfnt: 'An OpenType font is organized as tables in an sfnt structure. TrueType here means quadratic outlines in glyf; CFF/CFF2 means cubic outlines. The file extension alone does not establish these choices.',
        woff2: 'WOFF2 is a compressed web container. After decoding, font tables can be inspected again; compression is not a typographic capability.',
        quadratic: '{{container}} · quadratic TrueType outlines (glyf)',
        cubic: '{{container}} · cubic CFF/CFF2 outlines',
        other: '{{container}} · {{outline}} outlines',
    },
    names: '{{family}} · PostScript {{postscript}}',
    metrics: '{{glyphs}} glyphs · {{units}} units/em · asc. {{ascent}} · desc. {{descent}}',
    cmapNote:
        'This check queries the nominal mapping used by fontkit. A GID is an index local to this file, not a Unicode code point. A glyph name may be unavailable. A positive result proves neither full language support, a GSUB substitution, nor the glyph finally selected after shaping.',
    nameLimit:
        'The parser exposes selected declared names, including subfamily and version when present; it does not show every localised name record or glyphs without a Unicode mapping. A glyph index remains an internal identifier, distinct from a code point.',
    trace: {
        summary:
            'hb-shape trace · version {{version}} · {{family}} {{packageVersion}} · SHA-256 {{hash}}',
        result: '{{inputCount}} code points → {{glyphCount}} glyphs in this frozen evidence.',
        absent: 'There is no frozen HarfBuzz trace for this case. Arbitrary shaping is not simulated.',
        separate:
            'This trace uses its recorded reference file. It does not automatically describe the font currently being rendered.',
    },
    kerning: {
        result: 'fontkit on the current file: AV advance without kern {{off}}, with kern {{on}}, delta {{delta}} units.',
        unavailable: 'The current file produces no measurable AV delta in this observation.',
        scope: 'This measurement isolates kern with ligatures disabled. It is neither a HarfBuzz trace nor a promise about every engine.',
    },
    renderNote:
        'The browser may apply shaping and font fallback. This line is a platform result, not proof of a particular table in the current file.',
    unicodeVersion:
        'Taught normalization reference: UAX #15 revision 58, Unicode 18.0.0. String.normalize() and Intl.Segmenter do not publish their Unicode data version through this browser API.',
    sourceAccess: 'Accessed 19 September 2026',
} as const satisfies LocaleShape<typeof encodingJourneyFr>;
