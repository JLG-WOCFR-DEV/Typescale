# Corrections des six constats — Impeccable 4.5.2

Périmètre : les six défauts confirmés de l’[audit du 10 octobre](2026-10-10__atelier-v4.5.2.md). Raffinement du système papier/encre/rouge/Plex, sans changement des contenus pédagogiques ni du moteur 3D. Références adapt, harden, clarify, polish et craft-floor de la distribution officielle 4.5.2 ; contrôle des régressions d’interaction et React Doctor.

| Constat | Correction | Preuve |
| --- | --- | --- |
| P1 Shaping déborde | Colonne `minmax(0, 1fr)` et cartes réductibles. Les octets défilent uniquement dans leur région. | À 320 px, document et largeur cliente : 305 px, contre 641 px auparavant ; les cinq cas passent en FR/EN Projection. |
| P1 Machine : cibles étroites | Un sélecteur natif nommé par rangée, occurrences numérotées, sélection synchronisée avec le diagramme. | Cibles de 44 px de hauteur minimum dans les 24 configurations ; chasses inchangées, y compris les i/l étroits. |
| P2 Arrivée entre cours | Activation native des liens observée après leurs handlers React ; écriture synchrone de l’historique avant remplacement de la page, focus au contenu et défilement au début. | Au clavier mobile : arrivée à 0, focus `course-content`, retour à 4 607 px. À la souris desktop : arrivée à 0, retour à 3 022 px. Modificateurs, nouvelles fenêtres, téléchargements, liens externes, ancres et actions annulées sont préservés. |
| P2 Menus du livre | Token `--text-ui-control`. | Quatre menus à 16, 18 et 20 px en Standard, Confort et Projection, FR/EN et quatre tailles. |
| P2 Bec/Trait égal | `SelectionGroup` nommé, état radio, tabulation et flèches locales. | DOM et parcours clavier FR/EN : sélection annoncée, focus sur le radio actif, hash Ductus conservé. |
| P3 Répétitions | Glose identique supprimée dans le panneau et la navigation Variable ; résumé sans niveau répété pour Neural. | « Masters » seul et « Horizon · 30 min · 0/26 » en FR/EN. Les termes et métadonnées différents restent présents. |

## Vérification

Les [mesures et captures](../../output/impeccable-fixes-2026-10-11/) comprennent `responsive-matrix.json` : 72 surfaces (Shaping, Machine et Livre), FR/EN × 320 × 568, 390 × 844, 667 × 375, 1265 × 712 × trois préférences. Aucun débordement global n’y apparaît. `shaping-cases.json` détaille les cinq cas en Projection à 320 px ; ses lignes de 1 px correspondent au texte masqué de l’annonce de salle, pas au cours visible. `navigation.json` conserve aussi la perte de position observée sur desktop avant l’ajustement final de l’historique. `ductus-keyboard.json`, `copy.json` et les PNG complètent les preuves. Aucune erreur console relevée dans le tab de recette.

Le test d’arrivée entre cours échouait avant le correctif (`tmp_0bbd9f5a` : 1 échec attendu, 8 réussites). Les 49 tests ciblés passent ensuite. Des tests supplémentaires couvrent la sélection d’occurrences répétées, la conservation des chasses, le texte vide, les radios Ductus FR/EN et l’absence de conflit avec les raccourcis des salles. Le hook de design est actif ; aucun scan manuel supplémentaire n’a été ajouté. Les vérifications automatiques ne valent pas certification visuelle ou assistive.

Qualification finale Portly `tmp_4e593314`, code 0 : format, lint Oxlint/ESLint, **459 tests dans 103 fichiers**, TypeScript, build, budget et `git diff --check` réussis. Distribution **3 597 849 / 3 600 000 octets**, marge **2 151 octets**, soit 1 861 octets supplémentaires par rapport à l’audit. React Doctor **82 avant et après**. Les tokens, les neuf règles nommées et les autres sections du sidecar restent identiques ; seul l’aperçu Machine est complété par le sélecteur, avec sa date de génération actualisée.

## Limites

Recette dans le navigateur intégré, dimensions CSS émulées et entrées clavier/souris synthétisées. Aucun toucher physique, parcours VoiceOver/NVDA, zoom navigateur à 200 %, couleurs forcées ou qualification multi-navigateurs supplémentaire. La restauration native dépend aussi du navigateur. Le warning Vite du chunk principal supérieur à 500 kB demeure ; aucune lenteur nouvelle n’a été mesurée. Aucun relèvement du budget, commit, push ou déploiement. Les résultats concernent ces six constats, sans nouvelle note globale d’audit.
