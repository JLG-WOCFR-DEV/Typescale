export const creationGuideFr = {
    open: 'Créer sa première fonte',
    eyebrow: 'Guide de création · 8 jalons',
    title: 'De l’intention au fichier testable',
    introduction:
        'Ce parcours organise le travail sans prétendre valider une fonte. Chaque jalon est déclaré par vous et reste lié aux observations du projet.',
    close: 'Fermer le guide',
    modeLabel: 'Mode de travail',
    modes: {
        discovery: {
            label: 'Découverte',
            description: 'Un premier passage court pour comprendre la chaîne et garder des essais.',
        },
        editorial: {
            label: 'Projet éditorial',
            description:
                'Un passage documenté, guidé par un usage, un corpus et des critères annoncés.',
        },
    },
    stageNavigation: 'Jalons du projet',
    step: 'Jalon {{current}} sur {{total}}',
    doneShort: 'déclaré fait',
    openRoom: 'Ouvrir la salle {{room}}',
    explanation: 'Pourquoi ce jalon',
    action: 'Action proposée',
    expected: 'Résultat attendu',
    commonError: 'Erreur fréquente',
    checkpoint: 'Point de contrôle',
    artifact: 'Trace à conserver',
    observationLabel: 'Observation pour ce jalon',
    observationPlaceholder: 'Notez une décision, un doute ou un résultat visible…',
    completionLabel: 'Je déclare ce jalon effectué',
    completionNote:
        'Cette case mémorise votre progression. Elle ne contrôle ni les contours, ni les tables, ni l’installation de la fonte.',
    previous: 'Jalon précédent',
    next: 'Jalon suivant',
    export: 'Exporter le guide JSON',
    exportNote:
        'Le JSON contient les paramètres, les déclarations et vos observations. Il ne contient aucun fichier de fonte.',
    sources: 'Documentation primaire',
    sourcesNote:
        'Les liens décrivent des formats ou des outils externes. Les consignes d’atelier ci-dessous sont des conseils originaux ; elles ne simulent aucune opération dans ces outils.',
    stages: {
        brief: {
            title: 'Formuler le brief',
            explanation:
                'Un dessin devient évaluable quand son usage, son ton et ses contraintes sont nommés avant les corrections de détail.',
            action: {
                discovery:
                    'Choisissez un usage et trois mots de caractère. Écrivez aussi une contrainte à ne pas négocier.',
                editorial:
                    'Décrivez support, lectorat, langues, tailles, durée de lecture et conditions de production.',
            },
            expected: {
                discovery: 'Une phrase d’intention et trois critères observables.',
                editorial: 'Un brief daté avec usages prioritaires et critères d’arbitrage.',
            },
            commonError: 'Empiler des adjectifs sans relier chacun à une situation de lecture.',
            checkpoint: 'Une autre personne peut expliquer à quoi la fonte doit servir.',
            artifact: {
                discovery: 'Une note courte dans le projet.',
                editorial: 'Le brief et un corpus représentatif des contenus réels.',
            },
        },
        charset: {
            title: 'Définir le jeu de caractères',
            explanation:
                'Le périmètre des langues, signes et chiffres conditionne le dessin, les composants et le temps de production.',
            action: {
                discovery:
                    'Listez lettres de base, chiffres et ponctuation nécessaires à votre phrase test.',
                editorial:
                    'Dressez l’inventaire depuis le corpus réel et marquez accents, devises, symboles et variantes requis.',
            },
            expected: {
                discovery: 'Un noyau réduit mais explicite.',
                editorial: 'Une liste traçable par langue et par usage.',
            },
            commonError: 'Promettre une langue à partir de quelques lettres accentuées seulement.',
            checkpoint: 'Chaque caractère demandé vient d’un besoin identifié.',
            artifact: {
                discovery: 'La liste du noyau et les ajouts reportés.',
                editorial: 'L’inventaire avec priorités et caractères manquants.',
            },
        },
        proportions: {
            title: 'Poser les proportions',
            explanation:
                'Hauteur d’x, capitales, ascendantes, descendantes et largeur donnent un système commun aux glyphes.',
            action: {
                discovery:
                    'Relevez les hauteurs dans Anatomie, puis essayez la grille métrique de l’exercice dans Fonte.',
                editorial:
                    'Fixez des rapports provisoires, puis testez-les aux tailles et mesures du brief.',
            },
            expected: {
                discovery: 'Une direction cohérente, encore révisable.',
                editorial: 'Des proportions documentées avec leurs effets sur densité et rythme.',
            },
            commonError:
                'Confondre une valeur métrique choisie avec une perception identique à toutes les tailles.',
            checkpoint:
                'Les rapports restent lisibles dans un mot, pas seulement sur un glyphe isolé.',
            artifact: {
                discovery: 'Une capture comparée et le choix provisoire.',
                editorial: 'Les mesures retenues et une épreuve aux tailles cibles.',
            },
        },
        controlGlyphs: {
            title: 'Dessiner les glyphes de contrôle',
            explanation:
                'Quelques formes parentes rendent visibles les décisions de courbe, contraste, terminaison et largeur.',
            action: {
                discovery: 'Travaillez n, o, H et O, puis testez-les dans des séquences répétées.',
                editorial:
                    'Ajoutez les glyphes qui portent les particularités du brief et comparez-les au système de base.',
            },
            expected: {
                discovery: 'Un petit alphabet de décisions réutilisables.',
                editorial: 'Des formes témoins couvrant courbes, fûts, diagonales et contreformes.',
            },
            commonError:
                'Finir une lettre spectaculaire avant de stabiliser les relations entre formes.',
            checkpoint: 'Les glyphes partagent une logique sans devenir mécaniquement identiques.',
            artifact: {
                discovery: 'Les contours témoins et un court commentaire.',
                editorial: 'Une épreuve des glyphes de contrôle avec décisions datées.',
            },
        },
        spacing: {
            title: 'Construire l’espacement',
            explanation:
                'Les approches latérales forment le rythme courant ; le crénage intervient ensuite sur des relations particulières.',
            action: {
                discovery:
                    'Réglez n et o avant de compiler. Dans Approche, comparez les blancs de nonon puis essayez le crénage de AV ou To.',
                editorial:
                    'Éprouvez les approches dans mots, lignes et tailles cibles avant d’ouvrir une liste de paires.',
            },
            expected: {
                discovery: 'Un rythme régulier sur un petit jeu.',
                editorial:
                    'Des approches stables et une liste limitée de cas qui demandent une paire.',
            },
            commonError: 'Corriger par crénage une approche de base encore instable.',
            checkpoint: 'Les blancs semblent appartenir au système autant que les traits.',
            artifact: {
                discovery: 'Une épreuve nonon / nnnn annotée.',
                editorial: 'Une épreuve de mots et la liste motivée des paires à revoir.',
            },
        },
        remainingGlyphs: {
            title: 'Étendre le dessin',
            explanation:
                'L’extension du jeu révèle si les règles initiales s’adaptent aux accents, chiffres, signes et exceptions.',
            action: {
                discovery:
                    'Dans Fonte, ouvrez « Dessiner un jeu de caractères ». Partez de e et E pour composer é et É, puis dessinez chiffres et signes.',
                editorial:
                    'Produisez par groupes, contrôlez composants et unicodes, puis revenez régulièrement au corpus.',
            },
            expected: {
                discovery: 'Un jeu testable au-delà des seuls glyphes témoins.',
                editorial: 'Le jeu prioritaire couvert, avec manques et exceptions visibles.',
            },
            commonError: 'Copier une recette de construction sans vérifier le résultat optique.',
            checkpoint:
                'Les nouveaux glyphes fonctionnent dans du texte et restent traçables dans le fichier source.',
            artifact: {
                discovery: 'La liste des glyphes ajoutés et des problèmes ouverts.',
                editorial: 'Un état de couverture et un journal des exceptions.',
            },
        },
        proof: {
            title: 'Éprouver en contexte',
            explanation:
                'Une épreuve confronte le dessin à la taille, au support, à la langue et à la longueur de lecture prévues.',
            action: {
                discovery:
                    'Composez titre, paragraphe et chiffres, puis nommez trois problèmes visibles.',
                editorial:
                    'Testez le corpus aux tailles cibles, sur les supports prévus, avec une version datée.',
            },
            expected: {
                discovery: 'Une courte liste de corrections classées.',
                editorial: 'Une épreuve versionnée et des décisions reliées au brief.',
            },
            commonError: 'Corriger sur un zoom d’éditeur sans revoir le texte à sa taille d’usage.',
            checkpoint: 'Chaque correction répond à une observation reproductible.',
            artifact: {
                discovery: 'Une épreuve et trois annotations.',
                editorial: 'Les sorties datées, conditions de lecture et décisions prises.',
            },
        },
        exportInstall: {
            title: 'Exporter et installer pour test',
            explanation:
                'Le fichier source et la fonte compilée ont des rôles distincts. Leur structure dépend de l’outil et du format réellement employés.',
            action: {
                discovery:
                    'Consultez la documentation de votre outil, exportez une version de test et consignez les erreurs affichées.',
                editorial:
                    'Archivez la source, exportez selon une recette documentée, puis testez nommage, caractères et fonctionnalités dans les logiciels cibles.',
            },
            expected: {
                discovery: 'Un fichier de test identifiable et une note sur sa provenance.',
                editorial:
                    'Une sortie versionnée, reproductible et testée dans les contextes annoncés.',
            },
            commonError:
                'Traiter une installation réussie comme preuve que le fichier et tous ses glyphes sont corrects.',
            checkpoint: 'La version, la source et les limites du test sont explicites.',
            artifact: {
                discovery: 'Le nom de la sortie, sa date et les erreurs rencontrées.',
                editorial:
                    'La recette d’export, le rapport de test et les fichiers archivés hors de ce guide.',
            },
        },
    },
} as const;
