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

Les tickets techniques de la V1 sont livrés. Suivre maintenant les dix tickets du [jalon V2](../../ROADMAP-NEON-OPUS.md#jalon-v2) dans leur ordre, 2.11 et 7.9 sont livrés, continuer avec 2.12. Les autres tickets sont gelés jusqu’à l’arbitrage. Le responsable peut lever ce gel pour un ticket précis en le demandant dans son message.

Le [contrôle du suivi](verifier.mjs) lit uniquement les fiches et le journal. Il signale les divergences, affiche en premier les tickets « En cours », puis les tickets disponibles du jalon dans l’ordre avec leur taille. Il refuse un ticket L sans repli, un jalon dont un prérequis manque ou vient trop tard, et un jalon de plus de dix tickets. Depuis la racine, suivre les instructions Portly de [RECETTE](RECETTE.md) et lancer la commande suivante avec la fonction qui y est définie.

```sh
atelier_controle_local suivi 'node docs/atelier-neon-opus/verifier.mjs'
atelier_controle_local parcours-crenage 'node docs/atelier-neon-opus/verifier.mjs 4.10'
```

La seconde commande affiche, dans un ordre réalisable, les prérequis du crénage et leur état. Remplacer 4.10 par le ticket visé. Ces commandes ne changent aucun état. Elles contrôlent la présence d’une référence de preuve, dont la qualité reste à vérifier à la lecture. Pour ajouter un ticket, conserver l’ancre, l’identifiant, les dépendances, les étapes et la preuve dans la fiche. Reporter le même titre et les mêmes dépendances dans [SUIVI](SUIVI.md), avec une taille et un jalon. L’ordre du tableau privilégie la lecture par lot. La séquence proposée pour une livraison peut traverser plusieurs lots.

### Sécuriser le travail avant une migration

> Reprends la séquence 0.1, 0.6, 0.2, 0.3, 0.4, 0.5 dans ROADMAP-NEON-OPUS.md. Commence par le premier ticket encore ouvert. Pour 0.3, respecte le contrat d’architecture de la fiche et livre les sous-étapes a à d séparément. Utilise uniquement des profils jetables et les données de test de RECETTE. Avant la migration, prouve que le fichier de secours de 0.2 peut être relu. Si la relecture échoue, corrige-la et rejoue-la avant de basculer le stockage. Conserve les anciennes données. Documente la dernière écriture confirmée, les échecs et le retour arrière dans SUIVI. Aucune publication.

### Construire la main animée

> Réalise 2.12 dans ROADMAP-NEON-OPUS.md après avoir vérifié que 2.11 est validé. Livre d’abord 2.12a, la plume seule verrouillée sur l’encre, et mesure l’écart entre la pointe et le trajet. Montre-moi une image de trois moments du n avant de commencer les doigts. Respecte la limite de poids de la fiche. Si le déclencheur du repli apparaît, livre la plume seule et explique ce qui n’a pas fonctionné. Aucun film, aucune image de main provenant d’une source extérieure, aucun commit ni publication.

### Lancer un pilote sans inventer de résultats

> Prépare 7.1 avec les fonctions réellement disponibles. Fournis un déroulé d’une heure, une fiche d’observation vierge et les consignes de secours. Rédige une proposition d’arbitrage à partir des seules observations réelles. S’il manque des participants, indique les essais humains en attente et poursuis les éléments indépendants. Distingue les incidents reproduits par le logiciel des observations faites auprès d’élèves.

### Démarrer vite

> Dans ROADMAP-NEON-OPUS.md, lance docs/atelier-neon-opus/verifier.mjs. Termine d’abord un ticket « En cours ». Sinon prends le premier ticket disponible du jalon. Lis sa fiche, AGENTS.md et RECETTE. Réalise ce ticket de bout en bout, vérifie-le localement et mets à jour SUIVI. Respecte les changements existants. Indique les preuves, les limites et le prochain ticket disponible. Reste sur ce modèle, sans commit, push ni publication.

### Faire un ticket précis

> Réalise le ticket <2.3> de ROADMAP-NEON-OPUS.md. Lis la fiche du lot, PILOTAGE, RECETTE et SUIVI. Compare le dépôt courant aux prérequis, y compris les modifications non commitées. Si la fonctionnalité existe, vérifie ce qui manque avant toute réécriture. Commence par un exemple observable ou un test de régression. Implémente la plus petite tranche complète avec texte FR/EN, clavier, états d’erreur et reprise. Exécute les contrôles pertinents via Portly, note les preuves et actualise SUIVI. Si une dépendance indispensable manque, indique son identifiant et avance sur les travaux indépendants du ticket. Aucun autre lot, changement de modèle ou publication.

### Livrer un lot entier

> Je lève le gel pour le lot <2> du plan ROADMAP-NEON-OPUS.md. Prends ce lot. Suis les tickets dans l’ordre de leurs dépendances. Vérifie chaque résultat avant de poursuivre, enregistre chaque point de reprise dans SUIVI. Si un test échoue, isole sa cause et corrige toute régression introduite. Continue les étapes indépendantes en cas de blocage. Termine par la démonstration de sortie, les contrôles du lot et un bilan des conditions remplies ou encore ouvertes. Garde le travail local et ne délègue pas.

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

<a id="regle-arret"></a>

## Savoir s’arrêter

Un ticket L peut absorber beaucoup de sessions sans rien livrer. Appliquer la règle suivante.

1. Avant de coder, écrire dans SUIVI la première sous-étape et la preuve qu’elle doit produire.
2. À la fin de chaque session, noter ce qui est prouvé. Une session sans preuve nouvelle compte dans le total.
3. Déclencher le repli dès que la condition de la fiche est remplie. Sans condition plus précise, le déclencher après trois sessions consécutives sans preuve nouvelle.
4. Livrer le repli complet avec ses tests, afficher sa limite à l’élève et passer le ticket à « Replié ». Garder l’essai abandonné hors de la livraison et noter ce qu’il a appris.

Une perte de travail, une écriture silencieuse ou une provenance fausse ne se replient pas. Ces défauts gardent le ticket ouvert.

## Frontières techniques communes

- **React** garde le shell, le routage, la langue et le cycle de vie des salles. Les données pédagogiques restent séparées du rendu. Une fonction pure suffit pour la géométrie, le calcul d’une mesure ou la présentation d’un conseil.
- **Effect, règle par défaut** — React porte l’interface et l’état des salles. Effect TS sert uniquement à orchestrer un travail asynchrone annulable qui a plusieurs causes d’échec, par exemple en 4.2 et 6.2. Distinguer annulation, absence du fichier, données invalides et échec du rendu. Un changement de projet invalide le résultat précédent. La file d’écriture de 0.3 reste en TypeScript simple, car elle se charge au démarrage de toutes les salles.
- **Effect UI** — limité au Spécimen Google existant et au prototype de [4.2](04-variable.md#ticket-4-2). Ce ticket tranche une seule fois, selon trois seuils écrits à l’avance. Avant cette décision, ne pas l’utiliser en 3.1 ni en 5.2. Lire [picker.ts](../../src/specimen-google/picker.ts), [variants.ts](../../src/specimen-google/variants.ts), [load.ts](../../src/specimen-google/load.ts) et [tsconfig.effect.json](../../tsconfig.effect.json). Conserver le paquet local épinglé, inclure tout nouveau module dans le contrôle strict et éviter d’importer le catalogue depuis un composant générique.
- **Intégration** — tracer l’entrée, les messages, les événements remontés et le propriétaire de chaque état. Tester double montage, démontage, changement de langue, rejet tardif et focus. Comparer poids initial, poids total, navigation et nettoyage à une version simple. Si un problème reste reproductible, conserver les fonctions métier et un contrôle natif accessible. Consigner ce qui a réellement été testé.
- **Projet** — [project-workspace.ts](../../src/lib/project-workspace.ts) accepte des réglages scalaires. Les structures complexes nécessitent un format validé, des limites, une stratégie d’import et une migration testée. Ne pas placer des tableaux de points ou des images encodées dans une chaîne de réglage par commodité.
- **Références** — vérifier les affirmations spécialisées au moment de réaliser les leçons. Consigner auteur, titre, version, passage, URL, date consultée et droits de réutilisation si un visuel est repris. Créer de préférence des exemples originaux, conserver leur provenance. Relier les sources à la notion enseignée.
