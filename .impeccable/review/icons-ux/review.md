disposition: fix

Entrées non fournies : carte QUALITY BAR, journal détaillé de qualification et captures des fenêtres de ressources/exports ; les fermetures et un échantillon d’exports sont donc jugés sur leur source. Aucun comp, raster livré, spec ou diff de comp n’est attendu pour cette extension précise du monde existant. Aucun parcours de lecteur d’écran n’a été exécuté.

## persistence

pass au périmètre fourni. PRODUCT.md et DESIGN.md existent ; la surface `src-components-ateliershell-tsx.md` fixe les cinq promesses, le mode Operate et la conservation du monde. L’exemption de tournoi/seed pour une extension étroite est applicable (§3 de new-work) ; l’absence de seed n’est donc pas un défaut. Aucun remplacement de monde ni nouvel actif bitmap n’est revendiqué.

Les onze captures obligatoires ont été ouvertes et sont valides : `fr-320-navigation.png`, `fr-390-navigation.png`, `fr-667-resources.png`, `fr-1265-navigation.png`, `fr-1265-resources.png`, `en-320-resources.png`, `en-390-projection-settings.png`, `en-667-resources.png`, `en-1265-resources.png`, `book-mobile.png`, `book-mobile-tooltip.png`, dans `output/icons-ux-2026-10-10/`. Elles montrent bien leurs panneaux/commandes nommés, sans zone noire ou chargement incomplet. Ce sont des captures de l’état d’interface, sans prétention de page complète depuis son sommet. Les tailles raster restent cohérentes avec les viewports consignés dans `matrix.json`, barre de défilement comprise.

Le détecteur fourni contient une seule bordure latérale de 4 px dans PairingWorkshop ; le source actuel la remplace par une bordure complète de 1 px et conserve `aria-pressed`. Aucun second détecteur n’a été lancé. Les deux fichiers React Doctor fournis portent 82 : cette stabilité n’est ni un audit d’accessibilité complet ni une preuve d’absence de défauts. Les changements antérieurs du dépôt ne sont pas attribués au présent lot.

## fidelity

| Élément / promesse | État | Preuve et portée |
| --- | --- | --- |
| TYPE | match | Plex dans le chrome, contraste de taille modifié par Standard/Confort/Projection, face du cours limitée au contenu ; sources des tokens et captures fournies. |
| MATERIAL | match | Commandes plates, angles droits, filets de 1 px, SVG Carbon locaux. La matière et l’ombre du livre restent dans le canevas pédagogique, conformément à la Book Material Rule. |
| GROUND | match | Papier/encre et rouge d’épreuve conformes au monde DESIGN.md, sans surface de marque ajoutée. Aucun comp n’autorise une autre température ou matière. |
| Fermeture X | match sur source | IconButton remplace le texte de fermeture dans le menu Salles, CommandDialog, ReferenceFontsDialog, HistoricalAtlas et CreationGuide ; `aria-label` conserve le nom FR/EN. Les captures du menu confirment la cible visuelle de 44 px. Les quatre autres surfaces ne sont pas certifiées visuellement. |
| Aide clavier iconique | match | Icône clavier cohérente avec les autres SVG, accessible par un nom d’action ; visibles dans les captures mobile et ordinateur. |
| Sélecteur de famille | match | Chevron visible, SVG décoratif et select natif nommé conservé ; le chevron ne capture pas le pointeur. |
| Recherche visible | match | Icône avec « Rechercher » / « Search », trouvable sans raccourci dans tous les panneaux montrés. |
| Ressources / Réglages | contradicted | Icônes et noms sont préservés, mais en FR Projection à 1265×712, Ressources a `scrollWidth=123` pour `clientWidth=120` et l’icône est visiblement rognée dans `fr-1265-resources.png`. |
| Livre : orientation / zoom / reset | match | Deux groupes nommés dans BookViewer ; quatre boutons puis trois à 390 px, 100 px de hauteur dans la matrice ; même séquence d’actions et limites de zoom conservées. |
| Infobulles focus/survol | contradicted | `book-mobile-tooltip.png` superpose le libellé de la commande droite et celui de la commande haut : l’état de chaque IconButton est indépendant. Une infobulle masque l’autre et le nom de la première action devient illisible. |
| Exports courts avec téléchargement | match sur échantillon source | PairingWorkshop conserve les fonctions de téléchargement JSON/CSS et ajoute le SVG download. Le rendu de tous les exports JSON/ZIP/CSS n’est pas couvert par les captures fournies ; ce constat ne vaut pas validation exhaustive. |
| THESIS | adaptation | Les commandes compactes libèrent la liste sans retirer les actions ; la réduction du texte de commande est imposée par le brief, les libellés accessibles restent présents. Les deux collisions ci-dessus empêchent encore une identification uniforme. |
| OWN-WORLD | match | Le monde papier/encre/rouge, Plex, angles droits et SVG locaux est conservé. |
| STORY | match au périmètre observé | Famille, salles, recherche, ressources/réglages et commandes du livre restent repérables ; les panneaux auxiliaires sont distincts et fermés par défaut dans le source. |
| FIRST VIEWPORT | match | Matrice : 8 lignes complètes à 1265×712 Standard ; liste de 311 px à 667×375, panneau ouvert, au-dessus de 176 px ; groupe du livre de 100 px à 390 px. La mémoire du panneau reste celle d’un cours numéroté et de commandes utiles. |
| FORM | contradicted partiellement | Noms/actions et regroupements promis sont présents ; le rognage et la collision d’infobulles empêchent de tenir entièrement la promesse d’identification. Aucun contenu de cours ni changement de donnée n’est demandé pour les résoudre. |
| Plancher : surtitre du Guide | contradicted sur source | CreationGuide.tsx:173–175 rend « Guide de création · 8 jalons » / « Creation guide · 8 milestones » en kicker rouge au-dessus du h2. Le craft-floor interdit explicitement les kickers au-dessus d’un titre ; « 8 jalons » reste une information utile à replacer dans la progression. Ce traitement est constaté dans le source fourni, sans attribution de date au présent lot. |

## ceiling

Le niveau du monde existant est atteint pour les pictogrammes locaux, la sobriété du chrome et le regroupement des commandes. Les deux défauts de lisibilité empêchent le niveau de finition promis. Aucune carte QUALITY BAR n’a été fournie pour juger un plafond visuel supplémentaire ; l’extension n’autorise ni nouvelle décoration ni motion. Le contraste est fondé sur les tokens et les captures ; aucun audit intégral des états, du sombre, des couleurs forcées ou des lecteurs d’écran n’est revendiqué.

## material_fixes

1. **FORM / responsive — Ressources rogné :** ajuster la répartition des deux déclencheurs de `.navigation-panel-toggle` pour donner à Ressources sa largeur intrinsèque en FR Projection dans la colonne de 240 px (répartition asymétrique ou repli adapté), en conservant icône entière, libellé, taille de lecture et cible ≥44 px ; confirmer à 1265×712 que `scrollWidth <= clientWidth` et que les deux icônes sont intégralement visibles.
2. **FORM / états — Infobulles en collision :** arbitrer un unique propriétaire d’infobulle parmi les IconButton voisins quand focus et survol ciblent deux commandes différentes ; garder le focus clavier réel, le nom accessible, le survol de l’infobulle et la fermeture par Échap sans bloquer l’Échap du dialogue ; recapturer la même situation droite focalisée + haut survolé, avec un seul libellé lisible et aucune superposition.
3. **Floor / texte — Kicker du Guide :** supprimer le traitement de surtitre de `CreationGuide.tsx:173–175`, laisser le h2 porter le titre et conserver l’information « 8 jalons » / « 8 milestones » dans la navigation ou la progression utile ; confirmer le header du guide en FR/EN sans kicker rouge ni perte de cette information.

## keep

Conserver les 26 salles et leur ordre, le vocabulaire et contenu du cours, les projets/exports, la garde FR/EN de prévisualisation, les noms accessibles, les deux groupes du livre et le monde papier/encre/rouge/Plex à angles droits.
