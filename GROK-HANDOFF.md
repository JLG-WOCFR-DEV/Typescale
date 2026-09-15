# Passation à Grok — reprendre ici

Préparée le 5 septembre 2026. Grok a repris le working tree le même jour et a livré **G1 à G9**. **Ne pas recommencer ces lots.** Suite : pilote pédagogique, ou un autre lot du plan L.

Le livrable reste dans le working tree, pas dans un commit. Ne pas faire de commit global, de push ou de déploiement sans demande.

## 1. État de travail à préserver

- Répertoire : `/Volumes/Dev/Code/Typescale_like`.
- Branche observée : `main` ; HEAD observé : `2906770`.
- **Le livrable est dans le working tree, pas dans ce commit.** Beaucoup de fichiers sont modifiés ou non suivis, dont de nouveaux composants, tests, Workers, salles et rapports. Certains changements précèdent cet audit.
- Reprendre ce répertoire avec ses fichiers non suivis. Un clone de `main` ou un checkout du HEAD ne reproduira pas l’état décrit ici.
- Ne pas utiliser `git reset --hard`, `git clean`, `git checkout --`, ni écraser les modifications. Ne pas faire de commit global, de push ou de déploiement sans demande.
- Aucun changement du code applicatif n’a été fait pendant la préparation de cette passation.

Lire d’abord [AGENTS.md](/Volumes/Dev/Code/Typescale_like/AGENTS.md). Ses contraintes Portly et de permissions restent applicables.

## 2. Documents de référence et ordre de lecture

1. Ce document : ordre de reprise et critères du prochain lot.
2. [Suite de l’audit du 5 septembre](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/FOLLOW-UP-2026-09-05.md) : corrections les plus récentes, bugs ouverts et limites de validation.
3. [Plan détaillé L0–L7 et estimations](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/EXECUTION-PLAN.md) : programme d’évolution pédagogique et technique.
4. [Rapport de recherche initial et bibliographie](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/REPORT.md) : ouvrages, standards, recherches et justification des recommandations.
5. [Roadmap produit R0–R6](/Volumes/Dev/Code/Typescale_like/ROADMAP.md), [roadmap FR/EN](/Volumes/Dev/Code/Typescale_like/ROADMAP-I18N-FR-EN.md), [références typographiques manquantes](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/MISSING-FONTS.md).

Les plans R et L se recoupent : ne pas les exécuter comme deux backlogs indépendants. Pour l’état des réalisations, lire les mises à jour les plus récentes et vérifier le code. Les anciens scores et mentions de vingt salles sont des instantanés historiques ; le registre comporte maintenant **22 salles**.

Les noms ASTRA/LUNA/SOL dans les estimations historiques décrivent la répartition envisagée à l’époque. **Grok reprend les lots IA ; les validations d’enseignant, de type designer, de locuteur natif et d’accessibilité restent humaines.** Ne pas convertir mécaniquement les journées-agent en promesse de durée ou en coût de tokens.

## 3. Déjà livré — ne pas recommencer

| Domaine            | État utile à la reprise                                                                                                                                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L0 : exactitude    | `head.unitsPerEm` distinct de l’avance `hmtx` ; liens Neural accessibles ; contrôles de qualité en place.                                                                                                                           |
| L1 : parcours      | Registre typé, groupes de salles, contrats FR/EN et progression par projet avec exports. Contenus rédigés ≠ pédagogie validée par un pilote.                                                                                        |
| L2 : interactions  | Aide `?`, palette `⌘/Ctrl K`, historique de projet, protections de saisie, groupes de sélection accessibles, Error Boundary, imports bornés et pilote `RoomFrame`.                                                                  |
| L2 : traitements   | Compilation, couverture TTF et parsing de contours dans des Workers. `fontkit` n’est plus sur le thread principal.                                                                                                                  |
| L3 : shaping       | Salle 20, Unicode/NFC/NFD/graphèmes/runs indicatifs et quatre traces HarfBuzz générées hors ligne. Pas de moteur HarfBuzz interactif ni de bidi complet dans le navigateur.                                                         |
| L4 : UI            | Salle 21 avec formulaire, tableau, états, largeurs, texte agrandi et RTL. Dernières corrections : container queries, largeur réellement rendue, espacement complet, validation e-mail et clavier du tableau.                        |
| Références locales | « Polices de référence » sous le sélecteur de face, aussi dans Salles sur mobile. Dépôt/sélecteur OTF/TTF/WOFF/WOFF2, quatre coupes, IndexedDB et repli mémoire annoncé.                                                            |
| G1 : sauvegarde    | `saveProjectFont()` attend `transaction.oncomplete`. Un succès de requête suivi d’un abort n’est plus annoncé durable ; le repli mémoire est conservé. Tests de cycle de transaction verts.                                         |
| G2 : retry fonte   | Promesses rejetées et store de face invalidés sur retry explicite. Bouton « Réessayer la police » dans les salles. Pas de boucle automatique. Résultat obsolète ignoré si la référence change.                                      |
| G3 : contours      | Première tranche : snapshot sérialisable, `outline.worker`, copie du buffer (pas de transfer de l’original), plafond de code points, abort, dernière génération prioritaire. Kerning reconstruit sur un échantillon d’enseignement. |
| G4 : Fonte         | Ingest, construction et exports extraits et testés. Commandes de projet dans `FonteProjectManager`. Cadre `RoomFrame`/`RoomStage`/`RoomAside`. Scènes (cadran, épreuve, UFO) inchangées.                                            |
| G5 : font-display  | `liveFontFaceCss` + `display: swap`. Comparateur Interface + mesure navigateur (octets, requêtes, FOUT, CLS/Lighthouse localhost).                                                                                                  |
| G6 : Espace        | Métriques extraites et testées. Scènes dans `EspaceStages`, complément dans `EspaceAside`, cadre `RoomFrame`. Approche / crénage / interligne inchangés.                                                                            |
| G7 : Variable      | Masters, ingest et exports extraits et testés. Scènes dans `VariableStages`, complément dans `VariableAside`, cadre `RoomFrame`. Masters / axe / fontmake inchangés.                                                                |
| G8 : Anatomie      | Sélection extraite et testée. Panneaux dans `AnatomyPanels`. Layout `h-dvh` conservé (pas `RoomFrame`). Apprendre / Explorer inchangés.                                                                                             |
| G9 : palette       | Commande « Polices de référence » dans `⌘/Ctrl K` et l’aide. Pas de raccourci global dédié.                                                                                                                                         |
| L5/L6 : production | MVP de quelques glyphes, Regular/Bold, exports et épreuve existants. Ni jeu français complet ni production variable avancée terminés.                                                                                               |

## 4. G1 livré — vérité du statut de sauvegarde

Livré le 5 septembre 2026. Correction déterministe, sans changement de direction pédagogique.

Fichiers : [project-assets.ts](/Volumes/Dev/Code/Typescale_like/src/lib/project-assets.ts), [tests](/Volumes/Dev/Code/Typescale_like/src/lib/project-assets.test.ts). `transact()` s’aligne sur [reference-font-storage.ts](/Volumes/Dev/Code/Typescale_like/src/lib/reference-font-storage.ts:20) : succès uniquement sur `transaction.oncomplete`. Les bases et les clés restent séparées.

### Cause reproduite puis corrigée

`transact()` se résolvait sur `request.onsuccess`. La transaction pouvait encore être annulée après la réussite de la requête ; `saveProjectFont()` pouvait donc retourner `true` trop tôt. Le stockage des références attendait déjà `transaction.oncomplete`. Les deux bases et leurs clés restent séparées.

### Plan d’exécution

1. Lire `saveProjectFont`, `loadProjectFont`, duplication et suppression, ainsi que leurs appelants dans Épreuve.
2. Ajouter un test qui simule réellement le cycle de transaction, pas seulement l’absence d’IndexedDB : succès de requête, puis annulation de transaction.
3. Attendre la fin de transaction pour annoncer le succès ; conserver le contrat de l’API et le repli mémoire.
4. Vérifier les cas erreur de requête, erreur d’ouverture, commit réussi, duplication et fermeture de la connexion.
5. Exécuter tests ciblés, puis quality gate. Consigner fichiers modifiés, résultats, limites et prochain lot.

### Critères de sortie G1

- [x] La promesse reste en attente après le seul succès de requête.
- [x] Un commit réussi permet à `saveProjectFont()` de retourner `true`.
- [x] Une annulation après succès de requête retourne le statut non durable et préserve le fichier en mémoire.
- [x] Les tests existants de projet, duplication et Épreuve restent verts.
- [x] Aucune migration ni suppression de données n’est introduite.

Preuves : 10 tests ciblés verts (`project-assets` + Épreuve) ; quality gate `npm run check` vert. Cas aussi couverts : erreur de requête, erreur d’ouverture, duplication/suppression commitées, fermeture de connexion.

## 5. G4 livré — G5 partiel

**G9 livré — palette Polices de référence.** Enchaînement :

| Lot de reprise    | Travail                                                                     | Acceptation                                                                         | Rattachement / effort indicatif                   |
| ----------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------- |
| G1                | Confirmation de transaction IndexedDB pour les fontes d’épreuve.            | Livré le 5 septembre 2026.                                                          | L2.7 ; 0,5 j IA                                   |
| G2                | Retry effectif du chargement de fonte.                                      | Livré le 5 septembre 2026.                                                          | L2.8 ; 0,5–1 j IA                                 |
| G3                | Première tranche : parsing de contours hors thread principal.               | Livrée le 5 septembre 2026. Suite possible : kerning GPOS complet hors échantillon. | L2.7/L2.10 ; 2–4 j IA pour une première tranche   |
| G4                | Refactoring Fonte : ingest/construction/exports + commandes de projet.      | Livré le 5 septembre 2026. Scènes conservées.                                       | L2.9 ; 2–4 j IA                                   |
| G5                | Chargement Web et marge du bundle.                                          | Livré : swap, comparateur, mesure Chrome/Lighthouse.                                | L4.5 ; 3–5 j IA                                   |
| G6                | Refactoring Espace : métriques + scènes + `RoomFrame`.                      | Livré le 5 septembre 2026. Scènes conservées.                                       | L2.9 ; 1–2 j IA                                   |
| G7                | Refactoring Variable : masters/ingest/exports + `RoomFrame`.                | Livré le 5 septembre 2026. Scènes conservées.                                       | L2.9 ; 1–2 j IA                                   |
| G8                | Refactoring Anatomie : sélection + panneaux, layout conservé.               | Livré le 5 septembre 2026. Scènes conservées.                                       | L2.9 ; 1–2 j IA                                   |
| G9                | Commande palette « Polices de référence ».                                  | Livré le 5 septembre 2026. Pas de touche globale ajoutée.                           | L2.3 ; 0,5 j IA                                   |
| Suite pédagogique | Choisir un pilote A–Z, puis approfondir variable/multiscript selon le plan. | Livrable d’étudiant, critères observables, source et revue experte.                 | L1/L3/L5/L6 ; estimations détaillées dans le plan |

G2 livré : [font-outline.ts](/Volumes/Dev/Code/Typescale_like/src/lib/font-outline.ts), [FaceLoadError](/Volumes/Dev/Code/Typescale_like/src/components/FaceLoadError.tsx), retry dans [App.tsx](/Volumes/Dev/Code/Typescale_like/src/App.tsx). Les caches de module et le store de face sont invalidés ensemble. Pas de boucle automatique.

G3 première tranche livrée : protocole [font-outline-protocol.ts](/Volumes/Dev/Code/Typescale_like/src/lib/font-outline-protocol.ts), parse [font-outline-parse.ts](/Volumes/Dev/Code/Typescale_like/src/lib/font-outline-parse.ts), worker [outline.worker.ts](/Volumes/Dev/Code/Typescale_like/src/lib/outline.worker.ts), client [outline-client.ts](/Volumes/Dev/Code/Typescale_like/src/lib/outline-client.ts). Le buffer CSS/IndexedDB n’est pas transféré : une copie est envoyée. Plafond `MAX_OUTLINE_CODEPOINTS`. L’inspection TTF n’a plus de repli `fontkit` sur le thread principal (budget). Le kerning reconstruit n’utilise qu’un échantillon (`HamburgevonsAVToWe n`), pas toute la table GPOS.

G4 livré : [fonte-ingest.ts](/Volumes/Dev/Code/Typescale_like/src/lib/fonte-ingest.ts), [fonte-construction.ts](/Volumes/Dev/Code/Typescale_like/src/lib/fonte-construction.ts), [fonte-exports.ts](/Volumes/Dev/Code/Typescale_like/src/lib/fonte-exports.ts), [FonteProjectManager](/Volumes/Dev/Code/Typescale_like/src/rooms/FonteProjectManager.tsx). `FonteRoom.tsx` orchestre encore les scènes.

G6 livré : [espace-metrics.ts](/Volumes/Dev/Code/Typescale_like/src/lib/espace-metrics.ts), [tests](/Volumes/Dev/Code/Typescale_like/src/lib/espace-metrics.test.ts), [EspaceStages](/Volumes/Dev/Code/Typescale_like/src/rooms/EspaceStages.tsx), [EspaceAside](/Volumes/Dev/Code/Typescale_like/src/rooms/EspaceAside.tsx). `EspaceRoom.tsx` orchestre (282 lignes). Les trois scènes (approche, crénage, interligne) et leurs contrôles restent les mêmes.

G7 livré : [variable-masters.ts](/Volumes/Dev/Code/Typescale_like/src/lib/variable-masters.ts), [variable-ingest.ts](/Volumes/Dev/Code/Typescale_like/src/lib/variable-ingest.ts), [variable-exports.ts](/Volumes/Dev/Code/Typescale_like/src/lib/variable-exports.ts), [VariableStages](/Volumes/Dev/Code/Typescale_like/src/rooms/VariableStages.tsx), [VariableAside](/Volumes/Dev/Code/Typescale_like/src/rooms/VariableAside.tsx). `VariableFontRoom.tsx` orchestre (258 lignes). Les scènes Masters / Axe / fontmake restent les mêmes. L’objet `masters` (custom ?? Figma ?? démo) doit rester stable : un nouvel objet à chaque rendu relance `useCompiledFace`.

G8 livré : [anatomy-selection.ts](/Volumes/Dev/Code/Typescale_like/src/lib/anatomy-selection.ts), [tests](/Volumes/Dev/Code/Typescale_like/src/lib/anatomy-selection.test.ts), [AnatomyPanels](/Volumes/Dev/Code/Typescale_like/src/rooms/AnatomyPanels.tsx). `AnatomyRoom.tsx` orchestre (254 lignes). Le cadre n’est pas `RoomFrame` : la salle a un header + grille 2×2 et `lg:h-dvh`, distincte du pilote Fonte/Espace/Variable. Apprendre / Explorer, 17 termes et annotations inchangés.

G9 livré : commande `openReferenceFonts` dans [commands.ts](/Volumes/Dev/Code/Typescale_like/src/data/commands.ts), libellés FR/EN, ouverture depuis [AtelierShell](/Volumes/Dev/Code/Typescale_like/src/components/AtelierShell.tsx). Palette-only : pas de touche globale. Recherche « référence » / « reference ». L’aide `?` la liste avec un tiret à la place d’un raccourci.

G5 : `font-display: swap` plus comparateur dans Interface — [webfont-load.ts](/Volumes/Dev/Code/Typescale_like/src/lib/webfont-load.ts), [InterfaceWebfontLab](/Volumes/Dev/Code/Typescale_like/src/rooms/InterfaceWebfontLab.tsx). Mesure du 5 septembre 2026 (Chrome Playwright + Lighthouse desktop sur `http://127.0.0.1:4176/#/interface/fraunces`) : 4 WOFF2 réellement utilisées (IBM Plex 400/500 + Fraunces 400/700 = 82 952 o) ; catalogue « 1 coupe » = 17 968 o aligné sur Fraunces 400 ; « 3 coupes » / variable ne sont pas fetchées par les radios. Toutes les `@font-face` du cours sont en `swap`. FOUT observé en 3G simulé (chasse `Hamburgevons` 95 px puis 101 px). CLS réel ≈ 0,00005 (Lighthouse 0, Playwright 0,000035–0,000046). L’écart de chasse du lab est 6 % après `document.fonts.ready` (il affichait 0 % avant correction). Score Lighthouse 100 / 279 Kio : localhost desktop, pas un score de terrain. Preuves : [measure.json](/Volumes/Dev/Code/Typescale_like/output/playwright/webfont-qa/measure.json), [rapport Lighthouse](/Volumes/Dev/Code/Typescale_like/output/playwright/webfont-qa/lighthouse-interface.report.html). Les radios font-display/recette restent pédagogiques : elles ne réécrivent pas les `@font-face` chargées.

## 6. Pièges et invariants à conserver

- **Imports locaux** : conserver l’ancienne référence si le nouveau fichier est invalide ; annoncer « session uniquement » en cas d’échec de stockage. Les tests couvrent aussi le retrait et les enregistrements corrompus.
- **Style et provenance** : l’attribution manuelle d’une coupe ne certifie ni son authenticité historique ni ses droits. Les annotations du cours ne s’adaptent pas automatiquement à un fichier arbitraire.
- **Dialogue** : ne pas remettre `dialog.close()` dans le nettoyage de l’effet de montage ; il provoquait une fermeture intempestive sous StrictMode. Conserver Échap, le focus et l’accès par sélecteur de fichier.
- **Clavier** : préserver l’undo natif des champs, l’IME, les flèches des radios/sliders et le défilement des régions locales.
- **Interface** : les colonnes répondent au conteneur de l’épreuve, pas au viewport global. Distinguer largeur maximale et largeur rendue. Le test arabe ne doit pas recevoir du tracking latin.
- **Pédagogie** : traces HarfBuzz figées ≠ moteur interactif ; couverture par code points ≠ support d’une langue ; instance statique ≠ fonte variable ; agrandissement CSS ≠ zoom navigateur.
- **i18n** : modifier FR et EN ensemble ; conserver parité et tests des catalogues.
- **Diagnostic** : une alerte React Doctor est une hypothèse à qualifier, pas une autorisation de réécrire ni de désactiver une règle.
- **Masters Variable** : `custom ?? fromFigma ?? demo` doit conserver l’identité de l’objet. Recréer `{ regular, bold }` à chaque rendu relance la compilation.
- **Données** : les références locales ne sont ni synchronisées entre origines ni embarquées dans les exports étudiants. Ne pas ajouter cette diffusion implicitement.

## 7. Commandes de reprise et validation

Commencer par `git status --short`, puis `portly status --json`. Ne pas supposer qu’un ancien ID de job ou qu’un ancien port est encore valide. Le serveur temporaire de QA de la passe précédente a été arrêté à l’échéance ; aucune reprise ne dépend de lui.

Sur cet hôte, les appels Portly dans Codex exigent dès le premier appel `sandbox_permissions: "require_escalated"` et `prefix_rule: ["portly"]`. Si Grok utilise un autre client, respecter son mécanisme d’autorisation équivalent ; ne pas modifier les réglages globaux de sécurité.

Test ciblé G9 : `src/data/commands.test.ts`, `src/components/AtelierShell.test.tsx`, `src/i18n/resources.test.ts`.

Contrôle de sortie :

```sh
portly temp 'npm run check' --name 'grok-roadmap-quality' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json
portly temp 'npx react-doctor@latest --verbose --scope changed' --name 'grok-roadmap-react-review' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json
```

Chaque `temp` retourne un ID : appeler `portly wait <ID_RETOURNÉ> --json`, puis `portly logs <ID_RETOURNÉ> --json` si nécessaire. `npm run check` couvre format, lint, tests, build/TypeScript et budget. Formater uniquement les fichiers du lot ; ne pas corriger silencieusement des écarts sans rapport avec la tâche.

Si une vérification UI est nécessaire, réutiliser un serveur sain géré par Portly ou créer un aperçu temporaire conformément à `AGENTS.md`. Jamais de serveur persistant lancé directement ni de `stop --all` : d’autres projets utilisent Portly.

### Baseline après G1–G9 — 5 septembre 2026

- Format, TypeScript, Oxlint, ESLint et build : succès.
- **56 fichiers de tests / 237 tests réussis**.
- **208 modules ; bundle 3,32 Mo sur 3,50 Mo ; 79 fontes / 1,75 Mo**.
- `fontkit` vit dans `outline.worker` uniquement.
- React Doctor : relancer avant d’annoncer un score. Dernier instantané G8 : 86/100.
- **Pas de certification WCAG, pas de revue humaine VoiceOver/NVDA, pas de build natif livré.**

Baseline G3 : 46 fichiers / 185 tests. Relancer les commandes avant d’annoncer un nouveau chiffre.

## 8. Discipline de reprise

Avancer par lots bornés avec preuve de sortie. Mettre à jour l’état du lot et le prochain point d’entrée dans ce document et, si nécessaire, le plan L0–L7. Conserver les chiffres historiques datés.

Demander une décision avant de modifier le niveau du cours, le corpus linguistique, la direction formelle d’une fonte, les droits de diffusion, le stockage/synchronisation des utilisateurs ou les critères humains de validation. Ne pas déclarer L7 terminé sur la seule base de tests automatiques.

### Message de démarrage à donner à Grok

> Reprends le projet dans `/Volumes/Dev/Code/Typescale_like`. Lis `AGENTS.md`, puis `GROK-HANDOFF.md`. Préserve le working tree. G1–G9 sont livrés. Suite : pilote pédagogique (humain) ou un lot L du plan (L3.3 bidi documenté, L4.5 radios font-display live, L4.6 journal A/B). Sans `fontkit` sur le thread principal. Budget 3,50 Mo. Pas de commit global, push ni déploiement.
