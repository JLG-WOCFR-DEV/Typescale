export const encodingJourneyFr = {
    open: 'Explorer le parcours texte → glyphes dans Shaping',
    title: 'Du texte au fichier, puis au rendu',
    intro: 'Cinq cas relient les unités Unicode, le mapping nominal du fichier et les opérations de mise en page. Chaque résultat indique s’il vient du navigateur, du fichier courant ou d’une trace figée.',
    casesLabel: 'Cas à inspecter',
    cases: {
        normalization: {
            title: 'Accent NFC / NFD',
            question: 'Même graphème visible, séquences et octets différents.',
        },
        ligature: {
            title: 'Ligature ffi',
            question: 'Trois caractères peuvent devenir moins de glyphes après substitution.',
        },
        kerning: {
            title: 'Crénage AV',
            question: 'Les glyphes restent distincts, mais leur position peut changer.',
        },
        missingGlyph: {
            title: 'Glyphe absent',
            question: 'La couverture nominale du fichier ne garantit pas celle du rendu final.',
        },
        naming: {
            title: 'Nommage et styles',
            question:
                'Les noms du fichier décrivent une ressource ; ils ne sont pas des points de code.',
        },
    },
    sections: {
        string: '1 · Chaîne, points de code et graphèmes',
        encoding: '2 · Encodages de transport',
        cmap: '3 · Mapping nominal du fichier courant',
        tables: '4 · Tables et informations annoncées',
        shaping: '5 · Shaping et rendu',
        sources: 'Références versionnées',
    },
    labels: {
        input: 'Chaîne inspectée',
        nfc: 'NFC',
        nfd: 'NFD',
        graphemes: 'Graphèmes',
        segmentation: 'Segmentation',
        utf8: 'UTF-8 · octets',
        utf16: 'UTF-16 · unités de code',
        present: 'mapping nominal trouvé',
        missing: 'absent du mapping nominal',
        currentFile: 'Fichier courant',
        format: 'Conteneur / contours',
        names: 'Noms exposés',
        styleVersion: 'Sous-famille et version déclarées',
        metrics: 'Métriques',
        tablesToInspect: 'Tables concernées par ce cas — à comparer au répertoire ci-dessus',
        declaredFeatures: 'Features annoncées par le parseur',
        announced: '{{tag}} annoncée',
        notAnnounced: '{{tag}} non annoncée',
        noFeature: 'Aucune feature attendue pour ce cas.',
        frozenTrace: 'Trace HarfBuzz figée',
        currentObservation: 'Observation du fichier courant',
        browserRender: 'Rendu actuel du navigateur',
    },
    nominalGlyph: 'GID {{id}} · nom de glyphe : {{name}}',
    unknown: 'non exposé',
    styleVersion: '{{style}} · {{version}}',
    metadataUnavailable: 'Métadonnées indisponibles : réessayez la lecture du fichier.',
    loading: 'Lecture du fichier courant…',
    error: 'Le fichier courant ne peut pas être inspecté : {{message}}',
    retry: 'Réessayer la lecture',
    segmentation: {
        intl: 'Intl.Segmenter du navigateur · version des données Unicode non exposée',
        fallback: 'Repli par points de code · ce n’est pas une segmentation complète des graphèmes',
    },
    format: {
        sfnt: 'Une fonte OpenType est organisée en tables dans une structure sfnt. TrueType désigne ici des contours quadratiques dans glyf ; CFF/CFF2 des contours cubiques. Ces choix ne se déduisent pas de la seule extension.',
        woff2: 'WOFF2 est un conteneur web compressé. Après décodage, les tables de la fonte redeviennent inspectables ; la compression ne constitue pas une capacité typographique.',
        quadratic: '{{container}} · contours TrueType quadratiques (glyf)',
        cubic: '{{container}} · contours CFF/CFF2 cubiques',
        other: '{{container}} · contours {{outline}}',
    },
    names: '{{family}} · PostScript {{postscript}}',
    metrics: '{{glyphs}} glyphes · {{units}} unités/em · asc. {{ascent}} · desc. {{descent}}',
    cmapNote:
        'Ce contrôle interroge le mapping nominal utilisé par fontkit. Le GID est un index propre à ce fichier, pas un point de code Unicode. Le nom de glyphe peut être absent. Un résultat positif ne prouve ni une langue complète, ni une substitution GSUB, ni le glyphe finalement choisi après shaping.',
    nameLimit:
        'Le parseur expose une sélection des noms déclarés, dont la sous-famille et la version quand elles existent ; il ne montre pas tous les enregistrements localisés de name ni les glyphes sans mapping Unicode. Un index de glyphe reste un identifiant interne, distinct d’un point de code.',
    trace: {
        summary:
            'Trace hb-shape · version {{version}} · {{family}} {{packageVersion}} · SHA-256 {{hash}}',
        result: '{{inputCount}} points de code → {{glyphCount}} glyphes dans cette preuve figée.',
        absent: 'Aucune trace HarfBuzz figée pour ce cas. Aucun shaping arbitraire n’est simulé.',
        separate:
            'Cette trace utilise son fichier de référence enregistré. Elle ne décrit pas automatiquement la fonte actuellement rendue.',
    },
    kerning: {
        result: 'fontkit sur le fichier courant : chasse de la paire AV sans crénage {{off}}, avec crénage {{on}}, écart {{delta}} unités.',
        unavailable:
            'Le fichier courant ne produit pas d’écart mesurable pour AV dans cette observation.',
        scope: 'Cette mesure isole kern avec les ligatures désactivées. Ce n’est ni une trace HarfBuzz ni une promesse sur tous les moteurs.',
    },
    renderNote:
        'Le navigateur peut appliquer shaping et fonte de repli. Cette ligne est un résultat de plateforme, pas la preuve d’une table précise du fichier courant.',
    unicodeVersion:
        'Normalisation enseignée : UAX #15 révision 58, Unicode 18.0.0. String.normalize() et Intl.Segmenter ne publient pas la version de leurs données Unicode dans cette API navigateur.',
    sourceAccess: 'Consulté le 19 septembre 2026',
} as const;
