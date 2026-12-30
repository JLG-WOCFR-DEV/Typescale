# Protocole de pilote `7.1` — Observer trois à cinq élèves sur le parcours V1

[Lot 7 · Enseignement](07-enseignement.md#ticket-7-1) · [Cahier de résultats séparé](PILOTE-7-1-RESULTATS.md) · [Suivi](SUIVI.md)

**Révision de référence** — `main` au commit `69ebaeb` (les 9 tickets techniques du jalon V1 validés : `0.1`, `0.6`, `0.2`, `0.3`, `0.4`, `0.5`, `1.9`, `4.9`, `4.10`).
**Avant la première séance** — livrer [2.11](02-dessin.md#ticket-2-11) et [7.9](07-enseignement.md#ticket-7-9), puis noter ici et dans le cahier la révision réellement testée. Garder la même pour tous les participants.
**Statut du document** — Protocole prêt à l’emploi. Aucune observation réelle n’est consignée ici : tous les résultats bruts sont recueillis séparément dans [PILOTE-7-1-RESULTATS.md](PILOTE-7-1-RESULTATS.md).

---

## 1. Objectif et cadre éthique

- **Effectif** : **3 à 5 élèves ou débutants en typographie**, observés individuellement (`30 à 45 min` par séance).
- **Consentement** : recueillir l’accord explicite de la personne avant de commencer. Préciser qu’on évalue **l’outil et le parcours**, jamais l’élève, et qu’aucun nom ni donnée personnelle n’apparaîtra dans le compte rendu partagé (codes anonymes `E1` à `E5`).
- **Sécurité des données** : travailler exclusivement sur **un profil navigateur vierge jetable** (jamais dans un profil contenant déjà des projets réels). Arrêter immédiatement si un travail réel risque d’être touché.
- **Zéro extrapolation** : consigner uniquement des faits observables et des effectifs bruts (`ex. 2/4`). Ne jamais remplacer une observation manquante par une hypothèse.

---

## 2. Préparation matérielle (5 min avant chaque séance)

1. **Application** : servir la compilation propre de la révision de référence (`npm run build`, puis accès local Portly ou URL de déploiement statique de cette même révision — noter l’URL exacte, l’OS, le navigateur et sa version dans la fiche `E#`).
2. **Deux profils vierges par participant** :
    - **Profil A (travail)** : profil navigateur jetable neuf (aucun projet, aucun `localStorage` ni `IndexedDB`).
    - **Profil B (reprise)** : second profil navigateur, distinct du premier, utilisé uniquement à la tâche **T5** pour vérifier la restauration complète d’une sauvegarde `.json`.
3. **Comparaison de l’accueil (`1.9`)** :
    - Participants impairs (`E1`, `E3`, `E5`) : ouvrir l’URL **sans hash** (`/`) → bandeau d’accueil à trois entrées (« Je découvre / Je reprends / Je dessine ») + Spécimen visible en dessous.
    - Participants pairs (`E2`, `E4`) : ouvrir l’URL **`/?direct=1`** → accès direct dans Spécimen (point de comparaison demandé par le ticket `1.9`).
    - **Contrôle d’isolation** : créer un projet témoin dans A, vérifier qu’il est absent de B, puis repartir de deux profils neufs. Deux fenêtres privées partagent souvent le même stockage et ne conviennent pas.
4. **Dossier de téléchargement propre** : vider ou dédier un dossier temporaire pour repérer sans ambiguïté les fichiers téléchargés à T5 (`.json`, `.otf`, `.ttf`, `.zip`).

---

## 3. Frontière périmètre actuel (V1) vs futur lot 2

Pour ne pas confondre un défaut V1 avec une fonctionnalité non encore construite, l’observateur s’appuie sur la séparation suivante :

| Ce qui existe déjà dans la V1 (à observer)                                                                                            | Ce qui relève du futur lot 2 ou suivants (hors périmètre V1)                                      |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Accueil 3 entrées (`/`), accès direct Spécimen (`/?direct=1`), liens directs avec hash (`1.9`)                                        | Plein écran atelier (`1.3`), panneaux redimensionnables (`1.4`), séparateur A/B (`1.6`)           |
| Ductus (`01`) : ordre, direction des traits, rejeu de la levée de plume                                                               | Enregistrement d’un essai Ductus exploitable (`2.1`) et conversion tracé → glyphe `n`/`o` (`2.5`) |
| Fabrique de glyphes dans Fonte (`12`) : construction/édition Bézier de `n`, `o`, accents, Regular/Bold, épreuve                       | Familles de formes générées (`2.6`), pression stylet (`2.9`), calque photo papier (`2.10`)        |
| Approche (`17`) : rythme `nonon`/`HHHH`, exercice `AV`/`VA`/`To` et section « Essayer dans ma fonte » (`4.9`)                         | Parcours chronométrés 1 h / journée / semestre (`7.2`) et partage de séance par lien (`7.3`)      |
| Exports UFO (`kerning.plist`), OTF statique (`GPOS kern`), TTF variable (`GPOS` + `GDEF` variations) (`4.10`)                         | Axe largeur multi-axes (`4.6`–`4.7`), ligature `fi` et chiffres elzéviriens (`4.11`)              |
| Sauvegarde complète vérifiée (`atelier-backup-v1`, `0.2`), IndexedDB (`0.3`), conflits (`0.4`), restauration + retour arrière (`0.5`) | Réouverture sans réseau par service worker (`0.7`) et comparaison locale de 25 rendus (`7.5`)     |

---

## 4. Règles de conduite pendant l’observation

1. **Une seule consigne à la fois**, lue telle quelle, sans nommer le bouton ou le numéro de salle.
2. **Attendre la première initiative** : laisser au moins `15 à 20 s` de recherche silencieuse avant d’intervenir. Inviter la personne à penser à voix haute si elle le souhaite.
3. **Avant toute aide**, noter ce que la personne cherchait et où elle a cliqué ou regardé, puis donner un indice minimal (d’abord une zone, puis seulement le libellé exact si le blocage persiste).
4. **Issues normalisées** pour chaque tâche :
    - **`autonome`** : objectif atteint sans indice de l’observateur.
    - **`avec aide`** : objectif atteint après au moins un indice (préciser le type d’indice).
    - **`abandonné`** : la personne ne trouve pas malgré deux indices ou choisit de passer.
    - **`incident technique`** : erreur JS, blocage d’interface, perte de données ou fichier invalide (priorité absolue).
5. **Catégorisation de chaque obstacle** :
    - **`P` — Difficulté de cours / notion** : la commande est trouvée, mais la notion typographique (ex. approche vs crénage, levée de plume) reste floue.
    - **`I` — Commande invisible ou libellé ambigu** : la personne sait ce qu’elle veut faire mais ne trouve pas où cliquer ou hésite entre deux exports.
    - **`B` — Défaut logiciel / perte de données** : comportement cassé, état perdu au rechargement, erreur de sauvegarde/export.
    - **`H` — Besoin hors périmètre V1** : demande légitime couverte par un lot gelé (à noter pour l’arbitrage V2).

---

## 5. Scénario des tâches (35–40 min)

### T0 — Accueil et premier geste (`3 min`)

- **Situation** : Profil A vierge ouvert sur `/` (`E1`, `E3`, `E5`) ou `/?direct=1` (`E2`, `E4`).
- **Consigne** : _« Tu arrives pour la première fois dans cet atelier de typographie. Regarde l’écran et dis-moi par où tu aurais envie de commencer, puis clique. »_
- **Ce que l’observateur cherche** : temps d’orientation, premier choix (« Je découvre », « Je reprends », « Je dessine », « Continuer dans Spécimen », barre latérale), compréhension du message de profil vierge (sauvegarde locale / restauration `.json`), contraste ressenti entre `/` et `/?direct=1`.

### T1 — Trouver la construction d’un `n` (`5 min`)

- **Consigne** : _« Trouve où observer la construction d’un n. »_
- **Ce que l’observateur cherche** : première commande tentée (barre latérale, recherche `Ctrl/Cmd+K`, accueil), terme tapé dans la recherche, hésitation entre `01 Ductus`, `03 Anatomie` et `12 Fonte`.

### T2 — Repérer le second trait dans Ductus (`5 min`)

- **Préparation** : si la personne n’est pas arrivée sur le `n` de Ductus à T1, l’ouvrir pour elle et noter T1 séparément. Ductus s’ouvre sur `o`, qui n’a qu’un trait.
- **Consigne** : _« Montre-moi où commence le second trait. »_
- **Ce que l’observateur cherche** : l’élève identifie la levée de plume / le numéro de trait, sait rejouer ou avancer pas à pas, et formule avec ses mots l’ordre du tracé.

### T3 — Créer `n` et `o` dans Fonte et vérifier `non` (`8 min`)

- **Consigne** : _« Crée n et o avec les outils de Fonte, puis montre-moi non. »_
- **Ce que l’observateur cherche** : passage vers la salle `12 Fonte`, usage des outils de construction/édition Bézier déjà présents (sans attendre le futur lot 2), sélection de son propre dessin et capacité à reconnaître si `non` utilise bien ses glyphes ou une police de substitution.

### T4 — Régler l’espace et juger l’effet (`8 min`)

- **Préparation** : travailler sur `no` et `on`, seules paires disponibles après T3.
- **Consigne** : _« Change l’espace et dis-moi ce qui s’améliore. »_
- **Prolongement facultatif V1 (`4.9`/`4.10`, si T1–T3 fluides)**, dans un projet préparé où `A` et `V` sont déjà dessinés : _« Si tu veux régler la paire AV dans ta propre fonte, comment t’y prends-tu ? »_
- **Ce que l’observateur cherche** : distinction entre la forme du glyphe, ses approches propres et le blanc entre deux lettres ; capacité à séparer l’exercice sur la face de référence de la section « Essayer dans ma fonte » (`4.9`) ; compréhension du récapitulatif avant export (`4.10`) si un téléchargement est tenté.

### T5 — Sauvegarder et retrouver son travail dans un profil vide (`6 min`)

- **Consigne** : _« Garde une copie de ton travail et retrouve-la dans ce profil vide. »_ (Ouvrir ensuite le **Profil B** vierge devant l’élève.)
- **Ce que l’observateur cherche** : choix du bon export (sauvegarde complète `atelier-sauvegarde-*.json` via **Ressources → Sauvegarde complète** vs export d’un projet individuel vs dossier de remise), compréhension de l’aperçu avant restauration (`0.5`) et du choix de mode, vérification que les dessins (`n`, `o`) et réglages sont bien retrouvés après rechargement dans le Profil B, et test de « Je reprends » sur un nouvel onglet sans hash (`1.9`).

### T6 — Débriefing court (`5 min`)

Poser exactement trois questions ouvertes, sans suggérer de réponse :

1. _« Quel moment t’a semblé le plus clair ou le plus utile ? »_
2. _« À quel moment as-tu hésité ou pensé que quelque chose était cassé ? »_
3. _« Si tu devais utiliser cet outil pendant un cours d’une heure, qu’est-ce qui te manquerait le plus ? »_

---

## 6. Règle de décision après les séances

1. **Toute perte de données ou échec de reprise (`B`)** passe devant tout le reste et bloque la suite tant qu’il n’est pas corrigé et retesté.
2. **Règle des deux occurrences** : si **au moins 2 participants** butent sur la même étape (`I` ou `B`), formuler une hypothèse vérifiable, proposer un correctif ciblé et refaire un essai de contrôle.
3. **Arbitrage fin de jalon V1** : dans [PILOTE-7-1-RESULTATS.md](PILOTE-7-1-RESULTATS.md), classer les tickets candidats de la V2 (`0.7`, `1.1`–`1.8`, `2.x`, `3.x`, `4.1`–`4.8`, `4.11`, `5.x`, `6.x`, `7.2`–`7.7`) uniquement à partir des observations citées (`E# / T#`), comparer explicitement `/` (`1.9`) et `/?direct=1`, puis soumettre la proposition d’arbitrage au responsable du projet.
