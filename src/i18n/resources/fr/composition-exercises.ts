export const compositionExercisesFr = {
    eyebrow: '5 exercices · comparer A / B',
    title: 'Composer, observer, expliquer',
    introduction:
        'Chaque exercice garde le contenu constant et change une variable. Décrivez ce que cette décision produit ici, sans en faire une règle universelle.',
    exerciseLabel: 'Exercice de composition',
    comparisonA: 'A · référence',
    comparisonB: 'B · réglage',
    observationLabel: 'Votre constat',
    observationCount: '{{count}} / {{max}} caractères',
    observationPlaceholder: 'Nommez une différence visible et son effet possible…',
    export: 'Exporter JSON',
    sources: 'Pour poursuivre',
    sourcesNote:
        'Lectures générales ayant orienté ces exercices. Les consignes sont originales et ne citent aucun passage ni numéro de page.',
    featureStatus: {
        loading: 'Lecture des tables du fichier…',
        announced:
            'Feature {{tag}} annoncée dans le fichier. Cela ne prouve pas que chaque caractère de cet exemple change au rendu.',
        unavailable:
            'Feature {{tag}} non annoncée dans ce fichier. Le panneau B montre la requête CSS, sans simuler le résultat.',
    },
    exercises: {
        microtype: {
            title: 'Microtypographie FR / EN',
            variable: 'Variable : convention éditoriale et langue',
            guidance:
                'Comparez guillemets, apostrophe, séparateur de milliers et espaces insécables. Une convention se déclare pour un projet ; elle ne vaut pas pour toutes les maisons.',
            control: 'Convention',
            options: { fr: 'Français', en: 'Anglais' },
            aLabel: 'Saisie clavier brute',
            bLabel: 'Convention choisie',
        },
        features: {
            title: 'Chiffres et petites capitales',
            variable: 'Variable : requête de feature OpenType',
            guidance:
                'Demandez une seule feature CSS et observez le même texte. La table annoncée est un indice de disponibilité, pas une preuve que le navigateur a substitué tous les glyphes attendus.',
            control: 'Feature demandée',
            options: {
                tnum: 'Chiffres tabulaires · tnum',
                onum: 'Chiffres elzéviriens · onum',
                frac: 'Fractions · frac',
                smcp: 'Petites capitales réelles · smcp',
            },
            sample: 'ÉDITION 2026 · 1234567890 · 3/8 · €42',
        },
        paragraph: {
            title: 'Paragraphe et drapeau',
            variable: 'Variable : alignement ou césure navigateur',
            guidance:
                'Cherchez les écarts irréguliers, les lignes très courtes et les coupures. La césure CSS dépend du navigateur, de la langue et de ses dictionnaires ; ce n’est pas une composition d’imprimeur reproductible.',
            control: 'Traitement B',
            options: { justify: 'Justifié', hyphenate: 'Drapeau avec césure auto' },
            sample: 'Composer un paragraphe consiste à distribuer des mots, des blancs et des coupures dans une mesure donnée. Le gris obtenu change avec la largeur, la langue et les décisions de justification.',
        },
        page: {
            title: 'Page et colonnes',
            variable: 'Variable : une ou deux colonnes à largeur globale constante',
            guidance:
                'Comparez longueur de ligne, fréquence des retours et continuité de lecture. Deux colonnes réduisent la mesure, mais leur intérêt dépend du contenu et du support.',
            control: 'Colonnes du panneau B',
            options: { one: 'Une colonne', two: 'Deux colonnes' },
            sample: 'Une page distribue le texte dans un espace fini. La mesure, les marges et les colonnes organisent le parcours du regard. Une légende ou une note appartient à cette hiérarchie et ne doit pas devenir illisible pour gagner de la place.',
        },
        reading: {
            title: 'Corps et distance de lecture',
            variable: 'Variable : corps du texte, en pixels CSS',
            guidance:
                'Comparez effort, densité et nombre de lignes à distance constante. Ce test n’établit aucun classement universel entre serif et sans : il observe le fichier, le corps et le contexte présents.',
            control: 'Corps du panneau B',
            options: { px16: '16 px', px20: '20 px', px24: '24 px' },
            sample: 'Lire longtemps demande un rythme stable, des formes distinctes et une mesure adaptée. Agrandir le corps change aussi la quantité de texte visible et la fréquence des retours à la ligne.',
        },
    },
} as const;
