# Lot 7 · Enseigner, recueillir les travaux et diffuser le cours

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Une enseignante peut préparer une séance, la faire ouvrir depuis un lien, lire les productions sur son poste et améliorer la consigne à partir des hésitations observées.

**Quand démarrer.** Le numéro 7 conserve les repères des six lots existants. Seul 7.1 appartient au jalon V1. Sa préparation commence dès 0.1. La séance de référence se tient en fin de jalon, quand la sauvegarde, l’accueil et le crénage sont livrés. Une séance plus courte avant cette date reste utile si des élèves sont disponibles. Livrer d’abord [2.11](02-dessin.md#ticket-2-11) et [7.9](#ticket-7-9), qui corrigent des défauts capables de fausser la séance. Les autres tickets du lot attendent leur jalon.

**Points d’entrée.** [Énoncés](../../src/data/learning.ts), [routes](../../src/data/place.ts), [progression](../../src/lib/learning-progress.ts), [reprise](../../src/lib/session-place.ts), [guide de création](../../src/components/CreationGuide.tsx) et [configuration des langues](../../src/i18n/preview.ts).

<a id="ticket-7-1"></a>

## 7.1 — Observer trois à cinq élèves sur le parcours actuel

**Dépend de** 0.1.

1. Préparer le protocole et le tableau ci-dessous. Séparer ce qui se fait déjà avec la fabrique de glyphes des nouveautés du lot 2. Faire tester le parcours sans compte sur un profil de démonstration.
2. Observer trois à cinq personnes avec leur accord. Noter la première action, l’aide requise, le résultat et une formulation anonymisée. Distinguer une difficulté de cours, une commande invisible et un défaut du logiciel.
3. Transformer chaque obstacle en hypothèse vérifiable. Traiter toute perte de données en premier. Si deux personnes butent sur la même étape, proposer une correction et refaire l’essai. Conserver les effectifs bruts, sans extrapolation.
4. Rédiger la proposition d’arbitrage du [jalon V1](../../ROADMAP-NEON-OPUS.md#jalon-v1). Pour chaque ticket retenu ensuite, citer l’observation qui le justifie. Laisser la décision au responsable du projet.

**Preuve attendue** — Protocole prêt et résultats réels séparés. En attendant les séances, laisser le ticket « À vérifier ». Ne jamais remplacer une observation manquante par une supposition. Publier dans le journal les changements de priorité motivés, sans identité d’élève.

<a id="ticket-7-2"></a>

## 7.2 — Construire trois parcours et un guide enseignant

**Dépend de** 0.1.

1. Écrire un parcours d’une heure, une journée et un semestre. Pour chaque séquence, indiquer prérequis, temps estimé, salle, exemple, question à poser, erreur fréquente, correction et livrable. Prévoir une variante sans Internet.
2. Pour une heure, proposer 5 min de découverte, 10 min d’Anatomie, 15 min de Ductus, 15 min de dessin ou d’espacement, 10 min d’épreuve et 5 min pour conserver le travail. Pour une journée, ajouter une production et une critique collective. Pour le semestre, répartir observation, fabrication, édition et soutenance sur douze séances ajustables.
3. Distinguer ce que l’enseignant projette et le corrigé qu’il consulte. Relier les renvois aux routes et proposer une activité de remplacement pour toute fonctionnalité encore en développement.

**Preuve attendue** — Guide imprimable avec trois déroulés, durées cumulées, matériel, consignes et exemples de réponses. La première séance reste possible avec le build de référence.

<a id="ticket-7-3"></a>

## 7.3 — Partager une séance par lien

**Dépend de** 7.2.

1. Sélectionner un parcours, ses salles ordonnées, une famille et une durée indicative. Proposer une consigne courte en indiquant que son contenu sera lisible dans le lien. Fournir une fiche locale pour les textes plus longs ou privés.
2. Versionner le format, limiter sa taille et valider routes, langue, ordre et famille. Traiter le texte comme du texte brut. Interdire toute instruction d’exécution, écriture de projet ou chargement distant déclenché par le lien.
3. Afficher un aperçu avant copie puis la séance en lecture libre avec progression locale. Gérer lien tronqué, ancien identifiant et salle indisponible. Permettre le retour à la séance personnelle.

**Preuve attendue** — Ouvrir dans un profil vierge puis sur un autre appareil. Même ordre, même consigne et aucun projet transféré. Un lien invalide laisse l’utilisateur accéder au cours.

<a id="ticket-7-4"></a>

## 7.4 — Revoir les notions qui ont posé problème

**Dépend de** 3.1.

1. Associer aux réponses objectives un identifiant de notion, une date locale, le dernier résultat et le type d’aide. Proposer une révision volontaire après un puis quelques jours, avec un autre exemple. Garder les préférences graphiques et réponses ouvertes hors du calcul.
2. Expliquer pourquoi un exercice est proposé, permettre plus tard, déjà compris et effacer mon historique. N’exiger ni serveur ni notification. Définir la place de ces données dans la sauvegarde et leur exclusion des rendus de classe.
3. Tester une horloge simulée, changement de fuseau, nouvelle version de question et absence d’historique. Vérifier qu’un indice consulté seul ne produit pas une erreur.

**Preuve attendue** — Une réponse objectivement erronée fait réapparaître la notion au moment prévu. La révision se désactive et se réinitialise. Une préférence A/B n’influence jamais la liste.

<a id="ticket-7-5"></a>

## 7.5 — Comparer une classe de rendus localement

**Dépend de** 5.8.

1. Préparer 25 dossiers fictifs de remise, dont un doublon, un incomplet et un invalide. Lire les manifestes sans importer les contenus dans les projets personnels. Refuser les sauvegardes globales comme rendus de classe.
2. Proposer une planche anonyme avec texte d’essai, taille et rôle constants quand les données le permettent. Identifier les planches non comparables. Prévoir des limites de taille, une lecture progressive et une annulation sans bloquer les autres rendus.
3. Rattacher un commentaire local aux critères de 5.1. Exporter sur demande une fiche par travail. Libérer les ressources à la fermeture et ne conserver aucun fichier d’élève par défaut.

**Preuve attendue** — Bilan des 25 entrées, motifs d’exclusion, temps et pic mémoire mesurés. Navigation clavier, aucun envoi réseau et aucun écrasement du projet ouvert. Les corrigés ne deviennent pas visibles à toute la classe.

<a id="ticket-7-6"></a>

## 7.6 — Décider de la diffusion en anglais

**Dépend de** 0.6.

1. Inventorier la disponibilité réelle des 26 salles, exports, dialogues et états d’erreur dans les deux langues. Distinguer traductions présentes, relecture typographique et activation publique.
2. Faire relire un parcours complet puis les salles restantes. Vérifier les exemples dont le texte doit rester dans sa langue d’étude. Mesurer le coût d’entrée et le poids distribué de chaque variante de build.
3. Proposer soit une ouverture bilingue après relecture, soit un build public français allégé avec prévisualisation anglaise conservée. Garder le réglage de diffusion actuel jusqu’à décision. Intégrer le choix au cache de 0.7.

**Preuve attendue** — Tableau par salle et échantillons relus. Tester la préférence enregistrée, un lien explicite et une traduction manquante. Consigner le choix du responsable et les langues réellement disponibles hors ligne.

<a id="ticket-7-7"></a>

## 7.7 — Clarifier la réutilisation et soigner le partage

**Dépend de** 0.6.

1. Dresser un inventaire séparé du code, des textes, des illustrations et des polices. Relever les sources et les notices existantes. Soumettre les choix de licence pour le travail original au titulaire des droits. Conserver les exclusions de local-fonts et n’attribuer aucune licence par défaut.
2. Préparer titre, description, aperçu de partage original et texte de secours si le chargement échoue. Utiliser uniquement des ressources de diffusion. Ne pas mettre de données de projet ou de séance dans les métadonnées publiques.
3. Vérifier sur le HTML statique les URL des ressources, le sous-répertoire de déploiement et le comportement des liens à fragment. Prévoir un aperçu commun si l’hébergeur ne distingue pas les salles.

**Preuve attendue** — Inventaire avec décisions et points à trancher. Aperçu vérifié sur un build local, chemins valides et poids compris dans le budget. Une publication réelle reste une opération séparée.

<a id="ticket-7-8"></a>

## 7.8 — Rejouer une séance et décider de la suite

**Dépend de** 7.1, 7.3, 7.4, 7.5, 1.10.

1. Faire préparer la séance par une personne qui n’a pas écrit le guide. Vérifier le lien, la version hors ligne, l’annonce des actions, le dépôt local et la restitution individuelle.
2. Rejouer les tâches de 7.1 et relever l’évolution des blocages. Comparer les observations dans des conditions documentées. Ne pas déduire une amélioration causale d’un petit échantillon.
3. Classer les retours par perte de travail, blocage pédagogique, friction et finition. Pour chaque action retenue, citer l’observation et un critère de correction. Rapporter séparément les décisions de diffusion 7.6 et 7.7.

**Preuve attendue** — Séance observée, travaux récupérés et liste de décisions motivées. Fermer le volet pédagogique indépendamment des choix de publication encore en attente. Recette D sur les écrans modifiés.

<a id="ticket-7-9"></a>

## 7.9 — Corriger ce qui induit l’élève en erreur

**Aucun prérequis.**

**À livrer avant les séances de 7.1.** Ces défauts fausseraient les observations. Ils ont été reproduits ou relus dans le code le 30 décembre, révision `2189177`.

1. **Approche.** Dans `KerningPractice.tsx`, transférer « To » pendant que « AV » est sélectionné copie la justification de AV. Lire la note de la paire cible dans le master choisi. Une nouvelle paire part sans note. Tester l’autre master, l’annulation et la réouverture.
2. **Optique.** Deux lignes identiques à opsz 9 reçoivent « Exact » pour « Les lettres se resserrent ». Ajouter la réponse « Les deux dessins sont identiques », recalculer la correction quand le curseur bouge et distinguer longueur du mot, espacement et forme.
3. **Renvois.** Le message de glyphe absent envoie en salle 11 alors que Fonte est la salle 12, en français et en anglais. Construire le numéro depuis `registry.ts` et ouvrir la salle. Chercher les autres numéros écrits à la main dans les textes et ajouter un test qui les compare au registre.
4. **Crénage.** `README-GUIDE.md` et deux textes d’Épreuve décrivent encore un export sans crénage. Vérifier d’abord ce que l’Épreuve compile réellement. Transmettre les paires si elles manquent, puis corriger les textes dans les deux langues.

**Preuve attendue** — Un test par défaut, rouge avant la correction. Recherche des anciennes phrases sans résultat. Parcours T1 à T5 du [protocole](PILOTE-7-1-PROTOCOLE.md) rejoué une fois par le modèle, sans le compter comme une observation d’élève.

<a id="ticket-7-10"></a>

## 7.10 — Vérifier que la main aide à apprendre

**Dépend de** 2.13, 2.5.

1. Avec trois à cinq personnes, montrer une lettre avec la main et une autre avec la plume seule. Inverser l’ordre d’une personne à l’autre. Garder ce protocole séparé du pilote 7.1.
2. Demander ensuite un troisième geste sans aide. Relever l’ordre des traits, l’hésitation à la reprise et l’explication donnée. Faire suivre la chaîne complète jusqu’à « non » composé avec les lettres dessinées.
3. Rédiger la proposition de V3. Décider si la main s’étend aux 119 signes, reste limitée à quelques lettres ou devient facultative. Citer les effectifs bruts et ne pas conclure au-delà.

**Preuve attendue** — Protocole prêt, puis observations réelles séparées. Sans participants, garder « À vérifier ». Le responsable tranche l’extension.

## Démonstration de sortie

L’enseignante partage « Du contour au mot », coupe l’accès externe, fait corriger l’espacement de « non » puis compare les rendus anonymes. Une personne explique l’effet de sa correction et retrouve son projet.

## Fiche de pilote prête à utiliser

Donner une seule consigne à la fois. Attendre la première initiative. Si la personne demande de l’aide, noter ce qu’elle cherchait avant de lui indiquer la prochaine action. Arrêter en cas de risque pour un travail réel.

| Consigne donnée à l’élève                                      | Ce que l’observateur cherche                          | Résultat et aide |
| -------------------------------------------------------------- | ----------------------------------------------------- | ---------------- |
| « Trouve où observer la construction d’un n. »                 | Première commande, terme recherché, hésitation        | À renseigner     |
| « Montre-moi où commence le second trait. »                    | Repère la levée de plume et sait rejouer              | À renseigner     |
| « Crée n et o avec les outils de Fonte, puis montre-moi non. » | Sélectionne son dessin et identifie une substitution  | À renseigner     |
| « Change l’espace et dis-moi ce qui s’améliore. »              | Distingue la forme et le blanc voisin                 | À renseigner     |
| « Garde une copie et retrouve-la dans ce profil vide. »        | Sélectionne le bon export, retrouve dessin et réglage | À renseigner     |

Enregistrer la version, le matériel, le temps approximatif par tâche, le nombre de tentatives et l’issue parmi autonome, avec aide, abandonné ou incident technique. Supprimer les observations brutes identifiantes du compte rendu partagé.
