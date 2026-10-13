export const evidenceFr = {
    title: 'Sources et limites',
    intro: 'Une source établit une définition ou un fait. Elle ne certifie pas le fichier que vous avez chargé ni la réussite de votre exercice.',
    consulted: 'Consulté le {{date}}',
    limit: 'À distinguer',
    kinds: {
        fact: 'Fait documenté',
        convention: 'Convention de vocabulaire',
        advice: 'Conseil de pratique',
        fileObservation: 'Observation du fichier',
        simulation: 'Simulation pédagogique',
    },
    reviews: {
        sourced: 'Sources vérifiées · revue experte à compléter',
        expertReviewed: 'Revu par un spécialiste',
        needsReview: 'À vérifier',
    },
    entries: {
        garamond: {
            title: 'Garamond : un nom, plusieurs dessins',
            statement:
                'Le style appelé Garamond s’inscrit dans une filiation de romains antérieure au travail de Claude Garamont. Le nom seul ne désigne donc pas un dessin numérique unique.',
            limit: 'Distinguez le modèle historique, le revival choisi et le fichier réellement rendu. Une attribution manuelle dans l’atelier ne prouve pas l’authenticité d’une fonte.',
        },
        counter: {
            title: 'Contreforme ouverte ou fermée',
            statement:
                'Dans le vocabulaire retenu ici, une contreforme est un espace blanc entièrement ou partiellement enclos par la lettre : fermé dans le o, ouvert dans le c.',
            limit: 'Le vocabulaire varie entre auteurs. Une contreforme ouverte n’a pas nécessairement de contour intérieur distinct dans le fichier ; observez le dessin avant de compter les contours.',
        },
        cmap: {
            title: 'Du caractère au glyphe : le rôle de cmap',
            statement:
                'La table cmap associe un code de caractère à un index de glyphe par défaut. Le shaping peut ensuite substituer et positionner les glyphes selon la fonte, la langue et l’écriture.',
            limit: 'Un point de code, un nom de glyphe et un index de glyphe sont des identifiants différents. Une entrée cmap ne démontre ni une ligature ni la bonne composition d’une langue.',
        },
    },
};
