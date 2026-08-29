# Roadmap produit et technique

Mise à jour : 29 août 2026.

Documents complémentaires :

- [Roadmap FR / EN détaillée](./ROADMAP-I18N-FR-EN.md)
- [Axes d’amélioration par sujet](./.audit/app-review-2026-08-29/IDEAS-BY-SUBJECT.md)
- [Résultats de QA FR / EN](./.audit/app-review-2026-08-29/I18N-QA.md)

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
- export JSON, paquet Fontra et TTF installable.

Le jeu français complet — capitales, bas-de-casse, 32 accents, chiffres et ponctuation — est une extension après validation du MVP.

## Lots

| Lot | Résultat attendu | LUNA | SOL | État |
| --- | --- | ---: | ---: | --- |
| R0 — cadrage | ADR de livraison, MVP, critères de sortie, baseline mesurée | 2–3 j | 1–2 j | En cours |
| R1 — quality gate | lint, typecheck, tests contractuels, build statique, CI | 1–2 j | 5–8 j | Terminé |
| R2 — tranche 11→15 | Figma → JSON → Fontra/UFO → TTF → épreuve, sans perte de travail | 3–5 j | 6–10 j | Durcie ; validation Fontra/OS restante |
| R3 — résultats pédagogiques | objectif, durée, exercice et preuve de réussite par salle ; pilote 3–5 étudiants | 5–8 j | 2–4 j | À faire |
| R4 — distribution hors ligne | paquet reproductible, plugin documenté, matrice Mac/Windows/navigateurs | 1–2 j | 4–6 j | À faire |
| R5 — confiance | audit accessibilité, licences, citations et provenance | 3–5 j | 3–6 j | À faire |
| R6 — extensions | jeu FR complet, mode présentation, enrichissements Neural | 3–5 j | 4–8 j | Après pilote |

Chemin critique : **R0 → R1 → R2 → pilote R3**. La rédaction pédagogique de R3 peut commencer après R0 pendant le durcissement SOL de R1/R2.

## Définition de fini R2

La tranche TD est validée lorsque :

1. une personne novice termine le MVP en trois heures ou moins ;
2. un rechargement ou un changement de face ne détruit aucun brouillon ;
3. un JSON invalide est refusé sans écraser l’état courant ;
4. les contrats Figma/import/export passent un test golden aller-retour, accents inclus ;
5. le paquet UFO/Fontra n’a ni collision de casse ni nom interdit sous macOS/Windows ;
6. Fontra exporte un TTF installable sur macOS et Windows ;
7. la salle 15 charge ce TTF et affiche clairement sa couverture de glyphes.

Les points 2 à 5 sont couverts automatiquement dans le dépôt. Les points 1, 6 et 7 demandent encore une session de validation réelle.

## Prochaines décisions

- Suivre la roadmap dédiée [FR / EN](./ROADMAP-I18N-FR-EN.md) pour le mode bilingue, son pilote et ses critères de sortie.

- Confirmer la convention LUNA/SOL et les responsables.
- Lancer le pilote et chronométrer les salles 11→15.
- Tester le paquet Fontra et le TTF sur une machine macOS et une machine Windows.
- Sous-ensembler les fontes web : le JavaScript initial est désormais découpé, mais la livraison embarque encore des alphabets inutiles au cours français.
- Ramener React Doctor de 95/100 à 100/100 en découpant les cinq grands composants signalés, sans modifier leurs parcours.
- Inventorier les licences des fontes et publier un `NOTICE` avant distribution externe.
