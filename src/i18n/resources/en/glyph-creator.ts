export const glyphCreatorEn = {
    title: 'New glyph “{{char}}”',
    space: 'space',
    spaceNote: 'The space separates words by its advance. Adjust its width in each master.',
    titleEmpty: 'New glyph',
    intro: 'The glyph is born in both masters at once, with the same points in the same order: it interpolates from the start.',
    char: {
        label: 'Character',
        empty: 'Type the character to draw.',
        taken: '“{{char}}” is already drawn: pick it in the list to edit it.',
    },
    start: {
        accent: 'Compose with {{char}}',
        accentNote:
            'Each master gets a separate accent outline. Adjust its shape and placement in the editor.',
        label: 'Starting point',
        reference: '{{face}} outline',
        referenceNote:
            'The outline of the course typeface, point for point: a base to rework, not a drawing to sign.',
        derive: 'Derive from a glyph',
        deriveNote:
            'A typeface is drawn by families of shapes: h, m and u come from n; b, d, p and q from a round and a stem.',
        stem: 'A stem',
        stemNote: 'A rectangle as wide as the stem. Add the other contours in the editor.',
        round: 'A round',
        roundNote: 'A constructed o: a contour and its counter, running opposite ways.',
    },
    derive: {
        from: 'Source glyph',
        transform: 'Transform',
        none: 'As is',
        mirror: 'Mirror ↔',
        flip: 'Flip ↕',
        rotate: 'Half turn',
    },
    bold: {
        label: 'Bold master',
        inherit: 'Derived from the Bold of “{{char}}”',
        inheritNote: 'The Bold already drawn for “{{char}}” gets the same transform.',
        auto: 'Thickened automatically',
        autoNote:
            'Every edge moves out by {{units}} units without adding a single point, then the drawing is brought back to its height. It is a starting point: a real Bold is corrected by hand (counters, joins, sidebearings).',
        copy: 'Copy of the Regular',
        copyNote:
            'Both masters are identical: the glyph will not move along the axis until the Bold is redrawn.',
    },
    preview: {
        label: 'Preview of both masters',
        regular: 'Regular 400',
        bold: 'Bold 700',
        thumb: '{{master}} · advance {{advance}} · {{points}} points',
    },
    create: 'Create “{{char}}” in both masters',
    cancel: 'Cancel',
    masters: {
        label: 'Master to draw',
        regular: 'Regular',
        bold: 'Bold',
    },
    repair: {
        missing:
            '“{{char}}” does not exist in {{target}}: it stays frozen at one weight along the axis.',
        incompatible:
            'The Regular and the Bold of “{{char}}” no longer share a structure: the glyph stays frozen along the axis.',
        auto: 'Generate the {{target}} from the {{source}}',
        copy: 'Copy the {{source}} into the {{target}}',
        replaces: 'The current {{target}} will be replaced; Undo restores it.',
    },
} as const;
