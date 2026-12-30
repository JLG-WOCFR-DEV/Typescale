# Atelier typographie · Du premier geste au livre

**Plan de réalisation révisé le 30 décembre 2026 · référence `main` à `2189177` · 8 lots, 78 tickets.**

**Où en est-on ?** Les neuf tickets techniques de la V1 sont livrés. Le pilote 7.1 attend de vrais élèves. La suite est le [jalon V2](#jalon-v2).

**Commencer par [le mode d’emploi et les prompts](docs/atelier-neon-opus/PILOTAGE.md)** · [Suivre les tickets](docs/atelier-neon-opus/SUIVI.md) · [Vérifier une livraison](docs/atelier-neon-opus/RECETTE.md)

Ce plan guide Neon, Opus ou une alternance des deux. Choisir le modèle au début de chaque session. Un seul peut tout réaliser. Les identifiants, preuves et conditions de reprise restent les mêmes. Les propositions ci-dessous sont à réaliser ou à vérifier. Les anciennes roadmaps servent d’historique.

<a id="jalon-v1"></a>

## Jalon V1 · Livré, pilote en attente

**Dix tickets, puis on s’arrête pour décider.** Une élève arrive sur un accueil clair, dessine, retrouve son travail sur une autre machine et livre une fonte dont le crénage fonctionne. Trois à cinq personnes l’essaient ensuite.

| Ordre | Ticket                                                                                     | Taille | Ce que l’on peut montrer                                          |
| ----- | ------------------------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------- |
| 1     | [0.1 Mesurer les limites de sauvegarde](docs/atelier-neon-opus/00-fiabilite.md#ticket-0-1) | S      | À partir de quelle taille un projet n’est plus enregistré         |
| 2     | [0.6 Retirer les doublons de fontes](docs/atelier-neon-opus/00-fiabilite.md#ticket-0-6)    | M      | Une distribution plus légère et de la place pour la suite         |
| 3     | [0.2 Tout sauvegarder](docs/atelier-neon-opus/00-fiabilite.md#ticket-0-2)                  | M      | Un fichier unique, relu avant toute migration                     |
| 4     | [0.3 Passer à IndexedDB](docs/atelier-neon-opus/00-fiabilite.md#ticket-0-3)                | L      | Un projet complet et ses 20 jalons retrouvés après redémarrage    |
| 5     | [0.4 Protéger deux onglets ouverts](docs/atelier-neon-opus/00-fiabilite.md#ticket-0-4)     | L      | Aucune version remplacée sans avertissement                       |
| 6     | [0.5 Restaurer](docs/atelier-neon-opus/00-fiabilite.md#ticket-0-5)                         | M      | Deux projets retrouvés dans un profil vierge                      |
| 7     | [1.9 Clarifier l’accueil](docs/atelier-neon-opus/01-interface.md#ticket-1-9)               | S      | Découvrir, reprendre ou dessiner dès l’ouverture                  |
| 8     | [4.9 Créner sa propre fonte](docs/atelier-neon-opus/04-variable.md#ticket-4-9)             | M      | « AVAL » réglé et conservé dans le projet                         |
| 9     | [4.10 Livrer ce crénage](docs/atelier-neon-opus/04-variable.md#ticket-4-10)                | L      | L’écart mesuré dans le fichier exporté                            |
| 10    | [7.1 Observer trois à cinq élèves](docs/atelier-neon-opus/07-enseignement.md#ticket-7-1)   | S      | Des hésitations réelles, et une proposition d’ordre pour la suite |

**Arbitrage de sortie.** Le jalon est atteint quand les dix tickets sont « Validé » ou « Replié ». Relire alors les tickets restants avec les observations de 7.1. Pour chacun, choisir garder, réduire, fusionner ou abandonner. Retenir dix tickets au plus pour une V2 et les numéroter dans [SUIVI](docs/atelier-neon-opus/SUIVI.md). Les autres restent « Après » sans engagement. Si les participants manquent, 7.1 reste « À vérifier » et le responsable peut arbitrer sans observation, en l’écrivant dans le journal.

**Gel du périmètre.** Aucun nouveau ticket avant cet arbitrage. Une idée se note dans le journal. Un défaut qui fait perdre du travail se corrige tout de suite dans le ticket concerné. Le responsable peut lever le gel pour un ticket précis quand il le souhaite.

Les identifiants existants restent stables.

<a id="jalon-v2"></a>

## Jalon V2 · Du geste montré au mot dessiné

**Ordre confirmé par le responsable le 30 décembre.** L’élève regarde une main tracer le _n_, prévoit où la plume se repose, refait le geste, reçoit un conseil, puis compose « non » avec ses propres lettres. Les dix tickets suivent ce seul fil.

| Ordre | Ticket                                                                                     | Taille | Ce que l’on peut montrer                                 |
| ----- | ------------------------------------------------------------------------------------------ | ------ | -------------------------------------------------------- |
| 1     | [2.11 Garder ses essais](docs/atelier-neon-opus/02-dessin.md#ticket-2-11)                  | M      | Changer de plume et de vitesse sans rien perdre          |
| 2     | [7.9 Corriger ce qui trompe l’élève](docs/atelier-neon-opus/07-enseignement.md#ticket-7-9) | M      | Des réponses, des renvois et des textes justes           |
| 3     | [2.12 Une main qui trace n, o et é](docs/atelier-neon-opus/02-dessin.md#ticket-2-12)       | L      | La pointe suit l’encre, la main se lève entre les traits |
| 4     | [2.1 Conserver un essai exploitable](docs/atelier-neon-opus/02-dessin.md#ticket-2-1)       | M      | Rejouer son propre geste                                 |
| 5     | [2.2 Comparer deux trajectoires](docs/atelier-neon-opus/02-dessin.md#ticket-2-2)           | M      | Distinguer départ, direction et taille                   |
| 6     | [2.3 Donner un conseil précis](docs/atelier-neon-opus/02-dessin.md#ticket-2-3)             | M      | Une seule chose à corriger, puis un nouvel essai         |
| 7     | [2.13 Anticiper puis refaire](docs/atelier-neon-opus/02-dessin.md#ticket-2-13)             | M      | Tracer le n de mémoire et trouver la suite du m          |
| 8     | [2.4 Du squelette à l’encre](docs/atelier-neon-opus/02-dessin.md#ticket-2-4)               | M      | Voir ce qui vient du chemin et ce qui vient du bec       |
| 9     | [2.5 Créer n et o depuis l’essai](docs/atelier-neon-opus/02-dessin.md#ticket-2-5)          | L      | « non » composé avec son propre geste                    |
| 10    | [7.10 Vérifier que la main aide](docs/atelier-neon-opus/07-enseignement.md#ticket-7-10)    | S      | Des observations pour décider de la V3                   |

**Quand tenir le pilote 7.1.** Juste après les deux premiers tickets. Ils corrigent des défauts qui fausseraient les observations. Le modèle peut continuer avec 2.12 pendant l’organisation des séances. Si les élèves butent ailleurs que sur le geste, revoir l’ordre des tickets restants.

**Ce qui attend.** Le poste de travail, les fontes à plusieurs axes, les commandes de fin de cours et le livre personnel restent « Après ». Les [26 expériences par salle](docs/atelier-neon-opus/PROPOSITIONS-SALLES.md) forment une réserve d’idées. [3.9](docs/atelier-neon-opus/03-regard.md#ticket-3-9) en essaiera quatre avant de décider pour les autres.

**Règle de sortie.** Même arbitrage que pour la V1, avec dix tickets au plus pour la V3. Aucun nouveau ticket d’ici là.

> **Message à coller dans le modèle choisi**
>
> Lis AGENTS.md, ROADMAP-NEON-OPUS.md et les fiches PILOTAGE, SUIVI et RECETTE liées en tête. Lance docs/atelier-neon-opus/verifier.mjs, puis réalise uniquement 2.12a, la plume seule verrouillée sur l’encre. Mesure l’écart entre la pointe et le trajet, et montre trois moments du n avant de dessiner les doigts. Corrige, vérifie dans Chrome sans fenêtre et consigne les preuves dans SUIVI. Préserve les travaux en cours. Termine par les limites et la prochaine action. Aucun commit, push, déploiement ou changement de modèle.

## Ce que l’élève doit pouvoir faire

Camille veut dessiner les lettres du titre **« non »** pour une couverture. Elle regarde le geste du _n_, essaie, repère où l’épaule tourne trop tôt, recommence et transforme le dessin en contour. Elle construit le _o_, compare deux espacements du mot, vérifie le gris en petit et en grand, puis essaie plusieurs graisses. Elle place son titre sur une couverture et présente son premier essai à côté du dernier.

Ce scénario teste toute la chaîne avec deux glyphes. Pour la lecture intérieure, Camille choisit une famille disponible et identifiée. Quand son alphabet s’étend, elle peut remplacer cette famille après contrôle des caractères. Le second scénario, plus exigeant, consiste à composer **« Une année à l’atelier »** avec capitales, accents, espace et apostrophe typographique. Une couverture incomplète doit rester explicite partout.

## Parcours de construction

| Ordre conseillé | Ouvrir la fiche                                                        | Première démonstration utile                                          | Condition de sortie                                                                               |
| --------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 0 · V1 surtout  | [Fiabilité](docs/atelier-neon-opus/00-fiabilite.md)                    | Récupérer son travail sur un autre ordinateur                         | Sauvegarde relue, migration réversible, conflits et coupures testés                               |
| 1 · Après V1    | [Poste de travail](docs/atelier-neon-opus/01-interface.md)             | Dessiner sans perdre les réglages ni le bas de la planche             | Accueil, cadrage, comparaison, historique et écoute vérifiés                                      |
| 2 · P1          | [Du geste au dessin](docs/atelier-neon-opus/02-dessin.md)              | Rejouer son geste, corriger une épaule, éditer le contour             | Mot personnel, répertoire vérifié, stylet et calque photo                                         |
| 3 · P1          | [Éducation du regard](docs/atelier-neon-opus/03-regard.md)             | Trouver un défaut, le corriger, expliquer son choix                   | Six familles d’exercices avec corrigés et nouvelle tentative                                      |
| 4 · P1          | [Éditeur et variables](docs/atelier-neon-opus/04-variable.md)          | Voir les points se déplacer entre Regular et Bold                     | Axes, crénage et substitutions vérifiés dans les fichiers                                         |
| 5 · P1          | [Projets de fin de cours](docs/atelier-neon-opus/05-projets.md)        | Recevoir une commande et remettre une planche argumentée              | Cinq commandes utilisables, dossier relu et réimporté                                             |
| 6 · P2          | [Livre personnel](docs/atelier-neon-opus/06-livre.md)                  | Feuilleter ses pages avec sa propre couverture                        | Version 2D et 3D cohérentes, décors personnels et visuels exportés                                |
| 7 · 7.1 en V1   | [Enseignement et diffusion](docs/atelier-neon-opus/07-enseignement.md) | Préparer une séance d’une heure et observer les premières hésitations | Guide, révisions, séance partagée et rendus de classe vérifiés, décisions de diffusion consignées |

Le jalon en cours prime sur les lots. La [V2](#jalon-v2) prend huit tickets du lot 2, puis 7.9 et 7.10. Pour la suite, P1 développe le cours et la création, P2 finalise la présentation, et l’arbitrage confirme ou change ces rangs. **Les dépendances de chaque ticket déterminent son ordre technique.** Une fois le gel levé pour un lot, réaliser les tickets dont les prérequis sont satisfaits. Distinguer une première démonstration de la validation complète.

### Choisir une livraison selon le besoin

Les deux premières séquences sont livrées avec la V1. « Former son premier mot » correspond à la V2. Les autres servent à préparer l’arbitrage, ou à travailler sur un besoin précis quand le responsable lève le gel. Ignorer les étapes déjà validées.

| Objectif                                    | Ordre des tickets           | Quand s’arrêter pour montrer le résultat                                                   |
| ------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------ |
| Protéger les projets                        | 0.1 → 0.6 → 0.2 à 0.5       | Restaurer deux projets dans un profil vierge, puis simuler un échec sans perte             |
| Exporter le crénage                         | 0.1 à 0.5 → 4.9 → 4.10      | Mesurer AV dans le fichier, comparer au témoin et désactiver le crénage                    |
| Préparer un cours                           | 0.1 → 7.2 → 7.3             | Ouvrir un lien de séance dans un second profil                                             |
| Revoir l’interface                          | 1.1 → 1.2 → 1.3 → 1.4 → 1.5 | Montrer la double page en entier sur le Dell et sortir du plein écran au clavier           |
| Former son premier mot                      | 2.11 → 2.1 à 2.5            | Lire « non » depuis les contours personnels sur un projet de démonstration                 |
| Garantir une version de cours transportable | 0.1 à 0.8                   | Rouvrir une salle jamais visitée hors réseau et restaurer un atelier sur une autre machine |

**Ordre recommandé pour l’ensemble.** 2.11 et 7.9, séances du pilote 7.1, puis la fin de la V2. Arbitrer ensuite une V3 de dix tickets au plus avec les observations. Sans élève ou matériel disponible, conserver les essais humains en attente et avancer sur les tickets indépendants du jalon.

**Critères de sortie.** Les contrôles 1.8, 2.8 et 4.8 couvrent le parcours initial. Refaire leurs tests pertinents après les extensions de leurs lots. 6.8 valide la chaîne du livre. Pour clore la roadmap, vérifier également les extensions, la restauration et la séance de classe dans SUIVI. Un résultat livré sur une seule plateforme précise la plateforme restante.

### Points de décision

| Moment | Choix de départ proposé                                                                  | Pourquoi le revoir                                                                                            |
| ------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 0.1    | Comparer taille UTF-8 du fichier, longueur du texte et quota réel                        | Le JSON exporté est indenté. Mesurer aussi le fichier téléchargé et sa réouverture.                           |
| 0.3    | Garder une lecture synchrone en mémoire et une écriture asynchrone en file               | 44 modules lisent le store sans attendre. Le contrat de la fiche évite de les réécrire.                       |
| 0.7    | Tester séparément la clé USB avec serveur local et la réouverture du site hors connexion | Le second usage dépend des capacités de l’hébergement.                                                        |
| 7.1    | Préparer les observations avant de figer les priorités                                   | Toute perte de travail prime. Les difficultés répétées guident le prochain exercice.                          |
| 1.1    | Mesurer le poids réel de la distribution avant d’ajouter des composants                  | Le budget porte aussi sur les modules différés. Documenter toute évolution du plafond et son coût hors ligne. |
| 1.3    | Mode atelier intégré avec accès facultatif au plein écran du navigateur                  | Intégration dans une page embarquée ou refus de permission. L’atelier doit fonctionner dans les deux cas.     |
| 2.3    | Retour descriptif, sans note sur 100                                                     | Un modèle de geste admet des variantes. Étalonner les conseils avec des essais humains avant de généraliser.  |
| 2.12   | Main illustrée articulée, plume seule en repli                                           | Un film demande un calligraphe et un plafond de poids distinct. 7.10 décide de l’extension.                   |
| 2.5    | Conversion éditable limitée d’abord aux formes vérifiées                                 | Une enveloppe d’encre peut se croiser. Garder l’original, la prévisualisation et une sortie explicite.        |
| 4.2    | Effect UI cantonné par défaut, généralisé seulement si trois seuils sont tenus           | Deux architectures concurrentes compliquent la reprise entre modèles.                                         |
| 4.5    | Prototype de largeur sur une copie de projet                                             | Le stockage actuel contient deux masters. Une extension impose une migration et une stratégie de retour.      |
| 4.7    | Valider une sortie multi-axes indépendante du moteur d’aperçu                            | En cas d’échec, appliquer le repli `.designspace`, UFO et `fontmake`, et conserver l’export mono-axe.         |
| 6.2    | Un seul jeu de pages pour texte accessible et texture                                    | Si le moteur ne reproduit pas une composition, indiquer l’écart et préserver la lecture HTML.                 |

## Carte du dépôt à utiliser avant toute modification

| Déjà présent à la révision de référence                                                                                            | À prolonger                                           | À préserver                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| [26 salles](src/rooms/registry.ts), [énoncés](src/data/learning.ts), FR/EN, préférences de lecture                                 | Ateliers et renvois dans les salles existantes        | Liens directs, clavier, lecture libre et famille active                       |
| [Ajustement](src/components/useFirstScreenFit.ts), [choix partagés](src/components/SelectionGroup.tsx), mode Projection            | Planche, panneaux et interactions communs             | Cas ultrawide déjà corrigés et retour à la vue normale                        |
| [Ductus](src/rooms/DuctusRoomPractice.tsx) animé, 119 signes, trois outils, décalque et essai libre                                | Comparer un essai, transférer vers le dessin          | Lecture ralentie, pas à pas, boucle, mouvement réduit                         |
| [Guide de création](src/data/creation-guide.ts), [ordre des glyphes](src/data/td-ordre.ts), [fabrique](src/lib/glyph-factory.ts)   | Relier la leçon à un glyphe réel et à une épreuve     | Étapes et observations, provenance des dessins                                |
| [Projets](src/lib/project-workspace.ts), annulation, 20 jalons, [dossier](src/lib/production-dossier.ts)                           | Comparer des versions, assembler les preuves du cours | Anciennes sauvegardes, fichiers de référence locaux et séparation des projets |
| [TTF variable](src/lib/variable-ttf.ts) sur `wght` 400–700, OTF statique et UFO                                                    | Contrôler les interpolations et créer d’autres axes   | Résultats mono-axe, signalement des glyphes figés et limites d’export         |
| [Spécimen Google](src/specimen-google/GoogleSpecimen.tsx) et [pilote Effect UI](src/specimen-google/picker.ts)                     | Réutiliser une frontière React / Effect UI éprouvée   | Chargement volontaire, fonctionnement hors réseau du cours                    |
| [Livre OGL](src/lib/book-scene.ts), [huit extraits](src/lib/book-pages.ts), [ateliers éditoriaux](src/rooms/EditorialWorkshop.tsx) | Appliquer les vraies décisions de l’élève au livre    | Livre du cours indépendant, solution HTML et schéma utilisables sans GPU      |

## Règles de réalisation

1. **Une notion, un geste, un résultat visible, une justification.** Introduire le vocabulaire dans son contexte. Donner un contre-exemple et un moyen d’essayer à nouveau. Réserver les diagnostics de moteur à un volet technique facultatif.
2. **Laisser le cours ouvert.** Lire une leçon, examiner un exemple ou lancer une démonstration ne doit pas créer de projet. Prévoir le cas où l’espace de travail est plein. Écrire dans le projet choisi lors d’une action volontaire.
3. **Séparer les preuves.** Une salle déclarée terminée, une observation rédigée, un dessin existant et un fichier effectivement relu sont quatre faits distincts. Aucune coche ne vaut validation technique.
4. **Nommer ce qui est rendu.** Distinguer face étudiée, substitut, essai manuscrit, contour, fichier compilé et simulation. Afficher la provenance dès qu’elle influence une conclusion.
5. **Garder les choix réversibles.** Prévisualiser les changements destructifs, prévoir annulation, restauration et export préalable. Éviter les écritures au survol et les changements silencieux de projet.
6. **Conserver l’identité de l’atelier.** Suivre [DESIGN.md](DESIGN.md) et [PRODUCT.md](PRODUCT.md). Les caractères enseignés prennent la place principale. Les commandes gardent leur police d’interface. Préférer l’explication à la multiplication des indicateurs.
7. **Travailler localement.** Suivre [AGENTS.md](AGENTS.md) et [la décision de livraison statique](docs/adr/001-web-statique-canonique.md). Toute dépendance de réseau doit être explicite, facultative et documentée.

8. **Savoir s’arrêter.** Chaque ticket L contient un repli avec son déclencheur. L’appliquer selon [la règle d’arrêt](docs/atelier-neon-opus/PILOTAGE.md#regle-arret) et afficher la limite à l’élève.

## Quand considérer l’ensemble terminé

Ces critères décrivent la cible complète. L’arbitrage peut les réduire avec les tickets abandonnés.

- Une coupure, un quota refusé et deux onglets concurrents ont été testés. Un projet restauré dans un profil neuf retrouve ses dessins, ses jalons et ses observations.
- Un novice réalise le scénario « non » et sait expliquer une correction de dessin et une correction d’espacement.
- Une seconde personne ouvre le dossier exporté dans un profil vierge, identifie les limites, compare deux états et retrouve une épreuve lisible.
- Les tests de données, la compilation, les contrôles d’interface et les essais sur machines indiqués dans [RECETTE](docs/atelier-neon-opus/RECETTE.md) disposent chacun d’une trace. Les validations humaines restent distinctes des mesures automatisées.
- Le guide, le journal et les commandes décrivent la version réellement livrée. Les éventuelles limites sont visibles à l’endroit où elles ont un effet. La publication sur un site relève d’une demande séparée.
