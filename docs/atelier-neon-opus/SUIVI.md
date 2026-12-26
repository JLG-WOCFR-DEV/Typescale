# Journal de réalisation · Neon / Opus

[Plan](../../ROADMAP-NEON-OPUS.md) · [Messages de reprise](PILOTAGE.md) · [Contrôles communs](RECETTE.md)

**Point de départ** — `2140de9`, révision du plan le 26 décembre 2026. Le tableau suit les travaux de ce plan uniquement. L’état initial « À faire » inclut la vérification des acquis. Il ne signifie pas que les salles ou les outils mentionnés sont absents.

**Première action** — ouvrir [0.1](00-fiabilite.md#ticket-0-1) et reproduire les limites de sauvegarde sur profils jetables. Une fois la réalisation commencée, consulter le bloc daté le plus récent en bas du fichier.

## Reprendre en une minute

1. Lire le dernier bloc daté. Faire passer le [contrôle du suivi](PILOTAGE.md) pour retrouver les tickets accessibles.
2. Finir d’abord tout ticket « En cours », que le contrôle affiche en premier. Sinon prendre le premier ticket disponible du [jalon V1](../../ROADMAP-NEON-OPUS.md#jalon-v1). Pour une reprise après interruption, vérifier le diff avant de changer de ticket.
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

| ID  | Travail                                                                                | Prérequis       | Taille | Jalon  | État    | Dernière preuve |
| --- | -------------------------------------------------------------------------------------- | --------------- | ------ | ------ | ------- | --------------- |
| 0.1 | [Reproduire les limites de sauvegarde](00-fiabilite.md#ticket-0-1)                     | aucun prérequis | S      | V1 · 1 | À faire | —               |
| 0.2 | [Sauvegarder tout le travail pédagogique](00-fiabilite.md#ticket-0-2)                  | 0.1             | M      | V1 · 3 | À faire | —               |
| 0.3 | [Migrer les projets et jalons dans IndexedDB](00-fiabilite.md#ticket-0-3)              | 0.2             | L      | V1 · 4 | À faire | —               |
| 0.4 | [Résoudre les écritures concurrentes](00-fiabilite.md#ticket-0-4)                      | 0.3             | L      | V1 · 5 | À faire | —               |
| 0.5 | [Restaurer avec aperçu et retour arrière](00-fiabilite.md#ticket-0-5)                  | 0.4             | M      | V1 · 6 | À faire | —               |
| 0.6 | [Mesurer le chargement et éliminer les doublons de fontes](00-fiabilite.md#ticket-0-6) | 0.1             | M      | V1 · 2 | À faire | —               |
| 0.7 | [Rouvrir le cours avec le réseau coupé](00-fiabilite.md#ticket-0-7)                    | 0.6             | L      | Après  | À faire | —               |
| 0.8 | [Automatiser le parcours de récupération](00-fiabilite.md#ticket-0-8)                  | 0.5, 0.7        | M      | Après  | À faire | —               |

## Lot 1

| ID   | Travail                                                                        | Prérequis       | Taille | Jalon  | État    | Dernière preuve |
| ---- | ------------------------------------------------------------------------------ | --------------- | ------ | ------ | ------- | --------------- |
| 1.1  | [Établir la référence des 26 salles](01-interface.md#ticket-1-1)               | aucun prérequis | M      | Après  | À faire | —               |
| 1.2  | [Aligner les commandes et sécuriser leurs états](01-interface.md#ticket-1-2)   | 1.1             | M      | Après  | À faire | —               |
| 1.3  | [Entrer et sortir de l’atelier plein écran](01-interface.md#ticket-1-3)        | 1.2             | M      | Après  | À faire | —               |
| 1.4  | [Rendre les panneaux réglables](01-interface.md#ticket-1-4)                    | 1.3             | M      | Après  | À faire | —               |
| 1.5  | [Ajuster les planches et enrichir Projection](01-interface.md#ticket-1-5)      | 1.4             | L      | Après  | À faire | —               |
| 1.6  | [Comparer deux états avec un séparateur](01-interface.md#ticket-1-6)           | 1.3             | M      | Après  | À faire | —               |
| 1.7  | [Feuilleter les jalons sans les restaurer](01-interface.md#ticket-1-7)         | 1.6             | M      | Après  | À faire | —               |
| 1.8  | [Vérifier l’interface complète](01-interface.md#ticket-1-8)                    | 1.5, 1.7        | M      | Après  | À faire | —               |
| 1.9  | [Choisir entre découvrir, reprendre et dessiner](01-interface.md#ticket-1-9)   | 0.3             | S      | V1 · 7 | À faire | —               |
| 1.10 | [Faire écouter les parcours clés](01-interface.md#ticket-1-10)                 | 1.5, 1.9        | M      | Après  | À faire | —               |
| 1.11 | [Isoler les responsabilités du shell et de Fonte](01-interface.md#ticket-1-11) | 1.8             | M      | Après  | À faire | —               |

## Lot 2

| ID   | Travail                                                                              | Prérequis | Taille | Jalon | État    | Dernière preuve |
| ---- | ------------------------------------------------------------------------------------ | --------- | ------ | ----- | ------- | --------------- |
| 2.1  | [Conserver un essai exploitable](02-dessin.md#ticket-2-1)                            | 1.3       | M      | Après | À faire | —               |
| 2.2  | [Comparer les trajectoires sans confondre les erreurs](02-dessin.md#ticket-2-2)      | 2.1       | M      | Après | À faire | —               |
| 2.3  | [Donner un conseil actionnable dans Ductus](02-dessin.md#ticket-2-3)                 | 2.2       | M      | Après | À faire | —               |
| 2.4  | [Passer du squelette à l’encre, puis aux points](02-dessin.md#ticket-2-4)            | 2.3       | M      | Après | À faire | —               |
| 2.5  | [Créer un n et un o depuis l’essai](02-dessin.md#ticket-2-5)                         | 2.4       | L      | Après | À faire | —               |
| 2.6  | [Construire des familles de formes](02-dessin.md#ticket-2-6)                         | 2.5       | M      | Après | À faire | —               |
| 2.7  | [Apprendre à corriger les contours dans l’éditeur et Figma](02-dessin.md#ticket-2-7) | 2.5       | M      | Après | À faire | —               |
| 2.8  | [Étendre et contrôler les 119 caractères](02-dessin.md#ticket-2-8)                   | 2.6, 2.7  | L      | Après | À faire | —               |
| 2.9  | [Dessiner avec la pression du stylet](02-dessin.md#ticket-2-9)                       | 2.1, 2.4  | M      | Après | À faire | —               |
| 2.10 | [Utiliser un dessin sur papier comme calque](02-dessin.md#ticket-2-10)               | 2.5, 0.5  | M      | Après | À faire | —               |

## Lot 3

| ID  | Travail                                                              | Prérequis                    | Taille | Jalon | État    | Dernière preuve |
| --- | -------------------------------------------------------------------- | ---------------------------- | ------ | ----- | ------- | --------------- |
| 3.1 | [Partager la mécanique d’exercice](03-regard.md#ticket-3-1)          | 1.2                          | M      | Après | À faire | —               |
| 3.2 | [Trouver l’intrus dans un dessin](03-regard.md#ticket-3-2)           | 3.1                          | S      | Après | À faire | —               |
| 3.3 | [Corriger l’espace dans un mot](03-regard.md#ticket-3-3)             | 3.1                          | S      | Après | À faire | —               |
| 3.4 | [Reconnaître une famille sans lire son nom](03-regard.md#ticket-3-4) | 3.1                          | S      | Après | À faire | —               |
| 3.5 | [Diagnostiquer une page composée](03-regard.md#ticket-3-5)           | 3.1                          | M      | Après | À faire | —               |
| 3.6 | [Choisir un duo pour une commande](03-regard.md#ticket-3-6)          | 3.1                          | S      | Après | À faire | —               |
| 3.7 | [Comparer deux versions à l’aveugle](03-regard.md#ticket-3-7)        | 1.7, 3.1                     | M      | Après | À faire | —               |
| 3.8 | [Composer une séance de quinze minutes](03-regard.md#ticket-3-8)     | 3.2, 3.3, 3.4, 3.5, 3.6, 3.7 | M      | Après | À faire | —               |

## Lot 4

| ID   | Travail                                                                        | Prérequis | Taille | Jalon  | État    | Dernière preuve |
| ---- | ------------------------------------------------------------------------------ | --------- | ------ | ------ | ------- | --------------- |
| 4.1  | [Inspecter les contours sans les modifier](04-variable.md#ticket-4-1)          | 1.2       | M      | Après  | À faire | —               |
| 4.2  | [Explorer les axes réellement présents avec Effect](04-variable.md#ticket-4-2) | 1.2       | M      | Après  | À faire | —               |
| 4.3  | [Voir les points se déplacer entre les masters](04-variable.md#ticket-4-3)     | 4.1       | M      | Après  | À faire | —               |
| 4.4  | [Trouver les déformations intermédiaires](04-variable.md#ticket-4-4)           | 4.2, 4.3  | M      | Après  | À faire | —               |
| 4.5  | [Concevoir un format de projet multi-axes](04-variable.md#ticket-4-5)          | 4.4, 0.5  | L      | Après  | À faire | —               |
| 4.6  | [Dessiner un deuxième axe de largeur](04-variable.md#ticket-4-6)               | 4.5       | L      | Après  | À faire | —               |
| 4.7  | [Exporter un fichier variable et le relire](04-variable.md#ticket-4-7)         | 4.6       | L      | Après  | À faire | —               |
| 4.8  | [Guider la création d’un axe personnalisé](04-variable.md#ticket-4-8)          | 4.7       | M      | Après  | À faire | —               |
| 4.9  | [Transférer un essai de crénage au projet](04-variable.md#ticket-4-9)          | 0.5       | M      | V1 · 8 | À faire | —               |
| 4.10 | [Vérifier le crénage dans les fontes livrées](04-variable.md#ticket-4-10)      | 4.9       | L      | V1 · 9 | À faire | —               |
| 4.11 | [Créer une ligature et des chiffres elzéviriens](04-variable.md#ticket-4-11)   | 4.9       | L      | Après  | À faire | —               |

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

| ID  | Travail                                                                              | Prérequis                | Taille | Jalon   | État    | Dernière preuve |
| --- | ------------------------------------------------------------------------------------ | ------------------------ | ------ | ------- | ------- | --------------- |
| 7.1 | [Observer trois à cinq élèves sur le parcours actuel](07-enseignement.md#ticket-7-1) | 0.1                      | S      | V1 · 10 | À faire | —               |
| 7.2 | [Construire trois parcours et un guide enseignant](07-enseignement.md#ticket-7-2)    | 0.1                      | M      | Après   | À faire | —               |
| 7.3 | [Partager une séance par lien](07-enseignement.md#ticket-7-3)                        | 7.2                      | M      | Après   | À faire | —               |
| 7.4 | [Revoir les notions qui ont posé problème](07-enseignement.md#ticket-7-4)            | 3.1                      | M      | Après   | À faire | —               |
| 7.5 | [Comparer une classe de rendus localement](07-enseignement.md#ticket-7-5)            | 5.8                      | M      | Après   | À faire | —               |
| 7.6 | [Décider de la diffusion en anglais](07-enseignement.md#ticket-7-6)                  | 0.6                      | M      | Après   | À faire | —               |
| 7.7 | [Clarifier la réutilisation et soigner le partage](07-enseignement.md#ticket-7-7)    | 0.6                      | S      | Après   | À faire | —               |
| 7.8 | [Rejouer une séance et décider de la suite](07-enseignement.md#ticket-7-8)           | 7.1, 7.3, 7.4, 7.5, 1.10 | M      | Après   | À faire | —               |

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

## Journal

Aucune session de réalisation enregistrée pour ce plan.
