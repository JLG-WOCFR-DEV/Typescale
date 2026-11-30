export const glyphEditorFr = {
    regionLabel: 'Éditeur de glyphe pour « {{char}} »',
    canvasLabel:
        'Tracé de « {{char}} » : {{anchors}} points. Les boutons de la barre d’outils éditent le point sélectionné au clavier.',
    badge: 'Glyphe « {{char}} »',
    labels: {
        regularMaster: 'le master Regular (400)',
        boldMaster: 'le master Bold (700)',
        reference: 'référence {{face}}',
        resetFrom: 'Repartir du « {{char}} » de {{face}}',
    },
    tools: {
        label: 'Outil',
        select: 'Sélection',
        pen: 'Plume',
    },
    history: {
        undo: 'Annuler',
        redo: 'Rétablir',
    },
    point: {
        label: 'Point sélectionné',
        previous: 'Point précédent',
        next: 'Point suivant',
        add: 'Ajouter un point',
        remove: 'Supprimer',
        toCurve: 'Courber',
        toLine: 'Redresser',
    },
    view: {
        label: 'Vue',
        zoomIn: 'Zoom avant',
        zoomOut: 'Zoom arrière',
        fit: 'Recadrer',
    },
    display: {
        label: 'Affichage',
        handles: 'Poignées',
        comb: 'Courbure',
        fill: 'Plein',
        snap: 'Grille 10 u',
    },
    metrics: {
        ascender: 'asc.',
        cap: 'cap.',
        xHeight: 'x',
        baseline: 'base',
        descender: 'desc.',
    },
    advance: 'chasse {{value}}',
    advanceHandle: 'Chasse du glyphe : {{value}} unités. Glissez pour régler l’approche droite.',
    status: {
        anchors: '{{count}} points',
        corner: 'Angle',
        smooth: 'Point lisse',
        handle: 'Poignée',
        position: 'x {{x}} · y {{y}}',
        ghost: 'Pointillé : {{label}}',
    },
    hints: {
        select: 'Glissez un point ou une poignée ; le fond déplace la vue. Flèches : 1 u, avec Maj : 10 u. Alt en glissant une poignée casse la tangente d’un point lisse.',
        pen: 'Cliquez sur le contour pour y poser un point. Avec l’outil Sélection, un double-clic fait de même.',
    },
    sync: {
        mirrored:
            'Ajouts et suppressions sont répliqués sur {{label}} : les deux dessins gardent la même structure.',
        broken: '{{label}} n’a pas la même structure : les modifications ne lui sont plus répliquées.',
    },
    announce: {
        inserted: 'Point ajouté.',
        removed: 'Point supprimé.',
        curved: 'Segment courbé.',
        straightened: 'Segment redressé.',
        refusedMinimum: 'Suppression refusée : un contour garde au moins deux points.',
        refusedCompanion: 'Modification refusée : l’autre master ne peut pas la suivre.',
        refused: 'Modification impossible à cet endroit.',
    },
} as const;
