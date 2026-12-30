# Lot 3 · Éduquer le regard par des choix expliqués

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Savoir distinguer une erreur mesurable, une convention et un choix de direction artistique. Les exercices s’ouvrent dans les salles concernées. Ajouter un accès transversal par la recherche ou les ressources.

**Points d’entrée.** `src/rooms/KerningPractice.tsx`, `OpticalPractice.tsx`, `ClassificationRoom.tsx`, `ProofPractice.tsx`, `CompositionExercises.tsx`, `PairingWorkshop.tsx`, `SpecimenComparison.tsx`, `src/data/composition-exercises.ts` et `src/lib/course-search.ts`.

**Quantité proposée.** Trois situations par famille d’exercices, soit 18 situations bilingues. Dans chaque série, faire d’abord observer, puis corriger, enfin transférer à un exemple inconnu. Ne pas compter les traductions comme des exercices supplémentaires.

<a id="ticket-3-1"></a>

## 3.1 — Partager la mécanique d’exercice

**Dépend de** 1.2.

1. Inventorier les exercices, leurs sauvegardes et leurs corrigés. Définir une fiche avec identifiant stable, version, objectif, source visuelle, consigne, réponse attendue ou critères ouverts, indices, explication, nouvel essai et retour au cours.
2. Créer les états prêt, tentative, indice, correction et nouvel essai. Figer l’ordre des options pendant l’essai. Autoriser la lecture directe de l’explication. Gérer les annonces de résultat sans déplacer le focus de manière surprenante.
3. Distinguer réponse vérifiable, comparaison et argumentation libre. Une réponse ouverte n’alimente aucun score de justesse. Tester un exercice sans projet et une reprise avec changements de langue.

**Preuve attendue** — Une fiche de chaque type fonctionne au clavier. Une option déplacée garde sa bonne identité. Les anciens exercices et leurs notes restent accessibles. Les fichiers absents déclenchent un exemple embarqué explicite.

<a id="ticket-3-2"></a>

## 3.2 — Trouver l’intrus dans un dessin

**Dépend de** 3.1.

1. Préparer trois séries originales sur l’axe d’une ronde, la terminaison d’un fût et la hauteur d’une traverse. Modifier un seul paramètre, conserver les autres dimensions.
2. Inviter à choisir parmi quatre dessins. Premier indice sur la zone à regarder, deuxième sur le repère à utiliser. Après réponse, superposer les contours et révéler la transformation.
3. Offrir une alternative descriptive qui permet un raisonnement équivalent. Vérifier que les libellés accessibles, noms de fichiers et positions ne livrent pas involontairement la réponse.

**Preuve attendue** — Identification stable après mélange. Les quatre dessins sont distincts là où prévu et lisibles à 320 px. Après révélation, une explication rattache la mesure à l’effet visuel.

<a id="ticket-3-3"></a>

## 3.3 — Corriger l’espace dans un mot

**Dépend de** 3.1.

1. Reprendre AV et To et ajouter une paire contrastée comme Ta. Montrer la paire dans un mot, proposer de modifier son approche locale puis de masquer les repères.
2. Fixer le fichier et l’état du crénage natif. Séparer correction de paire, approches du glyphe et approche globale du mot. Conserver l’essai avant de montrer une proposition commentée.
3. Expliquer le blanc triangulaire de AV, puis transférer le choix à un titre. Prévoir des valeurs de référence par dessin et signaler une source substituée.

**Preuve attendue** — Le curseur ne décale que la frontière visée. Afficher l’essai, l’état de départ et une proposition. Réinitialiser sans changer les réglages enregistrés ailleurs. Aucun chiffre présenté comme idéal universel.

<a id="ticket-3-4"></a>

## 3.4 — Reconnaître une famille sans lire son nom

**Dépend de** 3.1.

1. Choisir trois oppositions sur des fichiers embarqués réellement distincts. Faire examiner empattements, contraste puis structure. Distinguer une classification pédagogique d’une attribution historique.
2. Masquer le nom dans la zone de quiz et utiliser des exemples indépendants de la famille de navigation. Préserver les mentions obligatoires de provenance. Prévoir une réponse « indices insuffisants ».
3. Révéler le fichier utilisé, deux indices localisés et un contre-exemple. Si deux options utilisent le même substitut, écarter la question avant affichage.

**Preuve attendue** — Les trois questions restent résolubles hors ligne et ne dépendent pas du nom de la route. Une ambiguïté réelle reçoit une explication appropriée.

<a id="ticket-3-5"></a>

## 3.5 — Diagnostiquer une page composée

**Dépend de** 3.1.

1. Créer trois pages avec le même texte et un défaut volontaire par version. Tester une ligne isolée, une hiérarchie ambiguë et un interlignage excessivement serré.
2. Permettre de désigner une zone par clic ou depuis une liste. Modifier un seul réglage et comparer avec l’original. Si le navigateur recompose la page, vérifier que le défaut demandé existe encore.
3. Afficher le raisonnement et une conséquence secondaire, par exemple une correction qui ajoute une page. Renvoyer vers Maquette ou Édition avec la famille active.

**Preuve attendue** — Chaque exemple possède un témoin lisible, une correction accessible et une vérification à deux largeurs. Une page recomposée sans défaut ne donne aucune fausse correction.

<a id="ticket-3-6"></a>

## 3.6 — Choisir un duo pour une commande

**Dépend de** 3.1.

1. Donner trois commandes distinctes, revue culturelle, affiche et interface de lecture. Proposer trois duos par commande à texte et rôles constants. Commencer par des familles embarquées.
2. Faire observer hauteur d’x, densité, séparation des rôles et couverture des accents. Autoriser inversion du titre et du texte, puis modification d’une taille.
3. Demander une justification courte. Révéler deux solutions défendables avec leurs compromis. Transférer le duo choisi à l’atelier uniquement sur action explicite.

**Preuve attendue** — Le choix est défendable de plusieurs façons. Les fichiers rendus correspondent aux légendes. En l’absence de réseau, le parcours et les deux solutions restent entièrement disponibles.

<a id="ticket-3-7"></a>

## 3.7 — Comparer deux versions à l’aveugle

**Dépend de** 1.7, 3.1.

1. Préparer trois comparaisons sur le même mot, un titre et un paragraphe. Autoriser deux jalons ou deux exemples fournis. Bloquer les comparaisons faussées par un glyphe absent ou proposer une chaîne commune.
2. Attribuer A et B sans exposer l’ordre des dates. Conserver cet ordre pendant la séance, y compris au redimensionnement. Demander préférence, égalité possible et raison.
3. Après réponse, révéler jalons et changements. Conserver l’observation volontairement et proposer un nouvel essai sur une autre taille. Aucune restauration depuis le choix A/B.

**Preuve attendue** — Le clavier et les noms accessibles ne révèlent pas la date. La révélation affiche la bonne version même après permutation. Deux dessins identiques permettent une réponse d’égalité.

<a id="ticket-3-8"></a>

## 3.8 — Composer une séance de quinze minutes

**Dépend de** 3.2, 3.3, 3.4, 3.5, 3.6, 3.7.

1. Relier trois exercices au choix avec un départ depuis les ressources, sans imposer de minuteur. Afficher à la fin les observations et un exemple à revoir.
2. Vérifier les 18 situations dans les deux langues. Contrôler que chaque indice réduit la difficulté sans remplacer toute la manipulation. Distinguer tentative, consultation du corrigé et réussite déclarée.
3. Faire essayer une séance si possible, mesurer les incompréhensions et proposer une correction de consigne. Documenter les situations non relues.

**Preuve attendue** — Tableau des 18 cas, leur type de réponse et les tests. Une séance complète reste possible en mode hors ligne, sans compte ni projet. Recette D.

<a id="ticket-3-9"></a>

## 3.9 — Essayer quatre expériences avant les vingt-six

**Dépend de** 3.1.

**Pourquoi quatre.** [Les propositions par salle](PROPOSITIONS-SALLES.md) décrivent une expérience pour chacune des 26 salles. Les construire toutes avant d’en avoir observé une reviendrait à répéter une même erreur 26 fois.

1. Réaliser une expérience par groupe, 03 « Radiographie d’une lettre », 09 « Le titre qui passe sur trois lignes », 18 « Le piège du zoom » et 23 « Dans la peau du relieur ». Pour 23, commencer par la coupe légendée sans animation.
2. Suivre la même trame, prédire, agir, expliquer, recommencer sur un exemple inédit. Réutiliser la mécanique de 3.1 et laisser le cours lisible sans l’exercice.
3. Relever pour chacune le coût réel, le poids ajouté et ce que l’élève sait expliquer ensuite. Proposer garder, réduire ou abandonner pour les 22 autres.

**Repli** — Déclencheur, la trame commune ne convient pas à deux des quatre salles. Livrer celles qui fonctionnent et garder les autres comme exemples commentés, sans exercice.

**Preuve attendue** — Quatre expériences utilisables au clavier, en français et en anglais, avec leur bilan. Une décision motivée pour chaque salle restante.

## Démonstration de sortie

Trouver une anomalie dans un o, régler AV puis choisir deux familles pour une revue. Refaire le dernier choix à une taille différente et justifier pourquoi la décision a changé. Vérifier qu’aucun atelier de production n’a été modifié involontairement.
