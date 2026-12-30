export const drawingPracticeFr = {
    title: 'Dessiner un jeu de caractères',
    accents: {
        title: 'Construire les accents',
        steps: [
            'Dessinez e et E. Dans le groupe Accents, sélectionnez é puis É et choisissez « Composer avec e » ou « Composer avec E ». Le contour ajouté est un point de départ. La lettre garde la chasse de sa base.',
            'Déplacez l’accent en bloc. Centrez-le sur la masse de la lettre, puis réglez le blanc au-dessus du dessin. Gardez une parenté de poids entre aigu, grave, circonflexe et tréma. Vérifiez le point le plus haut du É.',
            'Pour ï et î, partez d’un ı sans point ou retirez le point avant de poser le signe. Pour ç, dessinez la cédille sous le c et contrôlez la jonction et la place sous la ligne de base.',
            'Composez « Été, Noël, façade, naïf, où ». Comparez aussi é (U+00E9) et e suivi de l’aigu combinant (U+0301). Le premier est exportable ici. Le placement des marques combinantes demande des ancres et la fonction OpenType mark dans un éditeur de fontes.',
        ],
    },
    curves: {
        title: 'Nettoyer les courbes et corriger le dessin',
        steps: [
            'Sur le o, placez les points aux quatre extrema, là où le contour est le plus haut, le plus bas et le plus à gauche ou à droite. Alignez les deux poignées de chaque point lisse sur la même tangente. Inspectez la courbure et raccourcissez une poignée si le segment forme un plat.',
            'Activez le mode Plein. Fermez les contours. Si le centre du o est rempli, sélectionnez la contreforme et inversez son sens. Éliminez les points superposés et conservez les mêmes points dans le même ordre en Bold.',
            'Comparez HHOO et nnoo à la taille de lecture. Faites dépasser légèrement les rondes au-dessus et au-dessous des alignements. Allégez les horizontales et le raccord de l’épaule du n s’il forme une tache.',
        ],
    },
    metrics: {
        title: 'Choisir les proportions et les métriques',
        steps: [
            'Prenez 1 000 unités par em comme grille de départ. Essayez x = 500, capitales = 700, haut = 800 et bas = −200 comme hypothèse. Comparez deux hauteurs d’x sur « minimum » au même corps.',
            'Relevez les extrema de É et de g dans les deux graisses. Séparez les hauteurs du dessin et les métriques de ligne. Pour 800, −200 et un écart de ligne de 200, les lignes de base sont espacées de 1 200 unités.',
            'L’Atelier reprend les métriques de la fonte de référence. Reportez vos valeurs dans les informations de fonte du paquet UFO avec un éditeur de fontes. Si vous changez l’UPM de contours existants, remettez aussi les coordonnées et les chasses à l’échelle. Vérifiez l’interligne et le rognage sur plusieurs lignes.',
        ],
    },
    figures: {
        title: 'Dessiner les chiffres et les signes',
        steps: [
            'Dessinez 0, 1 et 8 dans le groupe Chiffres. Observez les deux blancs du 8 et distinguez 0 de O. Pour un tableau, donnez à tous les chiffres la même chasse et répartissez le blanc autour du 1. Pour le texte continu, essayez des chasses adaptées à leurs dessins.',
            'Reprenez la masse du point pour : et !. Dessinez la virgule sous la ligne de base. Vérifiez « 10,80 € » et « 18,01 € » dans une colonne, puis « Où êtes-vous ? » dans une phrase. Contrôlez aussi les signes à petite taille.',
        ],
    },
    spacingLink: 'Régler les approches et essayer le crénage en salle 17',
    kerning: {
        title: 'Régler une paire de crénage',
        intro: 'Équilibrez d’abord les approches dans « HHHH » et « nonon ». Sur cette fonte de référence, observez le blanc entre AV, VA ou To puis déplacez la deuxième lettre.',
        pair: 'Paire à régler',
        adjust: 'Correction de la paire, en millièmes de cadratin',
        original: 'Approches seules',
        adjusted: 'Paire corrigée',
        reset: 'Remettre la correction à zéro',
        feedback:
            'Comparez la paire au reste du mot. Un blanc trop serré ou un contact demande de revenir en arrière. Essayez ensuite une valeur à petite taille dans le texte.',
        output: 'Ce réglage de démonstration reste sur la face du cours (crénage natif désactivé pour éviter tout doublon). Utilisez la section ci-dessous pour transférer et ajuster vos propres paires dans votre projet.',
        personal: {
            title: 'Essayer dans ma fonte',
            intro: 'Les paires enregistrées ici appartiennent à votre projet « {{project}} » (par master, en unités de fonte). Les chasses propres de chaque glyphe restent inchangées.',
            masterLabel: 'Master du projet',
            regular: 'Regular (400)',
            bold: 'Bold (700)',
            conversion:
                'Conversion explicite de l’exercice ({{face}}) : {{milli}} ‰ em × {{upm}} UPM = {{units}} u.',
            transferAction: 'Transférer {{pair}} ({{units}} u) dans ma fonte',
            missingGlyphs:
                'Glyphes manquants dans ce master : {{missing}}. Dessinez-les en salle {{room}} (Fonte) pour régler cette paire dans votre fonte.',
            pairLeft: 'Premier glyphe',
            pairRight: 'Second glyphe',
            projectAdjust: 'Crénage du projet pour {{pair}} (en unités de fonte)',
            noteLabel: 'Justification de la paire',
            notePlaceholder: 'Ex. diagonales A et V créent un blanc excessif',
            needsReview:
                'Valeur importée depuis la face de référence ({{source}}) : vérifiez-la à l’œil sur vos propres dessins.',
            markReviewed: 'Marquer vérifiée',
            removePair: 'Supprimer la paire',
            undo: 'Annuler',
            redo: 'Rétablir',
            proofUnkerned: 'Ma fonte — approches seules',
            proofKerned: 'Ma fonte — crénage du projet',
            sizeDisplay: 'Corps d’affiche',
            sizeText: 'Corps de lecture',
            advancesIntact:
                'Chasses propres inchangées : {{left}} = {{leftAdv}} u, {{right}} = {{rightAdv}} u. Paire ordonnée : {{pair}} ne modifie pas {{reverse}}.',
            pairsTitle: 'Paires enregistrées ({{master}})',
            pairsEmpty: 'Aucune paire enregistrée dans ce master.',
            exportNote:
                'Les paires sont enregistrées avec le projet, ses jalons et la sauvegarde complète, puis écrites dans les sources UFO (kerning.plist), l’OTF statique (GPOS kern) et la TTF variable (GPOS kern + variations GDEF).',
            presetControl: 'Témoin sans crénage',
        },
    },
    bold: {
        title: 'Dessiner le Bold pour la lecture',
        copy: 'Comparez « nonon » en 400 et 700. Épaississez les fûts, dégagez le raccord du n et gardez respirante la contreforme du o. Élargissez légèrement un glyphe si son blanc intérieur se ferme. Réglez ses approches en conséquence. Vérifiez aussi à 550, où une jonction peut se déformer malgré des points compatibles.',
    },
    italic: {
        title: 'Produire une coupe Italic',
        copy: 'Comparez a, f et n au romain incliné. Ouvrez un projet distinct dans Fonte avec le même nom de famille que le romain. Dessinez l’entrée du n et la sortie du f, puis réglez les approches en mot. Dans Compiler, exportez cette coupe comme Italic avec l’angle mesuré en degrés vers la droite. Importez l’OTF obtenu en salle Épreuve et vérifiez-le à la taille de lecture.',
        angle: 'Inclinaison vers la droite (°)',
        export: 'Exporter la coupe Italic en OTF',
        options: 'Exporter un projet dessiné en italique',
        error: 'Impossible d’exporter la coupe Italic.',
    },
} as const;
