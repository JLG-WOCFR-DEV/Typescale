export const glyphEditorEn = {
    regionLabel: 'Glyph editor for “{{char}}”',
    canvasLabel:
        'Outline of “{{char}}”: {{anchors}} points. The toolbar buttons edit the selected point from the keyboard.',
    badge: 'Glyph “{{char}}”',
    labels: {
        regularMaster: 'the Regular master (400)',
        boldMaster: 'the Bold master (700)',
        reference: '{{face}} reference',
        resetFrom: 'Restart from the {{face}} “{{char}}”',
    },
    tools: {
        label: 'Tool',
        select: 'Select',
        pen: 'Pen',
    },
    history: {
        undo: 'Undo',
        redo: 'Redo',
    },
    point: {
        label: 'Selected point',
        previous: 'Previous point',
        next: 'Next point',
        add: 'Add a point',
        remove: 'Delete',
        toCurve: 'Curve',
        toLine: 'Straighten',
    },
    view: {
        label: 'View',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        fit: 'Fit',
    },
    display: {
        label: 'Display',
        handles: 'Handles',
        comb: 'Curvature',
        fill: 'Fill',
        snap: '10 u grid',
    },
    metrics: {
        ascender: 'asc.',
        cap: 'cap',
        xHeight: 'x',
        baseline: 'base',
        descender: 'desc.',
    },
    advance: 'advance {{value}}',
    advanceHandle: 'Glyph advance: {{value}} units. Drag to set the right sidebearing.',
    status: {
        anchors: '{{count}} points',
        corner: 'Corner',
        smooth: 'Smooth point',
        handle: 'Handle',
        position: 'x {{x}} · y {{y}}',
        ghost: 'Dashed: {{label}}',
    },
    hints: {
        select: 'Drag a point or a handle; the background pans the view. Arrows: 1 u, with Shift: 10 u. Alt while dragging a handle breaks the tangent of a smooth point.',
        pen: 'Click the outline to place a point on it. With the Select tool, a double-click does the same.',
    },
    sync: {
        mirrored:
            'Added and deleted points are mirrored on {{label}}: both drawings keep the same structure.',
        broken: '{{label}} does not share this structure: edits are no longer mirrored to it.',
    },
    announce: {
        inserted: 'Point added.',
        removed: 'Point deleted.',
        curved: 'Segment curved.',
        straightened: 'Segment straightened.',
        refusedMinimum: 'Deletion refused: a contour keeps at least two points.',
        refusedCompanion: 'Edit refused: the other master cannot follow it.',
        refused: 'This edit is not possible here.',
    },
} as const;
