# Roadmap produit et technique

## Plan de réalisation Neon / Opus — 30 décembre 2026

La [roadmap du premier geste au livre](./ROADMAP-NEON-OPUS.md) détaille huit lots. Les neuf tickets techniques de la V1 sont livrés et [le pilote avec des élèves](docs/atelier-neon-opus/07-enseignement.md#ticket-7-1) reste à tenir. La suite est un [jalon V2 de dix tickets](./ROADMAP-NEON-OPUS.md#jalon-v2) consacré à Ductus, de la main animée au mot dessiné. Pour démarrer ou changer de modèle, consulter les [prompts de pilotage](./docs/atelier-neon-opus/PILOTAGE.md), le [suivi des 78 tickets](./docs/atelier-neon-opus/SUIVI.md) et la [recette locale](./docs/atelier-neon-opus/RECETTE.md). Les plans antérieurs ci-dessous restent consultables comme historique.

## Consolidation technique — 13 octobre 2026

La [roadmap technique H0–H14](./docs/roadmap-2026-10-13/ROADMAP-TECHNIQUE.md) découle du bilan du 13 octobre : sauvegarde du travail non commité, CI verte, licences au build, découpage du chunk d’entrée, stockage IndexedDB, tests, PWA. Elle répartit les lots entre Codex et Grok et complète la roadmap produit Astra / Sol / Grok sans la remplacer. Les polices commerciales de `local-fonts/` sont conservées par décision de l’utilisateur.

## Plan de reprise — 19 septembre 2026

La [roadmap Astra / Sol / Grok](./ROADMAP-ASTRA-SOL.md) répond à la demande d’approfondissement : lisibilité, pairing, anatomie comparée, histoire des familles, encodage, hinting et création de fontes. Elle fournit les lots T00–T12, leurs dépendances, critères de sortie et prompts de reprise, avec [sources](./docs/roadmap-2026-09-19/SOURCES.md) et [observations actuelles](./docs/roadmap-2026-09-19/AUDIT.md).

Ce nouveau plan est proposé, pas encore implémenté. Les tableaux ci-dessous restent l’historique ; ne pas additionner les backlogs R/L/G/T. La convention de modèles pour les prochains lots est celle du nouveau document.

## Historique

Mise à jour : 5 septembre 2026.

## Reprise en cours

Grok a repris le working tree le 5 septembre 2026. **G1 à G9 sont livrés**. Suite : pilote pédagogique, ou un lot L du plan. Lire la [passation Grok](./docs/handoffs/GROK-HANDOFF.md).

Le [bilan du 5 septembre](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/FOLLOW-UP-2026-09-05.md) complète les tableaux historiques ci-dessous : l’import local des polices et les corrections Interface sont livrés ; les contrats pédagogiques sont rédigés mais leur pilote humain reste à faire. Les étiquettes de modèles dans les anciens tableaux ne prescrivent pas le modèle de reprise.

Documents complémentaires :

- [Roadmap FR / EN détaillée](./ROADMAP-I18N-FR-EN.md)
- [Axes d’amélioration par sujet](./.audit/app-review-2026-08-29/IDEAS-BY-SUBJECT.md)
- [Résultats de QA FR / EN](./.audit/app-review-2026-08-29/I18N-QA.md)
- [Portly et QA multi-projets — 3 septembre](./.audit/app-review-2026-08-29/PORTLY-PROJECTS-QA.md)
- [Audit pédagogique et technique — 4 septembre](./.audit/typography-teaching-2026-09-04/REPORT.md)
- [Découpage IA / effort](./.audit/typography-teaching-2026-09-04/EXECUTION-PLAN.md)
- [Polices de référence manquantes et liens d’acquisition](./.audit/typography-teaching-2026-09-04/MISSING-FONTS.md)

Complément du 4 septembre : Portly est opérationnel, les parcours multi-projets et les 40 vues mobiles FR/EN sont validés sur le build statique. Trois régressions ont été corrigées (historique plein, import lent et noms accentués). Le score React Doctor n’est plus figé dans ce document : il varie avec l’instantané et doit être relu depuis le contrôle courant. Les avertissements de complexité restent une dette suivie. Voir les bilans ci-dessus pour les validations et les priorités.

## Convention d’effort

Le dépôt ne définissait pas LUNA/SOL. Cette roadmap adopte donc la convention suivante, à confirmer avec l’équipe :

- **LUNA** : produit, pédagogie, contenu, UX et validation humaine ;
- **SOL** : ingénierie, automatisation, tests, packaging et release.

Les estimations sont des jours-personne, hors attente externe. Elles expriment une fourchette de pilotage, pas un engagement calendaire.

## Cible TD

Le MVP est volontairement plus étroit que le jeu français complet :

- quatre glyphes de référence propres à la face ;
- masters Regular et Bold ;
- mot de preuve de la face ;
- sauvegarde projet JSON portable, paquet Fontra et TTF installable.

Le jeu français complet — capitales, bas-de-casse, 32 accents, chiffres et ponctuation — est une extension après validation du MVP.

## Lots

| Lot                          | Résultat attendu                                                                 |  LUNA |    SOL | État                                   |
| ---------------------------- | -------------------------------------------------------------------------------- | ----: | -----: | -------------------------------------- |
| R0 — cadrage                 | ADR de livraison, MVP, critères de sortie, baseline mesurée                      | 2–3 j |  1–2 j | En cours                               |
| R1 — quality gate            | lint, typecheck, tests contractuels, build statique, CI                          | 1–2 j |  5–8 j | Terminé                                |
| R2 — tranche 11→15           | Figma → JSON → Fontra/UFO → TTF → épreuve, sans perte de travail                 | 3–5 j | 6–10 j | Durcie ; validation Fontra/OS restante |
| R3 — résultats pédagogiques  | objectif, durée, exercice et preuve de réussite par salle ; pilote 3–5 étudiants | 5–8 j |  2–4 j | À faire                                |
| R4 — distribution hors ligne | paquet reproductible, plugin documenté, matrice Mac/Windows/navigateurs          | 1–2 j |  4–6 j | À faire                                |
| R5 — confiance               | audit accessibilité, licences, citations et provenance                           | 3–5 j |  3–6 j | À faire                                |
| R6 — extensions              | jeu FR complet, mode présentation, enrichissements Neural                        | 3–5 j |  4–8 j | Après pilote                           |

Chemin critique : **R0 → R1 → R2 → pilote R3**. La rédaction pédagogique de R3 peut commencer après R0 pendant le durcissement SOL de R1/R2.

Le lot R1 inclut désormais Vite 8, ESLint 10, TypeScript 7 natif, oxfmt, oxlint en amont des règles ESLint complémentaires et un contrôle de formatage bloquant en CI. TypeScript 6 reste installé sous le nom `typescript` pour l’API attendue par `typescript-eslint`, jusqu’au support de l’API du compilateur 7. Les métadonnées, l’ordre et les loaders des vingt salles sont centralisés dans un registre typé unique, avec des tests d’invariants pour les URL et la navigation. Les fontes web sont limitées aux sous-ensembles latins, avec un budget automatique qui empêche la régression. Les diagnostics React Doctor sont vérifiés à chaque lot concerné plutôt que consignés comme un score durable.

Le durcissement R2 conserve désormais le nom de famille et les masters dans le brouillon local, expose les échecs ou corruptions de stockage, confirme l’effacement et fournit une sauvegarde JSON portable testée en aller-retour. Ce nom est propagé dans les TTF, UFO, designspace, scripts, aperçus et commandes ; les noms de fichiers sont assainis et les valeurs XML échappées.

Le modèle local est désormais multi-projets et versionné. Il migre les brouillons `v3`, isole contours et réglages pour chaque projet, gère création, sélection, duplication et suppression, et conserve vingt jalons restaurables. Les réglages significatifs des vingt salles suivent le projet actif ; le texte de spécimen est libre. Les fontes importées dans Épreuve vivent dans IndexedDB avec un repli mémoire annoncé. La suite éventuelle concerne donc la synchronisation entre appareils et les comptes, pas la persistance locale de base.

## Définition de fini R2

La tranche TD est validée lorsque :

1. une personne novice termine le MVP en trois heures ou moins ;
2. un rechargement ou un changement de face ne détruit aucun brouillon ;
3. un JSON invalide est refusé sans écraser l’état courant et un projet valide est exportable puis réimportable avec ses deux masters ;
4. les contrats Figma/import/export passent un test golden aller-retour, accents et nom de famille inclus ;
5. le paquet UFO/Fontra n’a ni collision de casse ni nom interdit sous macOS/Windows ;
6. Fontra exporte un TTF installable sur macOS et Windows ;
7. la salle 15 charge ce TTF et affiche clairement sa couverture de glyphes.

Les points 2 à 5 sont couverts automatiquement dans le dépôt. Les points 1, 6 et 7 demandent encore une session de validation réelle.

## Prochaines décisions

- Suivre la roadmap dédiée [FR / EN](./ROADMAP-I18N-FR-EN.md) pour le mode bilingue, son pilote et ses critères de sortie.

- Confirmer la convention LUNA/SOL et les responsables.
- Lancer le pilote et chronométrer les salles 11→15.
- Tester le paquet Fontra et le TTF sur une machine macOS et une machine Windows.
- Inventorier les licences des fontes et publier un `NOTICE` avant distribution externe.
