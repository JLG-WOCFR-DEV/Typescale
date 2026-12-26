# Mode d’emploi pour Neon et Opus

[Plan](../../ROADMAP-NEON-OPUS.md) · [État des travaux](SUIVI.md) · [Contrôles communs](RECETTE.md)

## Choisir une session

| Envie du moment                  | Comment procéder                                                                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Tout faire avec Neon             | Ouvrir Neon, coller le prompt de réalisation. Garder le même journal pendant toute la réalisation.                                            |
| Tout faire avec Opus             | Ouvrir Opus et utiliser exactement le même prompt. Le dépôt contient les décisions et les preuves.                                            |
| Alterner                         | Fermer une étape avec le bloc de reprise. Dans le modèle choisi ensuite, lancer le prompt de reprise.                                         |
| Obtenir un second avis           | Faire lire au modèle de son choix le diff et les critères à l’aide du prompt de revue. Garder l’intégration dans une seule session à la fois. |
| Travailler le contenu sans coder | Prendre le prompt pédagogique sur un seul exercice. Enregistrer ses exemples et ses incertitudes avant intégration.                           |

La répartition est libre. Les modèles ne se lancent pas mutuellement. Un changement de modèle ne modifie ni le périmètre ni le niveau d’exigence. Dans les prompts, remplacer les expressions entre chevrons. Si la session connaît déjà le dépôt, le message court suffit.

## Messages prêts à coller

### Première session et reprise

Commencer par 0.1. Les anciens messages qui commencent par 1.1 concernent l’interface. Les tickets 7.1 et 7.2 peuvent démarrer dès 0.1. Pour une séance centrée sur un besoin, reprendre la séquence correspondante dans [le plan](../../ROADMAP-NEON-OPUS.md).

Le [contrôle du suivi](verifier.mjs) lit uniquement les fiches et le journal. Il signale les divergences et liste les tickets dont tous les prérequis sont validés. Depuis la racine, suivre les instructions Portly de [RECETTE](RECETTE.md) et lancer la commande suivante avec la fonction qui y est définie.

```sh
atelier_controle_local suivi 'node docs/atelier-neon-opus/verifier.mjs'
atelier_controle_local parcours-crenage 'node docs/atelier-neon-opus/verifier.mjs 4.10'
```

La seconde commande affiche, dans un ordre réalisable, les prérequis du crénage et leur état. Remplacer 4.10 par le ticket visé. Ces commandes ne changent aucun état. Elles contrôlent la présence d’une référence de preuve, dont la qualité reste à vérifier à la lecture. Pour ajouter un ticket, conserver l’ancre, l’identifiant, les dépendances, les étapes et la preuve dans la fiche. Reporter le même titre et les mêmes dépendances dans [SUIVI](SUIVI.md). L’ordre du tableau privilégie la lecture par lot. La séquence proposée pour une livraison peut traverser plusieurs lots.

### Sécuriser le travail avant une migration

> Reprends la séquence 0.1 à 0.5 dans ROADMAP-NEON-OPUS.md. Commence par le premier ticket encore ouvert. Utilise uniquement des profils jetables et les données de test de RECETTE. Avant la migration, prouve que le fichier de secours de 0.2 peut être relu. Si la relecture échoue, corrige-la et rejoue-la avant de basculer le stockage. Conserve les anciennes données. Documente la dernière écriture confirmée, les échecs et le retour arrière dans SUIVI. Aucune publication.

### Lancer un pilote sans inventer de résultats

> Prépare 7.1 et 7.2 avec les fonctions réellement disponibles. Fournis une séance d’une heure, une fiche d’observation vierge et les consignes de secours. S’il manque des participants, indique les essais humains en attente et poursuis les éléments indépendants. Distingue les incidents reproduits par le logiciel des observations faites auprès d’élèves.

### Démarrer vite

> Dans ROADMAP-NEON-OPUS.md, reprends la dernière tâche active ou choisis un ticket disponible de SUIVI selon l’ordre recommandé dans le plan. Lis sa fiche, AGENTS.md et RECETTE. Réalise ce ticket de bout en bout, vérifie-le localement et mets à jour SUIVI. Respecte les changements existants. Indique les preuves, les limites et le prochain ticket disponible. Reste sur ce modèle, sans commit, push ni publication.

### Faire un ticket précis

> Réalise le ticket <2.3> de ROADMAP-NEON-OPUS.md. Lis la fiche du lot, PILOTAGE, RECETTE et SUIVI. Compare le dépôt courant aux prérequis, y compris les modifications non commitées. Si la fonctionnalité existe, vérifie ce qui manque avant toute réécriture. Commence par un exemple observable ou un test de régression. Implémente la plus petite tranche complète avec texte FR/EN, clavier, états d’erreur et reprise. Exécute les contrôles pertinents via Portly, note les preuves et actualise SUIVI. Si une dépendance indispensable manque, indique son identifiant et avance sur les travaux indépendants du ticket. Aucun autre lot, changement de modèle ou publication.

### Livrer un lot entier

> Prends le lot <2> du plan ROADMAP-NEON-OPUS.md. Suis les tickets dans l’ordre de leurs dépendances. Vérifie chaque résultat avant de poursuivre, enregistre chaque point de reprise dans SUIVI. Si un test échoue, isole sa cause et corrige toute régression introduite. Continue les étapes indépendantes en cas de blocage. Termine par la démonstration de sortie, les contrôles du lot et un bilan des conditions remplies ou encore ouvertes. Garde le travail local et ne délègue pas.

### Reprendre, y compris après un changement de modèle

> Reprends ROADMAP-NEON-OPUS.md à partir du dernier bloc de reprise de docs/atelier-neon-opus/SUIVI.md. Lis AGENTS.md. Vérifie HEAD, git status, diff indexé et non indexé, fichiers nouveaux et dépendances. Réconcilie le journal avec les fichiers présents. Reproduis le dernier résultat ou l’échec indiqué. Poursuis le ticket en cours à partir de la première étape manquante. Préserve les autres travaux. Ajoute les preuves et laisse un nouveau bloc de reprise exploitable sans historique de conversation.

### Relecture indépendante

> Relis uniquement <ticket ou lot> du plan Neon / Opus. Travaille en lecture seule sur le code et son diff depuis <référence>. Rejoue les cas limites de sa fiche et de RECETTE, y compris une entrée invalide, une navigation au clavier et la réouverture d’un ancien projet si le stockage change. Classe les problèmes par risque, donne fichier et ligne, reproduction, résultat attendu et observé. Distingue défaut, doute pédagogique et test non réalisé. Termine par les critères satisfaits et ceux à reprendre. Ne corrige rien dans cette session.

### Scénariser une leçon

> Prépare le contenu du ticket <3.3>. Choisis un objectif observable. Propose en FR et EN une consigne courte, deux essais contrastés, la manipulation, un indice progressif, une explication après réponse et une seconde situation. Identifie les exemples nécessitant un fichier ou une source. Sépare mesure, conseil et préférence. Réutilise les structures du cours. Livre une fiche prête à intégrer avec les cas qui pourraient induire un élève en erreur. Ne modifie pas le moteur.

### Reproduire une régression

> Reproduis <symptôme> dans <salle, famille, mode, taille>. Relis la matrice RECETTE et le test existant le plus proche. Mesure l’état initial, puis après survol, clavier, redimensionnement et retour. Isole la cause commune. Corrige-la au niveau partagé si les autres salles subissent le même défaut. Ajoute une assertion qui échoue avant la correction puis réussit, rejoue les parcours concernés et documente les limites. Aucun navigateur visible.

### Préparer une livraison locale

> Contrôle le lot <numéro> sur l’état actuel. Exécute la recette locale, compare son poids et ses résultats à la référence, vérifie la réimportation dans un profil vierge et le parcours de démonstration. Dresse la liste exacte des fichiers à inclure, des changements étrangers à exclure et des risques restants. Prépare un résumé de version et mets à jour SUIVI. Arrête-toi avant toute opération Git d’écriture ou publication.

## Comment exécuter un ticket

1. **Situer.** Relever la révision, l’état de l’index et les modifications locales. Lire la fiche et les tests existants. Trouver un comportement à préserver et un défaut à observer. Les chemins cités sont ceux de la référence et peuvent avoir bougé.
2. **Définir l’essai.** Écrire la séquence de l’élève et le résultat attendu. Identifier la source, le projet actif, la langue, le périphérique et le mode de lecture. Pour un moteur, commencer par une entrée minimale et son résultat calculable.
3. **Protéger l’existant.** Utiliser un profil temporaire et des projets fictifs. Avant toute migration, conserver un exemple de chaque format accepté, construire un aller-retour et tester un échec au milieu d’une écriture.
4. **Réaliser.** Découper si nécessaire en sous-étapes locales a, b, c sous le même identifiant. Exemple pour 2.5, conversion pure, puis prévisualisation, puis intégration transactionnelle. Rendre chaque étape vérifiable et conserver l’ancienne voie utilisable.
5. **Éprouver.** Exécuter la recette du ticket et les contrôles transversaux. Une commande interrompue, un navigateur absent ou un contrôle humain différé reste à vérifier. Mesurer les effets sur les autres salles.
6. **Transmettre.** Mettre à jour la ligne du ticket et ajouter un bloc daté dans SUIVI. Préciser le premier test à relancer, la prochaine action et ce qu’il faut préserver. En cas de conflit, conserver les deux intentions et décrire la décision nécessaire.

## Frontières techniques communes

- **React** garde le shell, le routage, la langue et le cycle de vie des salles. Les données pédagogiques restent séparées du rendu. Une fonction pure suffit pour la géométrie, le calcul d’une mesure ou la présentation d’un conseil.
- **Effect TS** convient à un travail asynchrone annulable ayant plusieurs causes d’échec. Exemples proposés en 4.2 et 6.2. Distinguer annulation, absence du fichier, données invalides et échec du rendu. Un changement de projet invalide le résultat précédent.
- **Effect UI** a un point d’extension en 4.2, puis éventuellement en 3.1 ou 5.2 si le premier essai est probant. Lire [picker.ts](../../src/specimen-google/picker.ts), [variants.ts](../../src/specimen-google/variants.ts), [load.ts](../../src/specimen-google/load.ts) et [tsconfig.effect.json](../../tsconfig.effect.json). Conserver le paquet local épinglé, inclure tout nouveau module dans le contrôle strict et éviter d’importer le catalogue depuis un composant générique.
- **Intégration** — tracer l’entrée, les messages, les événements remontés et le propriétaire de chaque état. Tester double montage, démontage, changement de langue, rejet tardif et focus. Comparer poids initial, poids total, navigation et nettoyage à une version simple. Si un problème reste reproductible, conserver les fonctions métier et un contrôle natif accessible. Consigner ce qui a réellement été testé.
- **Projet** — [project-workspace.ts](../../src/lib/project-workspace.ts) accepte des réglages scalaires. Les structures complexes nécessitent un format validé, des limites, une stratégie d’import et une migration testée. Ne pas placer des tableaux de points ou des images encodées dans une chaîne de réglage par commodité.
- **Références** — vérifier les affirmations spécialisées au moment de réaliser les leçons. Consigner auteur, titre, version, passage, URL, date consultée et droits de réutilisation si un visuel est repris. Créer de préférence des exemples originaux, conserver leur provenance. Relier les sources à la notion enseignée.
