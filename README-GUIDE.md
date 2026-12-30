# Atelier typographie

Cours de Master — édition contemporaine et numérique. Vingt-six salles, hash routing, faces OFL avec bandeau substitut.

Le Spécimen compare jusqu’à quatre familles Google Fonts dans un catalogue de 1 961 familles. La recherche et les réglages des variantes utilisent Effect UI, avec un snapshot archivé dans `vendor/`. Le téléchargement des fontes est facultatif et géré par Effect.ts. Ductus propose 119 caractères à tracer selon trois outils. Le Livre permet d’ouvrir la couverture, de manipuler un feuillet et d’examiner trois décors de tranche.

## Lancer

```bash
npm install
```

Le serveur de cours est géré par Portly (`Typescale_like/dev`) : [http://127.0.0.1:1420](http://127.0.0.1:1420).

```bash
portly status --json
portly start Typescale_like/dev --json
portly logs Typescale_like/dev --tail 30 --json
```

Sur ce Mac, les appels Portly depuis Codex nécessitent une demande de permission explicite dès le premier appel, y compris `status`, `logs`, `temp` et `wait`. Le bac à sable par défaut provoque une fausse erreur `kLSNoExecutableErr` : l’application et sa signature ont été vérifiées valides. Ne pas désactiver le bac à sable ni Gatekeeper pour contourner ce message. Le chemin historique `~/Code/Typescale_like` résout vers `/Volumes/Dev/Code/Typescale_like` ; les deux désignent le même dépôt.

Les adresses sont des hash : `#/composition/garamond`, `#/approche/franklin`. Pas de rewrite serveur.

## Navigation et reprise

La famille active reste accessible dans la barre latérale sur ordinateur et dans le dialogue « Salles » sur mobile. Les commandes secondaires sont regroupées dans deux panneaux fermés par défaut : **Ressources** (polices de référence, atlas, guide) et **Réglages** (confort de lecture, langue lorsque la prévisualisation l’autorise). Un seul panneau s’ouvre à la fois ; ses options défilent sans masquer toute la liste des salles. En paysage mobile à 667 × 375, les salles et ces commandes occupent deux colonnes.

Le confort de lecture est une préférence globale persistante, accessible dans Réglages : Standard, Confort ou Projection. L’énoncé du cours reste repliable au début de la salle et le bandeau de substitution reste visible. L’icône clavier et le raccourci `?` ouvrent l’aide ; l’entrée visible **Rechercher** et `⌘/Ctrl K` ouvrent la palette. Les dialogues contiennent le parcours Tab / Maj Tab ; Échap ferme le dialogue et rend le focus au bouton d’ouverture. Choisir une salle place le focus sur le contenu.

Chaque salle affiche son premier objectif même lorsque l’énoncé du cours est replié. La recherche porte sur les notions, les titres, les résumés et les objectifs des 26 salles, en français ou en anglais ; elle accepte les recherches sans accents et les variantes d’apostrophes ou de traits d’union. Par exemple, `hauteur x` mène à Anatomie et `espace insecable` à Composition. Les résultats indiquent les notions abordées et les correspondances de titre ou de numéro passent en premier.

Les prérequis, les renvois numérotés de fin de salle et la navigation en pied de page sont des liens qui conservent la famille active et la langue. Les liens précédente/suivante du pied de page s’arrêtent aux extrémités du cours ; les raccourcis clavier conservent leur parcours circulaire. Les liens natifs restent ouvrables dans un autre onglet.

Les liens entre cours ouvrent aussi le contenu au début et lui donnent le focus. L’historique enregistre la page sortante avant de changer de salle ; précédent/suivant restent libres de restaurer la position de lecture. Les clics avec modificateur, les nouvelles fenêtres, les liens externes, les téléchargements et les ancres internes conservent leur comportement natif.

Dans Machine, chaque rangée possède un sélecteur « Caractère inspecté », accessible au clavier et doté d’une hauteur minimale de 44 px. Il sélectionne la même occurrence que le diagramme, dont les chasses restent exactes. Les menus du livre suivent les trois préférences de lecture. Dans Ductus, Bec et Trait égal forment un groupe radio nommé ; ses flèches changent le trait sans changer de salle.

Ressources et Réglages gardent leur libellé à côté de leur icône sur mobile ; dans la colonne latérale sur ordinateur, l’icône se place au-dessus du libellé. Le sélecteur de famille conserve son fonctionnement natif avec un chevron visible. Les boutons X, l’aide clavier et les commandes d’orientation, de zoom et de réinitialisation du livre gardent un nom d’action en FR/EN, une cible de 44 × 44 px et une seule infobulle au focus ou au survol. Les exports courts associent l’icône de téléchargement au format JSON, ZIP ou CSS ; leur contenu reste identique.

Après Interface, le groupe **Mettre en page** ajoute **22 Maquette**, **23 Livre**, **24 Édition** et **25 Impression**. Les anciennes adresses `00`–`24` conservent leurs identifiants. Les liens `#/maquette/garamond`, `#/livre/garamond`, `#/edition/garamond` et `#/impression/garamond` ouvrent ces salles ; la navigation suivante après Impression revient à Spécimen. Les vingt-six routes et leurs ateliers restent disponibles.

**Maquette ouvre « Lire une page »**, en FR et EN : cinq comparaisons annotées rendent visibles le gris typographique, le rythme de la ligne, la composition du paragraphe, les blancs et la hiérarchie. Les exemples utilisent la famille active ; leurs contrastes volontairement accentués ne sont pas des normes de composition.

**Livre ouvre « L’anatomie du livre »**, en quatre chapitres : objet extérieur, construction intérieure, organisation éditoriale et lecture. Un relié toilé à cahiers cousus et un broché à dos collé présentent deux constructions distinctes. La scène permet de fermer, ouvrir, éclater, orienter et agrandir le livre, de situer une partie avec un repère unique et de parcourir huit extraits originaux d’un ouvrage fictif de 128 pages. Les tranches naturelles et jaspées sont comparées ; le cours distingue la jaspure de la marbrure, de la dorure et de l’impression sur tranche.

Le moteur OGL 1.0.11 se charge à la demande. Matières, géométrie et pages sont produites localement, sans modèles ni textures téléchargés. Le même contenu reste lisible en HTML et dans le schéma 2D, choisi librement ou activé si WebGL échoue ou si les couleurs forcées sont demandées. La rotation dispose de boutons et de flèches locales au visualiseur ; le glissement vertical conserve le défilement de la page. La préférence de mouvement réduit supprime le feuilletage animé. Ces modèles pédagogiques illustrent la construction et huit repères éditoriaux : ils ne simulent pas tous les feuillets et ne fabriquent pas un livre depuis le projet.

**Édition ouvre le cours « La construction du paragraphe »**, en FR et EN : alinéa et espacement, retraits de bloc et suspendus, lettrines et initiales surélevées, ouvertures de chapitre. Sept exemples annotés utilisent la famille active ; les explications suivent le confort de lecture. Les trois cours partagent un sommaire repliable qui mène aux titres au clavier sans changer le hash. « Retour au sommaire » rouvre la liste et rend le focus à son bouton. Leurs liens croisés conservent la famille. Aucun exercice, formulaire ou rendu 3D n’est requis pour lire. La lecture et l’exploration du livre ne créent pas de projet et ne modifient ni réglages, ni observations, ni exports existants. Les cours restent accessibles à la limite des 100 projets. En fin de cours, « Ouvrir l’atelier… » retrouve chaque atelier existant ; si la famille n’a aucun projet et que la capacité est atteinte, cette entrée propose de gérer les projets ou de revenir au cours. « Revenir au cours » conserve le travail et place le focus au titre.

Les exemples concernent le texte latin horizontal de gauche à droite ; les valeurs de retrait et de blanc sont illustratives. Les textes et références sont fictifs. Les sources de Butterick, Chicago et W3C sont accessibles en fin de chapitre. Les lettrines utilisent l’alignement natif sur trois lignes quand le navigateur le permet et un repli flottant approximatif sinon. Les conventions d’ouverture sont distinguées des règles universelles ; le cours ne remplace pas une épreuve d’impression. Le sélecteur anglais garde son réglage de prévisualisation existant.

Les trois ateliers partagent les dimensions de page et un texte d’exercice français modifiable dans le projet actif. Changer la langue de l’interface conserve ce texte ; sa langue de lecture peut être réglée dans « Modifier le texte commun ». L’atelier de Maquette compare marges de reliure, colonnes et grille de lignes. L’atelier de Livre suit la pagination CSS réelle, les folios et les protections de veuves/orphelines ; l’exercice vise huit pages sans supprimer du texte. Édition compare deux traitements des mêmes notes, légendes et tableaux ; les tableaux étroits défilent au clavier sans changer de salle. « Lire le contenu » donne accès au texte complet sans réduction. Chaque salle conserve ses propres observations (20 000 caractères maximum) et exporte une preuve JSON avec texte, géométrie, réglages et provenance de la famille, sans fichier de fonte.

« Parcours éditorial », fermé au départ, propose un exercice commun Maquette → Livre → Édition, des consignes et des critères à observer. Ses trois coches consignent une autoévaluation, sans note automatique ; elles restent dans le projet actif, séparées de la progression générale du cours. Les liens conservent la famille et les observations des trois salles accompagnent désormais chaque export JSON.

« Imprimer l’épreuve commune » prépare les doubles pages à leurs dimensions physiques, le relevé des réglages, la progression déclarée, les trois observations et le traitement éditorial complet avec note, figure et tableau. Le dialogue du navigateur permet de choisir une imprimante ou un PDF. Pour conserver les dimensions, utiliser une échelle de 100 %, désactiver les marges ajoutées et les en-têtes/pieds du navigateur, puis vérifier l’aperçu : les doubles pages A5 demandent 296 × 210 mm, celles d’A4 420 × 297 mm. La disponibilité des formats personnalisés dépend du navigateur et de l’imprimante. Ouvrir ce dialogue ne confirme pas un fichier enregistré.

L’aperçu de page est réduit et indique son échelle. La pagination dépend du navigateur et du fichier chargé ; aucune césure automatique, composition par paragraphe ni certification d’impression n’est annoncée. L’export JSON complète une capture et ne remplace pas un fichier de mise en page de production.

**Impression** compare noir seul, deux tons directs, CMJN et un noir enrichi fictif. Les encres se lisent séparément ; une défonce réserve le titre dans le fond, tandis que la surimpression le conserve. Un défaut de repérage déplace les encres ajoutées et le repiquage. Les passages restent distincts du nombre d’encres. Les ateliers montrent aussi une trame AM agrandie et les paires de pages d’un cahier piqué de 4, 8 ou 12 pages ; cinq procédés et six contrôles prépresse complètent l’exercice. Sur mobile, les réglages suivent immédiatement l’épreuve.

Les réglages `printmaking.*`, les observations (20 000 caractères au maximum) et les coches déclarées restent dans le projet actif. L’export JSON inclut le contexte du projet et son texte éditorial, sans binaire de fonte. Le rendu RVB n’utilise aucun profil ICC ; le JSON ne contient aucune séparation imprimable ni PDF/X, et les coches ne valent pas bon à tirer. Les spécifications de papier, d’encres, de retournement et de livraison doivent être convenues avec l’imprimeur. Les sources techniques sont accessibles dans la salle, en FR/EN avec le garde de prévisualisation existant.

Au démarrage sans hash, l’accueil Spécimen utilise **Inter**, famille connue embarquée directement en romain, italique et gras. Les liens sans famille ou avec une famille inconnue utilisent aussi Inter. Les liens explicites et séances mémorisées conservent leur famille, y compris Garamond. Si une séance valide a été mémorisée, « Reprendre ma séance » indique son numéro, sa salle et sa famille. Le clic ouvre cette salle avec son projet actif existant. Un hash explicite garde la priorité. La préférence `atelier-session-place-v1` conserve les navigations effectives, y compris précédent/suivant du navigateur, sans remplacer la séance par l’accueil initial ni perdre `?lang=`. Une valeur invalide ou un stockage indisponible est ignoré.

## Français / English

En développement, le sélecteur de langue est disponible dans **Réglages**, dans la barre latérale et dans le dialogue mobile. La langue explicite reste partageable dans l’URL sans changer la salle ni la face :

- `?lang=fr#/espace/garamond`
- `?lang=en#/composition/didot`

Le choix utilisateur est mémorisé localement. Les exemples typographiques conservent leur propre langue : changer l’interface ne traduit ni les mots-épreuves ni les chaînes réellement étudiées.

Les documents téléchargés suivent par défaut la langue de l’interface. Le kit de la salle 11 propose aussi `Français`, `English` ou `Français + English` ; les fichiers JSON, SVG, UFO et designspace restent invariants.

La pseudo-locale de développement s’active avec `?pseudo=1`. Elle développe les textes anglais pour repérer les débordements. Un build de QA peut l’inclure avec `VITE_I18N_PSEUDO=true`. En build public, le sélecteur reste protégé par `VITE_I18N_PREVIEW=true` jusqu’à la relecture éditoriale anglaise et aux parcours réels VoiceOver/NVDA ; la matrice visuelle automatisée est déjà validée.

## Amphi

```bash
portly temp 'npm run build && npm run check:bundle' --name 'atelier-build' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json
portly wait <ID_RENVOYE> --json
```

Le dossier `dist/` se copie sur une clé. Pour servir le build localement, utiliser `portly start Typescale_like/preview --json` → [http://127.0.0.1:4176](http://127.0.0.1:4176). Vite respecte le port fourni par Portly (`PORT`) ; sa valeur de preview par défaut hors Portly est 4173. Ne pas ouvrir `index.html` en `file://` : les woff2 et les modules refusent.

Le build joint `licenses/` (OFL 1.1, Apache 2.0, liste des familles et copyrights dans `NOTICE.txt`), accessible depuis **Ressources → Licences des polices**. En développement, les fontes de `local-fonts/` remplacent les substituts ; `?polices=cours` montre l’app comme les étudiants la voient, `?polices=locales` revient aux fontes locales.

Clavier : `←` `→` pour changer de salle hors des contrôles interactifs. `PageUp` et `PageDown` conservent leur fonction native de défilement.

## TD — salles 11 → 13

1. Figma → Plugins → Development → Import `figma-plugin/manifest.json`
2. Fontra Pak : [https://fontra.xyz](https://fontra.xyz) (macOS et Windows)
3. Plugin → Exporter `atelier.json` → salle 12 → paquet Fontra → salle 13 → compilation native TTF

La séance texte se télécharge depuis la salle 11.

Chaque face peut contenir plusieurs projets locaux. La salle Fonte permet de créer, sélectionner, dupliquer et supprimer un projet, puis de créer jusqu’à vingt jalons restaurables. Une restauration conserve automatiquement l’état qu’elle remplace. Les anciens brouillons `atelier-td-font-v3` sont migrés sans supprimer leur copie d’origine.

Les réglages utiles des vingt-six salles appartiennent au projet actif : texte libre de Spécimen, classification et score, approche, tracking, crénage, interlignage, appariement, échelle, composition, dessin, raster, fonte variable, maquette, livre, édition, impression et autres sélections pédagogiques. La salle Fonte affiche l’état réel de la sauvegarde (`sauvegardé`, `mémoire seulement` ou `brouillon corrompu ignoré`) et demande confirmation avant de vider ou supprimer.

Dans **Spécimen**, « Épingler en A » ouvre un comparateur avec la police courante et le texte du projet (ou le mot-test). Le sélecteur B change la famille active du cours. A conserve les octets de sa coupe romaine, même si une référence importée est remplacée ou retirée. Texte et corps sont communs aux deux colonnes, avec interligne 1,4 et approche nulle ; la fonte rendue et sa provenance sont indiquées, ainsi que les comparaisons utilisant le même fichier. « Permuter A et B » échange les deux fichiers sans modifier le texte ni le corps ; la nouvelle B devient la famille active, et cet ordre est sauvegardé. « Exporter en PNG » télécharge les deux colonnes côte à côte avec les noms des fontes rendues, leur provenance, le texte commun et le corps choisi. L’image reprend le thème courant, attend les fichiers exacts des deux fontes et conserve les retours à la ligne ; sa résolution est doublée pour les textes usuels. « Exporter en PDF » télécharge un document A4 paysage, avec les mêmes noms, fichiers de fonte, texte et corps. Les textes longs se poursuivent sur plusieurs pages numérotées, avec les deux en-têtes répétés et des coupures entre les lignes. Le PDF conserve un rendu image sans perte en haute résolution ; le texte du spécimen n’est pas sélectionnable et les fichiers de police ne sont pas intégrés au document. Aucun service externe ni dépendance supplémentaire n’intervient. Un échec propose de réessayer sans produire un spécimen de substitution. « Remplacer A par B » renouvelle l’épingle et « Fermer la comparaison » la retire. La comparaison est enregistrée automatiquement dans IndexedDB : A, B, le texte et le corps sont restaurés au rechargement, avec une copie des fichiers romains importés. Les identifiants des fontes embarquées sont résolus vers les fichiers du build courant. Les écritures sont ordonnées et les éditions dépassées sont regroupées ; fermer la comparaison efface aussi son enregistrement. Un état de sauvegarde et une reprise sur erreur rendent visibles les indisponibilités du stockage. Les textes des projets restent intacts et la comparaison n’est pas incluse dans leurs exports.

La capacité reste de **100 projets** pour l’ensemble des familles. Ouvrir une famille réutilise son projet actif ou son projet existant le plus récent ; aucune création implicite ne supprime un ancien projet. Si une famille n’a aucun projet et que la capacité est atteinte, un panneau remplace l’atelier et propose de rejoindre Fonte pour exporter et gérer les projets d’une famille existante. Les entrées en lecture de Maquette, Livre et Édition, déclarées `readOnlyEntry` dans le registre, restent accessibles sans création de projet ; le contrôle de capacité intervient à l’ouverture de leur atelier facultatif. Cet état est distinct d’un échec de stockage et n’annonce pas une fausse sauvegarde.

Les observations des cinq exercices de Composition acceptent **20 000 caractères** au maximum, avec un compteur visible. Le magasin refuse les mutations invalides avant toute écriture. Les imports JSON restent stricts. Une ancienne sauvegarde locale est récupérée projet par projet : les observations excessives sont limitées, les projets et jalons valides restent associés à leur famille et seules les associations invalides sont reconstruites. Avant de remplacer le stockage, l’original est copié intégralement sous `atelier-workspace-recovery-v1`. Un avertissement global permet de télécharger cette copie brute. Si la copie échoue, l’original reste intact et le travail récupéré reste en mémoire ; exporter les données avant de fermer la page.

Le nom de famille est conservé et propagé aux fontes, dossiers UFO, designspace, scripts et commandes `fontmake`. Le bouton « Exporter le projet JSON » produit une sauvegarde portable `NomDuProjet-atelier.json` au format `atelier-project-v1`, réimportable avec les masters Regular/Bold, les réglages et les jalons. Les anciens échanges `atelier-td-v1` restent importables. Un fichier JSON invalide n’écrase jamais le travail en cours.

Un glyphe se crée sans quitter l’application, dans les salles Fonte et Variable (`src/lib/glyph-factory.ts`, `src/components/GlyphCreator.tsx`). Trois points de départ : le tracé de la fonte du cours, un glyphe déjà dessiné (tel quel, en miroir, renversé ou retourné : `u` depuis `n`), ou une forme de base (fût, ronde). Le glyphe naît toujours dans les deux masters, avec les mêmes points dans le même ordre : le Bold est soit dérivé du Bold de la source, soit graissé automatiquement (chaque bord s’écarte de 35 % du fût, sans point ajouté, puis le dessin retrouve sa hauteur), soit copié du Regular. Ce Bold automatique est un point de départ à corriger, pas un dessin fini. L’éditeur ajoute, inverse, déplace et supprime des contours entiers, et répercute chaque opération sur l’autre master ; un glyphe absent d’un master ou devenu incompatible se répare en un clic depuis l’autre.

Le compilateur du navigateur produit un OpenType à contours CFF, nommé `.otf` et servi avec le type `font/otf`. La salle Variable compile en plus, sans outil externe, une vraie fonte variable TrueType (`NomDuProjet-VF.ttf`) : contours `glyf` quadratiques du master Regular, écarts du master Bold dans `gvar`, axe `wght` 400–700 et instances nommées dans `fvar`, chasses dans `HVAR`, noms de styles dans `STAT` (`src/lib/variable-ttf.ts`). Un glyphe absent du Bold ou de structure différente reste figé sur l’axe et est signalé. Le crénage du projet y est écrit dans `GPOS` et suit la graisse grâce à `GDEF` (`src/lib/opentype-kerning.ts`). Cette fonte n’a pas de hinting : les TTF de production restent fabriqués avec `fontmake` à partir du paquet UFO + designspace. Ni la compilation ni le téléchargement ne constituent une validation de production.

Le TTF/OTF chargé dans Épreuve est stocké par projet dans IndexedDB. Si ce stockage est indisponible, l’interface annonce explicitement que le fichier reste seulement en mémoire pour la session.

« Créer sa première fonte », dans **Ressources**, propose huit étapes avec livrables, observations et progression déclarée, conservées par projet. Dans Fonte, le dossier de production compare les dessins au répertoire choisi et rassemble projet, épreuves, sources UFO disponibles et preuves saisies dans un ZIP. Il n’exécute pas les outils natifs ; les limites des sources exportées sont indiquées avant le téléchargement.

L’[exemple reproductible de fabrication](./docs/production-reference/README.md) contient un projet original limité à `n`, `o`, espace et `.notdef`, ses binaires et ses rapports complets. Ses contrôles locaux passent, mais les échecs FontBakery sont conservés : ce n’est pas une fonte éditoriale terminée. Le [projet portable](./docs/production-reference/Atelier-Construction-Proof-atelier.json) peut être importé dans Fonte ; les binaires du dossier `build` peuvent être examinés dans Épreuve.

## Qualité

```bash
portly temp 'npm run format:check && npm run lint && npm test -- --maxWorkers=2 && npm run build && npm run check:bundle' --name 'atelier-check' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json
portly wait <ID_RENVOYE> --json
portly logs <ID_RENVOYE> --tail 100 --json
```

Lancer aussi les contrôles ciblés et le formatage dans un job temporaire Portly. `npm run format` applique oxfmt ; `npm run lint:fix` applique les corrections sûres d’oxlint. `npm run check` enchaîne le contrôle oxfmt, oxlint (qui reprend les règles de l’ancienne configuration ESLint, dont celles des hooks React), les tests, la vérification TypeScript, le build statique et son budget de poids. L’extension VS Code officielle `oxc.oxc-vscode` est recommandée et utilise les binaires locaux du projet.

Avec le serveur de développement actif et Chrome installé, `npm run check:accessibility` parcourt chaque salle au clavier et mesure le contraste au repos, au survol, au focus et à l’activation. Les six profils couvrent le français et l’anglais, les écrans de 320 à 3440 px et deux palettes de couleurs forcées. Pour vérifier une seule salle ou conserver les résultats, utiliser par exemple `A11Y_ROOMS=ductus A11Y_REPORT=/tmp/atelier-accessibilite.json npm run check:accessibility`. La variable `ATELIER_URL` permet de viser une version publiée. Sur un build de production en français, ajouter `A11Y_LANG=fr`. Le serveur de développement active aussi l’anglais. Pour rejouer les parcours au clavier et les mesures au repos dans les autres moteurs, installer les navigateurs avec `npx playwright-core install firefox webkit`, puis choisir `A11Y_ENGINE=firefox` ou `A11Y_ENGINE=webkit`.

Le typecheck utilise le compilateur natif TypeScript 7 : le paquet `typescript` du projet est TypeScript 7 (binaire `tsc`), sans copie de TypeScript 6. Ce paquet ne fournit pas `tsserver.js` : dans VS Code, garder la version TypeScript de l’éditeur (ne pas choisir « Use Workspace Version ») ou utiliser l’extension TypeScript native.

`src/rooms/registry.ts` est la source de vérité pour l’ordre, les métadonnées et le chargement différé des vingt-six salles. Une nouvelle salle doit être ajoutée à ce registre ; le routeur, la navigation et le smoke test la découvrent automatiquement.

Le build n’embarque que les sous-ensembles latins nécessaires au cours FR/EN. `npm run check:bundle` bloque le retour accidentel des alphabets inutiles ou un dépassement du budget statique défini dans `scripts/check-bundle-budget.mjs`. IBM Plex Sans 400/500 utilise les fichiers WOFF2 existants ; les deux copies WOFF de secours ne sont plus distribuées. Les polices de spécimen sont conservées.

Le [journal du lot projets/navigation/reprise du 1er octobre 2026](./docs/roadmap-2026-09-19/EXECUTION.md#lot-prioritaire-du-1er-octobre-2026--projets-navigation-et-reprise) consigne les tests, mesures de recette et limites. Les captures et rapports locaux sont dans `output/grok-audit-2026-10-01/` ; ils sont ignorés par Git et exclus du build.

La [roadmap Astra / Sol / Grok](./ROADMAP-ASTRA-SOL.md) donne les lots actuels, leurs critères de sortie et les validations manuelles encore nécessaires. La [roadmap historique](./ROADMAP.md) conserve les livraisons précédentes.

Le [bilan Portly et projets du 3 septembre](./.audit/app-review-2026-08-29/PORTLY-PROJECTS-QA.md) détaille la reprise du serveur, les correctifs de persistance et la validation navigateur des projets en FR/EN.

La livraison canonique est le site statique. Le squelette Tauri historique n’entre pas dans la définition de fini actuelle ; voir [ADR-001](./docs/adr/001-web-statique-canonique.md).

## Faces

Les noms du cours (Garamond, Helvetica, Franklin…) sont pédagogiques. Les fichiers sont des substituts OFL. Le bandeau le dit.

Les salles Fichier et Shaping, ainsi que l’inspecteur, affichent les tags réellement présents dans les répertoires SFNT/WOFF/WOFF2. Une table présente ne garantit pas son intégrité ni un effet visible. Raster propose en complément un [corpus FreeType reproductible](./docs/roadmap-2026-09-19/HINTING-NATIVE.md) : trois fontes, deux glyphes, trois corps et trois modes, avec instructions TrueType natives vérifiées dans IBM Plex Sans.
