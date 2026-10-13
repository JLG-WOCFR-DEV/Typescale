## verdict

Les onze mêmes captures de la revue initiale ont été rouvertes ; elles sont valides. Les deux captures complémentaires `guide-fr.png` (1265×712) et `guide-en.png` (390×844) sont également valides. Le verdict porte exclusivement sur les trois correctifs de `review.md`, sans nouvelle recherche de défauts.

| Correctif | Score | Preuve après correction |
| --- | --- | --- |
| 1. Ressources rogné en FR Projection, 1265×712 | resolved | `fr-1265-resources.png` montre les deux SVG entiers, au-dessus de leurs libellés lisibles. `verdict-metrics.json` donne 120 px de `scrollWidth` pour 120 px de largeur cliente sur les deux boutons ; leurs boîtes SVG de 20 px sont à l’intérieur des commandes. Le CSS limite la composition en colonne au sidebar à partir de 768 px ; les recaptures mobile conservent icône et libellé sur une ligne. La cible desktop mesure 60 px de haut en Projection ; la liste Standard fermée reste à 438,8 px. |
| 2. Infobulles concurrentes du livre | resolved | `book-mobile-tooltip.png` montre un unique libellé entièrement lisible, « Tourner à droite », sans collision. `tooltip-state.json` consigne droite focalisée et dessus survolé avec une seule infobulle ; l’anneau de focus de droite reste visible. Le source partage un propriétaire unique via `useSyncExternalStore`, nettoie abonnement/timer et ferme l’infobulle sur Échap sans consommer l’événement. Les tests ajoutés couvrent focus/survol sur deux commandes et Échap depuis un autre contrôle. |
| 3. Kicker rouge du Guide | resolved | Les captures FR desktop et EN mobile montrent directement le titre du guide, sans surtitre rouge. Le source ne rend plus `copy.eyebrow` ; il conserve la liste de `CREATION_GUIDE_STAGES` et `copy.step` avec le total des jalons. `guide-fr.png` affiche « Jalon 1 sur 8 » ; le libellé anglais « Milestone {{current}} of {{total}} » reste dans la ressource et est utilisé par le même composant. |

Aucune régression visible attribuable à ce lot de corrections n’est relevée dans les recaptures. La qualification fournie dans `verification.md` annonce format, lint, 452 tests/101 fichiers, TypeScript, build et budget réussis ; elle n’a pas été relancée par le reviewer. Aucun second détecteur, navigateur ou parcours de lecteur d’écran n’a été exécuté pendant ce verdict.

## remaining

clear pour les trois correctifs scorés. Le reviewer les classe tous resolved. Cette disposition couvre cette liste de correctifs, et ne constitue ni une nouvelle revue complète de la surface ni une certification d’accessibilité globale.

disposition: ship
