# Handoff Grok — terminer Atelier typographie

**Addendum du 14 octobre 2026 :** tout le travail est désormais commité et poussé (tag `snapshot-2026-10-13`, puis lots H de [la roadmap technique](../roadmap-2026-10-13/ROADMAP-TECHNIQUE.md)). Les mentions de working tree non commité ci-dessous sont historiques. Les handoffs vivent dans `docs/handoffs/`. Le contrôle qualité est local : hook `.githooks/pre-push`, sans GitHub Actions.

**Addendum fontes reçues :** trente WOFF2 Garamond Premier Pro ont été inspectés après la capture initiale. Lire [le mapping et la procédure d’intégration](../../docs/roadmap-2026-09-19/GARAMOND-PREMIER.md). Quatre styles Texte et quatre groupes optiques sont disponibles ; aucun binaire n’a été importé. Le journal peut contenir des travaux postérieurs à l’état initial ci-dessous : les préserver.

**État de référence : 19 septembre 2026. Document de reprise opérationnelle, demandé par l’utilisateur avant changement de modèle.**

Ce document décrit le travail restant ; il ne déclare pas l’application terminée. Les critères contractuels restent ceux de [ROADMAP-ASTRA-SOL.md](../../ROADMAP-ASTRA-SOL.md), lots T00–T11. Son tableau initial « ce qui existe » et ses anciens prompts représentent le point de départ, pas l’état présent. Le présent handoff et le [journal d’exécution](../../docs/roadmap-2026-09-19/EXECUTION.md) donnent l’avancement. T12 demeure facultatif et postérieur à la livraison.

**Validation globale finale du relais :** job Portly `tmp_e7e3d1f3`, terminé avec exit 0 le 19 septembre 2026 à 14:37:41 UTC. Format global, lint global, **344 tests / 86 fichiers avec deux workers**, TypeScript, build et budget passent sur le code transmis, y compris le dernier choix de glyphe `c`. Bundle : 3,58 Mo, 79 fontes / 1,75 Mo. Les mentions de contrôles plus anciens ci-dessous restent historiques ; il n’est pas nécessaire de refaire cette suite avant une nouvelle modification qui le justifie. Les validations humaines et multiplateformes restent ouvertes.

## 1. Mission, préférences et autorisations

L’utilisateur aime l’app et veut la terminer : histoire des polices, guides de création, encodage/normes/hinting, anatomie mieux illustrée, lecture confortable, pairing plus pertinent et sujets inspirés de la littérature typographique. Il a accepté l’exécution de la roadmap, demandé de limiter les tokens et autorisé la parallélisation si utile. Il demande maintenant un relais détaillé vers Grok plus tôt que prévu.

- Reprendre l’existant. Ne pas redessiner l’app ni refaire les fonctionnalités déjà livrées.
- Conserver l’identité papier/encre/rouge et IBM Plex pour l’interface. Distinguer corps d’interface et corps de spécimens.
- Communiquer en français, avec des mises à jour concises. Les textes produit restent bilingues FR/EN.
- Réaliser une tranche concrète, la vérifier, documenter le résultat puis avancer. Éviter les audits répétitifs sans correction.
- L’ancien partage Astra/Sol/Grok est un conseil d’organisation, pas une obligation d’attendre un modèle indisponible. Grok peut poursuivre les tickets détaillés ci-dessous ; les faits non établis doivent être vérifiés et les validations humaines ne peuvent être remplacées par une affirmation du modèle.
- Aucun commit, push, PR, déploiement, envoi de message à un tiers ou achat n’a été demandé. Ne pas inventer ces étapes comme conditions de fin.
- Ce handoff ne change pas le modèle de la conversation. Si l’outil utilisé n’offre pas Grok, charger le document dans l’environnement où Grok est disponible.

## 2. État local à préserver absolument

| Élément                         | État vérifié lors du handoff                                                                                      |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Répertoire                      | `/Volumes/Dev/Code/Typescale_like`                                                                                |
| Branche                         | `main`                                                                                                            |
| HEAD de base                    | `02bf4b19487496ec1e42db482e457a5ff38160d9`                                                                        |
| Travail livré depuis la roadmap | Dans le working tree, non commité, comprenant beaucoup de nouveaux fichiers non suivis                            |
| Serveur                         | Portly `Typescale_like/dev`, ID `srv_f3579eb2`, port 1420, sain                                                   |
| URL                             | `http://localhost:1420/`                                                                                          |
| Chemin indiqué par Portly       | `/Users/legoussejerome/Code/Typescale_like/.` ; vérifier l’alias avant d’en conclure qu’il faut un second serveur |
| Preview                         | Port 4176, arrêté ; ne pas le démarrer par défaut                                                                 |
| Jobs temporaires du projet      | Aucun en cours à la capture du handoff                                                                            |
| Sous-agents précédents          | Leurs livrables sont intégrés ; ne pas attendre leur mémoire pour reprendre                                       |
| État Git                        | 59 fichiers suivis modifiés au début du handoff, plus les nouveaux fichiers ; voir le snapshot joint              |

**Un clone depuis HEAD seul perdrait l’essentiel du travail.** `git diff` et `git diff --stat` n’incluent pas les nouveaux fichiers non suivis. Ni `reset --hard`, ni `clean`, ni remplacement depuis `origin/main`, ni worktree neuf sans transfert complet. Si une autre machine doit reprendre, transférer aussi tous les fichiers non suivis pertinents et vérifier le snapshot. Ce handoff n’est pas une sauvegarde des sources.

Les modifications préexistantes de `src/rooms/SpecimenRoom.tsx`, `src/components/FitHeadline.tsx` et `src/lib/fit-headline*` doivent être conservées. Ne pas les attribuer automatiquement aux travaux du relais et ne pas les annuler pour nettoyer un diff.

[HANDOFF-GROK-STATE.json](HANDOFF-GROK-STATE.json) contient l’état Git et les empreintes des fichiers modifiés/non suivis au moment de la capture. Les changements ultérieurs doivent être distingués, pas écrasés pour revenir aveuglément à ce snapshot.

### Archive Adobe donnée par l’utilisateur

`/Users/legoussejerome/Downloads/adobe-garamond-pro-2.zip` contient :

- `AGaramondPro-Regular.otf` ;
- `AGaramondPro-Italic.otf` ;
- `AGaramondPro-Bold.otf` ;
- `AGaramondPro-BoldItalic.otf`.

L’utilisateur a demandé si elle suffisait : réponse oui pour les quatre coupes Garamond. L’archive a été inspectée, **pas importée dans l’app, ni copiée dans le dépôt, ni redistribuée**. L’inspection précédente a relevé des versions différentes entre coupes : Regular 1.007, Italic/BoldItalic 2.074, Bold 2.115 ; revérifier les fichiers avant d’utiliser ces valeurs comme preuve. L’import local existant peut les accueillir après extraction. Aucun ajout au bundle public ne découle de leur fourniture. Ne pas utiliser ces binaires commerciaux pour des fixtures distribuées.

## 3. Exécution et outils : règles obligatoires

Lire `AGENTS.md` avant toute action. **Portly supervise serveurs, builds, tests et génération de fichiers.** Ne pas lancer de serveur persistant avec `npm run dev`, `&`, nohup ou un autre superviseur.

Dans Codex sur ce Mac, toute commande Portly demande dès son premier appel :

```text
sandbox_permissions: "require_escalated"
prefix_rule: ["portly"]
```

Ce n’est pas une panne du projet si le sandbox ne joint pas l’API Portly. Ne pas modifier Gatekeeper, les permissions globales ni quitter Portly : d’autres projets l’utilisent.

Séquence type, en reprenant l’ID réellement renvoyé :

```sh
portly status --json
portly temp 'npm run typecheck' --name 'grok-typecheck' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json
portly wait <ID_RENVOYE> --json
portly logs <ID_RENVOYE> --tail 100 --json
```

La réponse `wait` observée ici contient surtout l’état terminal et l’exit code ; lire `logs` pour le détail. Si le wrapper shell renvoie un `session_id`, continuer ce handle jusqu’à sa fin. Un timeout d’observation n’autorise pas à relancer le même travail. Les anciens jobs Portly sont éphémères : leurs identifiants dans les rapports sont des repères historiques, pas des preuves éternellement interrogeables.

`portly status --json` peut être énorme à cause des autres projets. Filtrer sa réponse au projet et aux jobs du répertoire, sans imprimer tout l’inventaire.

### Navigateur

- Utiliser les outils de navigateur/Computer Use disponibles et leurs API documentées. Dans cet environnement, les interactions passent par `cua_repl`.
- Un onglet temporaire caché évite de déplacer celui de l’utilisateur. Ne pas fermer ses onglets.
- Après hot reload, relire l’état avant de réutiliser un sélecteur : les menus peuvent s’être fermés.
- Les évaluations DOM sont en lecture seule. Ne pas injecter de faux états ou modifier le stockage pour « réussir » une recette.
- Réinitialiser le viewport et la préférence de lecture changés pour une recette ; fermer les onglets temporaires.
- Une capture ne prouve pas à elle seule le clavier, les contrastes, le zoom natif ou un lecteur d’écran.

### Travail économique

- `rg` pour les recherches ciblées ; ne pas relire tous les rapports à chaque ticket.
- Deux workers Vitest par défaut. Une ancienne exécution très concurrente avait dépassé le timeout de ProjectHistory ; isolée puis à deux workers, elle passait. Ne pas augmenter les timeouts pour masquer un défaut nouveau.
- Un responsable par fichier partagé, particulièrement `history-atlas*.ts`, ressources i18n, catalogue, projet et shell.
- Ne lancer des agents que pour des tâches indépendantes avec un périmètre de fichiers précis. Aucun besoin de recréer les anciens agents.
- Pas de nouvelle dépendance lourde, refonte d’architecture ou moteur de shaping sans besoin démontré.

## 4. Matrice T00–T12 : livré, preuve et reste

« Implémenté » signifie présent dans les sources et partiellement vérifié ; cela ne vaut pas clôture de tous les critères humains de la roadmap.

| Lot             | État réel                                                                                  | Preuves / fichiers                                                       | Reste à faire ou à confirmer                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T00 Références  | Contrat d’énoncés et trois pilotes présents                                                | `content-evidence.ts`, `EvidenceNotes.tsx`, `SOURCES.md`                 | Relecture pédagogique ; garder dates/éditions et statuts honnêtes                                                                                        |
| T01 Lecture     | Tokens agrandis ; Standard/Confort/Projection ; reflow corrigé                             | `index.css`, `ReadingPreference*`, `REFLOW-320.md/json`                  | EN, texte 200 %, zoom natif 400 %, espacements utilisateur, contrastes, clavier/lecteurs d’écran ; tous états non couverts                               |
| T02 Catalogue   | Famille rendue/substitut distincts ; Gill/Frutiger dédupliqués ; imports et coupes exactes | `font-catalogue*`, `reference-fonts*`, `FileCapabilities*`               | Recette de l’archive utilisateur si intégration locale demandée ; capacité annoncée ≠ preuve d’effet ; revue des noms internes surprenants               |
| T03 Pairing     | 11 recettes, rôles, A/B, réglages, exports et persistance                                  | `appariement*`, `PairingWorkshop*`                                       | Relecture de huit recettes au moins avec accents, chiffres, gras et italiques ; vérifier preuves visuelles, ne pas déduire couverture de tests unitaires |
| T04 Anatomie    | 12 études, 10 familles ; contours réels sans faux repères                                  | `anatomy-comparisons*`, `AnatomyComparison*`                             | Audit notion/fichier/coupe/glyphe ; exercice/correction ; valider les annotations éventuellement ajoutées                                                |
| T05 Histoire    | 13 dossiers correspondant aux références du cours                                          | `history-atlas*`, trois rapports d’extension                             | Bodoni et Univers distincts ; sélection contemporaine élargie ; revue éditoriale finale                                                                  |
| T06 Composition | 5 exercices avec état et export d’observations                                             | `composition-exercises*`, `CompositionExercises*`                        | Vérifier avant/après, contrôle unique, résultat exporté, indisponibilités OpenType et différences navigateur                                             |
| T07 Technique   | 5 cas, octets/NFC/NFD, tables, noms, GID nominaux, traces figées                           | `EncodingJourney*`, `FontTables*`, parseur et métadonnées                | Revue pédagogique finale ; noms localisés complets/glyphes non encodés non exposés (limite, pas promesse à remplir automatiquement)                      |
| T08 Hinting     | 54 rendus, 3 fontes, n/o, 3 tailles, 3 modes                                               | `hinting-fixtures*`, générateur, `HINTING-NATIVE.md`                     | Relire explications CFF, anti-crénelage, densité et taille optique ; autres plateformes non démontrées                                                   |
| T09 Guide       | 8 étapes, deux niveaux, reprise et export                                                  | `CreationGuide*`, `creation-guide*`                                      | Tutoriel Fontra essayé sur version nommée ; novice sans aide orale ; aller-retour complet d’un projet                                                    |
| T10 Production  | Dossier de QA + preuve native limitée à 4 glyphes                                          | `ProductionDossier*`, `production-dossier*`, `docs/production-reference` | Répertoire éditorial entier, composants/ancres/features, styles, installation macOS/Windows, corrections FontBakery                                      |
| T11 Sortie      | Rapports partiels et contrôles automatisés                                                 | `EXECUTION.md`, tests existants                                          | 3–5 apprenants ; matrice assistive/OS ; résilience des projets ; distribution reproductible ; revue FR/EN                                                |
| T12 Extensions  | Hors définition de fini                                                                    | Dernière section de la roadmap                                           | Ne pas démarrer pour éviter les difficultés de T09–T11                                                                                                   |

## 5. Carte du code pour éviter une nouvelle exploration générale

### 5.1 Structure et état

- `src/rooms/registry.ts` : 22 salles. Aucun besoin d’ajouter une salle par dossier historique.
- `src/components/AtelierShell.tsx` : navigation, modes de lecture, ouverture de l’atlas et du guide, commandes globales.
- `src/data/commands.ts` : raccourcis et portée. Cmd/Ctrl+K depuis un champ est volontaire et testé ; un ancien rapport le proposait comme défaut, mais cette hypothèse a été rejetée après revue.
- `src/lib/td-draft.ts`, `project-workspace.ts`, `project-assets.ts`, `reference-font-storage.ts` : état et persistance. Préserver les identifiants et migrations ; pas de suppression générale du stockage pour une recette.
- `src/i18n/resources/{fr,en}/rooms.ts` et `common.ts` : assemblage des ressources. Les nouveaux modules FR/EN sont généralement symétriques.

### 5.2 Catalogue, import et fichiers

- `src/data/library.ts` : identifiants historiques du cours, y compris `slab`, `gill`, `frutiger`.
- `src/data/font-files.ts` : fichiers Regular/Italic, registre Bold distinct. Pas de Bold Italic embarqué par défaut.
- `src/data/font-catalogue.ts` : provenance, nom rendu et substitutions, utilisé pour ne pas faire passer Gill et Frutiger pour deux fontes différentes.
- `src/lib/reference-fonts.ts` : imports, hashes/provenance, `referenceFileId(faceId, slot)` ; slots `regular`, `italic`, `bold`, `boldItalic`.
- `src/components/ReferenceFontsDialog.tsx` et `FileCapabilities.tsx` : sélection/import et inspection de la coupe exacte.
- `src/lib/webfont-face.ts` : installation CSS des fichiers disponibles. Ne pas confondre synthèse navigateur et existence d’un fichier.
- `src/lib/font-outline.ts` : `LoadedFace`, `FileSheet`, chargement/révision/retry.
- `src/lib/font-outline-parse.ts` : Fontkit, métriques, contours, noms sélectionnés, couverture, mapping nominal.
- `src/lib/font-outline-protocol.ts`, `outline-client.ts`, worker : snapshot sérialisable, limite de 4096 points de code. Ne pas ajouter de méthodes ou d’objets Fontkit au message worker.
- `src/lib/font-table-directory.ts` : répertoire SFNT/WOFF/WOFF2 borné ; collections et données invalides → indisponible. Pas de validation sémantique des tables ni d’inspection privée Fontkit.

### 5.3 Contenus nouvellement livrés

| Sujet       | Données                                                     | Vue                                                    | Ressources FR/EN                                 |
| ----------- | ----------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| Atlas       | `src/data/history-atlas.ts`, `history-atlas-extension.ts`   | `src/components/HistoricalAtlas.tsx`                   | `history-atlas.ts`, `history-atlas-extension.ts` |
| Pairing     | `src/data/appariement.ts`                                   | `src/rooms/PairingWorkshop.tsx`, `AppariementRoom.tsx` | `pairing-workshop.ts`                            |
| Anatomie    | `src/data/anatomy-comparisons.ts`, `anatomy.ts`             | `src/rooms/AnatomyComparison.tsx`, `AnatomyPanels.tsx` | `anatomy-comparisons.ts`                         |
| Composition | `src/data/composition-exercises.ts`                         | `src/rooms/CompositionExercises.tsx`                   | `composition-exercises.ts`                       |
| Encodage    | `src/data/encoding-journey.ts`, `src/lib/encoding-bytes.ts` | `src/rooms/EncodingJourney.tsx`                        | `encoding-journey.ts`                            |
| Tables      | `src/lib/font-table-directory.ts`                           | `src/components/FontTables.tsx`                        | `file-capabilities.ts`                           |
| Hinting     | `src/data/hinting-fixtures.{ts,json}`                       | `src/rooms/HintingComparison.tsx`                      | `hinting.ts`                                     |
| Guide       | `src/data/creation-guide.ts`                                | `src/components/CreationGuide.tsx`                     | `creation-guide.ts`                              |
| Production  | `src/data/production.ts`, `src/lib/production-dossier.ts`   | `src/rooms/ProductionDossier.tsx`                      | `production.ts`                                  |

### 5.4 Fabrication

- `src/lib/fonte-construction.ts`, `td-outline.ts` : constructions et contours de travail.
- `src/lib/ufo.ts`, `fonte-exports.ts`, `variable-exports.ts` : sources et exports.
- `src/lib/compile-font-core.ts`, `compile-font.ts`, `font.worker.ts` : compilation navigateur.
- **Le compilateur navigateur produit OpenType/CFF (`OTTO`) : extension `.otf`, MIME `font/otf`, nom `compileOpenType`.** L’ancien nom TTF était trompeur et a été corrigé. Ne pas le réintroduire.
- Les TTF de la preuve native sont produits par fontmake et contiennent `glyf`. Ce sont deux pipelines différents.
- `scripts/production-reference-export.test.ts` produit les sources à partir des vrais modules de l’app ; éviter un deuxième exporteur divergent.
- `scripts/production-reference-build.py` compile, inspecte et conserve les rapports.

## 6. Détails et invariants déjà établis

### Atlas

Les 13 entrées sont Garamond, Helvetica, Futura, Baskerville, Times, Didot, Jenson, Franklin, Courier, Égyptienne, Gill Sans, Frutiger et Fraunces. Le repli d’un identifiant inconnu est explicitement Garamond, sans dépendre de l’ordre du tableau.

Chaque dossier possède trois événements, six sections (`context`, `people`, `production`, `uses`, `versions`, `myth`), sources identifiées et observation. Les dates non ISO ne doivent pas recevoir un attribut `datetime` invalide. Le sélecteur de glyphes contient `a g c e n o R i m 0 O` ; `c` est le dernier petit ajout, exercé dans le navigateur après le build historique de l’intégration. Faire un contrôle final du head de travail avant livraison.

Pièges historiques à conserver :

- Garamond = plusieurs filiations/revivals ; ni « une origine unique » ni EB = Adobe.
- Cormorant Garamond revendique Garamont et un usage display, pas une filiation Jenson.
- Source Serif 4 n’est pas Times ; Bodoni Moda n’est pas Didot.
- Franklin : distinguer dessins ATF 1902, modèle/specimen 1912 et projet Libre Franklin.
- Courier : divergence de dates 1955 versus 1955/1956 explicitée, pas effacée.
- Égyptienne : genre ; titre Figgins 1815 et filigrane 1817 distingués.
- Source Sans Pro publié en 2012 ; ne pas présenter 2012 comme publication du nom Source Sans 3.
- Fraunces : commande/recherche/version du fichier distinguées ; le fichier statique du cours ne prouve pas l’existence de `fvar`.

### Preuves techniques

- `FileSheet.tables` : tags du répertoire seulement. `undefined` = non inspectable, pas « aucune table ».
- `GPOS` peut porter du crénage sans `kern`. `STAT` peut exister dans un fichier statique.
- `FileSheet.nominalGlyphs` : objets `{id, name?}` par caractère encodé ; pas le résultat final GSUB/GPOS. Un espace a un GID même sans contour. Ne pas attribuer GID 0 à tout caractère absent.
- Exemple observé sur le fichier EB Garamond courant : é=79/eacute, e=78/e, accent U+0301=289/acutecomb, espace=205/space. Valeurs non universelles, surtout après sous-ensemble ou import.
- `nameRecords` sélectionne des chaînes via Fontkit ; tous les enregistrements localisés ne sont pas exposés.
- Source Sans 3 affiche parfois le nom interne « Source Sans 3 ExtraLight » pour le fichier nommé `source-sans-3-latin-400-normal.woff2`. Ne pas en déduire une graisse CSS incorrecte sans vérifier les tables et les contours ; le nom interne est une observation, pas une mesure.
- HarfBuzz est une trace figée versionnée, pas un moteur arbitraire exécuté en navigateur.
- `Intl.Segmenter` et `String.normalize()` ne publient pas ici leur version de données Unicode. Ne pas leur attribuer la version de la norme citée par le cours.

### Hinting

Le corpus contient EB Garamond, Inter et IBM Plex Sans sous licences ouvertes ; n/o ; 11/16/24 ppem ; natif/sans hinting/auto-hinter : 54 bitmaps. FreeType 2.14.3, fontTools 4.60.1 pour ce générateur. **Ne pas remplacer ce fontTools par la version différente utilisée par la production sans régénération contrôlée.**

- IBM Plex Sans : n=29 octets d’instructions, o=19 ; hashes par programme conservés.
- o dépasse n de 12 unités vers le bas et 0 en haut : ne pas inventer une symétrie.
- natif = `FT_LOAD_RENDER | FT_LOAD_NO_AUTOHINT` ; sans hinting = `FT_LOAD_RENDER | FT_LOAD_NO_HINTING` ; auto = `FT_LOAD_RENDER | FT_LOAD_FORCE_AUTOHINT`, rendu NORMAL.
- `differingPixels` renvoie null si boîte/position diffèrent : pas de pseudo-comptage pixel à pixel dans ce cas.
- API `hintingSample(fontId, ppem, mode, glyph = 'n')`, `HINTING_GLYPHS`, `HINTING_CORPUS_FONT_IDS` ; utiliser le corpus complet dans l’UI. L’ancien `HINTING_FONT_IDS` à deux fontes n’est pas une liste exhaustive.
- Source, licence, fichier décompressé et versions sont enregistrés. Aucune conclusion universelle Core Text/DirectWrite.

## 7. Backlog de reprise prêt à exécuter

Ordre recommandé : G00 → G01/G02 → G03 → G04 → G05/G06 → G07–G10 → G11. G01 et G05 peuvent avancer indépendamment, avec un intégrateur. Les contrôles humains peuvent être préparés tôt ; leur attente ne bloque pas les corrections autonomes.

### G00 — Prise en main et sécurisation du contexte (priorité immédiate)

**But :** démarrer depuis le vrai working tree, sans refaire les sept tranches.

1. Lire AGENTS.md, ce document, les derniers paragraphes d’EXECUTION.md.
2. Vérifier branche, HEAD, fichiers non suivis et présence des nouveaux composants ; comparer le snapshot sans écraser les écarts.
3. Vérifier Portly et réutiliser le serveur sain.
4. Ouvrir l’app et vérifier atlas, guide, pairing et Shaping.
5. Contrôler le dernier ajout du choix `c` dans HistoricalAtlas avec format/typecheck ciblés ; une modification littérale n’exige pas de nouveaux tests artificiels.
6. Faire un premier inventaire des critères ouverts à partir de la matrice, pas à partir des titres anciens du journal.

**Sortie :** note de reprise avec environnement constaté, éventuels écarts et prochain ticket concret. Pas de nettoyage global, pas de nouveau projet ni de nouvelle branche obligatoire.

### G01 — Bodoni et Univers, dossiers réellement distincts (T05)

**Fichiers :** données atlas, FR/EN, HistoricalAtlas, modèle de specimen de l’atlas et tests associés. Ne pas modifier les anciennes FaceId pour faire entrer ces deux noms de force.

**Décision d’architecture à prendre d’abord :** le dossier historique et son fichier d’étude doivent pouvoir être associés indépendamment. Réutiliser aveuglément `faceId: didot` pour Bodoni serait faux après import local de Didot ; même problème Univers → Frutiger/Gill.

Approche conseillée : séparer l’identité du dossier de la source du specimen avec un contrat explicite (fichier de cours, fichier embarqué propre, référence locale propre ou aucun fichier). Étendre le chargeur seulement si nécessaire. Conserver l’ancien état sauvegardé et le repli Garamond. Un dossier sans binaire commercial doit rester lisible avec sources et exemple identifié ; ne pas afficher un contour étranger comme s’il était la famille annoncée.

**Bodoni :** repartir des liens du Museo Bodoniano, notice Library of Congress et projet Bodoni d’Owen Earl déjà dans SOURCES.md. Distinguer 1768, premier Manuale 1788 et publication posthume 1818 par Margherita Dall’Aglio ; vérifier les dates contradictoires signalées dans la traduction anglaise du musée. Expliquer la production collective et les reprises, sans confondre Didot/Bodoni.

**Univers :** recouper la publication 1957, le rôle d’Adrian Frutiger et Deberny & Peignot, la logique de familles/numérotation et les reprises numériques. Vérifier les nombres de coupes et dates des reprises sur sources identifiées. Ne pas transformer un slogan de catalogue en fait universel.

**Acceptation :** deux dossiers complets FR/EN, faits importants liés aux sources, choix de fichier non ambigu même après import d’une autre référence, persistance et fallback conservés, absence de nouveau binaire commercial dans le bundle. Tests de structure + recette navigateur de l’association au specimen. Documenter la décision d’architecture pour les dossiers contemporains.

### G02 — Sélection contemporaine et diversité des pratiques (T05)

**But :** élargir réellement les auteurs, procédés et systèmes d’écriture, pas ajouter des biographies décoratives.

Candidats de recherche explicitement prévus : Zuzana Licko, Carol Twombly, Susan Kare, projet multiscript. Choisir des réalisations identifiées et des sources des auteurs/fonderies/institutions. Ne pas imposer tous les noms comme un quota ; la sélection doit couvrir des pratiques différentes. Une fonte bitmap peut expliquer la grille, un projet multiscript la coordination des écritures, un revival les décisions d’interprétation.

Pour chaque candidat : fiche de recherche → choix du projet → personnes/rôles → dates qualifiées → contraintes de fabrication → usage documenté → specimen légalement disponible/identifié → limites → FR/EN. Ne pas inventer de coordonnées anatomiques ni distribuer d’images de livres sans droit établi. Un lien institutionnel et une description originale sont préférables à une reproduction incertaine.

**Acceptation :** sélection motivée, dossiers complets utilisant le contrat de G01, sources vérifiées et observations réalisables. Les projets multiscripts ne prétendent pas valider toute une tradition avec un seul exemple latin. Aucun besoin de moteur de shaping nouveau pour finir ce ticket.

### G03 — Recette d’accessibilité exhaustive, puis corrections ciblées (T01/T11)

**Déjà prouvé :** 22 salles à 320×800 en FR, face Garamond, états courants, Standard et Projection ; clientWidth=scrollWidth=305. Voir REFLOW-320.md/json. Projection n’est pas un test de zoom natif.

**Reste exact :**

1. FR et EN, notamment libellés longs et nouveaux dossiers.
2. Agrandissement du texte à 200 % sans modifier les corps témoins silencieusement.
3. Zoom natif 400 % sur un écran adapté ; prouver le zoom appliqué, ne pas l’assimiler à une simple largeur de viewport.
4. Espacements utilisateur : interligne 1,5 ; après-paragraphe 2 em ; lettres 0,12 em ; mots 0,16 em. La case du laboratoire Interface ne teste que sa maquette, pas toute l’app.
5. Contraste réel des textes/informations graphiques, notamment rouge, états inactifs, légendes et focus.
6. Clavier : navigation de salles, menus, dialogues de références, atlas, guide, contrôles de comparaison, exports ; focus initial/retour, ordre, visibilité et absence de piège.
7. VoiceOver et NVDA sur parcours centraux ; consigner l’outil/OS/version réellement employés.

**Matrice à produire :** salle/parcours, langue, contexte, entrée, réglage, attendu, observé, preuve, gravité, correction, retest. Ne pas inventer « testé » pour une case non exécutée. Les tableaux/spécimens défilant localement sont à distinguer d’un débordement du document.

**Fichiers probables :** index.css, RoomFrame, AtelierShell, ReadingPreference, HistoricalAtlas, CreationGuide, SelectionGroup et salles réellement défaillantes. Corriger au composant fautif, pas avec `overflow-x:hidden` global qui masque le contenu.

**Acceptation :** aucun blocage de lecture/action sur les états retenus ; exceptions explicites et justifiées ; petits corps pédagogiques entourés d’explications et loupe lisibles. Les tailles 16/18/14 sont des choix produit, pas une citation inventée de WCAG.

### G04 — Fermer les écarts de preuve pédagogique T03/T04/T06/T07/T08

Une passe ciblée, sans reconstruire les ateliers :

- **Pairing :** huit recettes minimum à observer avec accents, chiffres, gras, italique ; A/B à texte et largeur constants ; réglages/export relus ; une même famille et deux serifs possibles, aucune règle absolue ni score pseudo-scientifique.
- **Anatomie :** vérifier les 17 notions, 12 études, 10 familles et 5 genres ; distinguer corps identique/hauteur d’x/ajustement au cadre ; chaque annotation doit correspondre au fichier, à la coupe et au glyphe. En absence de validation, contour seul et explication, pas point rouge inventé.
- **Composition :** cinq exercices avec avant/après, variable manipulée, observation sauvegardée et export ; vérifier indisponibilité des features et portée du rendu navigateur.
- **Encodage :** rejouer NFC/NFD, ffi, AV, glyphe absent, nommage/styles ; vérifier fichier courant versus trace HarfBuzz ; GID nominal versus point de code ; noms absents et espace sans contour.
- **Hinting :** rejouer n/o sur les trois fontes ; documenter instructions présentes/absentes ; vérifier que les textes distinguent TrueType, CFF, auto-hinter, anti-crénelage, densité et optical size. Combler une explication manquante avec source primaire, sans créer un faux bouton CSS de hinting.

**Acceptation :** une checklist observée par atelier, preuves utiles, défauts réels corrigés et limites conservées. Les assertions unitaires de structure ne valent pas une validation historique ou pédagogique.

### G05 — Tutoriel Fontra contrôlé sur une version précise (T09)

**Fichiers :** creation-guide.ts, FR/EN, CreationGuide, README de la preuve, exports et ingestion si un défaut est découvert.

1. Identifier une version officielle utilisable de Fontra et la documenter ; vérifier l’installation existante avant d’en ajouter une.
2. Conserver le parcours à huit étapes et ses niveaux découverte/éditorial.
3. Exécuter l’import des sources exportées par l’app dans Fontra ; contrôler masters, unités, noms, contours, composants et avances.
4. Réaliser au moins un changement identifiable, exporter/reconstruire un vrai TTF via le pipeline documenté, puis le réouvrir dans Épreuve.
5. Corriger les consignes en fonction des libellés/actions réellement observés dans cette version.
6. Pour chaque étape, donner entrée, geste, résultat attendu, défaut fréquent, checkpoint, fichier produit et étape suivante.
7. Tester rechargement et reprise des notes/jalons par projet. Une coche reste une déclaration de l’apprenant, pas une preuve d’exécution native.

**Acceptation :** trace d’un aller-retour réel avec versions et fichiers identifiés ; guide assez précis pour un pilote sans consigne orale. La réussite d’un agent expert ne remplace pas le novice de G11.

### G06 — Préparer et effectuer le pilote sans inventer les participants (T09/T11)

Préparer dès maintenant un protocole léger pour 3–5 apprenants :

- choisir et justifier un pairing pour un bref donné ;
- expliquer une différence anatomique sur deux fichiers identifiés ;
- créer/exporter/réimporter une petite fonte en suivant le guide.

Consigner autonomie, erreurs, moments d’aide, incompréhensions, preuves produites et durée observée. Pas de promesse « en trois heures » avant observation. Fournir fiche participant et fiche observateur, puis demander à l’utilisateur seulement l’organisation/information réellement manquante. Ne pas envoyer d’invitations ou messages sans instruction.

**Acceptation :** retours humains réels et corrections issues de ces retours. Si les participants ne sont pas disponibles, marquer ce contrôle « à effectuer » et continuer les autres tickets ; ne pas prétendre qu’un modèle a simulé des novices.

### G07 — Répertoire éditorial et sources de dessin complètes (T10.1)

**Point de départ :** `productionRepertoire('editorial')` déduplique `CHARSET_FR` et des ajouts ; 129 caractères ont été annoncés dans la tranche initiale, recalculer la liste exacte avant de figer une preuve. Découverte reste n/o/espace + `.notdef`.

1. Exporter un manifeste explicite code point, nom, catégorie, avance attendue, contour/composant/absence intentionnelle.
2. Énoncer le brief de la fonte : usages, tailles, styles et limites linguistiques. Ne pas promettre « tout le français » sur la seule base d’une liste.
3. Construire des dessins originaux cohérents ; ne pas tracer/copier les références commerciales fournies.
4. Prévoir glyphes de base, capitales, chiffres, ponctuation, symboles et marques combinantes ; NBSP/NNBSP doivent être traités comme espaces, pas comme glyphes manquants parce qu’ils n’ont pas de contour.
5. Composants accentués et ancres explicites ; positions optiques et collisions vérifiées.
6. Approches d’abord, paires/classes de crénage ensuite ; preuve sur chaînes AV/VA/To/Ta/Wa/Yo et texte.
7. Si les masters sont interpolés : compatibilité des contours, ordre et points, pas seulement même nombre de glyphes.

**Livrables :** source originale, manifeste, UFO/designspace, notes de dessin, rapport de couverture réel, omissions assumées. Conserver la preuve découverte séparément pour ne pas écraser son historique.

**Acceptation :** tout le répertoire annoncé est dessiné ou représenté intentionnellement ; pas de glyphes vides factices pour faire passer un compteur. Revue visuelle nécessaire pour qualifier le dessin.

### G08 — Comportements OpenType observables (T10.2)

**Fichiers probables :** export UFO/features, sources de la fonte éditoriale, tests et générateur QA. Déterminer d’abord quels comportements l’exporteur actuel ne sait pas transporter.

- Ajouter `kern`, `liga`, `mark`, `mkmk` quand les glyphes/ancres requis existent.
- Chiffres et petites capitales seulement si les dessins existent ; pas de faux `smcp` par réduction automatique non signalée.
- Préparer corpus NFC/NFD, combinaisons de marques, ligatures, chiffres et phrases réelles.
- Inspecter les binaires et les résultats de shaping avec un moteur/version identifiés, ainsi que le rendu dans Épreuve.
- Vérifier que désactiver une feature donne la différence attendue lorsqu’elle s’applique.

**Acceptation :** preuves d’effet et pas seulement présence de GSUB/GPOS ; accents sans collisions sur le corpus retenu ; rapports/source conservés et reconstruisibles.

### G09 — Styles, binaires et erreurs FontBakery (T10.3)

La preuve actuelle n’est pas prête à publier : `24/24` contrôles locaux, mais FontBakery **1 ERROR, 17 FAIL, 7 WARN, 12 INFO**. Ne pas supprimer les rapports ni transformer ces résultats en succès global.

Versions de cette preuve : Python 3.12.13, fontTools 4.64.0, fontmake 3.12.1, FontBakery 1.1.0. Voir `requirements.lock` et `qa/SUMMARY.md`.

Travail :

1. Classer les résultats existants : limitation découverte, défaut réel exporteur, configuration/profil, bug de l’outil.
2. Corriger pour le projet éditorial les absences de glyphes/contreparties capitales/NBSP, les métriques verticales excessives ou contradictoires et les instructions TrueType requises par le profil choisi.
3. Le VF actuel n’a pas d’axis-value records STAT ; l’ERROR FontBakery associé doit être diagnostiqué avec versions et trace, pas ignoré.
4. Vérifier noms ID 1/2/4/6/16/17 pertinents, version, liens de styles, graisse/largeur, indicateurs italic/bold, métriques typographiques et Windows.
5. Ajouter ou qualifier l’italique attendue. Une oblique synthétique ne devient pas une italique dessinée par changement de nom.
6. Contrôler rognage sur capitales accentuées, empilements de marques, ascendants/descendants et extrêmes de variation.

**Acceptation :** binaires inspectés, familles/styles cohérents et exceptions justifiées ; tous les fichiers attendus réellement testés, pas seulement Regular. Un exit code autorisé par un script ne prouve pas que le rapport est acceptable.

### G10 — Paquet de livraison et installation (T10.4)

Paquet attendu : sources UFO/designspace, binaires TTF/OTF selon pipeline explicite, WOFF2, specimen, CSS, provenance/licence, QA, manifeste et commande de reconstruction.

- Repartir des vrais exports de l’app. Les projets importés et paramètres doivent correspondre aux sources compilées.
- Inspecter le ZIP : aucune fonte commerciale de référence ni buffer local importé ne doit y entrer.
- La licence de la fonte originale doit être choisie et confirmée par la personne habilitée ; ne pas attribuer arbitrairement un droit de redistribution à un fichier tiers.
- Tester l’installation sous macOS et Windows, noms présentés, style linking, désinstallation/nettoyage du seul fichier de test si nécessaire. Demander une action utilisateur seulement si l’environnement ou une autorisation réelle l’exige.
- Dans le specimen, vérifier le fichier effectivement chargé et éviter qu’une fonte de repli masque les caractères absents.
- Documenter la reconstruction depuis les sources et les dépendances nommées ; ne pas promettre une identité binaire parfaite sans contrôle de déterminisme.

**Acceptation :** paquet inspecté, reconstruction réussie, styles et accents observés sur les deux OS. Si Windows n’est pas disponible, une procédure prête ne vaut pas une installation testée.

### G11 — Recette finale et audit de complétude (T11)

Rejouer les parcours projet et erreurs déjà couverts en partie : imports invalides, échec de stockage, conservation de l’ancienne référence après erreur, duplication/restauration, changement de projet, exports et réimport. Ajouter seulement des tests ciblant un risque réel nouveau.

Faire la matrice navigateurs/OS/écrans/zoom/clavier/VoiceOver/NVDA et la revue FR/EN. Vérifier distribution statique et service HTTP local hors ligne ; « hors ligne » n’est pas ouvrir un fichier HTML sans serveur quand le navigateur interdit ses modules.

Pour chaque T00–T11, prendre les critères originaux et renseigner preuve, résultat, reste, propriétaire. Une preuve indirecte/absente = non acquis. Le contenu « sourcé » n’est pas « expertReviewed » ; la progression de l’étudiant n’est pas la validation du produit.

**Sortie :** aucun blocage de lecture/perte de projet dans le périmètre validé ; écarts restants classés et décidés explicitement ; tests globaux au dernier état des sources ; rapport et paquet cohérents. Ne clore l’objectif global qu’après cette vérification, pas parce que tous les composants existent.

## 8. Validation : commandes et portée

Toutes les commandes ci-dessous sont des **payloads de `portly temp`**, pas des serveurs à lancer directement. Le nom et le timeout doivent correspondre à la tranche ; conserver l’ID et lire son résultat.

### Après un ticket d’atlas

```sh
npx vitest run --maxWorkers=2 src/data/history-atlas.test.ts src/components/HistoricalAtlas.test.tsx src/i18n/resources.test.ts
npm run typecheck
npm run build
npm run check:bundle
```

Les tests de données prouvent la cohérence des clés, sources référencées et textes, pas l’exactitude historique. Ouvrir réellement les dossiers et attendre les contours ; « Lecture du contour… » n’est pas une preuve de succès.

### Après un ticket d’inspection/import

```sh
npx vitest run --maxWorkers=2 src/lib/font-outline-metadata.test.ts src/lib/font-outline-parse.test.ts src/lib/outline-worker.test.ts src/lib/reference-fonts.test.ts src/components/FileCapabilities.test.tsx src/components/ReferenceFontsDialog.test.tsx src/rooms/EncodingJourney.test.tsx
```

### Après changement des exports ou de la production

```sh
npx vitest run --maxWorkers=2 src/lib/ufo.test.ts src/lib/fonte-exports.test.ts src/lib/variable-exports.test.ts src/lib/compile-font.test.ts src/lib/compile-font-worker.test.tsx src/lib/production-dossier.test.ts src/rooms/ProductionDossier.test.tsx
```

Le script `scripts/production-reference-export.test.ts` réécrit la preuve découverte depuis les modules de l’app. Lire son effet avant de l’exécuter ; si les exports ont changé volontairement, régénérer ensuite le pipeline natif et revoir les nouveaux rapports. Les commandes Python exactes sont dans `docs/production-reference/README.md` ; les environnements `/private/tmp` peuvent avoir disparu.

### Hinting et shaping

Reprendre la commande `--check` de `scripts/generate-hinting-fixtures.py` et le protocole dans `HINTING-NATIVE.md`. Ne pas mélanger les environnements Python hinting/production. Pour les traces HarfBuzz, `npm run check:shaping-traces` si le corpus ou son générateur a changé ; ne pas régénérer les fixtures uniquement pour faire disparaître un test rouge.

### Contrôles globaux de sortie

```sh
npm run format:check
npm run lint
npm run test -- --maxWorkers=2
npm run build
npm run check:bundle
```

La roadmap cite `npm run check`, qui enchaîne les mêmes étapes mais le script test sans limite explicite. Pour la sortie, choisir une exécution maîtrisée et consigner précisément l’équivalence si les étapes sont lancées séparément à deux workers. Ne pas prétendre avoir exécuté littéralement une commande différente.

Pour les changements React, le skill installé demande :

```sh
CI=1 npx react-doctor@latest --verbose --scope changed > /private/tmp/typescale-grok-react-doctor.txt 2>&1
```

Le mode CI et la redirection évitent un menu interactif persistant sous Portly. Lire le rapport complet. Dernier score 81/100, huit avertissements : await en boucle de reference-fonts et complexité d’Anatomy, Approche, Composition, Figma, File, Fonte, Italique. Les trois derniers ajouts de périmètre venaient de simples classes CSS, pas d’une hausse de complexité. Ne pas supprimer les règles pour gagner des points. `--scope changed` ne prouve pas la couverture des nouveaux fichiers non suivis.

### Budget

Dernier build : **3,58 Mo, 79 fichiers de fontes, 1,75 Mo de fontes**. Plafonds : **3 600 000 octets, 90 fontes, 2 000 000 octets de fontes**, sous-ensembles latin contrôlés. Le chiffre affiché est arrondi : recalculer la marge réelle avant extension.

Il reste peu de marge. Extraire paresseusement du contenu n’abaisse pas automatiquement le poids total de dist contrôlé par le script. Éviter les binaires/sous-ensembles inutiles et les textes dupliqués ; expliquer une évolution légitime du budget avec mesure et compromis plutôt que relever le plafond silencieusement. Ne pas supprimer des cours attendus simplement pour rester vert.

## 9. Registre des dernières preuves et limites

| Référence historique      | Résultat                                                                   | Ce que cela ne prouve pas                                                            |
| ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Ancienne suite globale    | 328 tests / 83 fichiers passaient à deux workers à une tranche antérieure  | Pas une suite globale du dernier working tree                                        |
| `tmp_ae621afd`            | 16 tests / 6 fichiers, lint, typecheck/build, budget 3,56 Mo               | Pas une validation de toutes les plateformes                                         |
| `tmp_25e21bd4`            | 12 tests / 4 fichiers, lint/build/budget 3,57 Mo ; reflow ensuite consigné | Pas zoom natif, EN ni lecteurs d’écran                                               |
| `tmp_e5e8c236`            | 9 tests / 4 fichiers, lint/build/budget pour GID/noms                      | Pas tous les noms localisés ou glyphes non encodés                                   |
| `tmp_2270d7f8`            | Agent : format/lint ciblé/test atlas/typecheck sur trois derniers dossiers | Pas revue experte de toutes les affirmations                                         |
| `tmp_2f8a126b`            | 7 tests / 3 fichiers, build/budget 3,58 Mo                                 | Dernier choix `c` ensuite exercé au navigateur, pas nouveau build global à prétendre |
| `tmp_abfdd397`            | React Doctor 81/100, 8 avertissements                                      | Pas couverture exhaustive de l’untracked                                             |
| `REFLOW-320.json`         | 44 observations après correction : 22 salles × Standard/Projection, FR     | Pas toute langue/toute variante/tout état                                            |
| `production-reference/qa` | 24 contrôles locaux passent ; FontBakery garde ses échecs                  | Pas une fonte éditoriale finie                                                       |

Aucun job temporaire n’était encore actif lors de la capture de ce handoff. Le serveur dev est volontairement conservé. Ne pas relancer des tests anciens uniquement parce que leurs logs temporaires ont expiré ; relancer les contrôles nécessaires à la nouvelle modification ou à la sortie.

## 10. Fichiers à lire selon la tâche

- **Contrat :** `ROADMAP-ASTRA-SOL.md` ; ne pas ajouter les anciennes roadmaps R/L/G au périmètre.
- **Avancement :** `docs/roadmap-2026-09-19/EXECUTION.md`, lire la dernière tranche pertinente.
- **Recherche générale :** `SOURCES.md`, avec limites de consultation des livres. Les notices d’éditeurs n’autorisent pas à prétendre avoir lu ou cité une page du livre entier.
- **Histoire :** `ATLAS-EXTENSION-SOURCES.md`, `ATLAS-SECOND-EXTENSION.md`, `ATLAS-THIRD-EXTENSION.md`.
- **Lecture :** `READABILITY-FOLLOWUP.md` (hypothèses puis décisions), `REFLOW-320.md/json` (mesures réelles).
- **Hinting :** `HINTING-NATIVE.md`, générateur et JSON versionné.
- **Production :** `docs/production-reference/README.md`, `requirements.lock`, `qa/SUMMARY.md`, puis rapports complets quand le ticket le demande.
- **Captures :** fichiers 01 à 11 dans `docs/roadmap-2026-09-19/` ; ils décrivent des états antérieurs. Ne pas les renommer en preuves de changements ultérieurs.

## 11. Format obligatoire de clôture d’une tranche

Ajouter au journal, sans réécrire l’historique :

```text
Ticket / lots concernés :
Problème utilisateur résolu :
Fichiers effectivement modifiés :
Sources ou observation ayant motivé le changement :
Décisions et migrations éventuelles :
Tests / commande exacte / résultat / portée :
Recette navigateur ou native / contexte / preuve :
Budget et risques restant ouverts :
Critères du ticket acquis :
Critères non acquis et prochaine action :
```

Les données de preuve doivent permettre au suivant de distinguer : implémenté, testé automatiquement, observé dans l’app, relu par expert, testé par novice, validé sur plateforme. Ne pas remplacer ces cinq états par un seul badge vert.

## 12. Première action recommandée à Grok

Après G00, commencer G01 par le contrat d’association dossier/fichier. C’est une décision localisée qui débloque les dossiers Bodoni/Univers et contemporains sans fausser l’identité des fontes après import. Réaliser d’abord un cas Bodoni, le vérifier, puis Univers. Pendant ce travail, préparer la matrice G03 et les besoins du pilote G06 sans bloquer l’implémentation sur leur organisation.

Si le temps ou le contexte manque, livrer une tranche vérifiée et laisser explicitement les critères restants ouverts. Ne pas déclarer l’objectif entier atteint avec les seules preuves de cette tranche.
