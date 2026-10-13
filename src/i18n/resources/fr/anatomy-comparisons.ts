export const anatomyComparisonsFr = {
    title: 'Comparer les dessins',
    corpus: '{{studies}} études · {{families}} familles',
    introduction:
        'Un même signe, deux contours réels. Choisissez une étude, observez d’abord, puis nommez une différence et expliquez son effet possible.',
    studyLabel: 'Étude comparative',
    scaleLabel: 'Échelle',
    recommendedScale: 'Conseillée pour cette étude',
    italic: 'Italique',
    bundledItalicFile: 'Fichier OFL embarqué · italique régulier',
    scales: {
        equalCapHeight: 'Hauteur de capitale égale',
        equalEm: 'Corps identique · em égal',
        equalXHeight: 'Hauteur d’x égale',
    },
    heightFallback:
        'Hauteur indisponible dans un des fichiers : comparaison affichée à corps identique.',
    outlineLabel: '{{characters}} · {{family}} · contour du fichier',
    bundledFile: 'Fichier OFL embarqué · romain régulier',
    localFile:
        'Fichier local affiché. La consigne décrit le fichier OFL embarqué et ne valide pas ce remplacement.',
    loading: 'Lecture des deux fichiers…',
    fileError: 'Impossible de lire ce fichier de fonte.',
    missingGlyph: 'Le fichier {{family}} ne contient pas tous les signes « {{characters}} ».',
    sources: 'Vocabulaire et mesures',
    observation: 'À observer',
    studies: {
        terminalRound: {
            label: 'ar · terminaisons arrondies',
            prompt: 'Comparez la fin supérieure du a et la sortie du r : suivez leur arrondi, leur effilement et leur raccord. Une même fonte peut employer plusieurs formes de terminaison.',
        },
        terminalCut: {
            label: 'ar · terminaisons et coupes',
            prompt: 'Comparez les extrémités des traits dans Source Serif 4 et Inter. Distinguez une coupe franche, une extrémité arrondie et un empattement.',
        },
        shoulders: {
            label: 'nm · épaules et raccords',
            prompt: 'Suivez la courbe du n, puis les deux épaules du m. Comparez leur sommet et la hauteur du raccord au montant suivant.',
        },
        shouldersGeometric: {
            label: 'nm · courbes et rythme',
            prompt: 'Comparez le passage du fût à l’épaule. Observez comment la courbe se répète dans m et comment varient la largeur et le contraste.',
        },
        barPosition: {
            label: 'AH · hauteur des barres',
            prompt: 'À hauteur de capitale égale, comparez la position des barres de A et H. Repérez leur épaisseur et la forme des espaces au-dessus et au-dessous.',
        },
        contrast: {
            label: 'o · contraste et axe',
            prompt: 'Repérez les portions les plus fines et les plus épaisses du o. Comparez leur orientation autour de l’ovale sans confondre contraste, graisse et largeur.',
        },
        proportions: {
            label: 'Hxh · corps et proportions',
            prompt: 'À corps identique, comparez les hauteurs de H, x et h. Passez à hauteur d’x égale pour observer ce que cette normalisation change dans les capitales et les hampes.',
        },
        capitalQOld: {
            label: 'Q · départ et sortie de la queue',
            prompt: 'Comparez où la queue quitte l’ovale, sa courbure et sa longueur sous la ligne de base. Distinguez la queue de la panse du Q.',
        },
        lowercaseGSerif: {
            label: 'g · boucle fermée ou ouverte',
            prompt: 'Les deux g ont deux étages. Suivez la boucle inférieure : elle est fermée dans EB Garamond et ouverte dans Libre Baskerville. Comparez aussi la liaison et l’oreille.',
        },
        romanItalicA: {
            label: 'a · romain et italique',
            prompt: 'Dans cette même famille, le a romain a deux étages et le a italique un seul. Suivez la panse et le départ du trait : l’italique est un autre dessin, pas une simple inclinaison.',
        },
        serifJoin: {
            label: 'I · raccord et contraste',
            prompt: 'Comparez le passage entre l’aste et les empattements. Repérez aussi où se trouvent les traits les plus fins.',
        },
        serifMass: {
            label: 'I · empattement fin ou massif',
            prompt: 'Comparez l’épaisseur de l’empattement à celle de l’aste, puis la présence ou l’absence d’un raccord courbe.',
        },
        serifAbsence: {
            label: 'I · empattement ou terminaison',
            prompt: 'Décrivez ce qui termine l’aste dans chaque dessin. Ne réduisez pas la différence au seul mot « serif » : observez largeur et proportions.',
        },
        lowercaseA: {
            label: 'a · structure et terminale',
            prompt: 'Les deux a ont ici deux étages. Comparez la panse, le trait supérieur et la sortie terminale. Jost diffère de Futura : son a alternatif à un étage n’est pas inclus dans le fichier embarqué.',
        },
        lowercaseG: {
            label: 'g · panses, liaison, oreille',
            prompt: 'Comptez les parties fermées réellement présentes. Si une liaison ou une oreille apparaît, décrivez sa direction sans supposer qu’elle existe dans toutes les coupes.',
        },
        capitalQ: {
            label: 'Q · queue et contreforme',
            prompt: 'Suivez la queue depuis la contreforme jusqu’à sa sortie. Comparez ensuite le contraste et la largeur de l’ovale.',
        },
        capitalR: {
            label: 'R · jambe et épaule',
            prompt: 'Repérez le point où la jambe quitte la panse, son angle et sa terminaison. Comparez aussi l’ouverture sous l’épaule.',
        },
        apertureE: {
            label: 'e · œil et ouverture',
            prompt: 'À hauteur d’x égale, comparez la taille de l’œil, la barre et l’espace qui relie la contreforme à l’extérieur.',
        },
        apertureC: {
            label: 'c · ouverture et terminales',
            prompt: 'Comparez l’ouverture entre les deux terminales, leur angle et la répartition du blanc intérieur.',
        },
        digitOne: {
            label: '1 · identification et chasse',
            prompt: 'Repérez drapeau, base et largeur de chasse. La chasse fixe de Courier Prime se lit dans l’espace disponible, pas seulement dans le contour.',
        },
        capitalILowercaseL: {
            label: 'I / l · différencier les signes',
            prompt: 'Comparez I capitale et l minuscule dans chaque fichier : empattements, longueur, largeur et espace de chasse donnent-ils assez d’indices ?',
        },
        zeroCapitalO: {
            label: '0 / O · chiffre et capitale',
            prompt: 'Comparez largeur, rondeur et contraste du zéro et du O. N’inférez pas une distinction universelle : décrivez les indices visibles ici.',
        },
    },
} as const;
