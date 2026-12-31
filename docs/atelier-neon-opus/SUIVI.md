# Journal de réalisation · Neon / Opus

[Plan](../../ROADMAP-NEON-OPUS.md) · [Messages de reprise](PILOTAGE.md) · [Contrôles communs](RECETTE.md)

**Point de départ** — `2140de9`, révision du plan le 26 décembre 2026. Le tableau suit les travaux de ce plan uniquement. L’état initial « À faire » inclut la vérification des acquis. Il ne signifie pas que les salles ou les outils mentionnés sont absents.

**Prochaine action** — tenir les séances de [7.1](07-enseignement.md#ticket-7-1), désormais débloquées. En parallèle, reprendre [2.12](02-dessin.md#ticket-2-12) à l’étape 2.12b, après relecture de la plume par le responsable. Consulter aussi le bloc daté le plus récent en bas du fichier.

## Reprendre en une minute

1. Lire le dernier bloc daté. Faire passer le [contrôle du suivi](PILOTAGE.md) pour retrouver les tickets accessibles.
2. Finir d’abord tout ticket « En cours », que le contrôle affiche en premier. Sinon prendre le premier ticket disponible du [jalon V2](../../ROADMAP-NEON-OPUS.md#jalon-v2). Pour une reprise après interruption, vérifier le diff avant de changer de ticket.
3. Noter une preuve datée à chaque validation. Pour une écoute, un test matériel ou un pilote, préciser la personne ou la machine attendue sans publier d’identité. Continuer les travaux indépendants.

## Convention de suivi

- **À faire** — travail prévu. Disponible si toutes les dépendances sont « Validé » ou « Replié ».
- **En cours** — préciser la sous-étape et le périmètre des fichiers en cours d’édition.
- **À vérifier** — résultat présent, preuve ou contrôle encore attendu. Identifier ce qui manque, y compris les essais humains.
- **Bloqué** — cause précise, reproduction, option de reprise et tickets indépendants encore possibles.
- **Replié** — le repli décrit dans la fiche est livré et vérifié à la place de l’objectif complet. Citer le déclencheur observé, la preuve et la limite affichée à l’élève. Les tickets suivants deviennent accessibles et tiennent compte de cette limite.
- **Validé** — critères du ticket observés, contrôles applicables réussis, preuves citées et limites documentées. Une nouvelle régression rouvre le ticket concerné.

Remplacer le tiret dans la dernière colonne par la date de l’entrée de journal, la référence Git si disponible ou le chemin de la preuve. Une fiche complète peut déjà exister dans un autre état du dépôt. Dans ce cas, vérifier puis consigner le résultat sans la réimplémenter.

**Taille.** S tient en une session, M en deux ou trois, L en demande davantage. Un ticket L se découpe en sous-étapes livrables et sa fiche contient un repli. Ce sont des estimations faites avant réalisation. Corriger la taille dans le tableau si la première session la dément, avec une ligne dans le journal.

**Jalon.** « V1 · 3 » est le troisième ticket du jalon V1. « Après » désigne un ticket gelé jusqu’à l’arbitrage. L’arbitrage remplace « Après » par « V2 · 1 », « V2 · 2 » et ainsi de suite pour les seuls tickets retenus.

## Lot 0

| ID  | Travail                                                                                | Prérequis       | Taille | Jalon  | État    | Dernière preuve                                 |
| --- | -------------------------------------------------------------------------------------- | --------------- | ------ | ------ | ------- | ----------------------------------------------- |
| 0.1 | [Reproduire les limites de sauvegarde](00-fiabilite.md#ticket-0-1)                     | aucun prérequis | S      | V1 · 1 | Validé  | 2026-12-26 · tests 0.1 + Chrome 159             |
| 0.2 | [Sauvegarder tout le travail pédagogique](00-fiabilite.md#ticket-0-2)                  | 0.1             | M      | V1 · 3 | Validé  | 2026-12-26 · tests 0.2 + Chrome 159             |
| 0.3 | [Migrer les projets et jalons dans IndexedDB](00-fiabilite.md#ticket-0-3)              | 0.2             | L      | V1 · 4 | Validé  | 2026-12-26 · contrat IDB + Chrome 159           |
| 0.4 | [Résoudre les écritures concurrentes](00-fiabilite.md#ticket-0-4)                      | 0.3             | L      | V1 · 5 | Validé  | 2026-12-26 · concurrence + Chrome 159 2 onglets |
| 0.5 | [Restaurer avec aperçu et retour arrière](00-fiabilite.md#ticket-0-5)                  | 0.4             | M      | V1 · 6 | Validé  | 2026-12-26 · tests 0.5 + Chrome 159             |
| 0.6 | [Mesurer le chargement et éliminer les doublons de fontes](00-fiabilite.md#ticket-0-6) | 0.1             | M      | V1 · 2 | Validé  | 2026-12-26 · build WOFF2 + bench 5× Chrome 159  |
| 0.7 | [Rouvrir le cours avec le réseau coupé](00-fiabilite.md#ticket-0-7)                    | 0.6             | L      | Après  | À faire | —                                               |
| 0.8 | [Automatiser le parcours de récupération](00-fiabilite.md#ticket-0-8)                  | 0.5, 0.7        | M      | Après  | À faire | —                                               |

## Lot 1

| ID   | Travail                                                                        | Prérequis       | Taille | Jalon  | État    | Dernière preuve                     |
| ---- | ------------------------------------------------------------------------------ | --------------- | ------ | ------ | ------- | ----------------------------------- |
| 1.1  | [Établir la référence des 26 salles](01-interface.md#ticket-1-1)               | aucun prérequis | M      | Après  | À faire | —                                   |
| 1.2  | [Aligner les commandes et sécuriser leurs états](01-interface.md#ticket-1-2)   | 1.1             | M      | Après  | À faire | —                                   |
| 1.3  | [Entrer et sortir de l’atelier plein écran](01-interface.md#ticket-1-3)        | 1.2             | M      | Après  | À faire | —                                   |
| 1.4  | [Rendre les panneaux réglables](01-interface.md#ticket-1-4)                    | 1.3             | M      | Après  | À faire | —                                   |
| 1.5  | [Ajuster les planches et enrichir Projection](01-interface.md#ticket-1-5)      | 1.4             | L      | Après  | À faire | —                                   |
| 1.6  | [Comparer deux états avec un séparateur](01-interface.md#ticket-1-6)           | 1.3             | M      | Après  | À faire | —                                   |
| 1.7  | [Feuilleter les jalons sans les restaurer](01-interface.md#ticket-1-7)         | 1.6             | M      | Après  | À faire | —                                   |
| 1.8  | [Vérifier l’interface complète](01-interface.md#ticket-1-8)                    | 1.5, 1.7        | M      | Après  | À faire | —                                   |
| 1.9  | [Choisir entre découvrir, reprendre et dessiner](01-interface.md#ticket-1-9)   | 0.3             | S      | V1 · 7 | Validé  | 2026-12-26 · tests 1.9 + Chrome 159 |
| 1.10 | [Faire écouter les parcours clés](01-interface.md#ticket-1-10)                 | 1.5, 1.9        | M      | Après  | À faire | —                                   |
| 1.11 | [Isoler les responsabilités du shell et de Fonte](01-interface.md#ticket-1-11) | 1.8             | M      | Après  | À faire | —                                   |

## Lot 2

| ID   | Travail                                                                              | Prérequis       | Taille | Jalon  | État     | Dernière preuve                                                  |
| ---- | ------------------------------------------------------------------------------------ | --------------- | ------ | ------ | -------- | ---------------------------------------------------------------- |
| 2.1  | [Conserver un essai exploitable](02-dessin.md#ticket-2-1)                            | 2.11            | M      | V2 · 4 | À faire  | —                                                                |
| 2.2  | [Comparer les trajectoires sans confondre les erreurs](02-dessin.md#ticket-2-2)      | 2.1             | M      | V2 · 5 | À faire  | —                                                                |
| 2.3  | [Donner un conseil actionnable dans Ductus](02-dessin.md#ticket-2-3)                 | 2.2             | M      | V2 · 6 | À faire  | —                                                                |
| 2.4  | [Passer du squelette à l’encre, puis aux points](02-dessin.md#ticket-2-4)            | 2.3             | M      | V2 · 8 | À faire  | —                                                                |
| 2.5  | [Créer un n et un o depuis l’essai](02-dessin.md#ticket-2-5)                         | 2.4             | L      | V2 · 9 | À faire  | —                                                                |
| 2.6  | [Construire des familles de formes](02-dessin.md#ticket-2-6)                         | 2.5             | M      | Après  | À faire  | —                                                                |
| 2.7  | [Apprendre à corriger les contours dans l’éditeur et Figma](02-dessin.md#ticket-2-7) | 2.5             | M      | Après  | À faire  | —                                                                |
| 2.8  | [Étendre et contrôler les 119 caractères](02-dessin.md#ticket-2-8)                   | 2.6, 2.7        | L      | Après  | À faire  | —                                                                |
| 2.9  | [Dessiner avec la pression du stylet](02-dessin.md#ticket-2-9)                       | 2.1, 2.4        | M      | Après  | À faire  | —                                                                |
| 2.10 | [Utiliser un dessin sur papier comme calque](02-dessin.md#ticket-2-10)               | 2.5, 0.5        | M      | Après  | À faire  | —                                                                |
| 2.11 | [Garder ses essais et une lecture continue](02-dessin.md#ticket-2-11)                | aucun prérequis | M      | V2 · 1 | Validé   | Deux tests rouges puis verts, Chrome 159, journal du 30 décembre |
| 2.12 | [Montrer une main qui trace n, o et é](02-dessin.md#ticket-2-12)                     | 2.11            | L      | V2 · 3 | En cours | 2.12a livré, journal du 31 décembre                              |
| 2.13 | [Anticiper la reprise puis refaire de mémoire](02-dessin.md#ticket-2-13)             | 2.12, 2.3       | M      | V2 · 7 | À faire  | —                                                                |

## Lot 3

| ID  | Travail                                                                   | Prérequis                    | Taille | Jalon | État    | Dernière preuve |
| --- | ------------------------------------------------------------------------- | ---------------------------- | ------ | ----- | ------- | --------------- |
| 3.1 | [Partager la mécanique d’exercice](03-regard.md#ticket-3-1)               | 1.2                          | M      | Après | À faire | —               |
| 3.2 | [Trouver l’intrus dans un dessin](03-regard.md#ticket-3-2)                | 3.1                          | S      | Après | À faire | —               |
| 3.3 | [Corriger l’espace dans un mot](03-regard.md#ticket-3-3)                  | 3.1                          | S      | Après | À faire | —               |
| 3.4 | [Reconnaître une famille sans lire son nom](03-regard.md#ticket-3-4)      | 3.1                          | S      | Après | À faire | —               |
| 3.5 | [Diagnostiquer une page composée](03-regard.md#ticket-3-5)                | 3.1                          | M      | Après | À faire | —               |
| 3.6 | [Choisir un duo pour une commande](03-regard.md#ticket-3-6)               | 3.1                          | S      | Après | À faire | —               |
| 3.7 | [Comparer deux versions à l’aveugle](03-regard.md#ticket-3-7)             | 1.7, 3.1                     | M      | Après | À faire | —               |
| 3.8 | [Composer une séance de quinze minutes](03-regard.md#ticket-3-8)          | 3.2, 3.3, 3.4, 3.5, 3.6, 3.7 | M      | Après | À faire | —               |
| 3.9 | [Essayer quatre expériences avant les vingt-six](03-regard.md#ticket-3-9) | 3.1                          | L      | Après | À faire | —               |

## Lot 4

| ID   | Travail                                                                        | Prérequis | Taille | Jalon  | État    | Dernière preuve                                       |
| ---- | ------------------------------------------------------------------------------ | --------- | ------ | ------ | ------- | ----------------------------------------------------- |
| 4.1  | [Inspecter les contours sans les modifier](04-variable.md#ticket-4-1)          | 1.2       | M      | Après  | À faire | —                                                     |
| 4.2  | [Explorer les axes réellement présents avec Effect](04-variable.md#ticket-4-2) | 1.2       | M      | Après  | À faire | —                                                     |
| 4.3  | [Voir les points se déplacer entre les masters](04-variable.md#ticket-4-3)     | 4.1       | M      | Après  | À faire | —                                                     |
| 4.4  | [Trouver les déformations intermédiaires](04-variable.md#ticket-4-4)           | 4.2, 4.3  | M      | Après  | À faire | —                                                     |
| 4.5  | [Concevoir un format de projet multi-axes](04-variable.md#ticket-4-5)          | 4.4, 0.5  | L      | Après  | À faire | —                                                     |
| 4.6  | [Dessiner un deuxième axe de largeur](04-variable.md#ticket-4-6)               | 4.5       | L      | Après  | À faire | —                                                     |
| 4.7  | [Exporter un fichier variable et le relire](04-variable.md#ticket-4-7)         | 4.6       | L      | Après  | À faire | —                                                     |
| 4.8  | [Guider la création d’un axe personnalisé](04-variable.md#ticket-4-8)          | 4.7       | M      | Après  | À faire | —                                                     |
| 4.9  | [Transférer un essai de crénage au projet](04-variable.md#ticket-4-9)          | 0.5       | M      | V1 · 8 | Validé  | 2026-12-26 · tests 4.9 + Chrome 159                   |
| 4.10 | [Vérifier le crénage dans les fontes livrées](04-variable.md#ticket-4-10)      | 4.9       | L      | V1 · 9 | Validé  | 2026-12-26 · UFO + fontkit + hb-shape 15 + Chrome 159 |
| 4.11 | [Créer une ligature et des chiffres elzéviriens](04-variable.md#ticket-4-11)   | 4.9       | L      | Après  | À faire | —                                                     |

## Lot 5

| ID  | Travail                                                                | Prérequis               | Taille | Jalon | État    | Dernière preuve |
| --- | ---------------------------------------------------------------------- | ----------------------- | ------ | ----- | ------- | --------------- |
| 5.1 | [Décrire les commandes et leur évaluation](05-projets.md#ticket-5-1)   | 1.2                     | M      | Après | À faire | —               |
| 5.2 | [Commencer, reprendre et remettre un projet](05-projets.md#ticket-5-2) | 5.1, 0.5                | M      | Après | À faire | —               |
| 5.3 | [Affiche « non » · débutant](05-projets.md#ticket-5-3)                 | 5.2, 2.5                | M      | Après | À faire | —               |
| 5.4 | [Revue « Trames » · intermédiaire](05-projets.md#ticket-5-4)           | 5.2, 3.6                | M      | Après | À faire | —               |
| 5.5 | [Roman « Les heures lentes » · avancé](05-projets.md#ticket-5-5)       | 5.2, 2.7                | M      | Après | À faire | —               |
| 5.6 | [Identité « Intervalle » · avancé](05-projets.md#ticket-5-6)           | 5.2, 4.4                | M      | Après | À faire | —               |
| 5.7 | [Livre « Une année à l’atelier » · synthèse](05-projets.md#ticket-5-7) | 5.2, 5.5                | M      | Après | À faire | —               |
| 5.8 | [Assembler et rouvrir le dossier final](05-projets.md#ticket-5-8)      | 5.3, 5.4, 5.5, 5.6, 5.7 | M      | Après | À faire | —               |

## Lot 6

| ID  | Travail                                                                       | Prérequis                    | Taille | Jalon | État    | Dernière preuve |
| --- | ----------------------------------------------------------------------------- | ---------------------------- | ------ | ----- | ------- | --------------- |
| 6.1 | [Séparer le livre du cours et celui du projet](06-livre.md#ticket-6-1)        | 1.5                          | M      | Après | À faire | —               |
| 6.2 | [Partager la pagination et les fontes entre 2D et 3D](06-livre.md#ticket-6-2) | 6.1                          | L      | Après | À faire | —               |
| 6.3 | [Appliquer les pages au volume et au feuilletage](06-livre.md#ticket-6-3)     | 6.2                          | L      | Après | À faire | —               |
| 6.4 | [Composer le plat, le dos et la quatrième](06-livre.md#ticket-6-4)            | 6.2                          | M      | Après | À faire | —               |
| 6.5 | [Donner une fonction aux matières et à la lumière](06-livre.md#ticket-6-5)    | 6.3, 6.4                     | M      | Après | À faire | —               |
| 6.6 | [Créer un décor de tranche personnel](06-livre.md#ticket-6-6)                 | 6.3                          | M      | Après | À faire | —               |
| 6.7 | [Exporter les visuels de présentation](06-livre.md#ticket-6-7)                | 6.4, 6.5, 6.6                | M      | Après | À faire | —               |
| 6.8 | [Valider le parcours du premier trait au livre](06-livre.md#ticket-6-8)       | 6.7, 5.8, 1.8, 2.8, 3.8, 4.8 | M      | Après | À faire | —               |

## Lot 7

| ID   | Travail                                                                              | Prérequis                | Taille | Jalon   | État       | Dernière preuve                                                              |
| ---- | ------------------------------------------------------------------------------------ | ------------------------ | ------ | ------- | ---------- | ---------------------------------------------------------------------------- |
| 7.1  | [Observer trois à cinq élèves sur le parcours actuel](07-enseignement.md#ticket-7-1) | 0.1                      | S      | V1 · 10 | À vérifier | 2026-12-26 · protocole prêt, séances humaines attendues                      |
| 7.2  | [Construire trois parcours et un guide enseignant](07-enseignement.md#ticket-7-2)    | 0.1                      | M      | Après   | À faire    | —                                                                            |
| 7.3  | [Partager une séance par lien](07-enseignement.md#ticket-7-3)                        | 7.2                      | M      | Après   | À faire    | —                                                                            |
| 7.4  | [Revoir les notions qui ont posé problème](07-enseignement.md#ticket-7-4)            | 3.1                      | M      | Après   | À faire    | —                                                                            |
| 7.5  | [Comparer une classe de rendus localement](07-enseignement.md#ticket-7-5)            | 5.8                      | M      | Après   | À faire    | —                                                                            |
| 7.6  | [Décider de la diffusion en anglais](07-enseignement.md#ticket-7-6)                  | 0.6                      | M      | Après   | À faire    | —                                                                            |
| 7.7  | [Clarifier la réutilisation et soigner le partage](07-enseignement.md#ticket-7-7)    | 0.6                      | S      | Après   | À faire    | —                                                                            |
| 7.8  | [Rejouer une séance et décider de la suite](07-enseignement.md#ticket-7-8)           | 7.1, 7.3, 7.4, 7.5, 1.10 | M      | Après   | À faire    | —                                                                            |
| 7.9  | [Corriger ce qui induit l’élève en erreur](07-enseignement.md#ticket-7-9)            | aucun prérequis          | M      | V2 · 2  | Validé     | Un test par défaut, rouge puis vert, T1 à T5 rejoués, journal du 30 décembre |
| 7.10 | [Vérifier que la main aide à apprendre](07-enseignement.md#ticket-7-10)              | 2.13, 2.5                | S      | V2 · 10 | À faire    | —                                                                            |

## Bloc à ajouter après chaque session de travail

Copier ce modèle sous « Journal », en gardant les entrées précédentes. Ne pas inscrire d’informations privées, de jetons ni de fichiers de fontes importées. Les rapports temporaires peuvent disparaître. Recopier ici leurs résultats chiffrés utiles, les conditions d’essai et la commande pour les régénérer.

```md
### AAAA-MM-JJ · ticket · modèle choisi · état

- Révision de départ, branche et modifications déjà présentes
- Résultat observable et étape effectivement terminée
- Fichiers modifiés, nouveaux fichiers et zones à préserver
- Décision prise, raison et solution de repli
- Commandes, résultats, mesures avant/après et chemins des preuves
- Essais non réalisés ou échec précis avec procédure de reproduction
- Taille confirmée ou corrigée, sessions déjà consacrées et déclencheur de repli rencontré ou non
- Travail non commité, référence du commit uniquement s’il existe
- Prochaine action concrète, premier test à relancer et ticket suivant disponible
```

## Décisions de plan

### 2026-12-26 · relecture avant exécution

- **Périmètre gelé.** 72 tickets, aucun ajout. Dix forment le jalon V1, 62 attendent l’arbitrage.
- **0.4 conservé dans la V1.** La liste proposée à la relecture le sautait. 0.5 en dépend, et le crénage 4.9 dépend de 0.5.
- **0.6 avancé en deuxième position.** Le contrôle de poids n’a presque plus de marge et bloquerait les tickets suivants.
- **1.9 rattaché à 0.3** au lieu de 1.2. L’accueil a besoin des projets chargés, pas de l’alignement des commandes.
- **4.10 classé L.** La bibliothèque utilisée pour l’OTF n’écrit pas la table de crénage.
- **État « Replié » ajouté.** Sans lui, un repli sur 4.7 bloquerait définitivement 4.8 et 6.8.
- **Effect.** Décision unique en 4.2 selon trois seuils. Jusque-là, aucun nouvel usage d’Effect UI ailleurs.

### 2026-12-30 · V2 fixée avant les séances

- **Jalon V2 numéroté, confirmé par le responsable le 30 décembre**, avec la main illustrée comme point de départ. Dix tickets autour de Ductus, conformément à la priorité donnée à la main animée. Les séances de 7.1 n’ont pas eu lieu. Aucune observation d’élève n’appuie cet ordre et leurs résultats peuvent le changer.
- **Six tickets ajoutés**, 2.11, 2.12, 2.13, 3.9, 7.9 et 7.10. Le total passe à 78. Les 72 identifiants précédents sont conservés.
- **2.1 rattaché à 2.11** au lieu de 1.3. Conserver un essai ne demande pas le plein écran. La chaîne du geste au contour évite ainsi trois tickets d’interface.
- **Main illustrée avant film.** Elle réutilise les trajectoires existantes et tient dans la marge de poids. Le film dépend d’une personne et d’un nouveau plafond.
- **26 expériences gardées en réserve** dans [PROPOSITIONS-SALLES](PROPOSITIONS-SALLES.md). 3.9 en essaie quatre. Le carnet de création rejoint 5.8.
- **Protocole 7.1 corrigé.** Numéro de Fonte, préparation du n, paires réellement disponibles et isolation des deux profils.

## Journal

### 2026-12-26 · 0.1 · Gemini Neon · Validé

- **Révision de départ** : branche `main`, commit `019e72a` (mise à jour jalon V1 de la roadmap commité localement, aucun autre diff).
- **Résultat observable et étape terminée** :
    - **Inventaire complet des 13 propriétaires de données** :
        - `localStorage` : `atelier-workspace-v1` (`src/lib/project-workspace.ts`, v1, 100 projets, 20 jalons/projet, seuil `raw.length <= 8 388 608` car. UTF-16), `atelier-workspace-recovery-v1` (copie brute avant réparation), `atelier-td-font-v3:<faceId>` (legacy migré à la demande, conservé), `atelier-learning-v1` (`src/lib/learning-progress.ts`, v1), `atelier-reading-preference-v1` (`src/lib/reading-preference.ts`, v1), `atelier-theme-mode-v1` (`src/lib/theme-preference.ts`, string), `atelier.preferences.v1` (`src/i18n/locale.ts`, v1), `atelier-session-place-v1` (`src/lib/session-place.ts`, v1).
        - `sessionStorage` : `atelier-dev-course-fonts-only` (`src/lib/project-reference-fonts.ts`, mode dev).
        - `IndexedDB` : `atelier-project-assets` v1 / store `assets` (`src/lib/project-assets.ts`, fontes d’épreuve ≤ 16 Mio + repli RAM), `atelier-reference-fonts` v1 / store `fonts` (`src/lib/reference-font-storage.ts`, polices locales ≤ 16 Mio, exclues des exports), `atelier-specimen-comparison` v1 / store `comparison` clé `'current'` (`src/lib/specimen-comparison-storage.ts`, comparateur A/B ≤ 16 Mio).
        - Mémoire RAM seule : `projectHistories` (`src/lib/project-workspace.ts`, 30 pas Annuler/Rétablir par projet, perdu au rechargement).
    - **Trois divergences majeures reproduites et isolées** :
        1. **Auto-refus de l’export indenté** : `createProjectDownloads().project()` (`src/lib/fonte-exports.ts`) sérialise en `JSON.stringify(..., null, 2) + '\n'` (facteur ×3,60 à ×3,80). Un projet valide de 116 glyphes simples (7 courbes) × 2 masters × 20 jalons tient en compact (`2 715 777` car. / `2 718 398` octets UTF-8, `storageStatus = 'saved'`) mais son fichier téléchargé pèse `9 776 875` car. / `9 779 496` octets UTF-8 (> 8 Mio) et est **refusé par `FonteRoom` et `parsePortableProject()`**.
        2. **Octets UTF-8 vs unités UTF-16** : `FonteRoom.tsx:283` et `VariableFontRoom.tsx:240` testent `file.size > 8_388_608` (octets UTF-8), alors que `parsePortableProject()` (`project-workspace.ts:796`), `workspaceJSON()` (`:254`) et `parseAtelierBundle()` testent `text.length > 8_388_608` (UTF-16). Un projet accentué de `5 000 000` caractères (`~9,5 Mio` UTF-8) passe `parsePortableProject()` mais est refusé à l’ouverture de fichier dans `FonteRoom`.
        3. **Quota réel Chromium < plafond logiciel** : sur profil jetable Chromium/Chrome `159.0.8154.113` (`http://127.0.0.1:1420`), `localStorage` lève `QuotaExceededError` à exactement **`5 242 880` unités UTF-16** (clé + valeur, soit `5 242 871` car. pour `__probe__`, identique ASCII ou accentué `é`), bien sous le plafond logiciel de `8 388 608`. Un projet Garamond (40 courbes, 116 glyphes × 2 masters) bascule donc en **mémoire seule** dès ~8 jalons dans Chrome, puis en **refus de mutation** (`mutationError = 'invalid'`) avant 20 jalons (~14e jalon, `12,47 Mio` à 20 jalons).
    - **Mesures R2 (Node / profil synthétique, 2 masters, accents)** :
        - `2 glyphes · 7c · 0 jalon · ASCII` : compact `2 420` car. / `2 420` o (0,0 ms) · indenté `6 813` o · réouverture OK.
        - `2 glyphes · 7c · 1 jalon · accents` : compact `5 032` car. / `5 094` o (0,1 ms) · indenté `15 463` o · réouverture OK.
        - `2 glyphes · 7c · 20 jalons · accents` : compact `52 809` car. / `53 498` o (0,4 ms) · indenté `177 240` o · réouverture OK.
        - `116 glyphes · 7c · 0 / 1 / 20 jalons · accents` : compact `129 327` / `258 648` / `2 715 777` car. (`129 448` / `258 894` / `2 718 398` o UTF-8 ; 0,4 / 1,9 / 16,0 ms) · indenté `381 683` / `851 575` / **`9 779 496` o** (réouverture **refusée** à 20 jalons).
        - `116 glyphes · Garamond 40c · 0 / 1 / 20 jalons · accents` : compact `593 606` / `1 187 206` / **`12 465 636` car.** (5,9 / 9,1 / 109,8 ms) · indenté `1 848 898` / `4 122 869` / **`47 328 291` o** (refusé en compact et en export à 20 jalons).
    - **Vérification visible Chrome `159.0.8154.113` (`#/fonte/garamond`, profil vierge)** : avant saturation `#td-storage-status` = « Sauvegardé localement » ; après remplissage à `5 242 416` car. et édition du nom, `#td-storage-status` (`role="alert"`) affiche « Mémoire seulement — exportez le projet avant de quitter. » ; après suppression du remplissage et rechargement, le nom revient à « Projet durable Chrome » (édition mémoire perdue sans export).
- **Fichiers modifiés / nouveaux et zones à préserver** :
    - Nouveaux tests : `src/lib/storage-limits-diagnostic.test.ts` (R1, R2, R3, R4), `src/rooms/StorageLimitsVisible.test.tsx` (R3 & R4 via commandes visibles `FonteRoom` + `WorkspaceNotice`).
    - Modifié : `docs/atelier-neon-opus/SUIVI.md`.
    - Aucune modification du code applicatif ni du budget de distribution.
- **Décision prise** : aucun correctif anticipé dans 0.1 ; les trois divergences seront traitées dans `0.2` (export compact/versionné + bornes UTF-8 unifiées) et `0.3` (IndexedDB).
- **Commandes et preuves** :
    - `npm test -- src/lib/storage-limits-diagnostic.test.ts src/rooms/StorageLimitsVisible.test.tsx` (6/6 verts, job Portly `tmp_451b02e3`)
    - `node docs/atelier-neon-opus/verifier.mjs` et `npm run check` (lancés à la clôture ci-dessous)
    - Sonde Chromium headless `playwright-core` sur `http://127.0.0.1:1420` (serveur Portly `Typescale_like/dev`).
- **Essais non réalisés** : quota `localStorage` mesuré sur Chrome macOS uniquement (WebKit/Firefox non mesurés dans cette passe ; ils peuvent être rejoués avec la même sonde).
- **Taille** : `S` confirmée (1 session), aucun déclencheur de repli.
- **Travail non commité** : `src/lib/storage-limits-diagnostic.test.ts`, `src/rooms/StorageLimitsVisible.test.tsx`, `docs/atelier-neon-opus/SUIVI.md` (commit précédent `019e72a` pour la roadmap V1).
- **Prochaine action concrète** : ouvrir `0.6` (`V1 · 2` — _Mesurer le chargement et éliminer les doublons de fontes_) pour libérer la marge du budget avant `0.2`. Premier test à relancer : `npm test -- src/lib/storage-limits-diagnostic.test.ts src/rooms/StorageLimitsVisible.test.tsx`.

### 2026-12-26 · Ticket 0.6 — Mesurer le chargement et éliminer les doublons de fontes

- **Révision de départ** : branche `main`, commit `2123e2a` (ticket `0.1` commité en local).
- **Résultat observable et étape terminée** :
    1. **Suppression des 28 doublons `.woff` (étape 2 livrée en premier)** : les 10 feuilles de faces importées par `course-fonts.ts` (`baskerville.css`, `bodoni.css`, `cinzel.css`, `cormorant.css`, `courier.css`, `jost.css`, `libre-franklin.css`, `roboto-slab.css`, `source-sans.css`, `source-serif.css`) ainsi que `inter.css` déclarent désormais des règles `@font-face` explicites WOFF2 uniquement avec `font-display: swap` (comme `garamond.css`, `fraunces.css` et `index.css`). Gain brut immédiat de l’étape 2 seule : **`-586 414` octets** (`4 191 341` → `3 604 927` o, `68` → `40` fontes, `0` `.woff`).
        - **Exceptions documentées** : les parseurs embarqués (`font-files.ts`, `font-outline.ts`, `anatomy-annotations.ts`, `hinting-fixtures.json`, `webfont-load.ts`) lisaient déjà uniquement du `.woff2` ; `scripts/generate-shaping-traces.mjs` (hors distribution, exécuté hors ligne avec `hb-shape`) conserve ses sources `.woff` dans `node_modules` ; `ReferenceFontsDialog.tsx` continue d’accepter `.otf,.ttf,.woff,.woff2` pour les fichiers importés par l’élève ; les 5 fichiers de licences (`licenses/NOTICE.txt`, `OFL-1.1.txt`, `Apache-2.0.txt`, `carbon-icons.txt`, plus vérification des familles) restent inchangés.
    2. **Report des ressources de salles non ouvertes (étape 3)** :
        - **Textes FR différés** : `src/i18n/packs/fr-core.ts` garde uniquement `common`, `course` et `learning` dans le bundle d’entrée (navigation, recherche `CommandDialog`, titres/concepts/objectifs des 26 salles, messages d’erreur et contrats d’apprentissage immédiatement disponibles). Les deux libellés de boutons du shell (`historyAtlas`, `creationGuide`) passent dans `common.navigation`. Les textes des salles (`specimen-room.ts`, `anatomy-room.ts`, `rooms-inline.ts` et les 16 sous-modules existants) sont chargés à la demande en parallèle du JS de chaque salle dans `src/rooms/registry.ts` et des dialogues `HistoricalAtlas`/`CreationGuide` dans `AtelierShell.tsx` via `src/i18n/room-packs.ts` (avec `preloadAllFrenchResourcesForTests()` dans `src/test/setup.ts`).
        - **Catalogue Google Fonts différé** : `SpecimenRoom.tsx` affiche la carte fermée (`GoogleSpecimenGate`, même rendu/CSS) et ne télécharge le chunk `GoogleSpecimen-*.js` (`288 Ko` / `88 Ko` gzip) qu’au clic sur « Ouvrir le catalogue en ligne ».
    3. **Plafonds de budget verrouillés (`scripts/check-bundle-budget.mjs`)** :
        - `totalBytes`: `4 192 200` → **`3 765 000`** (`3 613 611` o mesurés + réserve explicite V1 d’environ `151 Ko` pour `0.2`–`0.5`, `1.9` et `4.10`, soit `-427 Ko` par rapport à l’ancien plafond).
        - `entryJsBytes`: ajout d’un plafond dédié **`470 000`** (`435 729` o mesurés + `34 Ko` de réserve).
        - `fontBytes`: `2 000 000` → **`900 000`** (`858 312` o mesurés).
        - `fontFiles`: `90` → **`40`** + garde explicite bloquant tout fichier `.woff` dans `dist/`.
- **Tableau avant / après (build propre servi en HTTP gzip local + Chrome headless `159.0.8154.6`, 1440 × 900)** :
    - **Total distribué hors licences** : `4 191 341` o (`155` fichiers, gzip `2 344 608` o) → **`3 613 611` o** (`147` fichiers, gzip `1 772 315` o) · **`-577 730` o (`-13,8 %`)**, **`-572 293` o gzip (`-24,4 %`)**.
    - **Fontes distribuées** : `68` (`28` `.woff` = `584 584` o + `40` `.woff2` = `858 312` o = `1 442 896` o) → **`40`** (`0` `.woff` + `40` `.woff2` = `858 312` o) · **`-584 584` o (`-40,5 %`)**.
    - **Entrée JS (`index-*.js`)** : `649 037` o (`211 115` o gzip) → **`435 729` o (`135 244` o gzip)** · **`-213 308` o (`-32,9 %` brut / `-35,9 %` gzip)** (alerte Vite `> 500 kB` disparue).
    - **Entrée CSS (`index-*.css`)** : `64 880` o (`12 940` o gzip) → `64 880` o (`12 940` o gzip).
    - **Pack EN différé (`en-*.js`)** : `226 887` o (`81 100` o gzip) → `226 958` o (`81 125` o gzip) · non chargé en FR.
    - **Workers (`font.worker` + `outline.worker`)** : `655 617` o (`235 164` o gzip) → inchangés, non chargés au premier écran.
    - **Premier écran (`#/specimen/inter`)** : `1 105 735` o demandés / `393 092` o transférés (`10` req.) → **`608 544` o demandés / `232 106` o transférés (`10` req.)** · **`-497 191` o (`-45,0 %`)**, **`-160 986` o transférés (`-41,0 %`)**.
    - **Temps d’entrée à froid (médiane sur 5 chargements, profils vierges)** : `DCL 69 ms · FCP 196 ms · ready 321 ms` (runs : `1816, 377, 261, 321, 231 ms`) → **`DCL 28 ms · FCP 88 ms · ready 121 ms`** (runs : `197, 121, 114, 94, 139 ms`).
    - **Première visite d’une autre salle (depuis `#/specimen/inter` vers `#/<salle>/garamond`)** :
        - `Ductus` : `82 891` o / `62 850` o gzip (`376 ms`) → `155 244` o / `89 773` o gzip (`334 ms`, inclut `rooms-inline` `26,9 Ko` gzip une seule fois).
        - `Anatomie` : `926 773` o / `426 645` o gzip (`415 ms`, deux réponses worker captées avant) → `581 914` o / `282 896` o gzip (`341 ms`, inclut `anatomy-room` + `anatomy-comparisons` = `8,1 Ko` gzip).
        - `Fonte` : `534 545` o / `240 597` o gzip (`410 ms`) → `626 572` o / `276 804` o gzip (`349 ms`, inclut les packs FR de Fonte `34,6 Ko` gzip).
    - **Clic « Ouvrir le catalogue en ligne »** : télécharge `GoogleSpecimen-*.js` (`200`) et affiche le champ de recherche.
    - **Parcours des 26 salles** : `0` erreur HTTP, `0` requête en échec, `0` erreur JS, même provenance et licences (`5` fichiers).
- **Fichiers modifiés / nouveaux** :
    - Fontes WOFF2 seules : `src/fonts/faces/{baskerville,bodoni,cinzel,cormorant,courier,inter,jost,libre-franklin,roboto-slab,source-sans,source-serif}.css`.
    - i18n différé : `src/i18n/packs/fr-core.ts`, `src/i18n/room-packs.ts`, `src/i18n/resources/fr/{specimen-room,anatomy-room,rooms-inline,rooms,common}.ts`, `src/i18n/resources/en/common.ts`, `src/i18n/{config,resources,i18next.d}.ts`, `src/components/AtelierShell.tsx`, `src/rooms/registry.ts`, `src/test/setup.ts`.
    - Google Fonts différé : `src/rooms/SpecimenRoom.tsx`, `src/specimen-google/GoogleSpecimen.tsx`.
    - Budget & tests : `scripts/check-bundle-budget.mjs`, `src/i18n/resources.test.ts`, `src/i18n/room-packs.test.ts`.
- **Commandes et preuves** :
    - `npm run format && npm run check` (job Portly `tmp_0ac59284`, exit 0 — `136` fichiers / `696` tests verts, `Bundle: 3.61 Mo (entrée 435.7 Ko), 40 fontes (0.86 Mo), marge 151389 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.`)
    - Banc Playwright Chrome `159.0.8154.6` avant (`tmp_77c361f0`) et après (`tmp_0ac59284`) : 5 chargements à froid + 3 premières visites + clic Google Fonts + balayage des 26 salles (`0` erreur).
    - `node docs/atelier-neon-opus/verifier.mjs` (lancé à la clôture ci-dessous).
- **Essais non réalisés** : temps à froid mesurés sur Chrome macOS local (pas de mesure réseau bridé 3G ni Safari/Firefox dans cette passe).
- **Taille** : `M` réalisée en une session, aucun repli nécessaire.
- **Prochaine action concrète** : ouvrir `0.2` (`V1 · 3` — _Sauvegarder tout le travail pédagogique_). Premier test à relancer : `npm test -- src/i18n/room-packs.test.ts src/i18n/resources.test.ts src/lib/storage-limits-diagnostic.test.ts`.

### 2026-12-26 · Ticket 0.2 — Sauvegarder tout le travail pédagogique

- **Révision de départ** : branche `main`, commit `f4e1ee3` (ticket `0.6` commité en local).
- **Résultat observable et étape terminée** :
    1. **Format versionné `atelier-backup-v1` (`src/lib/atelier-backup.ts`)** :
        - Identifié par `format: "atelier-backup-v1"`, `schemaVersion: 1`, `purpose: "pedagogical-workspace-backup"`, `manifest.distinctFromSubmissionDossier: true` (explicitement distinct du dossier de remise 5.8 `atelier-production-dossier-v1` et de l’export individuel `atelier-project-v1`).
        - Embarque date ISO (`exportedAt`), manifeste (`storageModeAtExport`, `includesInMemoryChanges`, compteurs, bornes, inventaire par projet), espace de travail (`activeByFace` par identifiant stable `project.id`, projets complets avec `id`, `faceId`, `familyName`, dessins `glyphs`/`bold`, `settings`/observations et `revisions` ordonnées avec `id` stable), progression (`learning.completed`), puis **séparément** `preferences` (`readingMode`, `themeMode`, `locale`) et `session` (`place`), et `excludedAssets`.
        - Sérialisation JSON **compacte** (sans indentation `null, 2`, corrigeant le facteur ×3,7 constaté en `0.1`).
        - Capture l’état courant **y compris en mode mémoire** (`storageStatus === 'memory'`), exclut systématiquement les binaires de référence/épreuve/comparaison et assainit tout nom de fichier (`sanitizeAssetFileName`) sans aucun chemin privé, avec instructions de rattachement (`reattachHint`) et empreinte SHA-256 (`contentHash`) quand disponible. Les exports individuels existants restent intacts.
    2. **Bornes explicites documentées (`BACKUP_LIMITS` dans `src/lib/import-limits.ts`, unifiées en octets UTF-8)** :
        - `maxBackupBytes = 64 Mio` UTF-8 (au-delà du seuil historique de `8 Mio` par projet), `maxProjectBytes = 16 Mio` UTF-8, `maxProjects = 100`, `maxRevisionsPerProject = 20`, `maxTotalRevisions = 2 000`, `maxGlyphsPerMaster = 2 048`, `maxCommandsPerGlyph = 20 000`, `maxTotalCommands = 2 000 000`, `maxSettingsPerProject = 512`, `maxTextSettingBytes = 60 000` o UTF-8, `maxExcludedAssets = 512`, `maxJsonDepth = 16`.
    3. **Lecteur de vérification sans écriture (`parseAndVerifyAtelierBackup`, `compareBackupWithCurrent`, `prepareVerifiedAtelierBackup`)** :
        - Relecture automatique sans écriture + comparaison structurelle avec l’état courant **avant** tout téléchargement, affichage de la taille UTF-8 réelle, des bornes, de l’inventaire et des exclusions.
        - Prise en charge de l’annulation (`AbortSignal` / bouton « Annuler » sans téléchargement) et contrôle lecture seule de tout fichier `.json` choisi par l’élève (détection distincte de `truncated-json`, `invalid-json`, `wrong-format`, `unsupported-version`, `too-large`, `invalid-structure` dont fuite de chemin privé ou binaire).
    4. **Accès visible y compris en mode mémoire** :
        - Dialogue lazy-loadé [BackupDialog.tsx](../../src/components/BackupDialog.tsx) (`30,2 Ko` / `9,4 Ko` gzip, hors bundle initial), ouvert depuis **Ressources → Sauvegarde complète** (bureau et mobile), la palette de commandes (`openBackup`), et directement depuis l’alerte [WorkspaceNotice.tsx](../../src/components/WorkspaceNotice.tsx) qui s’affiche automatiquement en mode mémoire (`Sauvegarder tout l’atelier`).
- **Preuves et mesures** :
    - `npm run format && npm run check` (job Portly `tmp_3c890b50`, exit 0 sur le code) : format, `oxlint --deny-warnings`, **138 fichiers / 703 tests verts** (dont 5 tests dans `src/lib/atelier-backup.test.ts` couvrant projets homonymes + jalons + notes accentuées, mode mémoire, exclusions/chemins privés, archive globale > 8 Mio, archive tronquée, formats tiers, version future, dépassement et annulation ; + 2 tests UI dans `src/components/BackupDialog.test.tsx`).
    - **Budget de distribution** : `Bundle: 3.65 Mo (entrée 438.1 Ko), 40 fontes (0.86 Mo), marge 118 058 octets` (`+2,4 Ko` sur l’entrée JS, `+33,3 Ko` au total dont `BackupDialog` différé, largement dans la réserve V1).
    - **Vérification Chrome headless `159.0.8154.6` (job Portly `tmp_8d769018`, exit 0)** : saturation réelle du quota `localStorage` (`5 242 413` car.) sur `#/fonte/garamond` → édition du nom en `'Édition mémoire éàœ — 0.2 (hors quota Chrome)'` → apparition du bouton `Sauvegarder tout l’atelier`, ouverture de `BackupDialog` avec bandeau « Mode mémoire actif » et « Relecture sans écriture validée », téléchargement de `atelier-sauvegarde-2026-12-26.json` (`1 672` o UTF-8) contenant bien le changement en mémoire, et `mobileOverflow: false` à `390 × 844`.
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/lib/atelier-backup.ts`, `src/lib/atelier-backup.test.ts`, `src/components/BackupDialog.tsx`, `src/components/BackupDialog.test.tsx`.
    - Modifiés : `src/lib/import-limits.ts`, `src/lib/theme-preference.ts`, `src/data/commands.ts`, `src/components/WorkspaceNotice.tsx`, `src/components/AtelierShell.tsx`, `src/i18n/resources/fr/common.ts`, `src/i18n/resources/en/common.ts`, `src/rooms/StorageLimitsVisible.test.tsx`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test navigateur exécuté sur Chrome macOS (pas encore sur Safari/Firefox ni lecteur d’écran NVDA/VoiceOver).
- **Taille** : `M` réalisée en une session, aucun repli nécessaire.
- **Prochaine action concrète** : ouvrir `0.3` (`V1 · 4` — _Migrer les projets et jalons dans IndexedDB_, sous-étape `0.3a` adaptateur mémoire et suite de contrat). Premier test à relancer : `npm test -- src/lib/atelier-backup.test.ts src/components/BackupDialog.test.tsx src/lib/project-workspace.test.ts`.

### 2026-12-26 · Ticket 0.3 — Migrer les projets et jalons dans IndexedDB

- **Révision de départ** : branche `main`, commit `417da4a` (ticket `0.2` commité en local).
- **Décisions d’architecture prises** :
    1. **Simulateur IndexedDB partagé sans dépendance externe** : créé dans [src/test/indexeddb-mock.ts](../../src/test/indexeddb-mock.ts) (zéro dépendance supplémentaire dans `package.json`, transactions multi-stores atomiques `meta`/`projects`/`revisions`, rollback complet sur `abort`, injection de pannes `onblocked`, `QuotaExceededError`, suspension `open` pour timeout et coupure par numéro de transaction).
    2. **Façade synchrone conservée et adaptateurs découplés** ([src/lib/workspace-storage.ts](../../src/lib/workspace-storage.ts), [src/lib/project-workspace.ts](../../src/lib/project-workspace.ts)) :
        - Toutes les fonctions exportées de `project-workspace.ts` conservent leur signature et leurs retours immédiats. **Aucun des 138 fichiers de test existants n’a eu besoin d’être modifié** pour la bascule (seul un délai explicite `30_000 ms` a été ajouté au test `R3` 8 Mio dans `storage-limits-diagnostic.test.ts` sous contention CPU parallèle).
        - **0.3a** : contrat `WorkspaceStorageAdapter` + adaptateur mémoire pur (`createMemoryWorkspaceAdapter`) + suite de contrat commune exécutée sur `memory` et `indexeddb` ([src/lib/workspace-storage-contract.test.ts](../../src/lib/workspace-storage-contract.test.ts)).
        - **0.3b** : hydratation asynchrone `hydrateWorkspace()` injectée dans [src/bootstrap.ts](../../src/bootstrap.ts) après `initI18n` et avant `render` (donc avant `ensureProject` et `learning-progress.ts`). En cas d’indisponibilité, de mise à niveau bloquée (`onblocked`) ou de délai dépassé (`5 s`), démarrage en mémoire seule avec `loadError`, verrou `persistenceBlocked` empêchant tout écrasement des données existantes et bouton « Réessayer le chargement » dans [WorkspaceNotice.tsx](../../src/components/WorkspaceNotice.tsx). État `'saving'` (« Écriture en cours… » / « Saving… ») ajouté et câblé dans `WorkspaceNotice`, `FonteRoom`, `PrintmakingPanels`, `EditorialControls` et `td-draft.ts`.
        - **0.3c** : base IndexedDB `atelier-workspace-idb` v1 à trois magasins (`meta`, `projects` sans les jalons, `revisions` indexé `byProject`). La file d’écriture ordonnée et regroupée par projet ne réécrit que le projet modifié (aucune réécriture des projets voisins ni des jalons existants lors de l’édition d’un glyphe). Migration idempotente en 3 phases depuis `atelier-workspace-v1` + `atelier-td-font-v3:*` + `atelier-workspace-recovery-v1` : copie atomique (`state: 'in-progress'`) → relecture et vérification structurelle → marquage `state: 'completed'`, en conservant intactes les clés `localStorage` d’origine sans jamais les réimporter ensuite.
        - **0.3d (bascule et retour arrière)** : `createIndexedDbWorkspaceAdapter` actif par défaut en production ; retour explicite vers l’ancien lecteur sans écraser IndexedDB via `?storage=legacy` ou `localStorage.setItem('atelier-storage-engine', 'legacy')` (après export `atelier-backup-v1` de `0.2` si des projets récents n’existent que dans IndexedDB).
- **Preuves et mesures** :
    - `npm run format && npm run check` (job Portly `tmp_a0755b50`, exit 0) : `oxfmt`, `oxlint --deny-warnings`, **139 fichiers / 715 tests verts** (dont les 10 tests de contrat + migration interrompue aux 3 étapes + blocage/timeout/indisponibilité + coalescence + projet > 8 Mio dans `workspace-storage-contract.test.ts`, et 2 nouveaux tests d’ordre d’hydratation dans `bootstrap.test.ts`).
    - **Budget de distribution** : `Bundle: 3.66 Mo (entrée 450.3 Ko), 40 fontes (0.86 Mo), marge 105 388 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.` (`+12,2 Ko` sur l’entrée JS pour `workspace-storage.ts` + file d’écriture, sous le plafond `470 Ko` et avec `105 Ko` de réserve V1 restante).
    - **Vérification Chrome headless `159.0.8154.6` sur `dist/` réel (job Portly `tmp_a0755b50`, exit 0)** : migration réelle de `atelier-workspace-v1` (2 masters, 1 jalon, note accentuée) + `atelier-learning-v1` vers `atelier-workspace-idb` (`migrationState: "completed"`, `projectCount: 1`, `revisionCount: 1`, `legacyStillPresent: true`), édition en `"Garamond IDB Édité éàœ"`, persistance vérifiée sur 2 rechargements consécutifs sans réimport, lecture de la copie historique intacte avec `?storage=legacy` (`"Garamond Migré IDB"`), puis retour en mode IndexedDB avec `"Garamond IDB Édité éàœ"` intact.
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/lib/workspace-storage.ts`, `src/lib/workspace-storage-contract.test.ts`, `src/test/indexeddb-mock.ts`.
    - Modifiés : `src/lib/project-workspace.ts`, `src/bootstrap.ts`, `src/bootstrap.test.ts`, `src/components/WorkspaceNotice.tsx`, `src/rooms/FonteRoom.tsx`, `src/rooms/PrintmakingPanels.tsx`, `src/lib/atelier-backup.ts`, `src/i18n/resources/fr/{common,rooms-inline,editorial-workshop}.ts`, `src/i18n/resources/en/{common,rooms,editorial-workshop}.ts`, `src/lib/storage-limits-diagnostic.test.ts`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test navigateur IndexedDB exécuté sur Chrome macOS (pas encore rejoué sur Safari/WebKit ni Firefox).
- **Taille** : `L` réalisée en une passe structurée `0.3a`→`0.3d`, repli non déclenché.
- **Prochaine action concrète** : ouvrir `0.4` (`V1 · 5` — _Résoudre les écritures concurrentes_) ou `1.9` (`V1 · 7` — _Choisir entre découvrir, reprendre et dessiner_). Premier test à relancer : `npm test -- src/lib/workspace-storage-contract.test.ts src/bootstrap.test.ts src/lib/project-workspace.test.ts`.

### 2026-12-26 · Ticket 0.4 — Résoudre les écritures concurrentes

- **Révision de départ** : branche `main`, commit `e58f73e` (ticket `0.3` commité en local).
- **Résultat observable et étape terminée** :
    1. **Version par projet, séquence, coalescence de glissement et vidage sur changement de salle** ([src/lib/workspace-storage.ts](../../src/lib/workspace-storage.ts), [src/lib/project-workspace.ts](../../src/lib/project-workspace.ts), [src/App.tsx](../../src/App.tsx)) :
        - Chaque projet porte un compteur `storageVersion` vérifié individuellement, et chaque lot d’écriture porte `baseVersions` (par projet), `sequence` monotone par onglet et `changedFaces` (fusionnant `activeByFace` sans écraser les faces d’un autre onglet).
        - Les événements continus de glissement (`mergeKey`) sont regroupés sur une fenêtre de `120 ms` en mode asynchrone, puis immédiatement vidés (`flushPendingWorkspaceWrite`) lors de tout changement de salle/face (`onRoom`, `onFace`, `onStep`, `onPlace`, `hashchange`), `visibilitychange` (`hidden`) et `pagehide` afin que la dernière valeur soit toujours enregistrée.
    2. **Contrôle transactionnel de révision, synchronisation multi-onglets et ancien onglet `localStorage`** :
        - Dans la transaction `readwrite` IndexedDB (et de manière identique dans l’adaptateur mémoire de contrat), toute écriture dont `storedVersion !== expectedBase` annule atomiquement la transaction (`tx.abort()`), protège la version plus récente sur disque et renvoie un `WorkspaceConflict` avec l’essai local et la version distante complète.
        - Après validation (`tx.oncomplete`), `BroadcastChannel` notifie les autres onglets : les projets indépendants fusionnent sans conflit, tandis qu’une divergence sur un même projet déclenche un conflit en protégeant l’essai local en mémoire.
        - `subscribeExternal` écoute aussi les événements `storage` sur `atelier-workspace-v1` pour signaler un **ancien onglet** écrivant encore dans l’ancien stockage (`source: 'legacy-storage'`).
    3. **Résolution de conflit et persistance navigateur volontaire** ([src/components/WorkspaceNotice.tsx](../../src/components/WorkspaceNotice.tsx), [src/components/ConflictDialog.tsx](../../src/components/ConflictDialog.tsx), [src/lib/storage-persistence.ts](../../src/lib/storage-persistence.ts), [src/components/BackupDialog.tsx](../../src/components/BackupDialog.tsx)) :
        - En cas de conflit, `WorkspaceNotice` affiche l’alerte avec **Comparer** (dialogue lazy `ConflictDialog` montrant les écarts de glyphes, jalons et réglages), **Conserver une copie** (`resolveConflictKeepCopy`, qui crée `<Nom> (copie locale)` tout en gardant la version de l’autre onglet), **Recharger** (`resolveConflictReload`) et **Sauvegarder tout l’atelier** (extraction de la copie mémoire `0.2`).
        - Dans `BackupDialog`, la section **Persistance du navigateur** lit `navigator.storage.persisted()` + `estimate()` sans invite automatique, alerte en cas d’espace faible (`< 50 Mio` ou `> 85 %`), et ne tente `navigator.storage.persist()` que sur clic volontaire, en expliquant refus, indisponibilité et absence de garantie absolue.
- **Preuves et mesures** :
    - `npm run check` (job Portly `tmp_9bef6fde`, exit 0) : `oxfmt`, `oxlint --deny-warnings`, **140 fichiers / 721 tests verts** (dont les 6 tests dédiés dans `src/lib/workspace-concurrency.test.tsx` : coalescence + flush avant changement de salle, deux onglets sur deux projets, conflit transactionnel sur même projet + extraction sauvegarde mémoire + UI Comparer/Conserver copie, ancien onglet `localStorage` + Recharger, contrat mémoire, persistance volontaire / refus / espace faible / indisponible).
    - **Budget de distribution** : `Bundle: 3.68 Mo (entrée 459.5 Ko), 40 fontes (0.86 Mo), marge 86 276 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.` (`+9,2 Ko` sur l’entrée JS, `ConflictDialog` différé, toujours sous les plafonds `470 Ko` et `3,765 Mo`).
    - **Vérification Chrome headless `159.0.8154.6` sur `dist/` réel (job Portly `tmp_9bef6fde`, exit 0)** : profil jetable persistant avec deux vrais onglets (`pageA`, `pageB`) — deux projets distincts (`garamond`, `didot`) sans conflit (`twoProjectsConflictCount: 0`), puis divergence sur `garamond` détectée en direct, ouverture de `ConflictDialog`, clic « Conserver mon essai en copie », arrêt forcé du contexte navigateur et réouverture sur le même profil confirmant la conservation durable des trois projets (`didot:Didot Tab B`, `garamond:Garamond Tab B Concurrent`, `garamond:Garamond Tab A Stale (copie locale)`) et la présence de la section `Persistance du navigateur`.
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/lib/storage-persistence.ts`, `src/components/ConflictDialog.tsx`, `src/lib/workspace-concurrency.test.tsx`.
    - Modifiés : `src/lib/workspace-storage.ts`, `src/lib/project-workspace.ts`, `src/App.tsx`, `src/components/WorkspaceNotice.tsx`, `src/components/BackupDialog.tsx`, `src/i18n/resources/fr/common.ts`, `src/i18n/resources/en/common.ts`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test multi-onglets et arrêt forcé exécutés sur Chrome macOS (pas encore rejoués sur Safari/WebKit ni Firefox).
- **Taille** : `L` réalisée en une passe, comparaison livrée directement sans déclencher le repli.
- **Prochaine action concrète** : ouvrir `0.5` (`V1 · 6` — _Restaurer avec aperçu et retour arrière_). Premier test à relancer : `npm test -- src/lib/workspace-concurrency.test.tsx src/lib/workspace-storage-contract.test.ts src/lib/atelier-backup.test.ts`.

### 2026-12-26 · Ticket 0.5 — Restaurer avec aperçu et retour arrière

- **Révision de départ** : branche `main`, commit `f58d70a` (ticket `0.4` commité en local).
- **Résultat observable et étape terminée** :
    1. **Validation complète, aperçu avant écriture et réattribution stricte** ([src/lib/atelier-restore.ts](../../src/lib/atelier-restore.ts), [src/lib/project-workspace.ts](../../src/lib/project-workspace.ts), [src/lib/learning-progress.ts](../../src/lib/learning-progress.ts)) :
        - `previewAtelierRestore()` valide toute archive `0.2` (`atelier-backup-v1`) sans aucune écriture, classe chaque projet (`addition`, `duplicate`, `collision`), compte les doublons internes (`internalDuplicates`), vérifie la capacité `MAX_PROJECTS` pour les trois stratégies (`add-as-copies`, `skip-duplicates`, `replace-all`), signale le choix de collision dès la seconde restauration de la même archive (`requiresCollisionChoice`), et vérifie les actifs exclus **strictement par empreinte SHA-256 `contentHash` + `faceId` + `slot`** (un fichier local de même nom sans empreinte correspondante est marqué `missing-unmatched-name` et n’est jamais rattaché automatiquement).
        - Correction incidente sur `0.2` ([src/lib/atelier-backup.ts](../../src/lib/atelier-backup.ts)) : `validateGlyphList` acceptait `'figma' | 'reference'` au lieu de `'figma' | 'construction'` (source réelle des glyphes dessinés dans Fonte) et `advance >= 0` au lieu de `> 0` ; aligné sur `project-workspace.ts`.
    2. **Génération atomique, pointeur unique inter-stockages et reprise après coupure** ([src/lib/atelier-restore.ts](../../src/lib/atelier-restore.ts), [src/bootstrap.ts](../../src/bootstrap.ts)) :
        - `executeAtelierRestore()` génère d’abord une sauvegarde de sécurité vérifiée (`prepareVerifiedAtelierBackup`) avant toute mutation, remappe tous les identifiants de projets, jalons et `activeByFace` (en activant les projets nouvellement ajoutés pour qu’ils soient immédiatement visibles même dans un navigateur neuf qui a créé un projet vide `Atelier TD`), écrit un pointeur `'preparing'` (`atelier-restore-journal-v1`), valide la génération complète dans IndexedDB ou mémoire via `applyWorkspaceGeneration()` (sans aucune mutation partielle en cas de refus de quota ou d’échec), publie le pointeur unique `'committed'`, applique progression/préférences/séance puis efface le journal.
        - Au démarrage, [src/bootstrap.ts](../../src/bootstrap.ts) n’importe `atelier-restore.ts` en différé que si `atelier-restore-journal-v1` est présent (`recoverInterruptedRestore()` : ignore `'preparing'` sans modifier les données, ou termine les magasins secondaires pour `'committed'`).
        - `rollbackToSafetyBackup()` restaure l’état exact capturé avant la restauration (projets, identifiants d’origine, jalons, notes accentuées, progression, préférences et séance).
    3. **Interface de restauration et retour arrière en un clic** ([src/components/BackupDialog.tsx](../../src/components/BackupDialog.tsx)) :
        - La section de contrôle de `BackupDialog` (lazy-loadé, hors bundle initial) affiche l’aperçu détaillé (ajouts, doublons exacts, collisions, doublons internes, capacité, actifs exclus avec alerte explicite en cas de nom identique sans concordance SHA-256), le choix explicite de stratégie (`Ajouter en copies`, `Ignorer les doublons exacts`, `Remplacer tout l’atelier` avec sécurité préalable), l’annulation sans écriture, puis le téléchargement de la sauvegarde de sécurité et le bouton **Revenir à l’état précédent**.
- **Preuves et mesures** :
    - `npm run check` (job Portly `tmp_0e8086b1`) + reprise ciblée/build/budget (job Portly `tmp_50c0b87e`, exit 0) : `oxfmt`, `oxlint --deny-warnings`, **141 fichiers / 728 tests verts** (dont 7 tests dédiés dans `src/lib/atelier-restore.test.tsx` couvrant restauration sur navigateur vierge IndexedDB + rechargement, espace occupé + seconde restauration + `replace-all` + retour arrière, refus de rattachement par nom seul vs SHA-256, version future / doublon interne / capacité / annulation sans mutation, refus de quota IndexedDB sans mutation partielle, reprise après coupure `after-prepare` et `after-workspace-commit` via `bootstrap()`, et parcours complet dans `BackupDialog`).
    - **Budget de distribution** : `Bundle: 3.70 Mo (entrée 461.0 Ko), 40 fontes (0.86 Mo), marge 69 625 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.` (`atelier-restore-*.js` reste dans son chunk différé `22,5 Ko` / `7,0 Ko` gzip ; entrée `+1,5 Ko`, sous le plafond `470 Ko`).
    - **Vérification Chrome headless `159.0.8154.6` sur `dist/` réel (job Portly `tmp_50c0b87e`, exit 0)** : export depuis un profil 1 (`Garamond Export 0.5 éàœ` → `atelier-sauvegarde-2026-12-26.json`), aperçu et restauration sur profil 2 vierge, seconde détection de doublon (`collisionWarningVisible: true`), arrêt complet puis réouverture du profil confirmant la persistance IndexedDB (`restoredName: "Garamond Export 0.5 éàœ"`), puis création d’un projet local `Didot Local Avant Remplacement`, remplacement complet, clic « Revenir à l’état précédent » et arrêt/réouverture confirmant `rolledBackDidotName: "Didot Local Avant Remplacement"`.
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/lib/atelier-restore.ts`, `src/lib/atelier-restore.test.tsx`.
    - Modifiés : `src/lib/atelier-backup.ts`, `src/lib/learning-progress.ts`, `src/lib/project-workspace.ts`, `src/bootstrap.ts`, `src/components/BackupDialog.tsx`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test navigateur exécuté sur Chrome macOS (pas encore rejoué sur Safari/WebKit ni Firefox).
- **Taille** : `M` réalisée en une passe, aucun repli nécessaire. Toute la chaîne fiabilité V1 du lot 0 (`0.1 → 0.6 → 0.2 → 0.3 → 0.4 → 0.5`) est désormais validée (6/10 du jalon V1).
- **Prochaine action concrète** : ouvrir `1.9` (`V1 · 7` — _Choisir entre découvrir, reprendre et dessiner_) ou `4.9` (`V1 · 8` — _Transférer un essai de crénage au projet_). Premier test à relancer : `npm test -- src/lib/atelier-restore.test.tsx src/components/BackupDialog.test.tsx src/lib/atelier-backup.test.ts`.

### 2026-12-26 · Ticket 1.9 — Choisir entre découvrir, reprendre et dessiner

- **Révision de départ** : branche `main`, commit `9eb31ac` (ticket `0.5` commité en local).
- **Résultat observable et étape terminée** :
    1. **Accueil à trois entrées sur ouverture sans hash** ([src/components/AtelierWelcome.tsx](../../src/components/AtelierWelcome.tsx), [src/App.tsx](../../src/App.tsx), [src/components/AtelierShell.tsx](../../src/components/AtelierShell.tsx)) :
        - **« Je découvre »** ouvre le premier exemple guidé (`03 Anatomie` sur la famille active), place le focus sur `<main>` et conserve la langue.
        - **« Je reprends »** s’appuie sur le store hydraté (`0.3`) : annonce la salle mémorisée, la famille **et le nom du projet** en une seule activation ; en cas de séance périmée/invalide mais avec un projet significatif présent, retombe proprement sur `11 Fonte` pour ce projet ; en profil vierge, explique où retrouver une séance locale et propose un bouton direct **Restaurer une sauvegarde (.json)** ouvrant `BackupDialog`.
        - **« Je dessine »** ouvre `01 Ductus` sur la famille active et conserve l’historique navigateur (retour arrière vers Spécimen sans boucle).
        - **Accès direct à Spécimen conservé** : Spécimen reste visible juste sous le bandeau d’accueil avec un bouton **Continuer dans Spécimen**, et `?direct=1` garde l’ouverture directe sans bandeau comme point de comparaison pour le pilote `7.1`.
    2. **Priorité des liens partagés et zéro écriture de progression** ([src/lib/learning-progress.ts](../../src/lib/learning-progress.ts)) :
        - Tout lien direct avec hash (`#/echelle/didot`, `#/fonte/garamond`, etc.) ouvre la salle cible sans interposer aucun accueil.
        - `learning-progress.ts` n’écrit plus `atelier-learning-v1` au démarrage quand aucune salle n’est encore validée ; l’ouverture sans hash laisse `atelier-learning-v1` et `atelier-session-place-v1` intacts (`null`).
- **Preuves et mesures** :
    - `npm run check` (job Portly `tmp_96699048`, exit 0) : `oxfmt`, `oxlint --deny-warnings`, **142 fichiers / 733 tests verts** (dont 5 nouveaux tests dans `src/components/AtelierWelcome.test.tsx` couvrant profil vierge sans écriture, « Je découvre » au clavier + retour arrière, « Je dessine », séance périmée avec projet hydraté, lien direct + `?direct=1`, ouverture de `BackupDialog` et « Continuer dans Spécimen » ; tous les 10 tests `App.test.tsx` et 32 tests `AtelierShell.test.tsx` inchangés et verts).
    - **Budget de distribution** : `Bundle: 3.70 Mo (entrée 465.6 Ko), 40 fontes (0.86 Mo), marge 64 426 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.` (sous les plafonds `470 Ko` et `3,765 Mo`).
    - **Vérification Chrome headless `159.0.8154.6` sur `dist/` réel (job Portly `tmp_96699048`, exit 0)** : profil vierge sans hash (`freshLearningNull: true`, `freshSessionNull: true`, `overflowDesktop: false`, `overflowMobile: false` à `390 × 844`), clic « Je dessine » + `goBack()` vers `#/specimen/inter`, lien direct `#/fonte/garamond` sans accueil (`welcomeOnDirectLink: 0`), saisie de `Garamond Accueil 1.9`, fermeture/réouverture du navigateur puis reprise en un clic depuis « Je reprends » (`resumedFamilyName: "Garamond Accueil 1.9"`).
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/components/AtelierWelcome.tsx`, `src/components/AtelierWelcome.test.tsx`.
    - Modifiés : `src/App.tsx`, `src/components/AtelierShell.tsx`, `src/lib/learning-progress.ts`, `src/i18n/resources/fr/common.ts`, `src/i18n/resources/en/common.ts`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test navigateur exécuté sur Chrome macOS ; observation humaine prévue pendant le pilote `7.1` (et écoute lecteur d’écran en `1.10`).
- **Taille** : `S` confirmée (1 session), aucun repli nécessaire.
- **Prochaine action concrète** : ouvrir `4.9` (`V1 · 8` — _Transférer un essai de crénage au projet_). Premier test à relancer : `npm test -- src/components/AtelierWelcome.test.tsx src/App.test.tsx`.

### 2026-12-26 · Ticket 4.9 — Transférer un essai de crénage au projet

- **Révision de départ** : branche `main`, commit `896794c` (ticket `1.9` commité et poussé sur `origin/main`).
- **Résultat observable et étape terminée** :
    1. **Modèle de crénage par master en unités de fonte et conversion explicite** ([src/lib/kerning.ts](../../src/lib/kerning.ts), [src/lib/kerning-layout.ts](../../src/lib/kerning-layout.ts)) :
        - Stockage optionnel `kerning?: { regular: KerningPairEntry[]; bold: KerningPairEntry[] }` par paires ordonnées `(left, right)` avec valeur entière signée en unités de la fonte (`±2 000 u`), justification facultative (`note`), `sourceFaceId` et indicateur `needsReview`. Toute mise à zéro supprime la paire.
        - Conversion explicite des millièmes de cadratin de l’exercice (`practiceToFontUnits(milliEm, unitsPerEm)`) : ex. `−65 ‰ × 1 000 UPM = −65 u`, `−65 ‰ × 2 048 UPM = −133 u`.
        - Disposition `layoutPersonalWord()` strictement ordonnée sur les glyphes dessinés de l’élève : dans « AVAL », `AV` décale `V` sans toucher `VA` ni la paire témoin `AL`, et **les avances propres (`advance`) de chaque glyphe restent inchangées**.
        - Garde anti-doublon `PERSONAL_CSS_KERNING_GUARD` (`fontKerning: 'none'`, `fontFeatureSettings: '"kern" 0'`) appliquée aux exemples HTML, tandis que la prévisualisation de la fonte personnelle rend directement les contours SVG.
    2. **Persistance, historique, jalons, aller-retour et rétrocompatibilité** ([src/lib/project-workspace.ts](../../src/lib/project-workspace.ts), [src/lib/td-draft.ts](../../src/lib/td-draft.ts), [src/lib/atelier-backup.ts](../../src/lib/atelier-backup.ts), [src/lib/atelier-restore.ts](../../src/lib/atelier-restore.ts)) :
        - Intégration complète dans `project-workspace.ts` (Annuler/Rétablir, jalons, duplication, export/import `atelier-project-v1`, détection de conflit), IndexedDB (`splitProject`/`assembleWorkspace`), sauvegarde `0.2` et restauration `0.5`.
        - Toute ancienne sauvegarde ou ancien projet sans champ `kerning` s’ouvre proprement avec `{ regular: [], bold: [] }`.
    3. **Séparation démonstration / « Essayer dans ma fonte »** ([src/rooms/KerningPractice.tsx](../../src/rooms/KerningPractice.tsx), [src/i18n/resources/fr/drawing-practice.ts](../../src/i18n/resources/fr/drawing-practice.ts), [src/i18n/resources/en/drawing-practice.ts](../../src/i18n/resources/en/drawing-practice.ts)) :
        - La démonstration sur la face du cours reste isolée en haut (`AV`, `VA`, `To`).
        - La section **« Essayer dans ma fonte »** affiche la conversion explicite en unités de fonte, contrôle la présence effective des deux glyphes dans le master choisi (`Regular (400)` / `Bold (700)`), transfère la paire avec alerte de vérification optique (`needsReview`, bouton **Marquer vérifiée**), édite valeur signée + justification, propose **Supprimer la paire / Annuler / Rétablir**, affiche la preuve SVG à deux corps (corps d’affiche `48 px` + corps de lecture `18 px` sur `AVAL`, `VALA`, `Total`) et rappelle honnêtement que l’écriture UFO/GPOS intervient en `4.10`.
- **Preuves et mesures** :
    - `npm run check` (job Portly `tmp_e4f1a7c2`, exit 0 sur `npm run check`) : `oxfmt`, `oxlint --deny-warnings`, **143 fichiers / 737 tests verts** (dont 4 tests dédiés dans `src/lib/kerning.test.tsx` couvrant conversion UPM, `AV`/`VA`/`To`/témoin `AL` sur `AVAL` sans altérer `advance`, zéro/suppression, masters Regular/Bold indépendants, Annuler/Rétablir, jalons, aller-retour portable + `0.2`/`0.5`, rétrocompatibilité ancienne sauvegarde vide, et parcours UI complet dans `KerningPractice.tsx` + `KerningPractice.test.tsx` inchangé et vert).
    - **Budget de distribution** : `Bundle: 3.72 Mo (entrée 468.9 Ko), 40 fontes (0.86 Mo), marge 46 975 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.` (sous les plafonds `470 Ko` et `3,765 Mo` ; `kerning-layout.ts` et `KerningPractice` restent différés).
    - **Vérification Chrome headless `159.0.8154.6` sur `dist/` réel (job Portly `tmp_82c8b940`, exit 0)** : migration d’un ancien projet sans champ `kerning`, réglage `−65 ‰` → `Transférer AV (-65 u) dans ma fonte`, alerte de révision (`reviewNoticeVisible: true`), preuves `AVAL` à deux corps (`displayProofVisible: true`, `textProofVisible: true`), master Bold vide indépendant (`boldEmptyVisible: true`), `overflowMobile: false` à `390 × 844`, fermeture/réouverture du profil confirmant `persistedValue: -65` en IndexedDB.
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/lib/kerning.ts`, `src/lib/kerning-layout.ts`, `src/lib/kerning.test.tsx`.
    - Modifiés : `src/lib/project-workspace.ts`, `src/lib/td-draft.ts`, `src/lib/atelier-backup.ts`, `src/lib/atelier-restore.ts`, `src/rooms/KerningPractice.tsx`, `src/i18n/resources/fr/drawing-practice.ts`, `src/i18n/resources/en/drawing-practice.ts`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test navigateur exécuté sur Chrome macOS (pas encore sur Safari/WebKit ni Firefox).
- **Taille** : `M` réalisée en une passe, aucun repli nécessaire.
- **Prochaine action concrète** : ouvrir `4.10` (`V1 · 9` — _Vérifier le crénage dans les fontes livrées_, découpé en `4.10a` UFO `kerning.plist`, `4.10b` GPOS paire constante TTF, `4.10c` OTF, `4.10d` valeurs variables selon la graisse). Premier test à relancer : `npm test -- src/lib/kerning.test.tsx src/rooms/KerningPractice.test.tsx src/lib/variable-ttf.test.ts`.

### 2026-12-26 · Ticket 4.10 — Vérifier le crénage dans les fontes livrées

- **Révision de départ** : branche `main`, commit `9d9e237` (ticket `4.9` commité et poussé sur `origin/main`).
- **Résultat observable et étape terminée** (les quatre sous-étapes `4.10a → 4.10d` livrées sans repli) :
    1. **`4.10a` — Sources UFO (`kerning.plist`)** ([src/lib/ufo.ts](../../src/lib/ufo.ts), [src/lib/fonte-exports.ts](../../src/lib/fonte-exports.ts), [src/lib/variable-exports.ts](../../src/lib/variable-exports.ts)) :
        - `ufoKerningPlist()` et `ufoFiles()` écrivent `<master>.ufo/kerning.plist` (format UFO 3 XML plist) pour Regular et Bold séparément, en filtrant les paires nulles ou visant des glyphes absents du master exporté.
    2. **`4.10b` — Crénage GPOS constant dans la TTF variable** ([src/lib/opentype-kerning.ts](../../src/lib/opentype-kerning.ts), [src/lib/variable-ttf.ts](../../src/lib/variable-ttf.ts)) :
        - `buildKerningTables()` génère une table `GPOS` v1.0 (`DFLT` + `latn`, feature `kern`, lookup Type 2 `PairPosFormat1`, `valueFormat1 = 0x0004`) intégrée au répertoire trié de `compileVariableFont()` avec sommes de contrôle SFNT exactes (`0xb1b0afba`).
    3. **`4.10c` — Injection `GPOS` dans l’OTF statique (`OTTO`)** ([src/lib/opentype-kerning.ts](../../src/lib/opentype-kerning.ts), [src/lib/compile-font-core.ts](../../src/lib/compile-font-core.ts), [src/lib/compile-font-protocol.ts](../../src/lib/compile-font-protocol.ts), [src/lib/font.worker.ts](../../src/lib/font.worker.ts), [src/lib/compile-font.ts](../../src/lib/compile-font.ts)) :
        - `injectSfntTables()` ajoute la table `GPOS` au binaire `OTTO` produit par `opentype.js`, retrie le répertoire, aligne sur 4 octets et recalcule toutes les sommes de contrôle + `head.checkSumAdjustment`.
        - Regular/Italic OTF embarquent `kerning.regular` ; une instance statique exportée à une graisse `wght` (`downloadVariableInstance`) embarque les paires linéairement interpolées (`interpolateKerningPairs`) et figées à cette graisse.
    4. **`4.10d` — Crénage variable selon la graisse (`GPOS PairPosFormat2` + `GDEF v1.3 ItemVariationStore`)** ([src/lib/opentype-kerning.ts](../../src/lib/opentype-kerning.ts), [src/lib/variable-ttf.ts](../../src/lib/variable-ttf.ts), [src/lib/use-variable-face.ts](../../src/lib/use-variable-face.ts)) :
        - Quand au moins une paire diffère entre Regular et Bold, `buildKerningTables()` émet `GPOS` `PairPosFormat2` (`valueFormat1 = 0x0044`, `X_ADVANCE | X_ADVANCE_DEVICE` pointant vers des tables `VariationIndex` `deltaFormat = 0x8000`) et `GDEF` v1.3 (en-tête 18 octets + `ItemVariationStore` sur l’axe `wght` `[0.0, 1.0, 1.0]`).
        - **Décision technique vérifiée sur quatre moteurs** : `PairPosFormat1` présentant une divergence connue d’offset de base pour `VariationIndex` entre `fontkit` (base `PairPosFormat1`) et HarfBuzz/Chrome/CoreText (base `PairSet`, vérifié sur `/System/Library/Fonts/NewYork.ttf`), le recours à `PairPosFormat2` (où `ValueRecord` réside directement dans le sous-tableau) garantit une interprétation rigoureusement identique sur tous les moteurs de composition.
    5. **Transparence par format avant téléchargement** ([src/lib/kerning-export-summary.ts](../../src/lib/kerning-export-summary.ts), [src/components/KerningExportNotice.tsx](../../src/components/KerningExportNotice.tsx), [src/rooms/FonteRoom.tsx](../../src/rooms/FonteRoom.tsx), [src/rooms/VariableFontRoom.tsx](../../src/rooms/VariableFontRoom.tsx)) :
        - Affiche avant téléchargement le nombre de paires incluses (Regular / Bold), le comportement exact par format (UFO `kerning.plist`, OTF statique `GPOS` figé à `wght`, TTF variable `GPOS` + `GDEF ItemVariationStore`) et les paires omises si des glyphes manquent.
- **Dossier témoin — valeurs attendues vs observées** (`AV`: Regular `−80`, Bold `−40` ; `To`: Regular `−50`, Bold `−20` ; `VA` inverse `0` ; `AL` témoin `0` ; `1 000 UPM`) :
    - **Relecture `fontkit`** (`Garamond-Kern410-VF.ttf` + `Garamond-Kern410-Regular.otf`) :
        - `VF wght=400` : `AV = −80` (att. `−80`), `To = −50` (att. `−50`), `VA = 0`, `AL = 0`.
        - `VF wght=550` : `AV = −60` (att. `−60`), `To = −35` (att. `−35`), `VA = 0`, `AL = 0`.
        - `VF wght=700` : `AV = −40` (att. `−40`), `To = −20` (att. `−20`), `VA = 0`, `AL = 0`.
        - `OTF Regular` : `AV = −80`, `To = −50`, `VA = 0`, `AL = 0` (`opentype.js` confirme également `−80`, `−50`, `0`).
    - **Relecture HarfBuzz CLI (`hb-shape 15.0.0`, `--features=kern=1` vs `kern=0` sur `AVAL`)** :
        - `wght=400` : `gid2` `560` vs `640` → **`−80`**.
        - `wght=550` : `gid2` `600` vs `660` → **`−60`**.
        - `wght=700` : `gid2` `640` vs `680` → **`−40`**.
        - `OTF Regular` : `A` `560` vs `640` → **`−80`**.
    - **Relecture Chrome headless `159.0.8154.6` (`FontFace` + OTS + Blink/HarfBuzz à `1 000 px`, `font-kerning: normal` vs `none`, 0 avertissement console)** :
        - `VF` : `AV` = **`−80` / `−60` / `−40 px`** à `400 / 550 / 700` ; `To` = **`−50` / `−35` / `−20 px`** à `400 / 550 / 700` ; `VA = 0 px`, `AL = 0 px`.
        - `OTF` : `AV = −80 px`, `To = −50 px`, `VA = 0 px`.
- **Preuves et mesures** :
    - `npm run check` + vérification Chrome/HarfBuzz (`verify-4-10-chrome.mjs`, job Portly `tmp_0c05352d`, exit 0) : `oxfmt`, `oxlint --deny-warnings`, **144 fichiers / 742 tests verts** (dont les 5 tests dédiés dans `src/lib/opentype-kerning.test.tsx`).
    - **Budget de distribution** : `Bundle: 3.73 Mo (entrée 468.9 Ko), 40 fontes (0.86 Mo), marge 33 477 octets ; licences 5 fichiers ; 71 empreintes locales contrôlées.` (**`+0` octet sur l’entrée JS**).
- **Fichiers modifiés / nouveaux** :
    - Nouveaux : `src/lib/opentype-kerning.ts`, `src/lib/kerning-export-summary.ts`, `src/components/KerningExportNotice.tsx`, `src/lib/opentype-kerning.test.tsx`.
    - Modifiés : `src/lib/ufo.ts`, `src/lib/variable-ttf.ts`, `src/lib/compile-font-core.ts`, `src/lib/compile-font-protocol.ts`, `src/lib/font.worker.ts`, `src/lib/compile-font.ts`, `src/lib/fonte-exports.ts`, `src/lib/variable-exports.ts`, `src/lib/use-variable-face.ts`, `src/rooms/FonteRoom.tsx`, `src/rooms/VariableFontRoom.tsx`, `src/i18n/resources/fr/drawing-practice.ts`, `src/i18n/resources/en/drawing-practice.ts`, `docs/atelier-neon-opus/SUIVI.md`.
- **Essais non réalisés** : test navigateur exécuté sur Chrome macOS + `hb-shape 15.0.0` + `fontkit` + `opentype.js` (pas encore rejoué dans Safari/Firefox ni après l’extension multi-axes `4.7`).
- **Taille** : `L` réalisée en une passe structurée `4.10a → 4.10d`, repli non déclenché. Les **9 tickets techniques du jalon V1 (`0.1, 0.6, 0.2, 0.3, 0.4, 0.5, 1.9, 4.9, 4.10`) sont tous validés**.
- **Prochaine action concrète** : mener l’observation humaine du pilote **`7.1` (`V1 · 10` — _Observer trois à cinq élèves sur le parcours actuel_)** pour clôturer le jalon V1 et arbitrer la suite (`V2`). Premier test à relancer : `npm test -- src/lib/opentype-kerning.test.tsx src/lib/kerning.test.tsx src/lib/variable-ttf.test.ts`.

### 2026-12-26 · Ticket 7.1 — Protocole de pilote préparé (À vérifier)

- **Révision de départ** : branche `main`, commit `69ebaeb` (les 9 tickets techniques du jalon V1 validés et poussés).
- **Résultat observable et étape terminée** :
    - Protocole prêt à l’emploi rédigé dans [PILOTE-7-1-PROTOCOLE.md](PILOTE-7-1-PROTOCOLE.md) : cadre éthique et consentement anonymisé (`E1`–`E5`), préparation sur deux profils vierges jetables (Profil A travail + Profil B reprise), comparaison `/` (`1.9`) vs `/?direct=1`, frontière explicite entre le périmètre V1 livré et le futur lot 2, scénario en 6 tâches séquentielles (`T0` à `T6`, dont les 5 consignes de référence + vérification de la reprise `0.2`/`0.5` et du crénage `4.9`/`4.10`), codage des obstacles (`P`/`I`/`B`/`H`) et règles de décision (perte de données en priorité absolue, règle des deux occurrences).
    - Cahier de résultats réels strictement séparé dans [PILOTE-7-1-RESULTATS.md](PILOTE-7-1-RESULTATS.md) : vierge, fiches `E1`–`E5`, synthèse en effectifs bruts sans extrapolation, tableau _obstacle → hypothèse vérifiable → correctif_, et gabarit d’arbitrage fin de jalon V1.
- **Ce qui manque pour passer à « Validé »** : conduire les **3 à 5 séances réelles** avec des élèves/débutants sur la révision `69ebaeb`, renseigner [PILOTE-7-1-RESULTATS.md](PILOTE-7-1-RESULTATS.md), puis soumettre la proposition d’arbitrage V2 au responsable du projet. Aucune observation supposée n’a été saisie.
- **Fichiers modifiés / nouveaux** : `docs/atelier-neon-opus/PILOTE-7-1-PROTOCOLE.md`, `docs/atelier-neon-opus/PILOTE-7-1-RESULTATS.md`, `docs/atelier-neon-opus/SUIVI.md`.
- **Prochaine action concrète** : mener les 3 à 5 séances humaines avec [PILOTE-7-1-PROTOCOLE.md](PILOTE-7-1-PROTOCOLE.md) (ou arbitrer dès maintenant le déblocage d’un ticket V2 indépendant si souhaité).

### 2026-12-30 · Ticket 2.11 — Garder ses essais et une lecture continue (Validé)

- **Révision de départ** : `main` à `2189177`, modifications non commitées.
- **Résultat observable** : les essais restent en mémoire par lettre, outil et mode, y compris en changeant de salle ou de famille. Ils disparaissent au rechargement, la conservation durable relève de 2.1. « Superposer les autres outils » affiche les autres essais en couleur. La lecture suit une position unique, avec Pause, Reprendre et Recommencer. La consigne suit la phase, poser, tracer, lever.
- **Tests** : deux tests écrits avant la correction ont échoué, perte du mode et de l’essai, recul de 89 à 5. Ils passent après correction, avec trois tests de la chronologie.
- **Chrome 159 sans fenêtre** : positions relevées sur le _n_ pendant dix changements de vitesse, 0, 0, 47, 86, 100, 100, 100, 100, 104, 123. Aucun recul, fin à 200 sur 200, pause stable. Essais au bec et à la plume pointue visibles ensemble après trois allers-retours. En mouvement réduit, seules les étapes complètes 100 et 200 apparaissent. Aucun débordement à 390 px, aucune erreur de console. Accessibilité de Ductus sans anomalie en clair, sombre et couleurs forcées.
- **Suite complète** : 733 tests verts sur 748 en une passe. Les 15 autres ont dépassé leur délai sur une machine très chargée. Leurs 15 fichiers, 74 tests, passent en relance avec trois processus et un délai de 90 s. Types, lint et construction réussis.
- **Poids** : entrée 469,4 Ko pour un plafond de 470 Ko, marge totale 28 139 octets contre 33 477 avant. La cible de 2.12 passe de 25 à 20 Ko. Mesurer dès 2.12a.
- **Non essayé** : Safari, Firefox et stylet réel.
- **Fichiers** : `src/lib/ductus-timeline.ts`, `src/lib/ductus-trials.ts`, `src/rooms/DuctusRoomPractice.tsx`, `src/rooms/DuctusRoom.tsx`, `src/rooms/DuctusRoom.css` et leurs tests.
- **Prochaine action** : 7.9. Premier test à relancer, `npm test -- src/rooms/DuctusRoom.test.tsx src/lib/ductus-timeline.test.ts`.

### 2026-12-30 · Ticket 7.9 — Corriger ce qui induit l’élève en erreur (Validé)

- **Révision de départ** : `f3b5767`, ticket 2.11 compris.
- **Approche** : le transfert reprend la note de la paire cible dans le master choisi. Une nouvelle paire part sans note.
- **Optique** : troisième réponse « Les deux dessins sont identiques ». La correction suit le curseur et sépare longueur de la ligne, espacement et dessin des lettres.
- **Renvois** : le message de glyphe absent prend son numéro dans le registre et ouvre la salle 12. Un second renvoi faux a été trouvé, la salle 10 annonçait « Construire un glyphe » en salle 11. Il est corrigé dans les deux langues. `src/i18n/room-references.test.ts` compare au registre les numéros écrits dans les catalogues, les renvois de fin de salle, les noms entre parenthèses et les titres de salle.
- **Crénage** : l’Épreuve compilait réellement le brouillon sans les paires. Elles sont transmises à l’écran et dans le fichier HTML. Les textes d’Épreuve et le guide sont à jour.
- **Tests** : neuf échecs avant correction, 51 tests ciblés verts après. Types, lint et construction réussis. Accessibilité sans anomalie pour Optique, Approche et Épreuve, en clair et en sombre.
- **Chrome 159 sans fenêtre** : AV mesuré à 1 260 px sans crénage et 1 180 px avec −80, à 1 000 px. À graisse égale, la ligne d’Optique passe de 274 à 217 px entre opsz 9 et 144.
- **T1 à T5 rejoués par le modèle**, sans valeur d’observation d’élève. Second trait du _n_ repéré, _n_ et _o_ créés, paire « no » à −40 avec sa note, brouillon d’Épreuve avec une paire, sauvegarde relue dans un profil isolé avec valeur et note intactes. Aucune erreur de console.
- **Poids** : entrée 469,4 Ko, marge totale 26 734 octets.
- **Non essayé** : Safari et Firefox.
- **Prochaine action** : séances 7.1 avec de vrais élèves, et 2.12a en parallèle. Premier test à relancer, `npm test -- src/i18n/room-references.test.ts src/lib/kerning.test.tsx src/rooms/EpreuveRoom.test.tsx`.

### 2026-12-31 · Ticket 2.12a — La plume seule (étape livrée, ticket En cours)

- **Révision de départ** : `4a93a76`, modifications non commitées.
- **Résultat observable** : une plume inclinée trace la lettre. Chaque outil a son bec. L’ombre garde sa pointe à l’endroit où la plume va se poser et s’écarte pendant la levée. En l’air, la plume devient translucide et les repères passent devant elle. « Montrer la plume » la masque. La planche porte la mention « Un geste possible, à un rythme simulé. »
- **Méthode** : `penPose` donne la position au sol et la hauteur. L’encre s’arrête au point exact de la pointe, entre deux points du tracé si besoin.
- **Précision** : tests sur 100 positions de _n_, _o_ et _é_ avec les trois outils, écart au trajet inférieur à 0,1 unité. Dans Chrome 159, au bec, écart maximal de 0,006 unité entre la pointe affichée et la fin de l’encre, 97 ou 98 positions par lettre. Aucune encre pendant les levées, aucun saut entre deux trames.
- **Fluidité** : 16,7 ms par trame, médiane et 95e centile. Occupation du fil principal, 16,0 % avec la plume et 11,6 % sans.
- **Poids** : marge totale 23 901 octets contre 26 734 avant, soit 2,8 Ko. Il reste environ 17 Ko sur les 20 prévus pour la main.
- **Contrôles** : accessibilité de Ductus sans anomalie en clair, sombre et couleurs forcées. Aucun débordement à 390 px. En mouvement réduit, une image fixe par trait.
- **Non essayé** : Safari et Firefox.
- **Fichiers** : `src/lib/ductus-pen.ts`, `src/rooms/DuctusPen.tsx`, `src/lib/ductus-timeline.ts`, `src/rooms/DuctusRoomPractice.tsx`, `src/rooms/DuctusRoom.css` et leurs tests.
- **Prochaine action** : relecture visuelle par le responsable, puis 2.12b, la main droite calculée depuis la pointe.
