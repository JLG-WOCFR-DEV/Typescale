# Terminer Atelier typographie — roadmap Astra / Sol / Grok

Établie le 19 septembre 2026, à partir du code actuel, d’une visite de l’app et de recherches documentaires. **Exécution démarrée : voir le [journal de livraison](docs/roadmap-2026-09-19/EXECUTION.md) pour les réalisations, validations et limites. Les critères ci-dessous restent le contrat de fin.**

**Relais demandé vers Grok : lire [HANDOFF-GROK.md](docs/handoffs/HANDOFF-GROK.md) pour l’état actuel et les tickets exécutables ; [prompt prêt à coller](docs/handoffs/HANDOFF-GROK-PROMPT.md). Les critères T00–T11 ci-dessous restent inchangés.**

Ce document devient le plan de reprise pour la demande du 19 septembre. Les anciens plans R, L et G restent un historique : ne pas les additionner à ce backlog. Les corrections G1–G9, les contrats pédagogiques, l’import local et les salles Shaping/Interface existent déjà.

## 1. Direction et définition de fini

Conserver le caractère d’atelier de l’app : une notion, une manipulation, une explication et une preuve produite par l’étudiant. Approfondir les salles actuelles avant d’allonger la navigation. L’histoire devient un atlas transversal accessible depuis les faces ; les guides deviennent des parcours reliant les salles existantes.

Trois résultats attendus :

1. **Observer et choisir** : comprendre un dessin, comparer des familles réellement différentes et justifier un choix typographique pour un usage.
2. **Composer et lire** : construire une page ou une interface lisible, argumenter une hiérarchie et en vérifier l’accessibilité.
3. **Fabriquer et vérifier** : aller du dessin à une petite fonte exploitable, comprendre ses limites et savoir contrôler son fichier.

La version de référence est terminée quand les lots T00–T11 sont acceptés, que le parcours de création a été effectué par des novices et que les validations de lecture, d’import/export et d’installation sont consignées. Le multiscript avancé et les variables multi-axes restent une extension T12, sans bloquer cette livraison.

## 2. Ce qui existe réellement

| Sujet               | État constaté                                                                  | Travail utile restant                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Structure           | 22 salles dans `src/rooms/registry.ts`, contrats FR/EN, progression par projet | Corriger les documents parlant encore de 20 salles ; relier les activités en parcours                                          |
| Anatomie            | 17 notions, exemples, variations, contre-exemples, annotations vérifiées, zoom | Diversifier les familles ; le comparateur de référence se limite à EB Garamond, Libre Baskerville et Source Serif 4            |
| Histoire            | Écriture, classification, notices et anecdotes par face                        | Dossiers de familles sourcés, chronologie, histoire des usages et différences entre revivals                                   |
| Pairing             | Deux rôles, permutation, hauteur d’x, pièges, imports de référence             | Remplacer le choix par défaut serif → « Helvetica » / sans → « Garamond » par des propositions contextualisées                 |
| Identité des fontes | Nom historique et famille rendue distingués par un bandeau                     | Montrer les vrais noms directement dans les choix ; Gill et Frutiger utilisent le même Source Sans 3 par défaut                |
| Technique           | Contours, tables, raster, variable, Unicode/NFC/NFD et traces HarfBuzz         | Relier encodage, mapping, shaping et rendu ; inspecter des preuves reproductibles plutôt que multiplier les définitions        |
| Création            | Figma → JSON → UFO/Fontra → TTF, Regular/Bold, projets et jalons               | Transformer le MVP de quelques glyphes en guide progressif puis en chaîne de production contrôlée                              |
| Accessibilité       | Tokens en `rem`, contrôles structurés, aide clavier, interfaces mobiles        | Les tokens de métadonnées restent à 11–13 px ; descriptions de vignettes à 12 px ; audit réel zoom/lecteurs d’écran à terminer |
| Webfont             | Laboratoire `font-display`, budget de bundle, chargement différé               | Distinguer les recettes simulées des mesures réelles ; enrichir les épreuves, sans refaire le laboratoire                      |

Preuves locales : [audit limité et captures](docs/roadmap-2026-09-19/AUDIT.md). Sources externes et limites de recherche : [bibliographie commentée](docs/roadmap-2026-09-19/SOURCES.md).

Le working tree contient déjà des changements de `SpecimenRoom` et de `FitHeadline` ; ils ne font pas partie de cette roadmap et doivent être préservés.

## 3. Répartition des modèles

Cette répartition est une organisation proposée du travail, pas un benchmark des modèles.

| Responsable                  | Travail à lui confier                                                                                                                                   | Livrable avant passage au suivant                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Astra**                    | Architecture pédagogique, recherche et contradictions entre sources, identité historique, anatomie, protocole de hinting, contrats de données sensibles | Spécification courte, sources vérifiées, 2–3 exemples de référence, cas limites et critères observables |
| **Sol**                      | Composants, accessibilité, état projet, imports, inspecteurs, interactions, tests et intégration                                                        | Tranche fonctionnelle, preuve navigateur, tests pertinents et bilan des limites                         |
| **Grok, optionnel**          | Saisie de fiches déjà validées, raccordement FR/EN, migrations mécaniques de classes, fixtures, documentation et vérification de liens                  | Diff borné conforme au contrat ; revue par Sol, ou par Astra si le sens pédagogique change              |
| **Enseignant / utilisateur** | Choix éditoriaux finaux, qualité des dessins, tests de lecture et pilote                                                                                | Retours sur des exercices effectués et des spécimens réels                                              |

Ne pas confier à Grok en autonomie la rédaction de faits historiques non sourcés, les coordonnées d’annotations anatomiques, les conclusions de lisibilité, l’interprétation d’une licence ou un nouveau moteur de shaping. Il peut préparer le matériau ; la décision doit être relue.

Les tailles **S / M / L** décrivent le découpage : S = une petite tranche, M = 2–3 tranches, L = 4 ou plus. Ce ne sont ni des durées promises ni des estimations de tokens. Toute tranche doit laisser l’app utilisable.

## 4. Ordre d’exécution

| Lot     | Priorité / taille | Résultat                                         | Pilotage → réalisation                           | Dépend de |
| ------- | ----------------- | ------------------------------------------------ | ------------------------------------------------ | --------- |
| **T00** | P0 / S            | Références, inventaire et contrats communs       | Astra → Sol                                      | —         |
| **T01** | P0 / M            | Lecture confortable partout                      | Astra cadre → Sol ; Grok pour migrations bornées | T00       |
| **T02** | P0 / M            | Catalogue de fontes sans ambiguïté               | Astra → Sol                                      | T00       |
| **T03** | P1 / M            | Pairing par usage, avec conseils explicables     | Astra → Sol                                      | T01, T02  |
| **T04** | P1 / M            | Anatomie comparée entre genres                   | Astra → Sol ; Grok pour fiches validées          | T01, T02  |
| **T05** | P1 / L            | Atlas historique des familles                    | Astra → Sol ; Grok pour intégration              | T00, T02  |
| **T06** | P1 / M            | Composition, microtypographie et lecture         | Astra → Sol                                      | T01, T03  |
| **T07** | P1 / M            | Encodage, tables et OpenType reliés              | Astra → Sol                                      | T00, T02  |
| **T08** | P1 / M            | Hinting et rendu avec preuves                    | Astra → Sol                                      | T07       |
| **T09** | P1 / L            | Guide de création suivi de bout en bout          | Astra → Sol                                      | T04, T07  |
| **T10** | P1 / L            | Petite fonte éditoriale et dossier de production | Astra → Sol                                      | T08, T09  |
| **T11** | P0 de sortie / M  | Pilote, accessibilité et livraison               | Sol + validation humaine                         | T01–T10   |
| **T12** | P2 / L            | Multiscript et variable avancés                  | Astra + spécialiste → Sol                        | T11       |

**Première livraison utile : T00 → T01/T02 → T03/T04.** Elle améliore immédiatement la lecture, les exemples et le choix de fontes.

**Deuxième livraison : T05/T06/T07/T08.** Elle approfondit l’histoire, la composition et le fonctionnement des fontes.

**Troisième livraison : T09/T10 → T11.** Elle termine le parcours de création et valide l’app avec des apprenants.

La préparation éditoriale de T05 et T07 peut avancer pendant T01–T04. Les modifications simultanées du registre, des catalogues i18n ou du modèle de projet doivent avoir un seul intégrateur. L’exécution a ensuite été autorisée. Le journal de livraison distingue les tranches réalisées des critères encore ouverts.

## 5. Lots prêts à reprendre

### T00 — Un seul backlog et des sources vérifiables

**Astra** fixe un modèle léger de fiche : notion, affirmation, type d’énoncé (`fait`, `convention`, `conseil`, `observation du fichier`, `simulation`), source, édition/version, date de consultation, langue et statut de relecture. Le domaine des fontes reçoit un contrat séparant famille enseignée, coupe précise, fichier rendu et substitut.

**Sol** prépare les types et un affichage commun « Sources et limites », en réutilisant les contrats d’apprentissage. **Grok** peut rattacher les références existantes aux identifiants décidés.

Acceptation : trois fiches pilotes — Garamond, contrepoinçon, `cmap` — parcourent toute la chaîne ; aucun numéro de page inventé ; un lecteur retrouve l’origine d’une affirmation. Mettre à jour README/roadmaps sur les 22 salles. Ne pas annoncer terminées les validations humaines héritées.

### T01 — Accessibilité de lecture avant enrichissement

Point de départ : `src/index.css`, `AtelierShell`, `SubstituteBanner`, `AnatomyPanels` et les composants de cadres de salles.

- Viser **16 px minimum pour les explications et contrôles courants**, 18 px pour la lecture longue et 14 px pour les métadonnées secondaires. Valeurs exprimées en `rem`, sans verrouiller la taille de base du navigateur. Ce sont des choix produit, pas des minimums imposés par WCAG.
- Retirer le 11–12 px des consignes, définitions, références indispensables et messages de sauvegarde. Éviter les paragraphes en capitales espacées et les textes secondaires trop pâles.
- Prévoir un mode de lecture confortable et un mode projection après correction du défaut. Le réglage de l’interface ne doit pas changer à l’insu de l’étudiant le corps d’un spécimen mesuré.
- Conserver les petits corps nécessaires dans Raster/Optique/Cascade, avec légende lisible, vue agrandie et accès textuel à l’explication. Étiqueter l’échelle de la vue agrandie.
- Simplifier les défilements imbriqués d’Anatomie ; vérifier qu’une définition, ses exemples et les commandes de zoom restent atteignables.

Acceptation : les 22 salles restent utilisables en FR/EN à 200 % de texte ; reflow à 320 CSS px et contrôle à 400 % de zoom sur écran adapté ; aucun contenu explicatif perdu. Tester les espacements utilisateur de WCAG 1.4.12 : interligne 1,5, après-paragraphe 2 em, lettres 0,12 em et mots 0,16 em. Viser 4,5:1 pour le texte courant, contrôler les exceptions de grand texte et les éléments graphiques pertinents. Cibles de 24 × 24 CSS px au minimum sous les conditions de WCAG 2.5.8 ; préférer 44 px pour les commandes principales. Vérifier clavier, focus visible/non masqué et lecteurs d’écran sur les parcours centraux. [Références W3C](docs/roadmap-2026-09-19/SOURCES.md#accessibilite).

Découpage : tokens et navigation → textes des salles → reflow/zoom → QA assistive. Une modification globale de token seule n’est pas une preuve de réussite.

### T02 — Un catalogue qui dit quelle fonte on regarde

Étendre `library.ts`, `font-files.ts`, le chargement des références et leur dialogue existant ; ne pas refaire l’import local.

- Afficher d’abord la famille réellement rendue dans le pairing : « Inter », puis « substitut utilisé pour l’étude d’Helvetica » si pertinent.
- Séparer l’identité historique, la famille numérique, la coupe, sa version, ses axes, sa couverture, la provenance du fichier et les renseignements de licence.
- Dédupliquer les propositions qui chargent le même fichier. Permettre volontairement une combinaison dans une même famille pour étudier les rôles et les graisses.
- Décrire les capacités vérifiées : italique réelle, petites capitales, chiffres tabulaires, langues, axes. Une étiquette de catalogue ne vaut pas preuve de présence dans le fichier importé.
- Préserver la migration des projets et l’ancien identifiant des faces ; charger les ressources lourdes à la demande.

Acceptation : Gill/Frutiger ne sont plus présentés comme deux dessins distincts quand ils partagent Source Sans 3 ; le remplacement local met à jour le nom et les capacités ; une erreur conserve la référence précédente. Les annotations attachées à un fichier ne s’appliquent pas automatiquement à un autre.

### T03 — Un meilleur font pairing, par besoin

Remplacer les raccourcis de `defaultPartnerId` et les conseils absolus de `appariement.ts` par des recettes éditoriales. Le nombre de fontes n’est pas un objectif : commencer par **huit propositions utilisant les familles déjà présentes**.

| Proposition à éprouver         | Situation de départ              | Ce qu’on apprend à comparer                                      |
| ------------------------------ | -------------------------------- | ---------------------------------------------------------------- |
| Source Sans 3 + Source Serif 4 | Article et publication numérique | Rôles UI/lecture, continuité et changement de voix               |
| Libre Franklin + EB Garamond   | Revue ou essai                   | Densité des titres, texture du texte, proportions                |
| Fraunces + Inter               | Page culturelle ou lancement     | Titre expressif, texte fonctionnel, taille optique               |
| Bodoni Moda + Source Sans 3    | Affiche et programme             | Contraste fort, fragilité des détails, longueur des textes       |
| Inter + Libre Baskerville      | Rapport ou dossier               | Hiérarchie, tableaux, notes et italiques                         |
| Jost + Source Serif 4          | Identité et texte éditorial      | Géométrie, rythme et étendue des styles                          |
| Roboto Slab + Source Sans 3    | Fiche technique                  | Solidité des titres, nombres et légendes                         |
| Inter + Courier Prime          | Guide technique                  | Prose, code et alignement ; intérêt et limites de la chasse fixe |

Ces associations sont des **candidates à valider dans l’app**, pas des couples universellement « bons ». Ajouter aussi deux démonstrations dans une seule famille et un cas où deux serif proches fonctionnent grâce aux rôles, corps et graisses.

Chaque recette contient : usage, public, support, tailles, rôles, familles exactes, explication du contraste, limites, alternative et exemple réel. Permettre une comparaison A/B à texte et largeur constants, puis ajustement de hauteur d’x, graisse et interligne. Proposer des briefs « lire longtemps », « parcourir un tableau », « afficher un titre ».

Acceptation : huit recettes validées visuellement, avec accents, chiffres, gras et italiques ; aucun score pseudo-scientifique ; explication de la recommandation ; remplacement des règles « deux garaldes se marchent dessus » et « Didot ne peut pas servir en labeur » par des observations conditionnées au dessin, à la coupe, au corps et au rendu. Export d’une fiche de choix et des réglages CSS associés, sans inclure automatiquement les fichiers locaux.

### T04 — Anatomie comparative entre genres

Étendre le corpus et les annotations existants. Premier lot de comparaison : EB Garamond, Libre Baskerville, Bodoni Moda, Roboto Slab, Libre Franklin, Inter, Jost, Source Sans 3, Courier Prime et Fraunces. Charger seulement les exemples demandés.

- Pour un même caractère, comparer empattement raccordé/filiforme/massif/absent, contraste et axe, ouverture, terminale et proportions.
- Montrer `a` et `g` à un/deux étages quand le fichier le permet ; `R`, `Q`, `e`, `s`, `1/I/l` et `0/O` servent de points de comparaison, avec variantes effectivement vérifiées.
- Enrichir progressivement : liaison du `g`, éperon, apex/vertex, dépassement optique, raccords, pièges à encre. Les rattacher à des dessins où ils sont observables.
- Relier romain/italique, texte/titrage et tailles optiques ; ne pas réduire l’anatomie à la présence de serifs.
- Prévoir un exercice « observer → nommer → expliquer une différence », avec correction consultable sans dépendre uniquement de la couleur ou d’un survol.

Acceptation : les 17 notions existantes restent accessibles ; les dix familles entrent dans le comparateur ; au moins douze études comparatives commentées couvrent cinq genres. Chaque repère possède une clé fichier/coupe/glyphe/notion et une validation visuelle. En absence de validation, conserver le contour sans inventer une annotation. La comparaison garde une échelle explicitée : corps identique, hauteur d’x égale ou ajustement au cadre.

### T05 — Atlas historique : des familles, des usages et des versions

Créer un atlas accessible depuis Spécimen, Écriture, Classification et les sélecteurs, sans ajouter une longue liste de salles.

**Pilote éditorial : Garamond, Helvetica et Futura**, trois dossiers permettant de tester le gabarit. Étendre ensuite aux treize références du cours, en traitant « Égyptienne » comme un genre, puis ajouter **Bodoni et Univers** comme dossiers distincts. Ne pas présenter Bodoni Moda comme une version de Didot.

Structure d’une fiche : contexte et problème initial, personnes et rôles, dates sourcées, procédés de production, caractères à observer, usages documentés, reprises numériques, différences entre coupes, idées reçues et bibliographie. La frise distingue création, diffusion, adaptation et numérisation.

Ajouter une sélection contemporaine documentée pour élargir les auteurs, les usages et les traditions montrés : pistes à instruire autour de Zuzana Licko, Carol Twombly, Susan Kare et de projets multiscripts. Ne pas inventer de fiche à partir d’une simple date trouvée dans un catalogue.

Acceptation : pilote de trois fiches relu avant extension ; chaque attribution/date importante est rattachée à une source ; les dossiers distinguent modèle historique et fichier disponible. Pour Garamond, expliquer la pluralité des filiations et des revivals plutôt que raconter une origine unique. Une fiche reste utilisable sans police commerciale, avec le substitut identifié et des références visuelles autorisées. [Recherche historique](docs/roadmap-2026-09-19/SOURCES.md#histoire).

### T06 — Les sujets de composition encore trop peu exercés

Enrichir Composition, Échelle, Espace, Épreuve et Interface avec des exercices courts, inspirés des sujets repérés chez Hochuli, Lupton et Middendorp. Il s’agit de propositions pédagogiques issues de la recherche, pas de reproductions des ouvrages.

1. **Microtypographie française et anglaise** : guillemets, espaces et insécables, apostrophes, tirets, capitales accentuées, conventions éditoriales variables. Expliquer le style choisi plutôt qu’imposer une règle prétendument universelle.
2. **Chiffres et caractères spéciaux** : chiffres alignés/elzéviriens, tabulaires/proportionnels, fractions, petites capitales réelles et synthétiques, signes monétaires.
3. **Paragraphe** : justification, césure, drapeau, rivières, veuves/orphelines, intermot et gris typographique. Distinguer comportement du navigateur et composition éditoriale d’impression.
4. **Page** : mesure, marges, colonnes, grille de ligne de base, légendes, notes et hiérarchie ; comparaison d’un même contenu dans deux systèmes.
5. **Lecture** : effets du corps, de la hauteur d’x, de la graisse, du contraste et de la distance ; pas de classement universel serif/sans ni de promesse de « police dyslexie ».

Acceptation : cinq exercices avec un avant/après, une variable explicitement manipulée et une preuve à exporter. Les fonctionnalités OpenType indisponibles sont signalées. Les recommandations distinguent usages d’atelier, conventions de composition et résultats de recherche.

### T07 — Encodage, formats et normes : suivre un texte jusqu’aux glyphes

Relier Fichier et Shaping, déjà présents, par un même exemple inspectable.

- Caractère abstrait, point de code, UTF-8/UTF-16, graphème, glyphe et identifiant de glyphe ; `é` versus `e + accent`, `ffi` et ligature.
- Rôle de `cmap`, puis sélection/substitution/positionnement avec GSUB, GPOS et GDEF. Un nom de glyphe et un index interne ne sont pas des points de code.
- Différencier fonte, conteneur et contours : sfnt, TrueType `glyf`, CFF/CFF2, WOFF/WOFF2 ; ne pas déduire toutes les capacités d’une extension.
- Montrer les tables utiles : `head`, `maxp`, `hmtx`, `hhea`, `OS/2`, `name`, `cmap`, tables de layout et de variations. Distinguer table présente, feature annoncée et effet constaté.
- Couverture des caractères versus prise en charge effective d’une langue, fontes de repli, glyphes absents et séquences normalisées.
- Une courte perspective historique ASCII/encodages 8 bits/Unicode, toujours au service d’un problème visible.

Acceptation : cinq cas reproductibles — accent composé/décomposé, ligature, crénage, glyphe absent, nommage/styles — relient texte, tables et rendu. Les fixtures gardent version du moteur et empreinte de la fonte. Conserver les traces HarfBuzz existantes ; ne promettre de shaping arbitraire que si un vrai moteur est ajouté. La version Unicode enseignée et celle des API navigateur sont distinguées. [Normes et moteurs](docs/roadmap-2026-09-19/SOURCES.md#technique).

### T08 — Hinting et rasterisation sans fausse démonstration

Le rendu Canvas actuel est utile pour observer les pixels, mais un seuillage du bitmap n’équivaut pas à désactiver le hinting d’une fonte.

**Astra** spécifie un corpus reproductible avant l’interface : même fonte libre, même glyphe, même corps en ppem, même moteur/version et mêmes options. Générer hors ligne des résultats FreeType avec instructions, sans instructions et avec auto-hinting lorsque ces modes s’appliquent au fichier choisi. Conserver commandes, empreintes et bitmaps dans les fixtures.

**Sol** intègre leur comparaison : taille réelle et loupe ; plusieurs ppem ; alignement des fûts, overshoot et modifications de largeur. Expliquer anti-crénelage, grid-fitting, instructions TrueType, hints CFF, auto-hinting, densité de pixels et taille optique. Le rendu courant du navigateur reste une observation de sa plateforme, avec contexte indiqué.

Acceptation : un jeu de preuves régénérable, au moins deux fontes et trois corps ; les modes effectivement comparés sont identifiés ; aucun faux commutateur CSS « hinting on/off ». Les résultats d’un moteur ne sont pas présentés comme identiques sous macOS et Windows. Une explication lisible accompagne les détails de petite taille. [Documentation FreeType](https://freetype.org/freetype2/docs/hinting/text-rendering-general.html).

### T09 — Guide « créer sa première fonte »

Conserver Figma comme entrée possible et Fontra comme outil spécialisé déjà prévu. Le guide explique quand quitter le dessin vectoriel généraliste pour travailler métriques, composants, ancres et styles dans un éditeur de fontes.

Parcours guidé en huit étapes : brief d’usage → jeu de caractères → système de proportions → glyphes de contrôle → espacement → dessin des autres glyphes → épreuves et corrections → export et installation.

Deux niveaux :

- **Découverte** : MVP existant de quelques glyphes et deux masters ; objectif de séance courte à chronométrer pendant le pilote.
- **Projet éditorial** : répertoire FR explicitement défini, chiffres, ponctuation, accents, styles et épreuves de texte ; plusieurs séances, pas de promesse de fonte professionnelle en trois heures.

Chaque étape présente une explication, une action dans l’outil, un résultat attendu, un défaut fréquent, un checkpoint et un livrable. Ajouter des explications sur contreformes, corrections optiques, points extrêmes, sens des contours, chevauchements, compatibilité des masters et ordre espacement/crénage. Réutiliser les projets et jalons existants.

Acceptation : un projet exemple complet passe du fichier source au TTF et revient en Épreuve ; les étapes sont reprenables après rechargement ; chaque téléchargement est accompagné de son rôle et de l’étape suivante. Une personne novice effectue le pilote sans consigne orale indispensable. Le tutoriel est contrôlé sur une version nommée de Fontra.

### T10 — De la fonte d’exercice au dossier de production

Découper en quatre tranches indépendamment vérifiables :

1. **Répertoire et construction** : reprendre `charset-fr.ts`, définir les omissions et ajouts nécessaires ; composants accentués, ancres, espacements et paires/classes de crénage.
2. **Comportements** : petit jeu de features utiles (`kern`, `liga`, `mark`, `mkmk`, puis chiffres/petites capitales si les glyphes existent) ; corpus NFC/NFD et texte réel.
3. **Fichier et styles** : nommage, liens entre styles, métriques verticales, italique, absence de rognage, versions ; contrôler le résultat binaire avec fontTools et un profil FontBakery approprié.
4. **Livraison** : sources UFO/designspace, TTF/OTF selon pipeline retenu, WOFF2, spécimen, CSS de démonstration, licence/provenance, rapport de QA et procédure de reconstruction.

Le pipeline de production peut être exécuté dans Fontra ou par des outils locaux documentés ; l’app statique ne doit pas prétendre exécuter en navigateur une chaîne native qu’elle se contente d’exporter.

Acceptation : un projet référence couvrant le répertoire annoncé s’installe sous macOS et Windows, compose les accents sans collisions et expose les styles attendus. Les contrôles et leurs exceptions sont conservés, pas seulement un badge « valide ». Le paquet ne réexporte pas les polices commerciales importées comme références. L’interprétation des erreurs compte autant que leur détection.

### T11 — Vérifier que l’atelier est effectivement fini

Faire un premier pilote dès T03/T04 puis la recette finale après T10.

- Trois tâches : justifier un pairing, expliquer une différence anatomique, créer/exporter/réimporter la petite fonte. Observer 3–5 apprenants et noter leurs blocages, leur autonomie et la qualité des preuves produites.
- Matrice navigateur macOS/Windows, petit/grand écran, zoom, clavier, VoiceOver et NVDA sur les parcours centraux ; relecture FR/EN des termes spécialisés.
- Rejouer les imports invalides, l’échec de stockage, la duplication et restauration de projet, le chargement d’une référence et les exports. Réutiliser les tests existants.
- Distribution statique reproductible, dossier hors ligne servi en HTTP local, notices de licences et sources ; montrer qu’une fonte locale reste locale.
- Pour les changements applicatifs : vérifications ciblées puis `npm run check`, budget de bundle et tests de traces si concernés, tous lancés via Portly conformément à `AGENTS.md`.

Acceptation : aucun blocage de lecture ou perte de projet sur les parcours retenus ; tous les écarts restants ont une gravité, un responsable et une décision explicite. Le statut « acquis » de l’étudiant ne sert pas de preuve que le contenu pédagogique a été validé.

### T12 — Extensions après livraison

Variables multi-axes et compatibilité aux extrêmes ; `STAT`/`avar` et instances ; shaping interactif et bidi ; parcours multiscripts validés avec spécialistes ; fontes couleur ; typographie scientifique et notation musicale ; recherche de lisibilité plus avancée.

Prioriser selon les retours du pilote. Ne pas les faire entrer dans la définition de fini de T11. Conserver la salle Neural comme ouverture documentée, sans détourner l’effort des fondamentaux demandés.

## 6. Polices à prévoir

**Aucun ajout n’est nécessaire pour commencer T01–T04.** Les familles installées permettent déjà des comparaisons plus riches. Les chargements et budgets doivent être contrôlés si davantage de coupes deviennent accessibles.

| Priorité  | Fichiers à fournir lorsque disponibles                                                   | Usage précis                                                                                   |
| --------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Première  | Une version identifiée de Jenson, Didot, Gill Sans et Frutiger                           | Corriger les écarts pédagogiques les plus importants entre modèle enseigné et substitut actuel |
| Deuxième  | Une version identifiée d’Helvetica, Futura, Times New Roman, Franklin Gothic et Garamond | Dossiers historiques et comparaisons avec les fontes rendues aujourd’hui                       |
| Extension | Univers, Bodoni et corpus contemporain choisi pour l’atlas                               | Élargir l’histoire et les systèmes de familles                                                 |

Pour chaque famille : nom exact, fonderie, version, Regular et Italic en priorité, puis Bold/Bold Italic si les activités les utilisent ; fichier variable et axes documentés si pertinent. Demander seulement les coupes nécessaires. Joindre les renseignements de licence et de provenance disponibles ; l’existence d’un fichier local n’établit pas son droit de redistribution.

Le dossier [historique des références manquantes](.audit/typography-teaching-2026-09-04/MISSING-FONTS.md) fournit des pistes d’acquisition à revérifier au moment du choix. Les liens et autorisations commerciales n’ont pas été réaudités ici. L’import local existant permet de travailler sans attendre un embarquement public de ces fichiers.

## 7. Consignes de passage de relais

Pour chaque lot, conserver : objectif utilisateur, fichiers touchés, données/sources, décisions, critères vérifiés, captures utiles et limites restantes. Relire les modifications en cours avant toute intervention. Une tranche terminée ne vaut pas validation des suivantes.

**Prompt Astra — cadrage du prochain lot**

> Lis AGENTS.md et ROADMAP-ASTRA-SOL.md. Prépare le contrat du lot T01 puis celui de T02 à partir du code actuel, sans refaire les lots historiques livrés. Pour chaque lot : problème observé, portée, décisions, types ou composants concernés, exemples de référence, risques et critères de sortie. Vérifie les sources qui influencent la décision. Préserve les modifications existantes. Livre un plan directement implémentable par Sol et identifie les opérations mécaniques confiables à Grok.

**Prompt Sol — réalisation d’une tranche**

> Lis AGENTS.md, ROADMAP-ASTRA-SOL.md et le contrat Astra du lot choisi. Implémente sa première tranche complète, en conservant le style de l’app et les données utilisateur. Réutilise les composants et tests existants. Vérifie les parcours FR/EN, la navigation clavier et le rendu aux dimensions concernées. Tous les serveurs, builds et contrôles passent par Portly. Termine par les preuves de réussite, les limites et la prochaine tranche ; ne marque pas un lot entier terminé si seuls ses premiers critères passent.

**Prompt Grok — travail mécanique**

> Lis AGENTS.md, ROADMAP-ASTRA-SOL.md et le contrat du lot confié. Effectue uniquement les intégrations répétitives explicitement listées : fiches validées, clés FR/EN, fixtures, documentation ou classes de style. Conserve les sources et le sens des exemples ; ne complète pas les informations manquantes par invention. Vérifie les invariants indiqués et remets le diff à Sol, ou à Astra si une décision pédagogique est nécessaire. Ne modifie pas les imports, migrations de projets ou moteurs typographiques hors du périmètre confié.

Le premier passage recommandé est **Astra T00 et cadrage T01/T02 → Sol T01/T02 → Astra/Sol T03/T04**, avec Grok uniquement sur les sous-lots stabilisés.
