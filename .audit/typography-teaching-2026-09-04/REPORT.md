# Audit de l’enseignement typographique, de l’UX et du code

**Atelier typographie — état observé le 4 septembre 2026**  
Périmètre : contenu des 22 salles, parcours desktop et mobile, technologies de fontes, typographie UI/UX, méthode de création d’une police, accessibilité, clavier, architecture React et contrôles de qualité.

## Suivi d’exécution

Mise à jour du 5 septembre : [import local des fontes, corrections Interface et priorités restantes](/Volumes/Dev/Code/Typescale_like/.audit/typography-teaching-2026-09-04/FOLLOW-UP-2026-09-05.md). Cette suite précise les limites des premières validations UI et donne les derniers résultats de contrôle.

Le **lot 0** a été livré après cet audit :

- `head.unitsPerEm` et la vraie avance `hmtx` du glyphe sont maintenant séparés en FR et EN ;
- les cinq références Neural sont des liens HTTPS nommés et accessibles ;
- la roadmap ne fige plus de score React Doctor volatil ;
- les artefacts de critique `.impeccable` ne polluent plus le contrôle de formatage ;
- à la livraison de L0, format, lint, 114 tests, typecheck, build et budget bundle passaient ; React Doctor restait à 83/100 avec 17 alertes au lieu de 18 sur l’instantané comparé.

La capture 05 documente l’état **avant correction**. La vérification après correction affiche pour EB Garamond `a` : UPM 1000 dans `head`, avance 399, LSB 37 et RSB 1 dans `hmtx`.

Le **lot 1 automatisable** est également livré :

- les 22 salles possèdent désormais niveau, groupe, prérequis, durée, objectifs, exercice, preuve, critères de réussite et sources en FR/EN ;
- les salles 20 Shaping et 21 Interface prolongent le parcours sans casser le contrat ni les URL existantes ;
- la navigation desktop/mobile est regroupée en Observer, Comprendre, Composer, Produire et Horizon sans modifier les URL ;
- chaque projet conserve ses salles acquises et peut exporter un relevé enseignant JSON ou CSV ;
- le pilote avec 3–5 étudiants et la validation éditoriale des contrats restent volontairement humains.

Le **lot 2** progresse : `<main>` et les changements de salle sont annoncés, l’aide `?` et la palette `⌘/Ctrl+K` proviennent du même registre de commandes, et les extraits de code horizontaux prennent correctement possession des flèches lorsqu’ils ont le focus. Un historique transactionnel de 30 étapes par projet rend le dessin, les imports, les suppressions, les restaurations et les réglages annulables ; il fusionne les variations continues d’un même réglage et préserve l’undo natif des champs. Les choix exclusifs migrés de huit salles partagent maintenant des groupes nommés, un état radio, un seul arrêt de tabulation et les commandes flèches/Home/End. Les imports sont plafonnés et validés ; une erreur de chargement ou de rendu reste confinée à la salle, avec annonce, nouvelle tentative et rechargement de secours. L’échelle de l’interface utilise désormais 14 rôles typés en `rem` : 449 utilitaires de taille absolue ont été migrés, le corps racine passe à 16 px et les champs texte restent à 16 px sur mobile. Deux couleurs atténuées remplacent l’opacité dans les groupes migrés et leur contraste AA est testé. Un pilote `RoomFrame` centralise le cadre de Fichier, Raster, Échelle et Italique sans modifier leurs scènes métier. Enfin, la compilation TTF et l’inspection de couverture des fontes importées passent par un Worker partagé : debounce, annulation des travaux périmés, transfert des buffers et règle « dernière compilation gagnante » sont testés.

Les tranches L3.1 et L3.2 du **lot 3** sont livrées sous la forme d’une 21e salle : Shaping sépare code points, NFC/NFD, graphèmes et runs indicatifs sur six corpus. Quatre cas possèdent en plus un buffer HarfBuzz reproductible : normalisation latine, ligature `ffi`, arabe et devanagari. Les traces exposent glyph IDs, clusters, avances et décalages, tout en distinguant ce résultat figé du rendu navigateur. Les lookups GSUB/GPOS intermédiaires, le bidi complet, les coupures et la validation linguistique native restent à instrumenter.

Les tranches L4.1 et L4.2 et une première partie de L4.3–L4.4 sont livrées sous la forme d’une 22e salle : Interface éprouve la face choisie dans une vraie maquette produit avec hiérarchie, indicateurs, formulaire, tableau, états normal/vide/erreur et densités. L’apprenant peut combiner contenus courant/long/arabe RTL, cadres 320/720/1120 px, texte 100–200 % et valeurs du test WCAG Text Spacing. La table conserve son défilement bidimensionnel local ; la face arabe de repli et les limites de la simulation sont annoncées.

L’état courant passe le quality gate complet : format et deux linters sans avertissement, typecheck, build, budget bundle, **40 fichiers de tests et 161 tests**. Le build transforme 215 modules et mesure **3,28 Mo**, dont 79 fichiers de fonte pour 1,75 Mo. React Doctor mesure **85/100 avec 17 alertes sur le périmètre modifié** ; la tentative initiale de la salle Interface avait fait tomber le score à 76/100, puis le découpage en composants spécialisés a restauré le niveau de référence sans nouvel avertissement local. Les alertes restantes concernent surtout la complexité de grandes salles préexistantes.

La liste vérifiée des dix familles commerciales ou historiques absentes, leurs substituts actuels et les liens d’acquisition légitimes se trouve dans [Polices de référence manquantes](./MISSING-FONTS.md). Aucune police commerciale ne doit être copiée dans le dépôt sans droit d’auto-hébergement ou d’intégration app.

## Verdict

L’app n’est plus un simple calculateur d’échelle : c’est déjà un atelier éditorial rare, cohérent et techniquement ambitieux. Ses meilleurs éléments sont le passage du geste au contour, la lecture de vrais fichiers, l’espacement, l’épreuve, la continuité Figma → UFO/designspace → TTF et l’honnêteté sur les substituts et les limites des démonstrations.

Elle n’est toutefois pas encore un cursus complet de typographie. Cinq écarts ont structuré l’audit ; le premier est maintenant corrigé et les quatrième et cinquième possèdent un socle implémenté :

1. **Une erreur factuelle critique dans la salle Fichier — corrigée et testée** : la ligne `hmtx` affichait `unitsPerEm` comme si c’était la chasse du glyphe. La capture historique montre « 1000 unités d’œil » pour `a` ; l’app affiche désormais séparément l’UPM et l’avance réelle.
2. **Le pipeline Unicode → segmentation → shaping → glyphes reste partiel, mais possède maintenant des preuves HarfBuzz.** La salle 20 matérialise code points, normalisation, graphèmes et runs latin/arabe/indic ; quatre buffers `hb-shape` versionnés rendent visibles les glyph IDs, clusters, avances et décalages. La trace lookup par lookup, le bidi complet, les règles de coupure et l’évaluation par locuteur restent à instrumenter.
3. **Le parcours “créer une police” s’arrête volontairement à un MVP de quatre glyphes et deux masters.** C’est un excellent prototype d’atelier, mais pas encore une méthode A à Z : répertoire linguistique, ancres, diacritiques, features, métadonnées, QA, licences, packaging et maintenance manquent.
4. **La pédagogie était surtout exploratoire au moment de l’audit.** Le contrat régulier `objectif → exercice → livrable → critère de réussite` et la progression locale sont maintenant implémentés ; leur qualité réelle doit encore être validée par un enseignant et un pilote étudiant.
5. **La typographie produit/UI possède maintenant un premier laboratoire mesurable.** La salle 21 relie les tokens à une maquette produit, à un formulaire, un tableau, des états, trois largeurs, un contenu long, l’arabe RTL, le texte à 200 % et le test d’espacement WCAG. Restent les modes sombre/contraste forcé, les préférences natives de taille, FOUT/FOIT/CLS, les métriques de fallback, la troncature contrôlée et le journal A/B.

Le socle logiciel est sain : typecheck, lint, build, budget et 161 tests passent. La dette principale n’est pas une instabilité générale, mais la complexité de composants monolithiques et quelques traitements de contours encore exécutés sur le thread principal. Les annonces de navigation, le registre de raccourcis, l’undo/redo par projet, les groupes de sélection, la protection des scrollers, le premier bornage des imports, la récupération par salle, le socle de lisibilité et la première isolation Worker ont été traités dans le lot 2 ; le découpage du cadre des salles possède un premier pilote validé.

## Priorités

| Priorité       | Constat                                                                   | Risque                                                                                     | Première action                                                                                  |
| -------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| **P0 livré**   | `hmtx` affichait l’UPM au lieu de l’avance du glyphe                      | Apprentissage d’une notion fausse sur un écran présenté comme lecture du fichier réel      | Correction FR/EN et test de l’avance réelle livrés                                               |
| **P0 partiel** | Buffers HarfBuzz déterministes livrés ; lookups et bidi incomplets        | Un buffer final ne montre pas encore la chaîne GSUB/GPOS ni la résolution bidi complète    | Ajouter une trace lookup par lookup et un corpus UAX #9 dans le **Shaping Lab**                  |
| **P0**         | “Créer une police” = quatre glyphes, Regular/Bold                         | Le mot “A à Z” serait trompeur si l’app ne balise pas explicitement l’extension            | Transformer les salles 11→15 en projet à jalons, puis ajouter répertoire, ancres, features et QA |
| **P1 partiel** | Contrats et progression ajoutés ; validation humaine restante             | Un contrat généré peut rester inadapté au niveau réel des étudiants                        | Relecture enseignante puis pilote avec 3–5 étudiants                                             |
| **P1**         | Variable font réduite surtout à `wght`, deux masters                      | Assimilation d’un designspace à une interpolation linéaire                                 | Ajouter `fvar`/`STAT`/`avar`, instances, `opsz`, axes custom et un laboratoire 2D                |
| **P1 partiel** | Premier laboratoire UI/UX livré ; performance Web et préférences manquent | L’exercice ne couvre pas encore tout le cycle de chargement ni les réglages système        | Ajouter FOUT/FOIT/CLS, métriques de fallback, forced-colors et journal A/B                       |
| **P1**         | 10 des 13 familles sont des substituts                                    | Les explications historiques et les formes réellement vues peuvent diverger                | Montrer côte à côte source historique, nom enseigné et fonte réellement rendue                   |
| **P1 partiel** | Imports bornés ; compilation et couverture importée dans un Worker        | Le parsing de contours du cours reste synchrone ; une fonte hostile reste un risque        | Déporter le parseur de contours restant, mesurer puis évaluer OTS                                |
| **P1 partiel** | Corps global et tailles arbitraires migrés vers des tokens en `rem`       | Le zoom, l’espacement forcé et les lecteurs d’écran ne sont pas encore validés humainement | Revue iOS/Android, zoom 200 %, text-spacing, forced-colors et VoiceOver/NVDA                     |
| **P1**         | 15 fonctions React complexes, grandes salles répétitives                  | Coût élevé de correction et risque de divergence UX                                        | Extraire le cadre commun et découper Fonte/Variable/Anatomie/Espace par responsabilités          |
| **P2**         | Sources et statuts techniques non uniformes                               | Une convention, une norme et une recherche peuvent sembler équivalentes                    | Badge `Norme / Convention / Heuristique / Recherche`, date et lien par affirmation               |
| **P2**         | Bundle à 3,28 Mo sur 3,50 Mo, 79 fichiers de fonte                        | Peu de marge pour les futurs modules multiscripts                                          | Charger traductions/fontes par salle et privilégier les WOFF2 réellement nécessaires             |

## Méthode et limites

L’audit combine :

### Une cohérence éditoriale et visuelle forte

Le vocabulaire “salles”, la matérialité papier/encre/épreuve, les contrastes nets et les manipulations donnent une identité beaucoup plus mémorable qu’une documentation conventionnelle. Le parcours relie geste, histoire, anatomie, mécanisation, fichier, rendu, espacement et composition.

### Des démonstrations qui montrent les mécanismes

La salle Ductus matérialise le trait ; Anatomie lie les termes à des glyphes et à des métriques réelles ; Fichier inspecte des contours ; Raster distingue contour et grille ; Espacement sépare approche, crénage et tracking ; Optique montre correctement que `opsz` n’est pas un zoom.

### Une chaîne de production inhabituelle pour un cours Web

Les salles 11→15 permettent de passer d’un dessin Figma à un échange JSON, un paquet UFO/designspace, une compilation et une épreuve. La persistance multi-projets, les jalons, les imports/export et le refus explicite de présenter le TTF de démonstration comme une vraie fonte de production sont de vrais atouts.

### Une honnêteté pédagogique déjà présente

Le bandeau des substituts, les mentions “pas HarfBuzz”, “pas de GPOS”, “instance figée” et les limites de l’IA évitent plusieurs faux-semblants courants. Il faut conserver cette voix et l’étendre à toutes les affirmations techniques ou historiques.

### Un socle d’accessibilité réel

Le shell possède un lien d’évitement, un focus visible, un dialogue mobile natif, une restitution du focus, le respect de `prefers-reduced-motion` et une protection solide des contrôles interactifs contre les flèches globales. Les tests couvrent déjà des collisions de clavier importantes.

## Couverture actuelle du cursus

| Domaine                               | Couverture observée                                                          | Évaluation                                                                    |
| ------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Geste, écriture, ductus               | Salles 01–02                                                                 | **Forte**, mais histoire surtout occidentale/latine                           |
| Anatomie et vocabulaire               | Salle 03, 17 notions, exemples et sources                                    | **Très forte** ; modèle à réemployer pour les autres salles                   |
| Classification et histoire des styles | Salle 04 et bibliothèque de faces                                            | **Bonne introduction**, à contextualiser socialement et hors Vox              |
| Machine et métriques                  | Salles 05–06                                                                 | **Bonne**, après correction et test de `head`/`hmtx`                          |
| Raster, hinting, taille optique       | Salles 07 et 18                                                              | **Forte** et visuellement convaincante                                        |
| Microtypographie                      | Salles 08, 16, 17                                                            | **Forte côté latin/français** ; manque marques, cursif et scripts complexes   |
| Échelle et hiérarchie                 | Salle 09                                                                     | **Bonne exploration**, trop détachée des rôles et contraintes produit         |
| Appariement                           | Salle 10                                                                     | **Bonne base**, à relier au contenu, à la langue et à des critères mesurables |
| Dessin et production                  | Salles 11–15                                                                 | **Différenciateur majeur**, mais MVP de quatre glyphes                        |
| Fontes variables                      | Salles 06, 13, 18                                                            | **Bonne initiation 1D**, pas encore un designspace complet                    |
| Épreuve et orthotypographie           | Salles 15–16                                                                 | **Très forte en français** ; bon usage du contenu correct/incorrect           |
| Typographie UI/UX                     | Salle 21 : produit, formulaire, tableau, états, densités, RTL et stress WCAG | **Socle mesurable** ; performance Web, forced-colors et journal A/B manquent  |
| Unicode, shaping, bidi, multiscript   | Salle 20 + quatre buffers HarfBuzz versionnés                                | **Socle mesurable** ; lookups, bidi complet et validation native manquent     |
| Accessibilité de lecture              | Tokens `rem`, seuil mobile et composants accessibles                         | **Partielle** ; protocole automatisé initial, essais AT humains manquants     |
| Sources, droit, licence               | Anatomie, Histoire et Neural ponctuellement                                  | **Inégale** ; R5 reste à faire                                                |
| Évaluation et progression             | Contrat et acquis dans les 22 salles                                         | **Socle livré** ; validation enseignante et pilote étudiant manquants         |

## Lacunes pédagogiques détaillées

### P0 — Corriger la confusion `hmtx` / UPM — livré

Le constat initial était critique : la ligne libellée `hmtx` passait `unitsPerEm` à la traduction alors que [font-outline.ts](../../src/lib/font-outline.ts) exposait déjà la vraie `advanceWidth` du glyphe. L’UPM appartient conceptuellement à `head.unitsPerEm`; `hmtx` contient notamment les avances et sidebearings horizontaux.

Correction livrée :

- ajouter une ligne `head` : `UPM : 1000 unités par em` ;
- passer le glyphe sélectionné à `TableSheet` ;
- afficher `hmtx — a : avance N u.e., LSB N, RSB N` ;
- remplacer « unités d’œil », expression ambiguë ici, par « unités de fonte » ou `u.e.` déjà employé ailleurs ;
- test de la séparation entre UPM, avance, LSB et RSB sur une face proportionnelle.

![État historique : la table hmtx affichait l’UPM comme chasse](./screenshots/05-opentype-tables.jpg)

### P0 — Enseigner le pipeline texte, pas seulement le fichier de contours

Au moment de l’audit, l’app nommait `GSUB` et `GPOS` sans enseigner comment une chaîne devient une suite de glyphes. Le modèle complet à rendre visible est :

`code points → normalisation → graphèmes → runs direction/script/langue → cmap → GSUB → GPOS → clusters → coupure/composition → rasterisation`

L3.1 est livrée dans [ShapingRoom.tsx](../../src/rooms/ShapingRoom.tsx) et [text-pipeline.ts](../../src/lib/text-pipeline.ts) : saisie bornée, corpus NFC/NFD, ligature, arabe, devanagari, bidi mixte et emoji ZWJ, inspection des code points, normalisation, segmentation `Intl.Segmenter`, runs de script indicatifs et rendu de la face sélectionnée. Le champ est étiqueté, les corpus sont des boutons natifs nommés et le résumé des unités est annoncé.

L3.2 ajoute [shaping-traces.ts](../../src/data/shaping-traces.ts) et un [générateur reproductible](../../scripts/generate-shaping-traces.mjs). `hb-shape` 14.3.0 façonne EB Garamond, Noto Naskh Arabic et Noto Sans Devanagari à partir de paquets Fontsource OFL 1.1 versionnés ; chaque WOFF source possède une empreinte SHA‑256. Un convertisseur WOFF1→SFNT de build préserve les tables GSUB/GPOS avant l’appel CLI. `npm run check:shaping-traces` régénère le corpus et échoue si glyphes ou métadonnées divergent. Les deux paquets Noto sont des dépendances de développement et ne sont pas chargés dans le client : le bundle conserve 79 fichiers de fonte.

La salle affiche le buffer final sous forme de table : `gid`, cluster en indice de caractère Unicode, avance x/y et décalage x/y. La ligature montre six caractères pour quatre glyphes ; l’arabe produit dix glyphes ordonnés par clusters 6→0 et des marques à avance nulle/décalage non nul ; le devanagari regroupe plusieurs glyphes sur un même cluster. Le rendu final est explicitement séparé, car il utilise la face choisie par l’utilisateur et peut différer de la police de trace.

La QA navigateur FR/EN confirme un seul landmark principal, les libellés de table, l’ordre RTL et l’absence de débordement de page. À 390 × 844, la table défile dans son conteneur sans élargir le document. La salle indique explicitement que les buffers sont figés : HarfBuzz n’est pas exécuté dans le navigateur et une heuristique de direction n’est pas UAX #9.

Ces tranches retirent les confusions les plus immédiates entre code point, graphème, cluster et glyphe. Quatre risques restent : bloc Unicode = langue supportée, RTL = chaîne inversée, buffer final = explication des lookups, OpenType Layout = ligatures et crénage latin.

Les tranches suivantes du **Shaping Lab** devraient permettre de :

- comparer NFC et NFD avec accents composés/décomposés ;
- visualiser les lookups `cmap`/GSUB/GPOS/GDEF qui conduisent au buffer final ;
- changer `script`, `language` et direction ;
- suivre `cmap`, GSUB, GPOS et GDEF lookup par lookup ;
- manipuler arabe, un script indic, texte latin/RTL mixte, marques combinatoires et une situation CJK/verticale ;
- tester sélection, suppression, curseur et coupures, pas seulement le rendu final ;
- distinguer couverture de glyphes, shaping correct et validation par locuteur.

Les références normatives appropriées sont [OpenType Layout](https://learn.microsoft.com/en-us/typography/opentype/spec/chapter2), [HarfBuzz — shaping concepts](https://harfbuzz.github.io/shaping-concepts.html), [Unicode UAX #9 — bidi](https://www.unicode.org/reports/tr9/), [UAX #14 — line breaking](https://www.unicode.org/reports/tr14/), [UAX #15 — normalisation](https://www.unicode.org/reports/tr15/) et [UAX #29 — segmentation](https://www.unicode.org/reports/tr29/).

Voie technique retenue pour L3.2 : le binding officiel [harfbuzzjs](https://github.com/harfbuzz/harfbuzzjs) expose `Blob`, `Face`, `Font`, `Buffer`, les glyph IDs et les positions, mais sa distribution est compilée en profil `HB_TINY` et n’expose notamment pas les noms de glyphes par défaut. Avec seulement 0,26 Mo de marge sur le budget client actuel, son intégration WASM n’a pas été ajoutée sans mesure. La première étape recommandée — générer et versionner des traces déterministes avec `hb-shape` 14.3.0 à partir de fontes OFL identifiées — est maintenant livrée. Un mode interactif WASM devra rester chargé à la demande et soumis au budget.

Sources des deux nouveaux corpus de développement : [Noto Naskh Arabic — Fontsource](https://fontsource.org/fonts/noto-naskh-arabic/install) et [Noto Sans Devanagari — Fontsource](https://fontsource.org/fonts/noto-sans-devanagari/install). Elles servent aux preuves de shaping et ne remplacent aucune des dix familles historiques manquantes listées séparément.

### P0 — Faire du parcours 11→15 une vraie création “de A à Z”

La roadmap dit clairement que le MVP porte sur quatre glyphes, deux masters et un mot de preuve. C’est une bonne limite produit, mais l’app doit l’annoncer comme **phase de contrôle**, non comme alphabet ou fonte terminée.

Il manque actuellement :

- brief d’usage, lecteurs, langues, tailles, supports et droits ;
- répertoire planifié par langues plutôt que par “bloc Unicode” ;
- accents, marques, ancres, chiffres, ponctuation, monnaies et symboles ;
- sidebearings systématiques avant classes et exceptions de kerning ;
- composants, cohérence des contours, extrema et points de départ ;
- masters intermédiaires et corners pour les designs variables ;
- `languagesystem`, `ccmp`, `locl`, `mark`, `mkmk`, `kern` et features liées au projet ;
- tables/noms/style linking, licences et métadonnées ;
- build reproductible, FontBakery/OTS/TTX/HarfBuzz, diff visuel et revue native ;
- WOFF2/subsetting/CSS, distribution, versionnage et maintenance.

Le chapitre “Méthode A à Z” plus bas propose une progression et des gates concrets.

### P1 — Passer d’un atlas interactif à une pédagogie par preuves

Le registre [registry.ts](../../src/rooms/registry.ts) ne contient que l’identité, le titre, le résumé et le loader d’une salle. Seule Classification propose un exercice réellement scoré ; Anatomie possède une progression explicite, mais pas encore un livrable ou une révision.

Étendre chaque entrée avec :

```ts
type LearningContract = {
    level: 'socle' | 'production' | 'avance' | 'horizon';
    prerequisites: RoomId[];
    objectives: string[];
    estimatedMinutes: number;
    exercise: string;
    deliverable: string;
    successCriteria: string[];
    sources: SourceRef[];
};
```

Chaque salle devrait ensuite suivre la boucle :

1. annoncer la question et le résultat attendu ;
2. faire produire au moins deux versions ;
3. les comparer en contexte réel ;
4. demander une justification avec le vocabulaire appris ;
5. donner un retour ou une grille ;
6. conserver la version révisée comme preuve.

Cette structure correspond aux pratiques observées dans le [curriculum Type and Media de la KABK](https://www.kabk.nl/storage/documents/flyers/MTM-Curriculum_2025-2026.pdf), [Type@Cooper](https://cooper.edu/continuing-education/courses/typography-calligraphy), le cursus de [l’Université de Reading](https://www.reading.ac.uk/typography/masters/masters-courses) et les exercices de l’[AIGA](https://www.aiga.org/sites/default/files/2021-03/4D_Typography_FontPairingAndHierarchy.pdf).

### P1 — Sortir d’un canon visuel uniquement latin

Le build est volontairement FR/EN et latin, mais le cours emploie parfois “typographie” ou “fonte” sans borner cette perspective. Aucun contenu n’aborde l’arabe, les écritures indiennes, CJK, les baselines multiples, la composition verticale ou les écritures connectées.

Recommandation : garder le parcours latin comme socle, puis ajouter un module comparatif construit avec des spécialistes et lecteurs concernés. La [W3C Language Enablement Index](https://www.w3.org/TR/typography/) fournit une excellente carte des sujets par système d’écriture ; les exigences détaillées existent notamment pour [l’arabe](https://www.w3.org/TR/alreq/), [le japonais](https://www.w3.org/TR/jlreq/) et [les écritures indiennes](https://www.w3.org/TR/ilreq/).

### P1 — Approfondir les fontes variables

La salle 13 enseigne correctement la compatibilité de deux masters Regular/Bold et refuse de confondre une instance statique avec une VF. Mais elle reste presque entièrement limitée à `wght` 400–700.

Le niveau suivant doit couvrir :

- designspace n-dimensionnel, défaut, régions et interactions entre axes ;
- les cinq axes enregistrés `ital`, `opsz`, `slnt`, `wdth`, `wght`, plus les axes custom ;
- instances nommées et sémantique exposée par `fvar` et `STAT` ;
- normalisation et remapping `avar` ;
- variations de contours et métriques (`gvar`, `HVAR`, `MVAR`, éventuellement `VVAR`) ;
- masters intermédiaires/corners et vérification des points intérieurs ;
- CSS sémantique (`font-weight`, `font-style`, `font-stretch`, `font-optical-sizing`) avant les réglages bas niveau ;
- comparaison mesurée statiques/VF au lieu de “variable = toujours plus léger”.

Sources : [OpenType Font Variations overview](https://learn.microsoft.com/en-us/typography/opentype/spec/otvaroverview), [`fvar`](https://learn.microsoft.com/en-us/typography/opentype/spec/fvar), [`STAT`](https://learn.microsoft.com/en-us/typography/opentype/spec/stat), [`avar`](https://learn.microsoft.com/en-us/typography/opentype/spec/avar) et [CSS Fonts 4](https://www.w3.org/TR/css-fonts-4/).

![Introduction aux deux masters](./screenshots/07-variable-font.jpg)

![Interpolation d’un axe de graisse](./screenshots/08-variable-axis.jpg)

### P1 — Transformer l’échelle en système de typographie UI/UX

La salle Échelle explique bien hiérarchie, ratio et rythme, mais son specimen restait abstrait au moment de l’audit. Une modular scale ne sait pas déterminer seule si un label, une erreur, un prix ou un tableau est lisible, s’il survit à une traduction longue ou si son fallback provoque un déplacement de mise en page.

Un **UI Typography Lab** devrait proposer :

- des rôles `display`, `headline`, `title`, `body`, `label`, `code`, `numeric` reliés à des tokens, sans les présenter comme universels ;
- carte, formulaire, tableau, dashboard, onboarding, message d’erreur, bouton et contenu dense ;
- texte court, long, numérique, accentué, localisé et RTL ;
- largeurs mobile/desktop, densités, zoom 200 %, reflow 320 CSS px et surcharge d’espacement ;
- modes clair/sombre, contraste forcé, graisse/grade et préférence de taille ;
- troncature, wrapping, veuves, chiffres tabulaires, fonctions OpenType et petites capitales réelles ;
- chargement de fonte, FOUT/FOIT, CLS, `font-display`, sous-ensembles et métriques de fallback ;
- comparaison A/B et journal de décision plutôt qu’un “score de beauté”.

L2.1 a fourni le substrat de rôles en `rem`; [InterfaceRoom.tsx](../../src/rooms/InterfaceRoom.tsx) livre maintenant le premier exercice produit. La même information est éprouvée dans une hiérarchie, deux indicateurs, un formulaire étiqueté et un tableau sémantique. Les commandes combinent largeur 320/720/1120 px, densité, états normal/vide/erreur, contenu courant/long/arabe RTL, texte 100–200 % et surcharge WCAG. Les chiffres sont tabulaires, les états possèdent texte et marque visuelle, le tableau défile localement et l’erreur est reliée au champ par `aria-describedby`.

La vérification Playwright à un viewport réel de 390 × 844, avec cadre interne 320 px, contenu long, corps 32 px et espacements WCAG, mesure 390 px de largeur de page sans débordement global. Le tableau occupe 278 px et conserve ses 555 px de contenu dans son propre scroller. La salle annonce honnêtement que l’arabe utilise une fonte de repli, que les espacements latins ne lui sont pas imposés et que le banc ne remplace ni le zoom navigateur, ni un lecteur d’écran, ni un audit de contraste.

Ce premier lot ne couvre pas encore les modes sombre/contraste forcé, les tailles préférées natives, la troncature volontaire, les fonctions OpenType, FOUT/FOIT/CLS, les métriques de fallback, les sous-ensembles ou la comparaison A/B avec journal de décision.

Les guides officiels [Apple HIG — Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3) et [Fluent 2](https://fluent2.microsoft.design/typography) donnent des exemples de rôles et d’adaptation. Les exigences Web doivent rester rattachées à [WCAG 2.2](https://www.w3.org/TR/WCAG22/), notamment [Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing) et [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow).

![État historique : la salle Échelle restait abstraite avant le laboratoire produit](./screenshots/09-type-scale.jpg)

### P1 — Traiter les substituts comme une donnée pédagogique, pas seulement un avertissement

Le bandeau est honnête, mais 10 des 13 faces portent un nom pédagogique différent de la famille réellement rendue. Cela pose peu de problème pour une histoire générale ; cela en pose beaucoup dès qu’une explication vise la forme exacte d’un `a`, d’un `e`, d’un R, une chasse ou une italique.

Pour chaque famille :

- afficher en permanence `modèle étudié` et `fichier rendu` ;
- distinguer les affirmations historiques des observations faites sur le substitut ;
- ajouter une reproduction autorisée d’un spécimen primaire quand la forme originale compte ;
- désactiver ou réécrire une annotation qui ne s’applique pas au fichier présent ;
- permettre la comparaison “source historique / revival / substitut”, avec provenance et date.

Le bandeau rouge pourrait devenir un élément stable et repliable du chrome : sa transparence est utile, mais sa hauteur répétée concurrence le contenu, surtout sur mobile.

### P1 — Donner un statut et une source à chaque affirmation

Anatomie possède des sources structurées et Histoire lie une ressource BnF. Neural présentait initialement ses URL comme texte brut ; ses cinq références sont maintenant de vrais liens nommés. La majorité des salles ne rend cependant pas encore le statut documentaire de ses affirmations visible dans le contenu principal.

Chaque claim devrait être étiqueté :

- **Norme** : OpenType, Unicode, W3C, WCAG ;
- **Convention locale** : Imprimerie nationale, OQLF, guide éditorial ;
- **Heuristique de métier** : méthode d’espacement, ratio, choix de grille ;
- **Recherche** : protocole, population, mesure, limites ;
- **Observation de ce fichier** : table, métrique ou contour réellement lu.

Ajouter auteur/organisme, titre, version/date, lien et, si nécessaire, licence d’illustration. La roadmap R5 prévoit déjà citations, provenance et licences ; ce rapport confirme que ce lot reste nécessaire au-delà de la première correction Neural.

![État historique : Neural était nuancé, mais ses références n’étaient pas cliquables](./screenshots/14-neural.jpg)

### P2 — Enseigner la lisibilité comme une interaction, pas une règle universelle

Le cours doit éviter les prescriptions absolues du type “la meilleure fonte”, “serif plus lisible”, “16 px obligatoire” ou “plus d’espacement aide toujours”. Les résultats dépendent de la taille apparente, de la distance, de la tâche, de la vision, du contenu et des préférences individuelles.

- Le corps nominal seul décrit mal la taille perçue ; l’angle visuel et la taille critique comptent : [Legge & Bigelow, 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264/).
- Des lecteurs différents peuvent obtenir de meilleures performances avec des fontes différentes, parfois sans choisir spontanément la plus efficace : [Wallace et al., 2020](https://research.adobe.com/publication/accelerating-adult-readers-with-typeface-a-study-of-individual-preferences-and-effectiveness/).
- Les résultats “serif contre sans” sont faibles et contextuels : [Arditi & Cho, 2005](https://pmc.ncbi.nlm.nih.gov/articles/PMC4612630/).
- Les fontes dites dyslexie ne montrent pas un bénéfice robuste dû à leurs formes seules : [Kuster et al., 2017](https://link.springer.com/article/10.1007/s11881-017-0154-6) et [Wery & Diliberto, 2016](https://link.springer.com/article/10.1007/s11881-016-0127-1).

Le bon exercice est donc un mini-protocole : hypothèse, tâche, mesure, préférence, résultat, limites et adaptation personnelle.

## Corpus d’ouvrages recommandé

Ce corpus ne doit pas devenir une bibliographie décorative : chaque ouvrage devrait alimenter une salle, une activité ou une controverse.

| Référence                                                                                                                                                 | Apport dans l’app                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Ellen Lupton, _Thinking with Type_, 3e éd., 2024 — [éditeur](https://papress.com/products/thinking-with-type-3-edition)                                   | Bonne colonne vertébrale contemporaine : vocabulaire, grille, responsive, variable et accessibilité |
| Jost Hochuli, _Detail in Typography_ — [B42](https://editions-b42.com/en/produit/detail-in-typography/)                                                   | Microtypographie : lettres, mots, lignes, intermot, interligne, colonnes                            |
| Josef Müller-Brockmann, _Grid Systems in Graphic Design_ — [Niggli](https://niggli.ch/products/rastersysteme-fur-die-visuelle-gestaltung)                 | Macrocomposition et systèmes, à enseigner comme méthode plutôt que style obligatoire                |
| Emil Ruder, _Typography_ — [Niggli](https://niggli.ch/en/products/typographie)                                                                            | Rythme, proportion et rapport texte-espace, à contextualiser historiquement                         |
| Robert Bringhurst, _The Elements of Typographic Style_ — [notice](https://library.clamsnet.org/GroupedWork/761cc7a2-787b-59ac-5ec7-706f3aa2be9e-eng/Home) | Rythme, signes, page et histoire ; distinguer préceptes de métier et preuves expérimentales         |
| Erik Spiekermann, _Stop Stealing Sheep_ — [présentation](https://design.google/library/catching-up-with-erik-spiekermann)                                 | Introduction accessible, écrans et variables                                                        |
| Karen Cheng, _Designing Type_, 2e éd. — [Yale](https://yalebooks.yale.edu/book/9780300249927/designing-type/)                                             | Construction des lettres, cohérence du système, compensations et processus de création              |
| Gerrit Noordzij, _The Stroke_ — [Typotheque](https://www.typotheque.com/books/the-stroke)                                                                 | Geste, trait, contraste, espace et construction                                                     |
| Robin Kinross, _Modern Typography_ — [Hyphen Press](https://hyphenpress.co.uk/products/books/978-0-907259-18-3/)                                          | Histoire sociale, politique et technique plutôt que galerie de styles                               |
| Florian Coulmas, _Writing Systems_ — [Cambridge](https://www.cambridge.org/core/books/writing-systems/A1496E25A3969E5144D89919BE754ABC)                   | Base linguistique pour sortir du modèle latin                                                       |
| _Bi-Scriptual_ — [présentation](https://www.slanted.de/product/bi-scriptual-typography-and-graphic-design-with-multiple-script-systems/)                  | Projets arabe, cyrillique, grec, hébreu, devanagari, hangul, hanzi, japonais et latin               |
| Ellen Lupton et al., _Extra Bold_ — [éditeur](https://papress.com/products/extra-bold)                                                                    | Pouvoir, accès au métier et élargissement du canon                                                  |
| Camille Circlude, _La Typographie post-binaire_ — [B42](https://editions-b42.com/produit/la-typographie-post-binaire/)                                    | Regard francophone contemporain sur genre, signes et portée politique des formes                    |

Pour les sujets vivants, préférer les références versionnées : [OpenType 1.9.1](https://learn.microsoft.com/en-us/typography/opentype/spec/), [Unicode 17](https://www.unicode.org/versions/Unicode17.0.0/), [WOFF2](https://www.w3.org/TR/WOFF2/), [CSS Fonts 4](https://www.w3.org/TR/css-fonts-4/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Google Fonts requirements](https://googlefonts.github.io/gf-guide/requirements.html), [Google Fonts onboarding](https://googlefonts.github.io/gf-guide/onboarding.html), [fontTools varLib](https://fonttools.readthedocs.io/en/latest/varLib/index.html) et [SIL Open Font License](https://openfontlicense.org/).

## Méthode proposée pour créer une police de A à Z

| Étape                    | Travail                                                                                          | Livrable/gate dans l’app                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 0. Brief et droits       | Public, usages, supports, tailles, langues/scripts, ton, références autorisées, licence          | Brief validé et provenance documentée avant de dessiner                         |
| 1. Recherche             | Histoire, genre, concurrents, contraintes et différenciation                                     | Specimen de direction + critères mesurables, pas seulement moodboard            |
| 2. Répertoire            | Langues, Unicode, caractères, marques, chiffres, ponctuation, monnaies, corpus NFC/NFD/RTL/UI    | Manifest de couverture par langue et revue par locuteurs si nécessaire          |
| 3. Système               | UPM, baselines, hauteur d’x, capitales, ascendantes/descendantes, overshoots, contrastes, axes   | Fiche de système et instance par défaut robuste                                 |
| 4. Glyphes de contrôle   | Jeu adapté au script, courbes, extrema, composants, direction des contours                       | Épreuves à tailles d’usage, pas seulement zoom de dessin                        |
| 5. Espacement            | Sidebearings et chaînes de test avant kerning                                                    | Rythme validé sur mots et paragraphes ; justification enregistrée               |
| 6. Extension             | Diacritiques, ancres, composants, chiffres, ponctuation, symboles                                | Couverture de langues réelle, collisions et marques vérifiées                   |
| 7. Styles et axes        | Masters, topologie compatible, designspace, instances et corners                                 | `varLib.interpolatable`, inspection des coins et points intérieurs              |
| 8. OpenType Layout       | `languagesystem`, GSUB/GPOS/GDEF, `ccmp`, `locl`, `mark`, `mkmk`, `kern`, etc.                   | Tests de shaping attendus par langue/script                                     |
| 9. Tables et métadonnées | `cmap`, `name`, `OS/2`, `head`, `hhea`, `hmtx`, `post`, `fvar`, `STAT`, `avar`, licence          | Validation + simulation des menus et style linking                              |
| 10. Build reproductible  | Sources UFO/designspace ou éditeur versionnées ; TTF/OTF/VF/statiques générés                    | Rebuild déterministe en CI, binaires non utilisés comme source                  |
| 11. Rendu et hinting     | Décision selon les cibles, waterfall petits corps et moteurs réels                               | Comparaison Windows/macOS/navigateurs/print                                     |
| 12. QA                   | FontBakery, OTS, TTX, HarfBuzz, noms, métriques, variations, marks, clipping, bidi, installation | Quatre colonnes : norme, interop, politique de distribution, jugement de design |
| 13. Web                  | WOFF2, subset fermé sur dépendances, CSS, fallback metrics, `font-display`, `unicode-range`      | Mesure octets, requêtes, LCP/CLS, statiques contre VF                           |
| 14. Publication          | Binaires, sources prévues, README/specimen, licence, RFN, copyright, changelog, version          | Installation propre, mise à jour et absence de collision de noms/caches         |
| 15. Maintenance          | Issues, régressions, nouveaux glyphes/langues, suivi des normes                                  | Chaque correction ajoute un corpus ou test permanent                            |

Outils à enseigner sans prétendre qu’un seul suffit : [UFO 3](https://unifiedfontobject.org/versions/ufo3/), [designspaceLib](https://fonttools.readthedocs.io/en/latest/designspaceLib/index.html), [fontmake](https://github.com/googlefonts/fontmake/blob/main/USAGE.md), [AFDKO feature syntax](https://adobe-type-tools.github.io/afdko/OpenTypeFeatureFileSpecification.html), [FontBakery](https://fontbakery.readthedocs.io/en/latest/user/USAGE.html), [HarfBuzz utilities](https://harfbuzz.github.io/utilities.html), [OTS](https://github.com/khaledhosny/ots) et [TTX](https://fonttools.readthedocs.io/en/latest/ttx.html).

## Audit UX et accessibilité

### Navigation et progression

Le constat initial était une liste plate de 20 salles, sans niveau, prérequis, progression ni prochain livrable. La navigation desktop/mobile est maintenant regroupée et chaque salle expose son contrat ainsi que l’avancement du projet actif.

Regroupement livré :

1. **Observer** — Spécimen, Ductus, Écriture, Anatomie, Classification ;
2. **Comprendre le système** — Machine, Fichier, Raster, Espacement ;
3. **Composer** — Échelle, Appariement, Composition, Optique ;
4. **Dessiner et produire** — Figma, Fonte, Variable, Italique, Approche, Épreuve ;
5. **Horizon critique** — Neural, technologies émergentes, droit et recherche.

![État historique : menu mobile utilisable mais non groupé](./screenshots/12-mobile-room-menu.jpg)

### Focus et annonces

Le shell remet le focus sur `<main>` après une navigation au clavier ou depuis le menu. Le lot L2.2 lui donne maintenant un nom accessible stable, annonce les changements quelle que soit leur origine et expose le chargement comme statut. Le lot L2.8 confine les erreurs de chunk ou de rendu à la salle.

État livré :

- `aria-labelledby` relie le contenu au titre courant ;
- une région live concise couvre navigation directe, clavier, hash et historique ;
- le fallback de chargement utilise `role="status"` ;
- l’Error Boundary propose nouvelle tentative puis rechargement ;
- les annonces et la restitution du focus sont testées. Une revue VoiceOver/NVDA réelle reste nécessaire.

### Taille, contraste et zoom — socle L2.1 livré

L’inventaire initial trouvait **449 occurrences** de tailles de texte arbitraires en pixels, dont **382 à 13 px ou moins**. React Doctor isolait de son côté 32 textes à 9–11 px et six champs sous 16 px comme signaux prioritaires. Les opacités ajoutées à ces tailles pouvaient faire tomber certains libellés sous 4,5:1 ; les estimations initiales étaient environ 3,9:1 pour l’encre à 55 % et 2,6:1 pour `ink-soft` à 50 % sur papier.

La tranche automatisable est livrée :

- 14 rôles de texte nommés remplacent les 449 utilitaires `text-[Npx]` dans le code React ;
- le corps racine passe de 14 à 16 px et les rôles sont exprimés en `rem` avec interlignages associés ;
- les champs de saisie et sélecteurs sont forcés à 16 px sous 768 px afin d’éviter le zoom automatique mobile ;
- les groupes exclusifs migrés emploient des couleurs sémantiques explicites plutôt qu’une opacité sur le texte ;
- des tests interdisent le retour des tailles arbitraires, vérifient le seuil mobile et calculent un contraste d’au moins 4,5:1 pour `ink-muted` sur papier et `paper-soft` sur encre.

La revue navigateur de Spécimen, Raster et Échelle à 1280 × 720 confirme un corps de 16 px, aucun texte rendu sous 11 px dans les écrans sondés et aucun débordement horizontal global. Ce résultat ne vaut pas certification WCAG : restent les parcours zoom 200 %, reflow 320 CSS px, surcharge `text-spacing`, `forced-colors`, iOS/Android réels et VoiceOver/NVDA.

La vue mobile ne présente pas de débordement global ; le code est correctement contenu dans un scroller horizontal. En revanche, le bandeau de substitut consomme une grande part du premier écran.

![Composition mobile, saine mais dominée par le bandeau](./screenshots/11-composition-mobile.jpg)

### États de sélection

Le constat initial mélangeait `aria-current`, `aria-pressed`, radio cachée et couleur seule. Le composant partagé `SelectionGroup` fournit maintenant groupe nommé, rôles radio, état, focus roving et navigation avec flèches/Home/End, y compris le passage des options désactivées et le bouclage.

Les choix migrés couvrent Ductus, Raster, Fichier, Échelle, Italique, Composition et le sélecteur de glyphes partagé par Fonte/Figma. Les autres rangées de navigation doivent être qualifiées au cas par cas comme onglets, commandes ou choix avant migration ; `aria-current="page"` reste réservé à la salle active. Une passe lecteur d’écran humaine clôturera L2.6.

## Raccourcis clavier

### Existant à conserver

- `←` / `→` changent de salle hors contrôles interactifs ;
- IME, modificateurs, inputs, boutons, liens, sliders et autres rôles interactifs sont protégés ;
- Écriture garde les flèches pour sa propre chronologie ;
- Ductus et le viewport Anatomie ont leurs interactions locales accessibles ;
- `PageUp` / `PageDown` restent natifs.

### Manques, proposition et état livré

Le besoin principal n’était pas d’ajouter dix raccourcis globaux, mais de les rendre découvrables et sûrs :

| Commande          | Proposition                                                                     | Justification                                                 |
| ----------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Aide              | `?` hors saisie + bouton visible mobile/desktop                                 | Affiche commandes, portée et conflits                         |
| Aller à une salle | `Cmd/Ctrl+K`                                                                    | Palette recherchable, plus rapide qu’une liste de 20 boutons  |
| Annuler/rétablir  | `Cmd/Ctrl+Z`, `Shift+Cmd/Ctrl+Z`                                                | Essentiel pour dessin, import, réglage et restauration        |
| Navigation        | Conserver `←` / `→`                                                             | Déjà appris et testé ; ne pas multiplier les synonymes        |
| Slider            | Comportement natif + valeur numérique + reset                                   | Flèches/Home/End sont plus prévisibles qu’un raccourci custom |
| Comparaison       | Commande contextuelle exposée dans l’aide, seulement dans les salles concernées | Évite un raccourci global qui vole la saisie                  |

Le registre central est livré et alimente l’aide, la palette et les handlers. Les régions horizontales identifiées prennent désormais possession des flèches lorsqu’elles ont le focus. L’undo/redo conserve 30 étapes par projet, fusionne pendant 1,5 seconde les changements continus d’un même réglage et exclut les réglages purement visuels. Il ne s’exécute pas lorsqu’un champ ou un contrôle interactif possède le clavier.

Ne pas rendre toutes les lettres simples globales : l’app contient beaucoup de champs d’essai et doit rester compatible avec l’IME.

### Vérification UX et clavier de L2.6

Périmètre : choix exclusifs de Raster, Échelle, Composition, Ductus, Fichier et Italique, plus le sélecteur de caractères partagé par Fonte et Figma. Objectif : préserver l’identité visuelle de chaque salle tout en rendant l’état et le parcours clavier prévisibles.

1. **Raster, état initial — sain.** Les deux sélections restent compactes et lisibles ; le glyphe et le corps actifs se distinguent sans déplacer le contenu.

    ![Raster avec le glyphe n et le corps 11 px sélectionnés](./screenshots-l2-6/01-raster-default.jpg)

2. **Raster, flèche droite — sain.** La flèche passe de `n` à `o`, le focus est visible et la salle reste 07 : le groupe prend correctement possession de la touche.

    ![Raster après sélection du glyphe o au clavier](./screenshots-l2-6/02-raster-keyboard-selection.jpg)

3. **Échelle, rapport et corps de base — sain.** Les deux groupes sont distincts, leurs états actifs cohérents et leurs libellés inactifs utilisent maintenant un rôle de texte et une couleur sémantique testée. La revue zoom/mobile réelle reste rattachée à L7.

    ![Échelle avec le rapport Quinte et le corps 12 px](./screenshots-l2-6/03-echelle-ratio.jpg)

4. **Composition, conventions linguistiques — sain.** Home/End et les flèches parcourent les cinq langues ; le choix allemand met à jour l’exemple et reste visuellement relié au contenu.

    ![Composition avec la convention allemande sélectionnée](./screenshots-l2-6/04-composition-language-keyboard.jpg)

Le parcours exploratoire a aussi couvert les groupes Ductus, Fichier, Italique, les catégories et glyphes de Fonte, les styles de guillemets et les deux groupes de règles de Composition. Aucun changement de salle, débordement horizontal ou perte visible de sélection n’a été observé. Limites : le navigateur intégré avait un viewport fixe de 1247 × 1238 ; cette passe ne remplace donc ni une capture mobile redimensionnée, ni un essai VoiceOver/NVDA réel. Les rôles et noms accessibles ont été inspectés dans l’arbre DOM et les interactions sont couvertes par tests, sans que cela suffise à déclarer une conformité WCAG complète.

## Audit du code

### Qualité mesurée

| Contrôle                           | Résultat                                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| TypeScript                         | Passe                                                                                                  |
| Oxlint + ESLint sans avertissement | Passe                                                                                                  |
| Vitest                             | **40 fichiers, 161 tests, tous passés**                                                                |
| Build Vite                         | Passe, 215 modules transformés                                                                         |
| Budget                             | Passe : **3,28 Mo**, 79 fichiers de fonte, **1,75 Mo** de fontes                                       |
| `npm run check` complet            | Passe : format, deux linters, tests, typecheck, build et budget                                        |
| React Doctor, périmètre modifié    | **85/100**, 17 alertes : 15 complexités, une itération chaînée, un état dérivé                         |
| React Doctor, avant refactor UI    | **76/100**, 27 hypothèses : composant Interface monolithique et label ambigu compris                   |
| React Doctor, après refactor UI    | **85/100**, 17 alertes : aucun nouvel avertissement dans Interface                                     |
| Tokens de lisibilité               | 449 tailles arbitraires migrées ; corps 16 px ; contraste AA et seuil mobile couverts par tests        |
| React Doctor design                | Instantané initial : 517 hypothèses, dont 414 tailles px, 32 textes minuscules, 6 contrôles sous 16 px |

Les 414 hypothèses de React Doctor ne correspondaient pas terme à terme aux 449 utilitaires inventoriés dans le code, et toute taille absolue n’était pas nécessairement un défaut visuel. La migration les remplace néanmoins par des rôles explicites, ce qui rend les décisions auditables et évite le retour des 32 textes minuscules et six champs mobiles signalés. Les scores React Doctor figés et contradictoires de la roadmap ont été retirés ; l’instantané courant est désormais consigné ici avec sa date.

### P1 — Valider et borner les imports — première tranche livrée

Le constat initial portait sur des commandes de contour insuffisamment validées et l’absence de plafonds cohérents. La première tranche corrige ce point dans [project-workspace.ts](../../src/lib/project-workspace.ts), [atelier-bundle.ts](../../src/lib/atelier-bundle.ts) et [svg-path.ts](../../src/lib/svg-path.ts).

État livré :

- fichiers texte refusés avant lecture au-delà de 8 Mio et SVG refusés avant `DOMParser` au-delà de 2 Mo ;
- plafonds sur glyphes, tracés, commandes, réglages et longueur totale des bundles ;
- commandes de contour validées par type, nombre d’arguments, finitude et amplitude ;
- TTF/OTF refusés avant lecture et stockage au-delà de 16 Mio ;
- dernier projet et dernière fonte valides conservés lors d’un rejet ;
- erreurs FR/EN exposées avec `role="alert"` ; corpus JSON, SVG et fonte hostiles couverts par les tests.

Restent le bornage du payload envoyé au plugin Figma, le déplacement du parsing de contours employé par certaines salles et, selon le modèle de distribution, une passe OTS avant parsing. La compilation TTF et l’inspection de couverture des fontes importées sont désormais isolées dans un Worker partagé. Les plafonds sont des garde-fous produit, pas une certification de sécurité.

Pour les fontes importées, continuer à les traiter comme données binaires non fiables. Le plafond de 16 Mio limite le coût maximal mais ne remplace ni l’isolation ni la validation structurelle spécialisée.

### P1 — Découper les monolithes sans homogénéiser les expériences

Les principaux fichiers sont :

- `FonteRoom.tsx` : 1 143 lignes ;
- `VariableFontRoom.tsx` : 805 ;
- `AnatomyRoom.tsx` : 743 ;
- `EspaceRoom.tsx` : 697 ;
- `CompositionRoom.tsx` : 549 ;
- `AtelierShell.tsx` : 519 ;
- `AnatomyViewport.tsx` : 421.

React Doctor signale 15 fonctions à forte complexité sur le périmètre modifié et 16 sur le scan exhaustif. En parallèle, 17 salles répètent une structure proche `header / scène / navigation de couches / aside`.

Refactoring recommandé :

1. composants sobres `RoomFrame`, `RoomHeader`, `RoomAside`, `LayerNavigation`, `SelectionGroup`, `AsyncStatus` ;
2. Fonte séparée en `project`, `import`, `history`, `compile/export` et `stage` ;
3. Variable séparée en modèle de masters/designspace, contrôles et aperçus ;
4. hooks de chargement/erreur/retry communs ;
5. conserver les scènes spécifiques de chaque salle : ne pas créer un moteur universel de salle qui effacerait leur valeur pédagogique.

Première tranche livrée : [RoomFrame.tsx](../../src/components/RoomFrame.tsx) centralise le bandeau de substitut, la grille, la scène, l’aside et l’en-tête. Le pilote couvre Fichier, Raster, Échelle et Italique, avec un test de structure et une revue navigateur. Chaque salle conserve un titre principal, un complément et sa scène spécifique ; aucun débordement horizontal n’a été observé. React Doctor mesure maintenant 85/100 : cette extraction réduit la duplication mais ne suffit logiquement pas à retirer les alertes de complexité métier. L’extension aux autres salles doit attendre une revue du pilote, conformément à une migration progressive.

Le flag React Doctor “state dérivé” d’Anatomie est de faible priorité : la sélection est marquée par le terme et le composant remonte à chaque changement de face. Il mérite un test de changement de terme/face plutôt qu’une réécriture automatique.

### P1 — Déplacer les travaux lourds hors du rendu React

Première tranche livrée : [font.worker.ts](../../src/lib/font.worker.ts) regroupe la compilation TTF et l’inspection de couverture des fontes importées. [compile-font.ts](../../src/lib/compile-font.ts) applique un debounce de 120 ms, annule le Worker périmé et ne publie que le résultat courant ; les téléchargements TTF de Fonte, Variable et Épreuve passent aussi par cette voie asynchrone. Épreuve annule en outre l’inspection d’une fonte remplacée avant la fin du parsing. Les entrées de couverture sont transférées sous forme de copie afin de ne pas détacher le buffer conservé par le projet.

Le premier essai avec deux Workers autonomes produisait deux chunks lourds et faisait monter le bundle à **3,81 Mo**, au-dessus du plafond de 3,50 Mo. Le Worker partagé produit un seul chunk de **289,62 ko** et ramène le total à **3,21 Mo**. Le test navigateur confirme qu’un passage de `wght` 400 à 700 remplace l’URL Blob de la fonte compilée, met à jour l’interface et ne génère aucune erreur console. Les tests unitaires couvrent résultat, transfert, terminaison, annulation, debounce et dernière compilation gagnante.

Reste à déporter le parsing de contours de la face de cours, puis à mesurer cette opération sur un corpus limite avant de décider d’un timeout ou d’un indicateur de progression. Une erreur initiale de chargement de fonte reste également en cache sans retry explicite ; l’état async commun doit permettre une nouvelle tentative. En l’absence de `Worker`, la compilation explicite est signalée comme indisponible ; l’inspection de couverture conserve un repli synchrone.

L’aperçu Épreuve utilise maintenant une Blob URL révocable ; la data URL n’est conservée que dans l’export HTML autonome, où l’embarquement du fichier est intentionnel.

### P2 — Chargement et bundle

Le lazy-loading des salles est bon, mais les gros catalogues de traductions FR/EN sont importés au démarrage. Le CSS Fontsource fait copier WOFF et WOFF2 ; le budget reste vert mais atteint environ 92 % de sa limite totale et 88 % de sa limite de fichiers de fonte.

Avant d’ajouter le multiscript :

- charger le catalogue d’une salle avec son chunk ;
- importer directement les WOFF2 requis ou vérifier que les WOFF de repli sont nécessaires ;
- charger les familles rares à la demande ;
- mesurer les ressources réellement transférées, pas seulement présentes dans `dist` ;
- ajouter un budget par route critique et pas uniquement un total statique.

### P2 — CI, documentation et squelette Tauri

La CI exécute le contrôle unitaire/build, mais pas de test navigateur du clavier, de l’annonce, du zoom, du contraste ou d’un parcours complet 11→15. Ajouter un petit noyau E2E à forte valeur.

Le contrôle global est pollué par un fichier de critique généré : formater ces artefacts ou exclure explicitement leur répertoire de `oxfmt`, sans masquer les fichiers source.

La roadmap contient des scores React Doctor incompatibles ; automatiser l’insertion de la mesure ou éviter de figer un score volatil dans le texte.

Le squelette Tauri est annoncé hors release, mais conserve une CSP nulle, `withGlobalTauri` et une permission d’ouverture. Le supprimer si définitivement abandonné, ou le durcir avant toute réactivation.

## Parcours visuel audité

Chaque capture ci-dessous est issue de l’instance locale inspectée et non d’un ancien rapport.

### 01 — Spécimen · sain

Entrée éditoriale forte, texte personnalisable et distinction visible du substitut. Le bandeau prend néanmoins une place systémique importante.

![Spécimen desktop](./screenshots/01-specimen.jpg)

### 02 — Ductus · sain

La relation geste/contraste est concrète et manipulable. La densité d’informations reste élevée pour une première salle pratique.

![Ductus](./screenshots/02-ductus.jpg)

### 03 — Anatomie · sain, dense

Meilleur modèle pédagogique actuel : apprendre/explorer, progression, exemples canoniques/variations/contre-exemples, métriques et sources. Beaucoup d’informations concurrentes sur un écran.

![Anatomie](./screenshots/03-anatomy.jpg)

### 04 — Fichier, contours · sain

Bonne matérialisation Bézier et différence fichier/lettre.

![Contours du fichier](./screenshots/04-font-file.jpg)

### 05 — Fichier, tables · trompeur

La ligne `hmtx` affiche l’UPM ; c’est le défaut P0 décrit plus haut.

![Tables OpenType](./screenshots/05-opentype-tables.jpg)

### 06 — Fonte · sain, surchargé

Projet, persistance et chaîne de production sont des forces. L’écran concentre beaucoup de responsabilités et gagnerait à présenter le prochain gate pédagogique.

![Production de fonte](./screenshots/06-font-production.jpg)

### 07 — Variable, masters · sain mais étroit

Bonne introduction à la compatibilité des masters ; elle reste limitée à deux dessins et un axe.

![Masters variables](./screenshots/07-variable-font.jpg)

### 08 — Variable, axe · sain mais incomplet

Interaction claire entre Regular/Bold et instance. Il manque les coordonnées, instances nommées, `STAT`, `avar` et les interactions multi-axes.

![Axe variable](./screenshots/08-variable-axis.jpg)

### 09 — Échelle · partiel

La hiérarchie est visible, mais n’est pas testée dans des composants, rôles, contenus ou contraintes de produit.

![Échelle typographique](./screenshots/09-type-scale.jpg)

### 10 — Composition · sain

Très bonne pédagogie de l’espace Unicode et de l’orthotypographie française.

![Composition desktop](./screenshots/10-composition.jpg)

### 11 — Composition mobile · sain avec réserve

Pas de débordement global ; le code conserve son propre scroll. Le bandeau de substitut domine la hauteur initiale.

![Composition mobile](./screenshots/11-composition-mobile.jpg)

### 12 — Menu mobile · utilisable mais plat

Dialogue et focus sont solides, mais la liste ne communique ni sections, ni progression, ni prérequis.

![Menu des salles sur mobile](./screenshots/12-mobile-room-menu.jpg)

### 13 — Optique · sain

La comparaison à taille constante transmet bien que la taille optique modifie le dessin et n’est pas un zoom.

![Taille optique](./screenshots/13-optical-size.jpg)

### 14 — Neural · contenu fort, sources rendues accessibles

Le ton est critique et les limites sont nommées. Les cinq références sont maintenant des liens HTTPS nommés ; leur statut scientifique, produit ou témoignage devra encore être explicité avec la taxonomie documentaire du lot R5.

![Neural](./screenshots/14-neural.jpg)

## Roadmap recommandée

### Lot 0 — Corriger ce qui enseigne faux ou se contredit

- corriger `hmtx`/UPM en FR et EN, avec test — **livré** ;
- rendre les références Neural cliquables et nommées — **livré** ;
- retirer les scores React Doctor figés de la roadmap — **livré** ;
- exclure les artefacts `.impeccable` du formatage produit — **livré**.

**Critère de sortie :** aucune métrique présentée comme lue dans le fichier n’est une valeur générique ou issue d’une autre table.

### Lot 1 — Contractualiser les salles

- métadonnées pédagogiques typées — **livré** ;
- niveaux et regroupement du menu — **livré** ;
- objectif, durée, exercice, livrable, réussite et sources par salle — **livré** ;
- aide clavier et palette de salles — **livré** ;
- pilote observé avec 3–5 étudiants.

**Critère de sortie :** un enseignant peut assigner une salle, récupérer une preuve et appliquer une grille sans inventer la consigne.

### Lot 2 — Ajouter les deux grands laboratoires manquants

- Shaping/Unicode — **L3.1 et L3.2 livrés** : code points, NFC/NFD, graphèmes, runs et buffers HarfBuzz versionnés ; lookups, bidi complet et validation native restant ;
- typographie UI/UX réelle — **socle livré** : produit, formulaire, tableau, états, densités, contenu long, RTL, texte 200 % et surcharge WCAG ; performance Web, forced-colors et journal A/B restant.

**Critère de sortie :** l’apprenant peut expliquer un rendu non latin et défendre un système de rôles testé sur un produit réel.

### Lot 3 — Étendre la fabrication A à Z

- répertoire français complet, accents/ancres, chiffres et ponctuation ;
- features OpenType et tests HarfBuzz ;
- designspace 2D, `STAT`/`avar`, QA automatique et humaine ;
- licence, métadonnées, build reproductible, Web et publication.

**Critère de sortie :** la fonte passe de la source à une release installable et Web, accompagnée d’un rapport de couverture, shaping, QA et licence.

### Lot technique transversal

- validation et plafonds d’import — **première tranche livrée** ;
- Error Boundary, états async et annonces — **livré** ;
- tokens de taille/contraste et premier test navigateur — **tranche IA livrée** ;
- `SelectionGroup` — **livré** ; `RoomFrame` — **pilote livré** ; généralisation et découpage des quatre grandes salles — à faire ;
- Worker pour compilation et couverture importée — **première tranche livrée** ; parsing de contours restant à déporter ;
- chargement i18n/fontes par salle et budgets de route.

## Définition de réussite du produit

L’app pourra raisonnablement se présenter comme un cours complet lorsque l’utilisateur pourra :

1. observer et nommer précisément une décision typographique ;
2. la relier à une source, une norme, une convention ou une hypothèse ;
3. produire plusieurs solutions et justifier un choix ;
4. l’éprouver dans un texte, une interface, plusieurs tailles et plusieurs langues ;
5. comprendre le passage Unicode → shaping → glyphes → composition → rendu ;
6. créer, espacer, étendre, interpoler, programmer, tester, licencier et publier une famille ;
7. remettre son travail avec un avant/après, des mesures, des limites et une version révisée.

L’unité d’apprentissage ne doit donc plus être seulement **le réglage**, mais **la décision typographique contextualisée, éprouvée et révisée**.
