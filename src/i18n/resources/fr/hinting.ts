export const hintingFr = {
    title: 'Preuve FreeType reproductible',
    intro: 'Même fichier décompressé, même glyphe choisi, même corps et même rendu gris. Seuls les drapeaux de chargement changent.',
    controls: {
        font: 'Fonte de la preuve',
        glyph: 'Glyphe',
        size: 'Corps en ppem',
        mode: 'Mode de chargement',
    },
    fonts: { 'eb-garamond': 'EB Garamond', inter: 'Inter', 'ibm-plex-sans': 'IBM Plex Sans' },
    modes: { native: 'Chemin natif', unhinted: 'Sans hinting', autohint: 'Auto-hinter FreeType' },
    views: {
        actual: 'Taille réelle · 1:1',
        zoom: 'Loupe · 8×',
        aria: 'Glyphe {{glyph}}, {{family}}, {{size}} ppem, mode {{mode}}, vue {{scale}}',
    },
    applicability: {
        nativeMissing:
            'Aucune instruction n’a été trouvée dans le glyphe {{glyph}}. Le chemin natif interdit ici le repli vers l’auto-hinter ; il ne démontre donc pas un programme TrueType.',
        nativePresent: 'Le glyphe {{glyph}} contient {{bytes}} octets d’instructions natives.',
        autohint: 'L’auto-hinter analyse le contour lors du chargement.',
        unhinted: 'FT_LOAD_NO_HINTING conserve le contour mis à l’échelle sans grid-fitting.',
    },
    metrics: {
        title: 'Mesures de ce rendu',
        bitmap: 'Bitmap {{width}} × {{height}} px · position gauche {{left}}, haut {{top}}',
        advance:
            'Chasse {{advance}} px · appui horizontal {{bearingX}} px · vertical {{bearingY}} px',
        changed:
            '{{count}} pixels de couverture diffèrent du mode sans hinting, à géométrie égale.',
        geometryChanged:
            'La boîte ou sa position diffère du mode sans hinting ; un nombre pixel à pixel ne serait pas comparable.',
        same: 'Même couverture que le mode sans hinting pour ce rendu.',
    },
    protocol: {
        title: 'Protocole conservé',
        engine: '{{engine}} {{version}} · rendu NORMAL, gris 8 bits · 72 dpi',
        sourceHash: 'Source SHA-256',
        sfntHash: 'SFNT décompressé SHA-256',
        flags: 'Drapeaux : {{flags}}',
        tables: 'Tables d’instructions trouvées : {{tables}}. Instructions dans {{glyph}} : {{present}}.',
        bounds: 'Contour {{glyph}} : yMin {{yMin}}, yMax {{yMax}} unités de fonte. Écart au n : haut {{topFontUnits}}, bas {{bottomFontUnits}} unités (positif = dépassement). Ces écarts décrivent les contours, pas les pixels ni une règle universelle d’overshoot.',
        yes: 'oui',
        no: 'non',
        none: 'aucune',
    },
    limits: 'Ces bitmaps décrivent FreeType {{version}} sur la machine de génération. Core Text, DirectWrite et les navigateurs peuvent choisir d’autres moteurs, paramètres, gamma ou sous-pixels. Les différences de contours visibles sont des observations de ces rendus, pas un verdict universel.',
    observation:
        'À observer : bords des fûts, sommet du n, arrondis du o, hauteur et chasse. Un déplacement ou un gris différent décrit ce rendu précis ; il ne classe pas la fonte.',
    sources: 'Documentation primaire FreeType',
    sourceRetrieval: 'Chargement et drapeaux',
    sourceRendering: 'Principes du rendu',
} as const;
