---
version: 1
slug: "src-components-ateliershell-tsx"
primary_target: "src/components/AtelierShell.tsx"
related_targets: ["src/components/CommandDialog.tsx", "src/components/IconButton.tsx", "src/components/UiIcon.tsx", "src/components/ActionControls.css", "src/rooms/BookViewer.tsx"]
---

# Commandes compactes et navigation

Mode : Operate. Extension approuvée des commandes existantes, sans remplacement du monde visuel.

THESIS: Rendre les commandes courantes identifiables et accessibles en libérant la place pour les salles et le cours.
OWN-WORLD: Papier/encre/rouge, IBM Plex, angles droits, filets existants. Icônes Carbon en SVG locaux sélectionnés, sans dépendance de bibliothèque ni téléchargements d’exécution.
STORY: Choisir la famille, parcourir les salles, retrouver une salle par recherche, accéder aux ressources/réglages ; explorer le livre par commandes compactes.
FIRST VIEWPORT: Navigation lisible, commandes secondaires repliées. Au moins six lignes de salles complètes à 1265 × 712 en Standard et au moins 176 px de liste à 667 × 375, panneau ouvert. Orientation du livre et zoom : deux groupes et 100 px de hauteur à 390 px.
FORM: Préserver les noms et numéros des 26 salles, les trois vues du livre et le vocabulaire pédagogique. Icônes seules pour fermer, aide clavier, orientation/zoom/réinitialisation ; libellés accessibles FR/EN et infobulles au focus/survol. Chevrons natifs rendus visibles, recherche explicitement accessible, export avec icône et format. Aucun exercice supplémentaire, aucune suppression de données ni changement d’export.
FINISH: Revue indépendante et documentation du périmètre, sans altération des règles visuelles conservées.

## Résultat documenté — 10 octobre 2026

Les commandes X, aide clavier, orientation, zoom et réinitialisation utilisent les SVG Carbon 11.90.0 locaux sélectionnés et un nom d’action FR/EN. La recherche reste visible avec son libellé. Le sélecteur natif de famille garde un chevron décoratif. Ressources et Réglages conservent icône et texte : composition en colonne limitée à l’aside desktop dès 768px, composition sur une ligne dans le dialogue mobile. Les exports JSON/ZIP/CSS de Fonte, Composition, ateliers éditoriaux, Impression, Production et Appariement associent un format court à l’icône de téléchargement, sans modification de leur contenu.

Les [preuves finales](../../output/icons-ux-2026-10-10/verification.md) consignent une liste fermée de 438,8px à 1265 × 712 en Standard, une liste de 311px à 667 × 375 avec panneaux ouverts et les deux groupes du livre sur 100px à 390px, contre 252px avant le lot. Les 24 cas FR/EN × quatre tailles × trois préférences de lecture sont dans `matrix.json`, qui décrit l’état avant les corrections finales de revue. `verdict-metrics.json` confirme ensuite Ressources et Réglages à 120/120px en FR Projection desktop, avec les SVG entiers ; `tooltip-state.json` documente une seule infobulle avec droite focalisée et dessus survolé. Le guide commence directement par son titre et conserve « Jalon 1 sur 8 » / « Milestone 1 of 8 » dans la progression.

La [revue indépendante](../review/icons-ux/review.md) a demandé ces trois corrections. Le [verdict](../review/icons-ux/verdict.md) les classe toutes **resolved**, disposition **ship** exclusivement sur cette liste ; il ne constitue pas une nouvelle revue complète de la surface. Qualification fournie : Portly `tmp_546d7b7f`, format, lint, 452 tests / 101 fichiers, TypeScript, build et budget réussis, 3 595 913 octets / 3 600 000 ; React Doctor 82 avant/final.

Le monde papier/encre/rouge/Plex, les 26 salles et leur ordre, les projets, le stockage et les contenus d’export sont conservés. Aucun raster livré ; licence SVG dans `licenses/carbon-icons.txt`. Aucun parcours réel VoiceOver/NVDA, test de couleurs forcées ou zoom navigateur à 200 % n’est revendiqué, et les captures ne certifient pas les contenus pédagogiques. L’analyse Paper Mono est une référence séparée ; aucun changement du moteur ni du rendu 3D n’en découle dans ce lot. Le [rapport descriptif de conformité](../../output/icons-ux-2026-10-10/design-conformance.md) relie le résultat au système existant.
