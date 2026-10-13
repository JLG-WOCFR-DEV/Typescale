# Suivi ciblé de lisibilité T01

Audit statique en lecture seule des 22 fichiers `*Room.tsx` et de leurs composants partagés, centré sur les tailles explicites inférieures à 14 px, le reflow à 320 px et les raccourcis clavier actifs pendant la saisie. Aucun navigateur ni test de conformité n’a été utilisé ; ce rapport ne constitue pas une validation WCAG.

## Trois défauts prioritaires

### 1. P1 — Deux métadonnées restent sous le plancher de 14 px

- `src/rooms/InterfaceRoom.tsx:650` fixe `--lab-label` à `13 * scaled` px. À l’échelle initiale de 100 %, les en-têtes de tableau, états et autres libellés fonctionnels du produit simulé sont donc rendus à 13 px. Ce sont des informations d’interface, même si elles se trouvent dans un atelier typographique ; elles ne sont pas un corps de spécimen à mesurer.
- `src/rooms/EpreuveRoom.tsx:256` exporte la signature et le mot d’ordre dans un `footer` à 12 px et à `opacity:.55`. Il s’agit d’une métadonnée lisible de l’épreuve exportée, pas d’un témoin de corps explicitement comparé. La combinaison du petit corps et de l’opacité affaiblit encore sa lecture.

Correction suggérée : porter les deux bases à au moins 14 px, puis conserver les variations de l’atelier au-dessus de ce plancher. Pour l’épreuve exportée, vérifier aussi la couleur effective plutôt que compter sur une opacité faible.

### 2. P1 — Le raccourci global `Cmd/Ctrl+K` intercepte volontairement les champs

- `src/data/commands.ts:49-54` déclare l’ouverture de la palette avec une portée `global`.
- `src/components/AtelierShell.tsx:160-174` protège les champs uniquement pour les commandes de portée `canvas`, puis appelle `preventDefault()` pour la palette globale.
- Le comportement est confirmé par `src/components/AtelierShell.test.tsx:346-367`, qui attend l’ouverture de la palette depuis un champ.

Dans un `input` ou un `textarea`, cette interception remplace une commande native ou habituelle de l’éditeur selon la plateforme et empêche l’utilisateur de terminer son geste de saisie. La protection existante pour annuler/rétablir montre déjà le bon modèle.

Correction suggérée : ne pas déclencher la palette lorsque la cible, le focus actif ou le chemin composé appartient à un contrôle éditable. Si l’accès depuis un champ doit rester possible, choisir une combinaison sans fonction d’édition courante et l’annoncer explicitement.

### 3. P2 — L’exemple de classification peut dépasser les 320 px

- `src/rooms/ClassificationRoom.tsx:148-155` rend `Hamburgevons` à une taille fixe de 2,75 rem.
- Son conteneur utilise 2 rem de marge intérieure de chaque côté (`src/rooms/ClassificationRoom.tsx:135`), ce qui laisse environ 256 px de largeur utile dans une fenêtre de 320 px.
- Le mot n’a ni taille fluide, ni limite de largeur, ni stratégie de retour ou de défilement local. Sa largeur intrinsèque dépend de la famille affichée et peut donc sortir du panneau et créer un débordement horizontal.

Le grand corps est légitime comme spécimen de classification ; le défaut vient du conteneur qui ne garantit pas sa présentation à 320 px. Une taille `clamp()` liée à la largeur du conteneur, ou un défilement horizontal local clairement assumé, préserverait l’objectif pédagogique.

## Éléments volontairement non signalés

- `src/rooms/OptiqueRoom.tsx:111` affiche le mot témoin à 12 px pour comparer deux corps. Cette petite taille est la variable observée, et la légende explicative reste à 14 px via `text-ui-meta`.
- Les tables de Shaping et Interface conservent une largeur minimale mais sont placées dans un conteneur `overflow-x-auto` ; ce défilement local évite d’imposer leur largeur au document.
- Les canevas à hauteur bornée de Figma, Fonte, Fichier, Variable et Italique sont des surfaces de dessin responsives en largeur. L’audit statique n’a pas établi qu’elles bloquent le reflow du document à 320 px.

## Revue et décisions d’intégration

Les priorités ci-dessus sont les hypothèses de l’audit statique, pas des défauts tous confirmés en usage. Le plancher des libellés Interface est porté de 13 à 14 px et le pied d’épreuve HTML de 12 à 14 px, avec une couleur explicite au lieu d’une opacité. Le mot-épreuve de Classification reçoit une taille liée à son conteneur et un repli de retour à la ligne ; sa taille n’est pas une valeur mesurée de l’exercice.

Le signalement `Cmd/Ctrl+K` n’est pas retenu comme régression dans cette tranche : la portée globale est une décision explicite, testée, et permet d’ouvrir la palette depuis un champ. Aucun changement de raccourci ni de portée n’est appliqué. Cela ne dispense pas des essais assistifs encore ouverts.
