export const hintingEn = {
    title: 'Reproducible FreeType evidence',
    intro: 'The same decompressed file, selected glyph, ppem size and grayscale renderer. Only load flags change.',
    controls: { font: 'Proof font', glyph: 'Glyph', size: 'Size in ppem', mode: 'Load mode' },
    fonts: { 'eb-garamond': 'EB Garamond', inter: 'Inter', 'ibm-plex-sans': 'IBM Plex Sans' },
    modes: { native: 'Native path', unhinted: 'No hinting', autohint: 'FreeType auto-hinter' },
    views: {
        actual: 'Actual size · 1:1',
        zoom: 'Magnifier · 8×',
        aria: 'Glyph {{glyph}}, {{family}}, {{size}} ppem, {{mode}} mode, {{scale}} view',
    },
    applicability: {
        nativeMissing:
            'No instructions were found in glyph {{glyph}}. The native path also blocks auto-hinter fallback here, so it does not demonstrate a TrueType program.',
        nativePresent: 'Glyph {{glyph}} contains {{bytes}} bytes of native instructions.',
        autohint: 'The auto-hinter analyses the outline while loading.',
        unhinted: 'FT_LOAD_NO_HINTING keeps the scaled outline without grid-fitting.',
    },
    metrics: {
        title: 'Measurements for this frame',
        bitmap: '{{width}} × {{height}} px bitmap · left {{left}}, top {{top}}',
        advance:
            '{{advance}} px advance · horizontal bearing {{bearingX}} px · vertical bearing {{bearingY}} px',
        changed: '{{count}} coverage pixels differ from the unhinted mode at equal geometry.',
        geometryChanged:
            'The box or its position differs from unhinted mode, so a pixel-by-pixel count would not be comparable.',
        same: 'Coverage is identical to unhinted mode for this frame.',
    },
    protocol: {
        title: 'Recorded protocol',
        engine: '{{engine}} {{version}} · NORMAL rendering, 8-bit grayscale · 72 dpi',
        sourceHash: 'Source SHA-256',
        sfntHash: 'Decompressed SFNT SHA-256',
        flags: 'Flags: {{flags}}',
        tables: 'Instruction tables found: {{tables}}. Instructions in {{glyph}}: {{present}}.',
        bounds: 'Outline {{glyph}}: yMin {{yMin}}, yMax {{yMax}} font units. Delta from n: top {{topFontUnits}}, bottom {{bottomFontUnits}} units (positive = overshoot). These deltas describe outlines, not pixels or a universal overshoot rule.',
        yes: 'yes',
        no: 'no',
        none: 'none',
    },
    limits: 'These bitmaps describe FreeType {{version}} on the generation machine. Core Text, DirectWrite and browsers may choose other engines, settings, gamma or subpixels. Visible outline differences are observations of these frames, not universal conclusions.',
    observation:
        'Observe stem edges, the top of n, the curves of o, height and advance. A shifted edge or different gray describes this frame only; it does not rank the typeface.',
    sources: 'Primary FreeType documentation',
    sourceRetrieval: 'Glyph loading and flags',
    sourceRendering: 'Text rendering principles',
} as const;
