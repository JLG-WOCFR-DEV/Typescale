# Lot 1 · Un poste de travail qui laisse voir la page

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Une seule action permet de consacrer l’écran au travail, avec des repères stables et un retour immédiat au cours. Commencer sur Ductus et Anatomie. Les salles de lecture gardent leur flux habituel.

**Points d’entrée.** `src/components/AtelierShell.tsx`, `RoomFrame.tsx`, `SelectionGroup.tsx`, `ActionControls.css`, `FitProof.tsx`, `useFirstScreenFit.ts`, `src/index.css`, `src/lib/reading-preference.ts` et `scripts/check-accessibility.mjs`.

**Disposition cible.** Sur écran large, théorie à gauche, planche au centre, outils à droite. Prototyper avec des panneaux de 20 et 22 rem, ajustables. Passer à deux colonnes lorsque le centre ne peut plus contenir le dessin et sa barre d’outils, puis à une colonne. Déterminer ce seuil à partir du contenu et des préférences de lecture. Éviter toute largeur forcée qui déborde en mode Projection.

<a id="ticket-1-1"></a>

## 1.1 — Établir la référence des 26 salles

**Aucun prérequis.**

1. Extraire les identifiants du registre. Pour chaque salle, noter sa route, son premier objectif, sa première commande, son type de contenu et le point d’entrée de l’atelier s’il existe.
2. Étendre les mesures existantes avec un contrôle reproductible de cadrage sur les cinq planches de RECETTE et un relevé des groupes de commandes. Mesurer aussi Ductus au survol du mode sélectionné. Isoler les changements volontaires de mise en page.
3. Relever le poids du build et les résultats des contrôles existants. Classer chaque écart selon perte de travail, tâche bloquée, lecture gênée ou finition. Conserver un cas minimal avant correction.

**Preuve attendue** — Tableau des 26 routes et rapport de géométrie aux deux hauteurs ultrawide avec conditions exactes, poids mesuré et commande rejouable. Aucune modification du rendu dans ce ticket.

<a id="ticket-1-2"></a>

## 1.2 — Aligner les commandes et sécuriser leurs états

**Dépend de** 1.1.

1. Inventorier boutons, groupes, sélecteurs, champs et curseurs. Repérer l’élément interactif réel sous chaque libellé. Corriger le composant commun avant les exceptions locales.
2. Partager hauteur minimale, espacement, alignement, bordure, fond et focus. Aligner les contrôles d’une même ligne même si un libellé occupe deux lignes. Garder les groupes de choix et les boutons d’action sémantiquement distincts.
3. Rejouer les états combinés sur Ductus, Interface, Machine, Échelle, Anatomie et Impression. Comparer les lignes avant et après chargement des fontes.

**Preuve attendue** — « Apprendre le geste » reste lisible lors du cycle complet des flèches sous le pointeur. Le groupe annonce une seule sélection. Les mesures de RECETTE passent dans les deux thèmes et en couleurs forcées.

<a id="ticket-1-3"></a>

## 1.3 — Entrer et sortir de l’atelier plein écran

**Dépend de** 1.2.

1. Ajouter une commande explicite à Ductus et Anatomie. Séparer vue de travail intégrée et API plein écran proposée lorsqu’elle est disponible. Préserver le composant monté, la sélection, la position et le brouillon.
2. Placer le focus sur le titre ou la sortie, retirer du parcours clavier les régions masquées, gérer les événements de sortie du navigateur. Échap ferme d’abord la couche active. Au retour rétablir focus et position.
3. Gérer refus, absence d’API, historique arrière et changement de salle. Conserver les mentions de provenance utiles. Ne pas imposer le plein écran au prochain démarrage.

**Preuve attendue** — Tracer un trait, entrer, ouvrir puis fermer une aide, quitter et retrouver trait, zoom et focus. Répéter en simulant un refus de l’API sans erreur non traitée.

<a id="ticket-1-4"></a>

## 1.4 — Rendre les panneaux réglables

**Dépend de** 1.3.

1. Installer les trois zones dans les deux salles pilotes. Prévoir replier, agrandir, réduire et réinitialiser. Donner aux séparateurs un nom, des limites, une valeur et un contrôle clavier.
2. Borner les largeurs par la place réellement disponible. Enregistrer la préférence locale à la fin de la manipulation. Ignorer une valeur invalide ou inutilisable sur un nouvel écran.
3. Sur petit écran, proposer un panneau à la fois, avec retour au dessin. Gérer rotation pendant le glissement, perte du pointeur et désactivation du stockage.

**Preuve attendue** — Une largeur personnalisée survit à la réouverture sur grand écran. À 320 px la commande de retour reste atteignable et la page ne déborde pas. Les flèches redimensionnent le panneau sans changer de salle.

<a id="ticket-1-5"></a>

## 1.5 — Ajuster les planches et enrichir Projection

**Dépend de** 1.4.

1. Étendre les pilotes à Fonte, Variable, Épreuve, Maquette, Édition et Livre. Examiner les autres salles une par une et documenter celles où le mode sert réellement. Réutiliser l’ajustement existant et tenir compte des bandeaux et barres qui se replient.
2. Distinguer Ajuster, 100 % et zoom manuel. Préserver l’ancrage pendant le défilement. En Anatomie conserver les cinq repères et signaler la direction d’une ligne hors champ.
3. Étendre la préférence Projection existante avec un accès direct depuis l’atelier, une explication affichable et des commandes secondaires repliables. Garder la taille du spécimen explicitement réglée par l’élève.

**Repli** — Déclencheur, une salle exige une mise en page propre. Terminer les planches qui réutilisent l’ajustement existant et laisser les autres dans leur flux normal, avec la liste des salles écartées.

**Preuve attendue** — Rapport des coins, libellés, commandes et marges avant/après Ajuster. Zéro boucle de redimensionnement. Réessayer à 125 % interne et à 200 % navigateur. Lecture accessible si la planche entière ne tient plus.

<a id="ticket-1-6"></a>

## 1.6 — Comparer deux états avec un séparateur

**Dépend de** 1.3.

1. Créer une vue réutilisable dans Spécimen et Épreuve. Fixer texte, taille, ligne de base et origine communs, puis permettre une comparaison côte à côte ou par révélation progressive.
2. Ajouter curseur natif nommé, pourcentage visible, raccourcis locaux, afficher A seul, B seul et réinitialiser. Donner deux descriptions textuelles aux technologies d’assistance.
3. Gérer fichier absent, caractères manquants, rendu différé et tailles de contenu différentes. Conserver les exports existants, sans capturer par erreur une moitié masquée.

**Preuve attendue** — À 0, 50 et 100 %, aucune recomposition parasite du texte. La comparaison est possible au clavier et sur mobile. Les deux provenances restent lisibles.

<a id="ticket-1-7"></a>

## 1.7 — Feuilleter les jalons sans les restaurer

**Dépend de** 1.6.

1. Lire `FonteProjectManager.tsx` et `project-workspace.ts`. Générer à la demande une miniature du même mot ou du même glyphe pour deux jalons. Afficher date, nom, source et manques.
2. Proposer Comparer depuis la liste puis Restaurer comme action distincte. Prévisualiser les effets, conserver la sauvegarde automatique de l’état remplacé et gérer la limite de vingt jalons.
3. Ne pas dupliquer la géométrie ou les images dans les réglages. Invalider les miniatures au changement de projet et offrir un libellé textuel si elles échouent.

**Preuve attendue** — La consultation ne modifie aucun jalon. Après restauration, retrouver l’état précédent. Vérifier projets homonymes, historique plein et glyphe supprimé entre A et B.

<a id="ticket-1-8"></a>

## 1.8 — Vérifier l’interface complète

**Dépend de** 1.5, 1.7.

1. Rejouer les 26 routes et les parcours imbriqués. Vérifier les six rubriques de l’énoncé, leur ouverture au clavier et le focus à la fermeture. Tester les textes longs FR/EN.
2. Refaire les cinq planches sur Windows si disponible. Mesurer l’alignement et le contraste des composants réutilisés depuis 1.1. Tester avec et sans mouvement et sans réseau.
3. Consigner les différences par rapport à la référence et documenter dans le guide utilisateur les commandes et limites.

**Preuve attendue** — Recette D, tableau avant/après avec mesures et liste explicite des essais matériels ou humains restants. Tout contrôle bloquant dispose d’un cas reproductible.

<a id="ticket-1-9"></a>

## 1.9 — Choisir entre découvrir, reprendre et dessiner

**Dépend de** 0.3.

**Place dans le jalon V1.** Ce ticket ne dépend ni de l’alignement 1.2 ni du plein écran. Il réutilise les composants de commande actuels. Il attend 0.3 parce que « Je reprends » annonce un projet mémorisé, connu seulement après l’hydratation. Le livrer avant la séance 7.1 permet d’observer une vraie première visite.

1. Tester trois entrées à l’accueil sans hash. « Je découvre » ouvre un premier exemple guidé, « Je reprends » annonce la salle et le projet mémorisés, « Je dessine » ouvre Ductus. Conserver un accès direct à Spécimen.
2. Garder la priorité des liens partagés, l’historique, la famille et la langue. En profil vierge, expliquer où retrouver une séance ou une sauvegarde. N’écrire aucune progression en ouvrant l’accueil.
3. Observer cet accueil pendant le pilote 7.1 et garder l’ouverture directe dans Spécimen comme point de comparaison. Si la reprise devient moins facile, rétablir l’accès direct.

**Preuve attendue** — Essais sur profil vide, séance périmée, lien direct et retour arrière. Une seule activation conduit à la dernière salle valide. Aucun écran d’accueil interposé dans un lien de cours.

<a id="ticket-1-10"></a>

## 1.10 — Faire écouter les parcours clés

**Dépend de** 1.5, 1.9.

1. Préparer une fiche pour VoiceOver sur Mac et NVDA sur Windows. Faire identifier la salle, la famille réellement rendue, l’objectif et la prochaine commande.
2. Parcourir l’énoncé, trois modes Ductus, cinq repères d’Anatomie et l’aperçu d’une épreuve. Relever les annonces exactes, l’ordre et la possibilité de quitter chaque mode. Tester ensuite les retours d’erreur de sauvegarde lorsque 0.5 est disponible.
3. Corriger les annonces redondantes ou absentes et documenter le parcours équivalent aux manipulations graphiques. Conserver les résultats automatisés séparément.

**Preuve attendue** — Compte rendu d’écoute par lecteur et navigateur, tâche accomplie ou blocage, puis contre-essai. En attente d’un test humain, garder « À vérifier » et avancer sur les tâches indépendantes.

<a id="ticket-1-11"></a>

## 1.11 — Isoler les responsabilités du shell et de Fonte

**Dépend de** 1.8.

1. Recenser dans AtelierShell et FonteRoom les interactions qui partagent un état. Tester d’abord changement de salle, gestion du focus, import, erreur, sauvegarde et export depuis les composants actuels.
2. Extraire une seule responsabilité par modification, par exemple la boîte d’import ou la gestion d’un dialogue. Garder les sélecteurs utiles et l’identité des éditeurs montés. Éviter les extractions sans bénéfice mesurable.
3. Comparer les scénarios, le poids de démarrage et le nombre de montages après chaque extraction. Si une frontière ajoute un deuxième propriétaire de données, la revoir.

**Preuve attendue** — Un test au niveau de chaque écran protège les flux principaux. Le focus, le brouillon, l’historique et l’export sont inchangés. Documenter les responsabilités conservées et les raisons.

## Démonstration de sortie

Depuis Ductus, dessiner, agrandir l’atelier, replier le cours, modifier un réglage au clavier et revenir. Dans Fonte, comparer deux jalons puis quitter sans restaurer. Dans Maquette, projeter la double page, agrandir, ajuster et vérifier ses quatre coins.

Pour les extensions 1.9 à 1.11, partir d’un lien partagé puis d’une ouverture sans lien. Retrouver la même salle avec le clavier et faire vérifier les annonces sur les deux plateformes.
