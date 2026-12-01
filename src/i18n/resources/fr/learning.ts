import { evidenceFr } from './evidence';

export const learningFr = {
    evidence: evidenceFr,
    panel: {
        entryObjective: 'Dans cette salle :',
        title: 'Énoncé du cours',
        summary: '{{group}} · {{level}} · {{minutes}} min · {{completed}}/{{total}}',
        summaryWithoutLevel: '{{group}} · {{minutes}} min · {{completed}}/{{total}}',
        prerequisites: 'Prérequis',
        noPrerequisite: 'Aucun : point d’entrée du parcours.',
        objectives: 'Objectifs',
        exercise: 'Exercice',
        deliverable: 'Preuve à conserver',
        successCriteria: 'Critères de réussite',
        sources: 'Sources du cours',
        progress: 'Progression du cours : {{completed}} salle(s) sur {{total}}',
        markComplete: 'Marquer cette salle comme acquise',
        markIncomplete: 'Retirer cette salle des acquis',
        exportJson: 'Exporter la progression JSON',
        exportCsv: 'Exporter la progression CSV',
        reset: 'Réinitialiser la progression',
        resetConfirm: 'Réinitialiser les acquis des {{total}} salles de ce navigateur ?',
        completedStatus: 'acquise',
    },
    groups: {
        observe: 'Observer',
        understand: 'Comprendre',
        compose: 'Composer',
        produce: 'Produire',
        horizon: 'Horizon',
        editorial: 'Mettre en page',
    },
    levels: {
        foundation: 'Socle',
        production: 'Production',
        advanced: 'Avancé',
        horizon: 'Horizon',
    },
    rooms: {
        impression: {
            objective1: 'Distinguer procédé, nombre d’encres, surimpression et repiquage.',
            objective2:
                'Relier séparations, trames, repérage et imposition aux décisions de livraison.',
            exercise:
                'Comparer une et deux encres, isoler leurs séparations, observer une défonce décalée puis compléter la feuille par un repiquage.',
            deliverable:
                'Une comparaison JSON, ses observations et les contrôles prépresse déclarés.',
            success1:
                'Les encres et les passages sont identifiés sans confondre RVB et tirage réel.',
            success2:
                'Les limites de la simulation et les contrôles dus à l’imprimeur sont explicités.',
        },
        maquette: {
            objective1: 'Relier format, marges et colonnes à la surface et au rythme de lecture.',
            objective2: 'Distinguer marge de reliure, marge extérieure et grille de lignes.',
            exercise:
                'Composer le même texte sur une puis deux colonnes. Comparer les marges intérieures et extérieures sur une double page.',
            deliverable:
                'Une preuve JSON avec réglages, texte et observations ; une capture de la double page.',
            success1:
                'Les choix de marges et d’interligne sont justifiés pour ce texte et ce format.',
            success2: 'L’échelle de l’aperçu et le substitut éventuel sont identifiés.',
        },
        livre: {
            objective1:
                'Observer la pagination, les folios et les titres courants dans une suite de pages.',
            objective2: 'Éprouver les contraintes de veuves, d’orphelines et de départ de section.',
            exercise:
                'Viser un chapitre de huit pages en ajustant la maquette. Comparer la protection des paragraphes activée et désactivée, puis un départ de section forcé.',
            deliverable:
                'Une preuve JSON de la pagination et une observation sur une rupture de lecture.',
            success1: 'Aucun texte n’est retiré pour atteindre le nombre de pages visé.',
            success2: 'Une page droite, une page gauche et une fin de paragraphe sont vérifiées.',
        },
        edition: {
            objective1: 'Distinguer alinéa, espacement, retraits et initiales dans un paragraphe.',
            objective2: 'Comprendre les seuils de lecture et la hiérarchie des voix du texte.',
            exercise:
                'Lire le cours et ses exemples annotés. L’atelier de notes, légendes et tableaux est proposé en complément facultatif.',
            deliverable:
                'Aucun rendu demandé pour le cours. L’atelier permet un export JSON facultatif.',
            success1: 'Les fonctions du retrait, du blanc et de la lettrine sont distinguées.',
            success2: 'Une convention éditoriale est distinguée d’une règle universelle.',
        },
        specimen: {
            objective1:
                'Décrire une face à partir de formes observables plutôt que d’une impression générale.',
            objective2: 'Comparer le modèle annoncé au fichier réellement rendu.',
            exercise:
                'Annoter deux spécimens de la même phrase et justifier trois différences visibles.',
            deliverable: 'Une capture comparée accompagnée de trois observations vérifiables.',
            success1: 'Chaque observation nomme une forme, une métrique ou un usage précis.',
            success2: 'Le substitut éventuel est explicitement distingué de la face étudiée.',
        },
        ductus: {
            objective1: 'Relier l’ordre et la direction des traits à la structure d’une lettre.',
            objective2: 'Distinguer contraste de translation et contraste d’expansion.',
            exercise:
                'Tracer la même lettre au calame large puis avec un trait uniforme et comparer les contreformes.',
            deliverable: 'Deux tracés superposés et une courte justification du contraste obtenu.',
            success1: 'L’angle et l’ordre des traits sont cohérents avec le résultat décrit.',
            success2:
                'La justification ne réduit pas la différence à une simple variation de graisse.',
        },
        histoire: {
            objective1:
                'Situer les capitales monumentales et les minuscules manuscrites dans deux filiations distinctes.',
            objective2: 'Relier une transformation technique à une transformation formelle.',
            exercise:
                'Reconstituer la chronologie proposée puis choisir une rupture et l’expliquer avec une source.',
            deliverable: 'Une frise annotée avec une source primaire ou institutionnelle.',
            success1:
                'Les périodes sont ordonnées sans présenter l’histoire comme une progression inévitable.',
            success2: 'La relation entre outil, support et forme est argumentée.',
        },
        anatomie: {
            objective1:
                'Nommer les parties visibles, les espaces internes et les lignes métriques d’un glyphe.',
            objective2: 'Reconnaître qu’un même terme change de forme selon les familles.',
            exercise:
                'Identifier six notions sur trois faces, puis corriger au moins une première réponse.',
            deliverable: 'Une planche annotée avant/après correction.',
            success1: 'Les annotations pointent la zone exacte du glyphe.',
            success2: 'Un contre-exemple est expliqué sans inventer une partie absente.',
        },
        classification: {
            objective1:
                'Utiliser la classification Vox comme outil descriptif et non comme vérité naturelle.',
            objective2: 'Justifier une classe par plusieurs indices formels.',
            exercise: 'Classer six exemples, relever deux cas hybrides et réviser une décision.',
            deliverable: 'Une grille de classement avec indices, hésitations et révision.',
            success1: 'Chaque choix cite au moins deux caractéristiques visibles.',
            success2: 'Les limites du classement sont formulées pour les cas hybrides.',
        },
        machine: {
            objective1:
                'Expliquer le lien entre mécanisme de composition et chasse des caractères.',
            objective2:
                'Distinguer contrainte mécanique historique et convention numérique actuelle.',
            exercise:
                'Comparer une ligne proportionnelle et une ligne à chasse fixe sur une tâche de lecture et d’alignement.',
            deliverable: 'Une comparaison annotée indiquant l’usage adapté à chaque système.',
            success1:
                'La chasse est décrite comme une largeur d’avance, pas comme la largeur noire du glyphe.',
            success2: 'L’argument sépare lisibilité, alignement et héritage de machine.',
        },
        fichier: {
            objective1:
                'Relier contours, unités de fonte et tables OpenType aux informations qu’elles portent réellement.',
            objective2:
                'Lire la chasse et les approches en unités de fonte ; identifier l’UPM, nombre d’unités par cadratin.',
            exercise: 'Inspecter i, a et m puis prédire et vérifier leurs chasses et approches.',
            deliverable: 'Un tableau head/hmtx comparant trois glyphes.',
            success1:
                'UPM, chasse, approche gauche (LSB) et approche droite (RSB) sont correctement distingués.',
            success2: 'Les valeurs citées proviennent du fichier sélectionné.',
        },
        raster: {
            objective1: 'Expliquer comment un contour vectoriel devient une grille de pixels.',
            objective2: 'Comparer anti-crénelage, hinting et taille optique sans les confondre.',
            exercise:
                'Observer le même glyphe à trois tailles et relever les décisions de rasterisation qui changent.',
            deliverable: 'Trois captures à l’échelle pixel avec annotations.',
            success1:
                'Les différences observées sont rattachées à la grille et non à un zoom arbitraire.',
            success2:
                'Le rôle possible du hinting est borné sans attribuer au fichier ce que fait le navigateur.',
        },
        espace: {
            objective1: 'Distinguer approche, paire de crénage, interlettrage et interlignage.',
            objective2:
                'Évaluer l’espace par les contreformes et le rythme, pas par une valeur isolée.',
            exercise:
                'Régler une séquence nnnn/nonon puis une paire difficile avant de régler l’interlettrage.',
            deliverable: 'Une comparaison avant/après avec les valeurs utilisées.',
            success1: 'L’approche de base est traitée avant les exceptions de paire.',
            success2:
                'La décision est vérifiée dans un mot et une ligne, pas seulement entre deux glyphes.',
        },
        echelle: {
            objective1:
                'Relier une échelle de tailles à des rôles de contenu et à une largeur réelle.',
            objective2:
                'Évaluer hiérarchie, rythme vertical et reflow indépendamment du ratio choisi.',
            exercise:
                'Composer le même contenu en mobile et desktop avec au plus cinq rôles typographiques.',
            deliverable: 'Deux maquettes et une table des rôles, tailles et interlignes.',
            success1: 'Chaque rôle répond à une fonction de lecture identifiable.',
            success2: 'Le contenu reste lisible à 320 px et avec un zoom à 200 %.',
        },
        appariement: {
            objective1: 'Choisir deux familles selon le contenu, la langue et les rôles attendus.',
            objective2:
                'Créer contraste et cohérence sans s’appuyer uniquement sur la classification.',
            exercise:
                'Produire deux appariements pour le même article puis défendre et réviser le plus pertinent.',
            deliverable: 'Deux versions A/B et un journal de décision court.',
            success1: 'La hiérarchie fonctionne avant que les noms des fontes soient révélés.',
            success2:
                'La version retenue est justifiée par des critères observables et contextuels.',
        },
        figma: {
            objective1:
                'Construire un glyphe compatible avec la grille et le contrat d’échange de l’atelier.',
            objective2: 'Conserver orientation, extrema et ordre des contours lors de l’export.',
            exercise:
                'Dessiner n et o, les exporter, corriger une incompatibilité puis réexporter.',
            deliverable: 'Le JSON exporté et une capture des contours corrigés.',
            success1: 'Les contours sont fermés, orientés et placés dans les métriques prévues.',
            success2:
                'Un aller-retour ne modifie ni l’identité du glyphe ni ses coordonnées attendues.',
        },
        fonte: {
            objective1: 'Transformer des contours en sources de fonte structurées et inspectables.',
            objective2: 'Séparer source éditable, binaire compilé et substitut de démonstration.',
            exercise:
                'Dessiner e et E, composer é et É, régler les accents, puis exporter leurs sources et le Regular en OTF.',
            deliverable: 'Le projet, le paquet UFO et l’OTF statique essayé en salle Épreuve.',
            success1: 'Les noms, métriques et contours survivent à l’aller-retour.',
            success2:
                'L’OTF conserve les chasses prévues et les lettres absentes sont repérées sur l’épreuve.',
        },
        variable: {
            objective1: 'Préparer deux masters compatibles pour un axe de graisse.',
            objective2: 'Distinguer master, instance statique et fonte variable.',
            exercise:
                'Corriger une incompatibilité de points puis inspecter trois instances sur l’axe.',
            deliverable: 'Les deux masters, le designspace et trois preuves d’interpolation.',
            success1: 'Les contours correspondants possèdent le même ordre et la même structure.',
            success2:
                'Les extrêmes et l’instance par défaut sont vérifiés sans extrapolation involontaire.',
        },
        italique: {
            objective1:
                'Traiter l’italique comme un dessin et un rythme propres plutôt qu’un romain incliné.',
            objective2: 'Identifier les lettres dont la structure doit changer.',
            exercise:
                'Comparer trois lettres au romain incliné, puis dessiner et exporter une coupe Italic distincte depuis Fonte.',
            deliverable: 'Un OTF Italic et une comparaison annotée à la taille de lecture.',
            success1: 'La version italique montre des décisions structurelles identifiables.',
            success2: 'L’espacement est réévalué après le dessin et non conservé automatiquement.',
        },
        epreuve: {
            objective1: 'Tester une fonte dans une hiérarchie et des contenus représentatifs.',
            objective2:
                'Distinguer défaut de dessin, défaut de couverture et défaut de composition.',
            exercise:
                'Composer titre, chapeau et texte courant, puis consigner cinq problèmes et une révision.',
            deliverable: 'Une épreuve datée avant/après et un journal de défauts.',
            success1:
                'Chaque problème est classé et relié à un glyphe, une métrique ou une règle de composition.',
            success2: 'La seconde épreuve permet de vérifier les corrections annoncées.',
        },
        composition: {
            objective1:
                'Choisir espaces, ponctuation et conventions selon la langue et le contexte.',
            objective2: 'Distinguer caractère Unicode, glyphe rendu et entité HTML.',
            exercise:
                'Corriger une page FR/EN contenant espaces et guillemets erronés, puis vérifier le copier-coller.',
            deliverable: 'Le texte corrigé, ses code points sensibles et une capture rendue.',
            success1:
                'Les caractères choisis correspondent à la convention explicitement annoncée.',
            success2:
                'Le texte copié conserve les code points attendus sans dépendre du seul aspect visuel.',
        },
        approche: {
            objective1: 'Établir des sidebearings cohérents à partir de lettres de contrôle.',
            objective2: 'Séparer espacement systématique et exceptions de crénage.',
            exercise:
                'Régler n, o, H et O avant de compiler. Tester AV ou To dans l’exercice de crénage.',
            deliverable: 'Une feuille de valeurs, une paire motivée et des chaînes avant/après.',
            success1:
                'Les valeurs dérivées gardent un rythme cohérent dans plusieurs combinaisons.',
            success2: 'Aucune paire de crénage ne masque un défaut d’approche générale.',
        },
        optique: {
            objective1: 'Comparer des dessins optiques à taille d’affichage constante.',
            objective2:
                'Distinguer axe opsz, mise à l’échelle géométrique et réglage CSS automatique.',
            exercise:
                'Composer le même texte avec deux valeurs opsz, en neutralisant les changements de corps.',
            deliverable: 'Une comparaison à taille constante avec les réglages CSS et OpenType.',
            success1: 'Les différences de dessin sont décrites sans attribuer l’effet au zoom.',
            success2: 'Le mode automatique et le réglage manuel sont identifiés et reproductibles.',
        },
        neural: {
            objective1:
                'Distinguer génération d’image, génération de contours, prédiction d’axes et script assisté.',
            objective2: 'Évaluer provenance, droits et limites avant d’intégrer une sortie IA.',
            exercise:
                'Classer quatre démonstrations IA selon leur sortie, leurs données et le travail humain restant.',
            deliverable: 'Une fiche critique sourcée pour chaque démonstration.',
            success1: 'Aucune image ou instance prédite n’est présentée comme une famille finie.',
            success2:
                'Les inconnues de licence, de provenance et de validation sont explicitement signalées.',
        },
        shaping: {
            objective1:
                'Distinguer code point, forme normalisée, graphème, run de script et glyphe rendu.',
            objective2:
                'Identifier ce que la segmentation native montre et ce qui exige encore un moteur de shaping.',
            exercise:
                'Comparer une lettre accentuée NFC/NFD, une séquence emoji ZWJ et un texte arabe, puis annoter les changements d’unités.',
            deliverable:
                'Trois traces texte → code points → graphèmes → runs, avec les limites du rendu indiquées.',
            success1:
                'Une apparence identique n’est pas utilisée comme preuve d’identité des code points.',
            success2:
                'La direction de run n’est pas confondue avec le résultat complet de l’algorithme bidi ou de HarfBuzz.',
        },
        interface: {
            objective1:
                'Relier rôles typographiques, densité et hiérarchie à des tâches réelles d’interface.',
            objective2:
                'Éprouver reflow, agrandissement du texte, contenus longs, direction RTL et états système.',
            exercise:
                'Comparer la même interface à 320 et 1120 px, pousser le texte à 200 %, puis corriger la première rupture de lecture observée.',
            deliverable:
                'Une matrice de tests annotée avec réglages, rupture observée et décision de correction.',
            success1:
                'Aucune information ni action ne disparaît à 320 px ou avec le texte porté à 200 %.',
            success2:
                'La décision distingue un défaut de police, de composition, de contenu ou de composant.',
        },
    },
} as const;
