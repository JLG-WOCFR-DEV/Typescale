# Lot 4 · Contrôler le dessin et fabriquer une fonte variable

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Savoir ce que l’on observe dans une fonte existante, ce que l’on dessine dans un projet et ce que contient le fichier livré.

**Points d’entrée.** `src/components/BezierGlyphEditor.tsx`, `src/lib/bezier-edit.ts`, `bezier-studio.ts`, `variable-masters.ts`, `variable-ttf.ts`, `variable-exports.ts`, `variable-ingest.ts`, `use-variable-face.ts`, `src/rooms/FileVariableComparison.tsx` et `VariableStages.tsx`.

**Découpage.** 4.1 à 4.4 améliorent immédiatement le dessin et le laboratoire. 4.5 à 4.8 portent un changement de format et de moteur. Les isoler derrière une voie expérimentale réversible tant que l’aller-retour complet n’est pas établi. Lire les spécifications de chaque table et les documenter au moment de la réalisation.

<a id="ticket-4-1"></a>

## 4.1 — Inspecter les contours sans les modifier

**Dépend de** 1.2.

1. Construire un analyseur pur sur les commandes du glyphe. Séparer blocages structurels, risques d’interpolation et conseils de dessin. Détecter coordonnées non finies, contour ouvert, segment nul, doublons et poignées dégénérées. Accepter l’espace sans contour.
2. Pour cassure de tangente et points potentiellement superflus, proposer une vérification visuelle avec angle ou écart mesuré. Respecter les angles volontaires. Localiser chaque anomalie par contour, segment et master.
3. Afficher une liste navigable qui centre la vue sur le point. Présenter l’effet possible en langage courant puis les détails techniques. Toute correction proposée s’essaie d’abord sur une copie.

**Preuve attendue** — Cas témoins sains, angle volontaire, doublon, lettre trouée, contour inversé et espace. Une analyse répétée laisse le projet identique. Un déplacement continu s’annule en une étape.

<a id="ticket-4-2"></a>

## 4.2 — Explorer les axes réellement présents avec Effect

**Dépend de** 1.2.

1. Lire les axes, bornes, valeurs par défaut et instances du fichier chargé. Préparer les explications de wght, wdth, opsz, slnt, ital et GRAD. Afficher les axes inconnus avec leur balise, sans inventer leur rôle.
2. Prototyper un sélecteur Effect UI isolé du catalogue Google. Confier à Effect TS le chargement annulable et la gestion des erreurs. Conserver React pour la salle et transmettre les changements validés. Appliquer le protocole PILOTAGE.
3. Comparer une source statique et une variable, puis deux fichiers chargés rapidement. Montrer les valeurs de l’axe optique à taille d’affichage constante, puis à taille d’usage. Distinguer réglage automatique et valeur imposée.

**Preuve attendue** — Les contrôles correspondent aux axes du fichier. Le dernier fichier choisi reste actif si le précédent termine en retard. Tester absence d’axe, bornes, réinitialisation, échec et démontage. Consigner poids et décision Effect UI.

<a id="ticket-4-3"></a>

## 4.3 — Voir les points se déplacer entre les masters

**Dépend de** 4.1.

1. Afficher Regular, interpolation et Bold sur une même grille. Numéroter les points homologues à la demande. Différencier l’encre, les poignées et la chasse. Expliquer le calcul sur un point simple.
2. Synchroniser curseur, valeur numérique et lecture animée facultative. Tester 400, 475, 550, 625 et 700. Donner un pas à pas équivalent en mouvement réduit.
3. Comparer le résultat à la compilation existante. En cas de Bold absent ou de structure incompatible, indiquer ce qui reste figé. Prévisualiser les effets d’une réparation avant confirmation.

**Preuve attendue** — Sur un segment linéaire de test de x=100 à x=160, le milieu atteint x=130. Les extrêmes retrouvent leurs sources à l’arrondi prévu. Le texte et la planche signalent le même glyphe figé.

<a id="ticket-4-4"></a>

## 4.4 — Trouver les déformations intermédiaires

**Dépend de** 4.2, 4.3.

1. Échantillonner régulièrement les interpolations et ajouter les instances nommées. Vérifier disparition de contreforme, changement de signe d’aire, collision et largeur anormale. Documenter les limites des approximations courbes.
2. Créer une matrice graisse × largeur depuis un fichier qui expose les deux axes. À défaut, fournir une série unidimensionnelle ou une démonstration géométrique identifiée. Limiter le nombre de cellules visibles et leur coût.
3. Rendre les cellules sélectionnables au clavier. Ouvrir la combinaison suspecte, les extrêmes et une explication. Indiquer les coordonnées testées sans conclure pour tout l’espace continu.

**Preuve attendue** — Un exemple dont les extrêmes sont corrects mais dont le centre se croise est repéré. Aucun faux axe de largeur sur une fonte mono-axe. Un changement de fichier invalide les résultats précédents.

<a id="ticket-4-5"></a>

## 4.5 — Concevoir un format de projet multi-axes

**Dépend de** 4.4, 0.5.

1. Écrire une décision d’architecture. Décrire identifiant d’axe, nom localisé, balise, minimum, défaut, maximum, coordonnées des sources, commandes, chasses et correspondance des glyphes. Définir les bornes de taille avant import.
2. Migrer en mémoire un ancien projet vers deux sources aux coordonnées de graisse existantes. Vérifier copie, jalon, annulation et export. Ne réécrire aucune sauvegarde au simple chargement. Prévoir export de secours de la version originale.
3. Rejeter balises dupliquées, coordonnées hors limites, sources ambiguës et versions futures. Rendre explicite toute réduction à un seul axe et la réserver à un nouvel export.

**Preuve attendue** — Décision documentée et tests aller-retour ancien → nouveau → copie relue. Les deux masters de départ sont inchangés. Une erreur de quota conserve une issue de téléchargement. Aucun abandon silencieux d’un axe.

<a id="ticket-4-6"></a>

## 4.6 — Dessiner un deuxième axe de largeur

**Dépend de** 4.5.

1. Sur copie, construire quatre sources contrôlées avec les graisses 400 et 700 et deux largeurs proposées 100 et 125. Commencer par n, o et espace. Ajuster les fûts et les blancs au lieu de simplement étirer le dessin.
2. Expliquer visuellement les quatre coins, les arêtes et le centre du modèle. Permettre l’édition des sources et une prévisualisation des intermédiaires. Maintenir les correspondances ou bloquer la combinaison incompatible.
3. Vérifier la continuité sur les deux axes et les chasses du mot « non ». Donner le choix de conserver l’essai séparément. Préparer un témoin où les deux transformations interagissent.

**Preuve attendue** — Quatre coins identiques à leurs sources, cinq positions intermédiaires calculées à la main sur un contour simple, édition réversible et réouverture fidèle. Le témoin détecte l’oubli de l’interaction entre axes.

<a id="ticket-4-7"></a>

## 4.7 — Exporter un fichier variable et le relire

**Dépend de** 4.6.

1. Comparer les voies existantes du navigateur et du paquet UFO/designspace. Choisir et documenter celle qui produit une vraie sortie à deux axes. Si un outil natif intervient, livrer les sources, la commande reproductible et le statut réel de la compilation.
2. Vérifier les définitions d’axes et d’instances, les variations des contours, les métriques et les noms. Contrôler notamment fvar, gvar, HVAR et STAT selon la stratégie choisie. Garder la sortie wght actuelle couverte par ses tests.
3. Charger le binaire produit avec un lecteur distinct du compilateur et comme FontFace dans un navigateur. Comparer extrêmes, milieu, chasses et mot témoin avec des tolérances justifiées. Vérifier le rejet explicite d’une source incompatible.

**Preuve attendue** — Fichier relu avec deux axes modifiables indépendamment, relevé de mesures et procédure répétable. Un paquet source seul laisse ce ticket ouvert. Les limites de crénage et de hinting restent affichées.

<a id="ticket-4-8"></a>

## 4.8 — Guider la création d’un axe personnalisé

**Dépend de** 4.7.

1. Proposer un assistant pour intention, balise, bornes, défaut et dessins nécessaires. Distinguer axe enregistré et axe privé après vérification de la spécification. Montrer le coût en sources et la limite du moteur avant validation.
2. Faire réaliser un axe original de forme sur un exemple restreint. Réutiliser le moteur à deux axes en remplaçant le deuxième axe sur une copie si le moteur ne gère que deux dimensions. Ne pas promettre un nombre d’axes arbitraire.
3. Préparer deux parcours, observation d’une fonte existante et création personnelle. Tester changement de nom, duplication, changement de bornes invalide, export, réimport et affichage dans une autre application si disponible.

**Preuve attendue** — Un exemple original peut être créé, enregistré, modifié et exporté avec une balise vérifiée, puis relu. Recette D avec comparaison du mono-axe, du deuxième axe et de l’axe personnalisé.

<a id="ticket-4-9"></a>

## 4.9 — Transférer un essai de crénage au projet

**Dépend de** 0.5.

1. Lire `KerningPractice.tsx`, `project-workspace.ts` et `ufo.ts`. Séparer le réglage de démonstration sur la face du cours du crénage de la fonte personnelle. Proposer « Essayer dans ma fonte » avec deux glyphes effectivement présents.
2. Ajouter des paires ordonnées par source, en unités de la fonte. Convertir explicitement l’unité de l’exercice. Montrer justification, signe et effet à deux corps. Une valeur d’essai provenant d’une autre face demande une nouvelle vérification.
3. Créer les cas AV, VA, To et une paire témoin non modifiée. Tester zéro, suppression, annulation, changement de master et aller-retour du projet. Prévenir toute double application entre CSS et crénage natif.

**Preuve attendue** — Le mot « AVAL » montre la différence, VA ne reçoit pas la correction de AV. Les avances propres des glyphes ne changent pas. Une ancienne sauvegarde s’ouvre avec un ensemble de paires vide.

<a id="ticket-4-10"></a>

## 4.10 — Vérifier le crénage dans les fontes livrées

**Dépend de** 4.9.

1. Produire les paires dans les sources UFO, puis définir la prise en charge du positionnement OpenType dans l’OTF statique et la TTF variable actuelle. Commencer par une paire constante et tester ensuite deux valeurs différentes aux extrêmes.
2. Comparer la position du second glyphe avec la fonction kern activée puis désactivée dans un moteur de composition indépendant. Relever les écarts en unités de fonte sur AV et To, sur la paire témoin et aux graisses 400, 550 et 700.
3. Montrer par format ce qui est inclus, figé ou omis. En cas de prise en charge partielle, garder l’export précédent disponible et signaler la limite avant le téléchargement. Rejouer après 4.7 pour les fichiers multi-axes.

**Preuve attendue** — Un dossier témoin contient valeurs attendues et observées, sources et méthode de relecture. Une table présente sans effet mesuré ne valide pas le ticket. Le parcours mono-axe est vérifiable avant 4.7.

<a id="ticket-4-11"></a>

## 4.11 — Créer une ligature et des chiffres elzéviriens

**Dépend de** 4.9.

1. Préparer des variantes de glyphes internes sans remplacer les caractères f, i ou les chiffres saisis. Étendre le modèle de nommage et de sauvegarde pour les glyphes sans caractère propre. Tester collisions, ordre et réouverture.
2. Dessiner une ligature fi et une série de dix chiffres. Montrer le maintien du texte copiable et les différences de hauteur et de rythme entre chiffres courants et variantes. Rendre les fonctions liga et onum indépendantes.
3. Décrire les règles dans les sources puis vérifier les substitutions du binaire produit. Tester « office 2026 », des chiffres isolés et une variante manquante. Identifier chaque voie d’export réellement prise en charge.

**Preuve attendue** — À texte identique, la lecture indépendante montre le changement d’identifiants de glyphes attendu lorsque chaque fonction est activée. Désactiver l’une conserve l’autre et l’original reste éditable.

## Démonstration de sortie

Repérer une tangente cassée, l’examiner sur Regular et Bold, vérifier le milieu à 550, puis comparer deux largeurs. Exporter le fichier et retrouver dans une lecture indépendante un changement de contour et un changement de métrique prévus. Montrer aussi un glyphe incompatible et la façon de le reprendre.

Les tickets 4.9 à 4.11 forment une voie indépendante de l’extension multi-axes. Ouvrir le fichier exporté et démontrer le changement d’espacement puis la substitution de formes, en conservant la même chaîne de texte.
