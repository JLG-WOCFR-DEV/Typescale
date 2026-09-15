# Découpage IA / effort

**Programme d’exécution issu de l’audit du 4 septembre 2026**

## Point de reprise — 5 septembre 2026

G1 à G9 sont livrés, y compris la commande palette « Polices de référence ». Reprendre dans [GROK-HANDOFF.md](/Volumes/Dev/Code/Typescale_like/GROK-HANDOFF.md). Le [bilan du 5 septembre](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/FOLLOW-UP-2026-09-05.md) fait foi pour les corrections récentes et leurs limites ; ne pas déduire qu’un lot partiellement livré est entièrement validé.

Les attributions ASTRA/LUNA ci-dessous sont conservées comme historique de l’estimation. Grok reprend les travaux IA, sans remplacer les validations humaines.

## Lecture du plan

Les estimations sont des fourchettes de pilotage, pas des durées calendaires :

- **IA-ASTRA** : code, architecture, tests, migration de données, mesures et automatisation ;
- **IA-LUNA** : recherche, pédagogie, rédaction FR/EN, scénarios UX et protocoles d’essai ;
- **Expert** : typographe, spécialiste d’un script, accessibilité, droit ou validation éditoriale ;
- **Étudiants** : personnes qui réalisent le parcours sans connaître sa structure interne ;
- **IA-j** : une journée-agent bornée avec revue et preuves ;
- **H-j** : une journée humaine de décision, revue ou essai.

Le pilotage du plan emploie désormais **IA-ASTRA** à la place d’IA-SOL, conformément à la demande du commanditaire. Le modèle actif d’une tâche Codex reste toutefois un réglage de l’interface et ne peut pas être muté par le code du projet.

Une tâche “IA autonome” reste soumise au quality gate. Une tâche “IA + expert” ne doit pas être déclarée terminée sur la seule base de tests automatiques.

## Synthèse par lot

| Lot                              | Résultat                                                              | Pilotage           |  Effort IA | Effort humain | Dépendance |
| -------------------------------- | --------------------------------------------------------------------- | ------------------ | ---------: | ------------: | ---------- |
| L0 — vérité et confiance         | Métriques exactes, sources cliquables, docs et CI cohérentes          | IA-ASTRA           |   1–2 IA-j |  0,25–0,5 H-j | Aucune     |
| L1 — contrat pédagogique         | Objectifs, prérequis, exercices, preuves et progression des 22 salles | IA-LUNA + IA-ASTRA |  7–12 IA-j |       4–7 H-j | L0         |
| L2 — UX, clavier et architecture | Lisibilité, annonces, commandes, composants partagés, imports bornés  | IA-ASTRA           | 10–16 IA-j |       3–6 H-j | L0         |
| L3 — Shaping/Unicode             | Laboratoire texte → glyphes et premier parcours multiscript           | IA-LUNA + IA-ASTRA | 10–18 IA-j |      8–15 H-j | L1         |
| L4 — typographie UI/UX           | Système de rôles testé sur de vrais composants et contraintes         | IA-LUNA + IA-ASTRA |  8–14 IA-j |       5–9 H-j | L1, L2     |
| L5 — création A à Z              | Répertoire, ancres, features, QA, build, licence et publication       | IA-LUNA + IA-ASTRA | 15–25 IA-j |     12–20 H-j | L1, L3     |
| L6 — variable avancé             | Designspace 2D, instances, STAT/avar, corners et QA                   | IA-ASTRA + Expert  |  7–12 IA-j |       4–8 H-j | L2, L5     |
| L7 — pilote et release           | Essais étudiants, lecteurs d’écran, natifs scripts, OS et navigateurs | Humain             |   3–6 IA-j |     12–20 H-j | L1–L6      |

Total indicatif hors attente : **61–105 IA-j** et **48–85 H-j**. Le produit peut être livré par paliers ; L0–L2 donnent déjà une version sensiblement plus fiable sans attendre les nouveaux grands laboratoires.

## Matrice d’aptitude IA

| Type de travail                                      | Autonomie IA       | Pourquoi                                                              | Gate humain                                  |
| ---------------------------------------------------- | ------------------ | --------------------------------------------------------------------- | -------------------------------------------- |
| Corriger une métrique lue dans le code               | Forte              | Résultat déterministe et testable                                     | Relecture typographique ponctuelle           |
| Ajouter tests, validation d’import et Error Boundary | Forte              | Contrats binaires et reproductibles                                   | Revue de comportement produit                |
| Refactorer les cadres de salles                      | Forte à moyenne    | Similarités mécaniques, mais risque visuel                            | Comparaison de captures et navigation réelle |
| Écrire les objectifs et exercices                    | Moyenne            | L’IA structure bien, mais ne connaît pas le niveau réel des étudiants | Enseignant responsable du cours              |
| Traduire FR/EN                                       | Moyenne            | Bonne première passe et tests de parité                               | Relecture éditoriale native                  |
| Concevoir un protocole de lisibilité                 | Moyenne            | Recherche et génération de variantes possibles                        | Méthodologie et interprétation humaines      |
| Concevoir arabe/indic/CJK                            | Faible sans expert | Le rendu “plausible” ne garantit ni langue ni shaping                 | Spécialiste et lecteurs natifs obligatoires  |
| Valider une licence ou un droit d’image              | Faible             | Les faits et juridictions peuvent être ambigus                        | Responsable juridique/éditorial              |
| Déclarer une police esthétiquement terminée          | Faible             | Le jugement dépend du projet et des usages                            | Directeur·rice de création/type designer     |
| Mesurer tests, bundle, contraste ou performance      | Forte              | Métriques automatisables                                              | Choix des seuils et arbitrages humains       |

## L0 — vérité et confiance

**État : terminé et vérifié le 4 septembre 2026.**

Preuves à la livraison de L0 : format, lint, 28 fichiers de tests et 114 tests, typecheck, build et budget passent. La vérification navigateur confirme `head` à 1000 UPM et `hmtx` pour `a` à 399 d’avance, LSB 37, RSB 1. Les cinq sources Neural sont exposées comme liens accessibles. React Doctor reste à 83/100 et passe de 18 à 17 alertes sur l’instantané comparé.

| ID   | Action                                                                  | Responsable        |        Effort | Acceptation                                                  |
| ---- | ----------------------------------------------------------------------- | ------------------ | ------------: | ------------------------------------------------------------ |
| L0.1 | Séparer `head.unitsPerEm` et la vraie avance `hmtx` du glyphe           | IA-ASTRA           |     0,25 IA-j | FR/EN affichent UPM, avance, LSB et RSB ; test dédié vert    |
| L0.2 | Transformer les cinq références Neural en liens nommés accessibles      | IA-ASTRA + IA-LUNA |     0,25 IA-j | Liens HTTPS, libellés FR/EN, test de rôle et href            |
| L0.3 | Retirer les scores React Doctor figés et contradictoires de la roadmap  | IA-ASTRA           |      0,1 IA-j | Une seule politique : mesurer l’instantané courant           |
| L0.4 | Exclure les critiques `.impeccable` générées du formatage source        | IA-ASTRA           |      0,1 IA-j | `npm run format:check` ne dépend plus d’un artefact de revue |
| L0.5 | Rejouer format, lint, typecheck, tests, build, budget et Doctor changed | IA-ASTRA           | 0,25–0,5 IA-j | Tous les contrôles obligatoires verts, score non régressif   |

## L1 — contrat pédagogique des 22 salles

**État IA : L1.1, L1.2 et L1.5 livrés et testés le 4 septembre 2026.** Les vingt contrats FR/EN de L1.3–L1.4 sont rédigés avec une preuve révisable ; ils attendent la validation éditoriale de l’enseignant. L1.6 reste un pilote humain.

Preuves : registre typé et contrôlé, cinq groupes affichés sur desktop/mobile, URLs inchangées, progression par projet, reset confirmé et exports JSON/CSV testés.

| ID   | Action                                                                                           | IA / humain            |             Effort | Acceptation                                             |
| ---- | ------------------------------------------------------------------------------------------------ | ---------------------- | -----------------: | ------------------------------------------------------- |
| L1.1 | Étendre le registre : niveau, prérequis, durée, objectifs, exercice, livrable, réussite, sources | IA-ASTRA               |           2–3 IA-j | Schéma typé et parité FR/EN ; aucune salle sans contrat |
| L1.2 | Regrouper les salles en Observer / Comprendre / Composer / Produire / Horizon                    | IA-LUNA + IA-ASTRA     | 1–2 IA-j + 0,5 H-j | Menu desktop/mobile groupé, ordre et URLs conservés     |
| L1.3 | Rédiger les contrats des salles 00–10                                                            | IA-LUNA + enseignant   |   2–3 IA-j + 2 H-j | Chaque exercice produit une preuve révisable            |
| L1.4 | Rédiger les contrats des salles 11–19                                                            | IA-LUNA + enseignant   |   2–3 IA-j + 2 H-j | Les gates de production sont explicites                 |
| L1.5 | Tableau de progression et export enseignant                                                      | IA-ASTRA               |   2–4 IA-j + 1 H-j | Progression locale, reset, export JSON/CSV testés       |
| L1.6 | Pilote de compréhension de la navigation                                                         | Étudiants + enseignant |   1 IA-j + 2–3 H-j | 3–5 étudiants trouvent le prochain travail sans aide    |

## L2 — UX, clavier, robustesse et refactoring

**État partiel : tranche IA de L2.1, L2.2 à L2.8, pilote L2.9 et première tranche L2.10 livrés et testés le 4 septembre 2026.** Le landmark principal et les changements de salle sont annoncés ; `?` ouvre l’aide, `⌘/Ctrl+K` ouvre une palette filtrable ; les commandes documentées et exécutées partagent un registre ; trois extraits de code horizontaux utilisent le même composant focalisable. `⌘/Ctrl+Z` et `⇧⌘/Ctrl+Z` pilotent un historique transactionnel isolé par projet, sans voler l’annulation native des champs. Les choix exclusifs migrés partagent désormais leurs rôles, noms, focus roving et commandes flèches/Home/End dans huit salles. Les imports JSON/SVG/fontes sont validés et plafonnés avant de remplacer l’état valide. Les erreurs de chunk ou de rendu sont confinées à la salle et proposent retry puis rechargement. Quatorze rôles de texte en `rem` remplacent 449 tailles arbitraires ; le corps racine et les champs mobiles sont à 16 px, et les couleurs atténuées des groupes migrés sont couvertes par un calcul de contraste AA. `RoomFrame` centralise le cadre commun de quatre salles pilotes. Un Worker partagé prend en charge la compilation TTF et la couverture des fontes importées, avec debounce, annulation et dernière action gagnante ; le parsing de contours du cours reste à déporter. La revue a11y sur appareils et technologies d’assistance ainsi que l’approbation du pilote avant généralisation restent humaines.

Preuves de l’état cumulé L0–L4.2 : `npm run check` passe intégralement avec 40 fichiers de tests, 161 tests, typecheck, build de 215 modules et budget à 3,28 Mo dont 1,75 Mo de fontes. React Doctor mesure 85/100 avec 17 alertes sur le périmètre modifié. Le contrôle navigateur confirme annulation et rétablissement globaux, disponibilité correcte dans la palette, protection de l’historique natif d’un champ, navigation interne aux groupes sans changement de salle, corps racine à 16 px, absence de débordement horizontal sur Spécimen, Fichier, Raster, Échelle, Italique, Shaping et Interface, remplacement effectif de la fonte Blob compilée quand l’axe variable passe de 400 à 700, ainsi que la parité FR/EN. Dans Shaping, le buffer arabe expose dix glyphes et des clusters 6→0. Dans Interface, un viewport réel de 390 × 844, un cadre produit de 320 px, un contenu long, un corps à 200 % et les espacements WCAG conservent une page à 390 px ; seule la table défile localement.

| ID    | Action                                                                                                                             | IA / humain        |             Effort | Acceptation                                                           |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------ | -----------------: | --------------------------------------------------------------------- |
| L2.1  | Tokens de texte en `rem` — **tranche IA livrée, revue a11y/mobile restante**                                                       | IA-ASTRA + a11y    |   2–4 IA-j + 1 H-j | Contrastes AA, contrôles mobiles ≥16 px, captures sans régression     |
| L2.2  | Nommer `<main>`, annoncer les salles, rendre le fallback explicite                                                                 | IA-ASTRA           |           1–2 IA-j | Navigation clavier/hash/historique annoncée et testée                 |
| L2.3  | Créer le registre de commandes, aide `?` et palette `Cmd/Ctrl+K` — **Polices de référence ajoutée le 5 septembre 2026**            | IA-ASTRA + IA-LUNA | 3–5 IA-j + 0,5 H-j | Aide générée depuis la même source que les handlers                   |
| L2.4  | Ajouter undo/redo par projet — **livré, revue produit restante**                                                                   | IA-ASTRA + produit |   4–7 IA-j + 1 H-j | Dessin, réglage et restauration annulables sans perte                 |
| L2.5  | Protéger les scrollers horizontaux des flèches globales                                                                            | IA-ASTRA           |         0,5–1 IA-j | Tests de collisions sur Composition/Optique/Variable                  |
| L2.6  | `SelectionGroup` commun — **livré, revue lecteur d’écran restante**                                                                | IA-ASTRA           |           2–4 IA-j | États accessibles cohérents dans les salles identifiées               |
| L2.7  | Validation stricte JSON/SVG/fontes et plafonds                                                                                     | IA-ASTRA           | 4–7 IA-j + 0,5 H-j | Corpus hostile refusé proprement, sans écraser le projet              |
| L2.8  | Error Boundary, retry et états async communs                                                                                       | IA-ASTRA           |           2–4 IA-j | Erreur de chunk/fonte récupérable, annonce accessible                 |
| L2.9  | Extraire `RoomFrame` — **Fonte, Espace, Variable et Anatomie découpés le 5 septembre 2026** (Anatomie conserve son layout `h-dvh`) | IA-ASTRA           |  7–12 IA-j + 1 H-j | Aucun changement visuel non approuvé ; Doctor et tests non régressifs |
| L2.10 | Worker compilation/couverture — **première tranche livrée** ; parsing restant                                                      | IA-ASTRA           |           4–8 IA-j | Interface réactive sur corpus limite, dernière action gagnante        |

## L3 — Shaping, Unicode et multiscript

**État partiel : L3.1 et L3.2 livrés le 4 septembre 2026.** La salle 20 expose code points, NFC/NFD, graphèmes via `Intl.Segmenter`, runs de script indicatifs et rendu navigateur sur six corpus. Quatre buffers `hb-shape` 14.3.0 versionnés ajoutent glyph IDs, clusters, avances et décalages pour le latin, l’arabe et le devanagari. Le générateur contrôle versions et empreintes des polices OFL ; HarfBuzz n’est pas embarqué dans le client. Les lookups intermédiaires, le bidi complet et la validation linguistique native restent à faire.

| ID   | Action                                                        | IA / humain         |              Effort | Acceptation                                                     |
| ---- | ------------------------------------------------------------- | ------------------- | ------------------: | --------------------------------------------------------------- |
| L3.1 | Modèle visuel — **code points/NFC/NFD/graphèmes/runs livrés** | IA-LUNA + IA-ASTRA  |            3–5 IA-j | Modèle et corpus interactifs testés                             |
| L3.2 | Trace HarfBuzz — **buffers reproductibles livrés**            | IA-ASTRA            |            3–5 IA-j | Quatre sorties attendues, fontes et générateur versionnés       |
| L3.3 | Corpus NFC/NFD, bidi, marks, ZWJ/ZWNJ et coupures             | IA-LUNA + IA-ASTRA  |    2–4 IA-j + 1 H-j | Cas minimaux documentés et versionnés                           |
| L3.4 | Premier parcours arabe et indic                               | IA + experts natifs | 4–8 IA-j + 5–10 H-j | Aucun badge de support sans répertoire, shaping et revue native |
| L3.5 | Comparaison CJK/verticale/baselines                           | IA + expert         |  3–5 IA-j + 3–5 H-j | Le cours borne clairement ce qu’il démontre                     |

## L4 — typographie UI/UX

**État partiel : L4.1 et L4.2 livrés le 4 septembre 2026 ; première tranche de L4.3 et L4.4 livrée.** La salle 21 associe les rôles existants à une maquette produit comprenant indicateurs, formulaire, tableau et états. Les scénarios courant/long/arabe RTL, trois largeurs, deux densités, texte 100–200 % et surcharge Text Spacing sont interactifs et testés. Le pseudo-locale global, les experts natifs, le zoom navigateur automatisé, forced-colors et le journal A/B restent à traiter. L4.5 a une mesure localhost (FOUT/CLS/octets) ; les radios du lab n’appliquent pas encore `font-display` aux fichiers chargés.

| ID   | Action                                                                                                               | IA / humain        |           Effort | Acceptation                                                                                                 |
| ---- | -------------------------------------------------------------------------------------------------------------------- | ------------------ | ---------------: | ----------------------------------------------------------------------------------------------------------- |
| L4.1 | Rôles et tokens sémantiques — **livré, validation humaine restante**                                                 | IA-LUNA + IA-ASTRA | 2–3 IA-j + 1 H-j | Une échelle est reliée à des rôles et non présentée comme règle universelle                                 |
| L4.2 | Bac à sable formulaire/tableau/dashboard/erreur — **livré**                                                          | IA-ASTRA           |         3–5 IA-j | Vrais contenus, chiffres, états, labels et densités                                                         |
| L4.3 | Localisation, RTL et contenus extrêmes — **première tranche livrée**                                                 | IA-LUNA + experts  | 2–4 IA-j + 2 H-j | Scénarios courts/longs/RTL et pseudo-locale automatisés                                                     |
| L4.4 | Zoom, reflow, text-spacing, forced-colors — **tranche CSS livrée**                                                   | IA-ASTRA + a11y    | 2–4 IA-j + 2 H-j | Parcours E2E WCAG, sans prétendre certifier la fonte                                                        |
| L4.5 | Webfonts : FOUT/FOIT, CLS, fallback metrics, subset, statiques/VF — **mesure navigateur livrée le 5 septembre 2026** | IA-ASTRA           |         3–5 IA-j | Comparateur mesuré en octets, requêtes et déplacement. CLS réel ≈ 0,00005. Les radios restent pédagogiques. |
| L4.6 | Comparaison A/B et journal de décision                                                                               | IA-ASTRA + IA-LUNA | 2–3 IA-j + 1 H-j | L’apprenant justifie et révise une solution                                                                 |

## L5 — création d’une police de A à Z

| ID   | Action                                                                              | IA / humain                    |               Effort | Acceptation                                                  |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------ | -------------------: | ------------------------------------------------------------ |
| L5.1 | Brief, droits, langues, corpus et manifest de couverture                            | IA-LUNA + expert               |   2–4 IA-j + 2–4 H-j | Aucun dessin avant périmètre et provenance                   |
| L5.2 | Extension du jeu français : capitales, bas-de-casse, accents, chiffres, ponctuation | IA-ASTRA + type designer       | 6–12 IA-j + 5–10 H-j | Couverture déclarée, preuves de texte et revue du dessin     |
| L5.3 | Composants, ancres, marks et diacritiques                                           | IA-ASTRA + type designer       |   3–6 IA-j + 3–5 H-j | NFC/NFD et collisions testés                                 |
| L5.4 | Espacement, classes et exceptions de kerning                                        | IA-LUNA + type designer        |   3–5 IA-j + 3–6 H-j | Espacement de base validé avant kerning                      |
| L5.5 | Features GSUB/GPOS/GDEF et tests de shaping                                         | IA-ASTRA + expert              |   4–8 IA-j + 3–6 H-j | Sorties HarfBuzz attendues par langue/script                 |
| L5.6 | Métadonnées, style linking et licence                                               | IA-ASTRA + éditorial/juridique |   2–4 IA-j + 2–4 H-j | Noms, IDs, licence et menus vérifiés                         |
| L5.7 | Build reproductible et dashboard QA                                                 | IA-ASTRA                       |     4–8 IA-j + 1 H-j | Source versionnée → binaires identiques + rapport QA         |
| L5.8 | Packaging Web et publication                                                        | IA-ASTRA + produit             |   3–5 IA-j + 1–2 H-j | WOFF2/subsets, CSS, README, changelog et installation propre |

## L6 — variable avancé

| ID   | Action                                   | IA / humain              |             Effort | Acceptation                                                |
| ---- | ---------------------------------------- | ------------------------ | -----------------: | ---------------------------------------------------------- |
| L6.1 | Designspace 2D et inspection des corners | IA-ASTRA + type designer | 3–5 IA-j + 2–4 H-j | Coins, points intérieurs et instance par défaut vérifiés   |
| L6.2 | `fvar`, instances nommées et `STAT`      | IA-ASTRA                 |   2–4 IA-j + 1 H-j | `fvar`↔`STAT` complet et menus simulés corrects            |
| L6.3 | Éditeur/visualisation `avar`             | IA-ASTRA + IA-LUNA       |   2–4 IA-j + 1 H-j | Coordonnée utilisateur, normalisée et remappée visibles    |
| L6.4 | `opsz` auto/manuel et axes custom        | IA-ASTRA + type designer | 2–4 IA-j + 1–2 H-j | Dessin comparé à taille constante ; axe custom étiqueté    |
| L6.5 | QA interpolation et métriques            | IA-ASTRA                 |           2–4 IA-j | `varLib.interpolatable`, HVAR/MVAR et régressions couverts |

## L7 — pilote et release

| ID   | Action                                           | IA / humain            |               Effort | Acceptation                                       |
| ---- | ------------------------------------------------ | ---------------------- | -------------------: | ------------------------------------------------- |
| L7.1 | Pilote 3–5 étudiants par niveau                  | Enseignant + étudiants |  1–2 IA-j + 6–10 H-j | Durée, erreurs, abandons et preuves collectés     |
| L7.2 | VoiceOver, NVDA, clavier, zoom et tactile        | A11y + IA-ASTRA        |   1–2 IA-j + 3–5 H-j | Parcours critique sans blocage                    |
| L7.3 | Validation macOS, Windows, navigateurs et Fontra | QA humain + IA-ASTRA   |   1–2 IA-j + 2–4 H-j | Matrice publiée, bugs bloquants fermés            |
| L7.4 | Revue native multiscript                         | Experts/lecteurs       | 0,5–1 IA-j + 3–6 H-j | Corrections validées par les personnes concernées |
| L7.5 | Revue droits, licences et NOTICE                 | Éditorial/juridique    | 0,5–1 IA-j + 2–4 H-j | Provenance et droits publiables                   |

## Ordre d’exécution conseillé

1. **Terminer L0** : vérité factuelle et quality gate.
2. **Lancer L1 et L2** : la structure pédagogique et le socle technique peuvent progresser en parallèle.
3. **Construire L3** avant de prétendre étendre largement la fabrication multiscript.
4. **Construire L4** sur les composants et tokens stabilisés de L2.
5. **Étendre L5**, puis ajouter L6 sur une famille déjà suffisamment complète.
6. **Faire L7 à chaque palier**, pas seulement à la fin.

## Règle d’arrêt

L’IA s’arrête et demande une décision lorsque le prochain choix modifie le niveau visé du cours, le corpus linguistique, la direction formelle d’une police, les droits de diffusion ou les critères humains de réussite. Elle continue sans confirmation pour les corrections déterministes, tests, refactorings à comportement constant et mesures prévues par ce plan.
