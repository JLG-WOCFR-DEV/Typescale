export const bookCourseFr = {
    title: 'L’anatomie du livre',
    label: '23 · Livre',
    intro: 'Un livre est un texte, une suite de pages et un objet assemblé. Passons de la couverture à la lecture, en observant ce qui protège, relie et organise.',
    workshop: 'Ouvrir l’atelier du livre',
    pageCourse: 'Lire une page',
    paragraphCourse: 'La construction du paragraphe',
    model: 'Explorer le livre',
    scope: 'Deux exemples contemporains : un relié toilé à cahiers cousus et un broché à dos collé. Un broché peut aussi être cousu ; une couverture rigide ne garantit pas une couture. Modèles pédagogiques, proportions et mouvements illustratifs.',
    bindings: { hardback: 'Relié toilé', paperback: 'Broché collé' },
    binding: 'Construction du livre',
    views: { closed: 'Fermé', open: 'Ouvert', exploded: 'Vue éclatée' },
    diagramViews: {
        closed: 'Vue extérieure schématique',
        open: 'Double page schématique',
        exploded: 'Coupe éclatée schématique',
    },
    view: 'Vue du livre',
    finishes: { natural: 'Tranches naturelles', sprinkled: 'Tranches jaspées' },
    finish: 'Finition des tranches',
    orientation: 'Orientation du livre',
    magnification: 'Zoom et réinitialisation',
    reset: 'Réinitialiser la vue',
    flat: 'Vue 2D et texte',
    three: 'Vue 3D',
    loading: 'Préparation du livre 3D…',
    unavailable:
        'La vue 3D est indisponible. La vue 2D et toutes les explications restent accessibles.',
    canvas: 'Livre en trois dimensions',
    gestures: 'Glisser horizontalement pour tourner ; défiler verticalement pour lire.',
    left: 'Tourner à gauche',
    right: 'Tourner à droite',
    up: 'Voir davantage le dessus',
    down: 'Voir davantage le dessous',
    zoomIn: 'Agrandir le livre',
    zoomOut: 'Réduire le livre',
    parts: 'Parties du livre',
    locate: 'Situer cette partie',
    previous: 'Extrait précédent',
    next: 'Extrait suivant',
    spread: 'Double page repère',
    excerpts:
        'Huit extraits d’un livre fictif de 128 pages. Les sauts entre repères ne correspondent pas à des pages consécutives. Une animation montre le geste de tourner un feuillet, pas toutes les pages intermédiaires.',
    blank: 'Page laissée blanche',
    insideCover: 'Intérieur de la couverture, hors pagination',
    flyleaf: 'Garde volante, hors pagination',
    verso: 'Verso · page gauche',
    recto: 'Recto · page droite',
    bookTitle: 'La bibliothèque du jardin',
    author: 'Camille Rivage',
    publisher: 'Éditions de la Clairière · ouvrage fictif',
    prose: 'Le matin, la bibliothèque ouvre sur le jardin. La lumière longe les rayonnages puis rejoint la grande table. Une lectrice dépose son carnet. Elle retrouve une phrase laissée la veille et en reprend lentement le fil.',
    prose2: 'Le livre tient ouvert entre ses mains. Près du pli, une ombre suit la courbe du papier ; au bord extérieur, le blanc accueille le pouce sans interrompre les mots. La lecture avance par petites traversées.',
    caption: 'Figure 1 — Le jardin, construction géométrique originale.',
    note: '1. Cette scène et toutes les références de ce livre sont fictives.',
    spreads: {
        halfTitle: {
            title: 'Le faux-titre',
            note: 'Le faux-titre porte ici le titre seul, au recto. À gauche : une garde volante dans le relié, l’intérieur de la couverture dans le broché. Le folio du faux-titre est compté mais non imprimé.',
        },
        title: {
            title: 'Titre et mentions',
            note: 'Le titre principal est au recto, page 3 ; les mentions fictives sont placées au verso, page 2. Leur emplacement varie selon les éditions.',
        },
        contents: {
            title: 'Le sommaire',
            note: 'Les titres et les numéros de page forment un outil de repérage. Une table des matières peut aussi se trouver en fin de volume.',
        },
        opening: {
            title: 'L’ouverture de chapitre',
            note: 'Le chapitre commence ici sur une page impaire. Le verso précédent est blanc. Ce choix éditorial n’est pas une obligation universelle.',
        },
        notes: {
            title: 'Texte courant et notes',
            note: 'Titre courant, folio et note ont chacun une fonction. La note reste distincte du texte sans devenir trop petite pour être lue.',
        },
        figure: {
            title: 'Illustration et légende',
            note: 'L’image appartient au parcours de lecture. Sa légende identifie ce qui est montré ; le blanc la distingue du texte voisin.',
        },
        bibliography: {
            title: 'La bibliographie',
            note: 'Une structure répétée facilite la consultation. Les entrées fictives montrent un retrait suspendu et une organisation alphabétique.',
        },
        index: {
            title: 'Index et colophon',
            note: 'L’index renvoie à des sujets précis ; le colophon renseigne la fabrication. Leurs fonctions diffèrent de celles du sommaire.',
        },
    },
    contentsLines: ['La lumière · 9', 'Les passages · 23', 'Le jardin · 35'],
    bibliographyLines: [
        'Rivage, Camille. Les heures du papier. Éditions fictives, 2025.',
        'Vallon, Noé. Lire au jardin. Collection imaginaire, 2024.',
    ],
    indexLines: ['Blancs, 23, 35', 'Jardin, 9, 35', 'Lecture, 9, 23'],
    colophon:
        'Composé pour ce cours dans la famille active. Livre de démonstration : aucun tirage, imprimeur ou dépôt légal réel.',
    chapters: [
        {
            id: 'book-outside',
            title: 'L’objet extérieur',
            body: 'Les plats protègent les faces du volume ; le dos réunit visuellement son épaisseur. Le mors est la zone d’articulation entre dos et plat. La tête désigne le haut, la queue le bas. La tranche de gouttière est opposée au dos. La chasse est le dépassement de la couverture au-delà du corps d’ouvrage.',
            nuance: 'Première et quatrième de couverture désignent les faces extérieures avant et arrière. Le plat est un élément matériel ; sa face intérieure n’est pas une nouvelle couverture.',
        },
        {
            id: 'book-inside',
            title: 'La construction intérieure',
            body: 'Un feuillet possède deux pages, recto et verso. Des feuillets pliés et emboîtés constituent un cahier ; les cahiers assemblés forment le corps d’ouvrage. Dans notre relié, la couture solidarise les cahiers et les gardes relient le corps à la couverture.',
            nuance: 'Dans le broché montré ici, le dos est préparé puis collé à la couverture souple. Des méthodes associent couture et collage : observer l’assemblage réel plutôt que déduire toute la fabrication de la couverture.',
        },
        {
            id: 'book-editorial',
            title: 'L’organisation éditoriale',
            body: 'Les premières pages présentent et situent l’ouvrage. Le corps du livre organise les chapitres, illustrations et notes. Les dernières pages proposent des instruments de consultation et les informations de fabrication.',
            nuance: 'Le folio est le numéro imprimé ; une page peut être comptée sans porter ce numéro. Un titre courant aide à se situer. Sommaire, bibliographie et index répondent à des questions différentes : où commence un chapitre, quelles sources sont citées, où retrouver un sujet ?',
        },
        {
            id: 'book-reading',
            title: 'Le livre en lecture',
            body: 'Dans le livre latin parcouru de gauche à droite présenté ici, le recto est à droite et porte un numéro impair ; le verso est à gauche et porte un numéro pair. La double page est l’unité visuelle que découvre le lecteur, mais le feuillet est l’unité matérielle que sa main tourne.',
            nuance: 'L’ouverture dépend du papier, du sens des fibres, de la couture ou de la colle et de la construction du dos. Prévoir le petit fond en tenant compte de ce qui reste visible près du pli. D’autres traditions d’écriture et de reliure suivent d’autres directions.',
        },
    ],
    partsCopy: {
        front: [
            'Première de couverture',
            'Face extérieure avant : elle présente le livre. Ici, la toile recouvre un carton pour le relié ; le broché emploie une couverture souple.',
        ],
        back: [
            'Quatrième de couverture',
            'Face extérieure arrière. Elle peut porter un résumé et des informations éditoriales ; leur présence n’est pas une règle matérielle.',
        ],
        spine: [
            'Dos',
            'Côté du livre où s’assemblent les feuillets. Distinguer le dos du corps d’ouvrage et celui de la couverture qui le protège.',
        ],
        joint: [
            'Mors',
            'Zone d’articulation entre le dos et le plat. Elle permet à la couverture de s’ouvrir sans entraîner tout le corps du livre.',
        ],
        head: [
            'Tête',
            'Partie supérieure du volume, avec sa tranche de tête. Elle s’oppose à la queue.',
        ],
        tail: [
            'Queue',
            'Partie inférieure du volume. Le pied de la page est une notion de mise en page, la queue une orientation matérielle.',
        ],
        edge: [
            'Tranches',
            'Bords des feuillets visibles quand le livre est fermé : tête, queue et gouttière. Ils peuvent rester naturels ou recevoir une finition.',
        ],
        overhang: [
            'Chasse',
            'Débord du plat au-delà des feuillets. Il aide à protéger leurs bords ; son importance varie selon la construction.',
        ],
        boards: [
            'Plats rigides',
            'Cartons recouverts de toile dans cet exemple. La vue éclatée sépare la couverture pour montrer leur épaisseur.',
        ],
        leaf: [
            'Feuillet et pages',
            'Une pièce de papier offre deux faces : deux pages. Tourner un feuillet fait disparaître un recto et découvrir son verso.',
        ],
        gathering: [
            'Cahier',
            'Ensemble de feuillets pliés et emboîtés. Le détail éclaté ouvre un cahier ; tous les livres ne sont pas assemblés en cahiers cousus.',
        ],
        block: [
            'Corps d’ouvrage',
            'Ensemble des feuillets assemblés, avant ou indépendamment de leur couverture. Les fines lignes de tranche figurent les feuilles.',
        ],
        endpapers: [
            'Gardes',
            'Dans ce relié, une contregarde est collée au contreplat ; une garde volante accompagne l’ouverture. Elles relient et protègent.',
        ],
        sewing: [
            'Couture',
            'Le fil passe dans les plis des cahiers et les solidarise. Les boucles visibles schématisent ce trajet, sans reconstituer un point historique précis.',
        ],
        glue: [
            'Collage du dos',
            'Dans ce broché, une couche de colle relie le dos préparé du corps d’ouvrage à la couverture. Le schéma rend cette couche plus visible.',
        ],
        finish: [
            'Jaspages et finitions',
            'La jaspure, ou le jaspage, produit un décor moucheté par projection de couleur sur la tranche. La marbrure transfère des motifs de couleurs flottantes ; la dorure emploie une feuille métallique. Une impression d’image sur tranche est encore un autre procédé.',
        ],
    },
    jaspageTitle: 'Les jaspages : décorer les tranches',
    jaspage:
        'Sur un livre fermé, les tranches deviennent une surface décorative. La jaspure y distribue des gouttelettes de couleur : une couleur ou plusieurs, une densité fine ou plus marquée. Elle se distingue des veines et peignes d’une marbrure, du reflet d’une dorure et d’un motif imprimé.',
    jaspageNote:
        'Comparer « Tranches naturelles » et « Tranches jaspées » dans le modèle. Le moucheté est une simulation procédurale, pas le relevé d’une reliure ancienne. La finition ne change pas l’assemblage du livre.',
    bnf: 'Vocabulaire : BnF, Qu’est-ce que la reliure ?',
    tschichold: 'Analyse éditoriale : Jan Tschichold, Livre et typographie, Allia.',
    finishSource: 'Tranches et décors : BnF, manuel de catalogage des manuscrits médiévaux.',
};
