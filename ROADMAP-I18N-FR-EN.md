# Roadmap FR / EN

## État d’implémentation — 30 août 2026

- **I0 à I5 réalisés dans le working tree** : inventaire, renommage de `en` en `termEn`, runtime i18next, résolution de langue, catalogues typés, shell, composants partagés, les 20 salles et les artefacts humains FR/EN.
- Le sélecteur FR/EN conserve la salle, la face, le contenu monté et le focus ; `?lang=` reste partageable et la préférence est locale.
- « Hamburgevons » est marqué non lexical et expliqué dans les deux langues ; les exemples de Composition portent leur propre attribut `lang`.
- Fonte traduit aussi les formulaires, statuts, avertissements d’import et ordres de dessin propres aux treize familles.
- Les exports de séance, checklist, kit Figma, paquet UFO/Fontra et HTML d’épreuve suivent désormais la langue de l’interface sans localiser les formats machine. Le kit Figma peut aussi produire les documents humains en français, en anglais ou dans les deux langues.
- **I6 automatisable réalisé** : pseudo-locale `en-XA`, smoke test des 20 salles en FR et EN, contrôle des noms accessibles, navigation clavier des contrôles SVG, focus visible et matrice navigateur stricte.
- La matrice navigateur passe sur **20/20 salles anglaises à 320 px** et **20/20 salles pseudo-localisées à 390 px**, sans débordement horizontal ni erreur console. Les captures desktop 1440 px, menu mobile 390 px et zoom 200 % ne montrent ni contrôle tronqué ni débordement.
- Contrôles verts : formatage oxfmt, oxlint et règles ESLint complémentaires, **86 tests sur 20 fichiers**, typecheck et build de production. React Doctor : **100/100**, sans diagnostic après suppression des exports morts et découpage des grands composants.
- **I6 reste à valider humainement** : relecture par une personne anglophone maîtrisant la typographie, puis parcours réel VoiceOver/Safari et NVDA/Chrome ou Firefox. Le sélecteur public reste donc protégé par le flag de preview.
- Portly 0.1.12 est de nouveau opérationnel depuis le 3 septembre : `Typescale_like/dev` est sain sur le port 1420. Le blocage reproduit venait des permissions du bac à sable Codex ; il ne justifie pas une réinstallation ni une modification de signature. La première QA statique utilisait une interception locale Playwright : [QA FR/EN](./.audit/app-review-2026-08-29/I18N-QA.md).

Mise à jour : 30 août 2026.

Complément du 3 septembre : la reprise Portly, les corrections multi-projets et une nouvelle matrice mobile FR/EN de 40 vues sont détaillées dans le [bilan de QA des projets](./.audit/app-review-2026-08-29/PORTLY-PROJECTS-QA.md), avec l’état courant des tests et de React Doctor.

## Objectif

Rendre l’atelier entièrement utilisable en français et en anglais sans :

- perdre la salle, la face, le brouillon ou les réglages en cours lors d’un changement de langue ;
- confondre la langue de l’interface avec la langue étudiée dans les exemples typographiques ;
- modifier les identifiants, les formats d’échange ou les valeurs numériques des artefacts techniques ;
- exposer une interface anglaise partielle ou mélangée au public.

La cible est un mode bilingue complet : interface, contenus pédagogiques, métadonnées, accessibilité et artefacts humains. Les exemples de composition, mots-épreuves, noms propres et formats machine restent dans leur langue ou leur forme d’origine.

## État de départ

Le dépôt contient actuellement :

- 20 salles chargées paresseusement ;
- 81 fichiers TypeScript ou TSX ;
- au moins 64 fichiers contenant du texte français visible ou potentiellement visible ;
- environ 1 250 à 1 350 fragments de texte produit ;
- environ 7 000 à 8 000 mots source réellement à traduire après exclusion des invariants ;
- 136 champs `en`, principalement utilisés comme gloses terminologiques, pas comme traductions complètes ;
- au moins 27 libellés ARIA littéraux et 21 affichages numériques à auditer ;
- plusieurs générateurs de texte hors React : séance, checklist, README Figma, paquet UFO/Fontra, HTML d’épreuve et plugin Figma.

Le document racine fixe `lang="fr"`, le routeur ne connaît que `#/salle/face`, et la préférence de langue n’existe pas encore.

La baseline technique au démarrage de cette roadmap est verte : lint, typecheck, build et 28 tests.

## Décisions d’architecture

### 1. Deux axes de langue séparés

```ts
type UiLocale = 'fr' | 'en';
type IntlLocale = 'fr-FR' | 'en-GB';
type ExerciseLanguage = 'fr' | 'en' | 'es' | 'it' | 'de' | 'la' | 'zxx';
```

`UiLocale` pilote :

- navigation, commandes, erreurs et statuts ;
- explications historiques et pédagogiques ;
- titres, métadonnées et noms accessibles ;
- langue par défaut des documents humains exportés.

`ExerciseLanguage` décrit la matière observée : phrases françaises, guillemets allemands, pangrammes anglais, latin ou mot-test non lexical comme « Hamburgevons ». Changer l’interface en anglais ne doit jamais remplacer silencieusement un exemple français.

La variante de format anglaise retenue est `en-GB`, cohérente avec le contexte européen du cours. Le produit expose néanmoins un simple choix `FR / EN`.

### 2. Runtime i18n éprouvé

Adopter `i18next` et `react-i18next` :

- hooks React et API hors React pour les générateurs de fichiers ;
- interpolation, pluriels, fallback et formatage `Intl` ;
- catalogues par namespace ;
- inférence TypeScript et API selector typée.

Ne pas ajouter `i18next-http-backend` : l’application doit rester statique et hors ligne. Ne pas ajouter non plus un détecteur tiers ; la règle de résolution est petite, métier et testable localement.

Références : [intégration React](https://react.i18next.com/latest/i18next-instance), [TypeScript et selector API](https://www.i18next.com/overview/typescript), [namespaces](https://www.i18next.com/principles/namespaces), [formatage avec `Intl`](https://www.i18next.com/translation-function/formatting).

### 3. Catalogues TypeScript typés

Structure initiale :

```text
src/i18n/
  config.ts
  locale.ts
  preferences.ts
  resources.ts
  catalog-shape.ts
  i18next.d.ts
  resources/
    fr/
      common.ts
      course.ts
      rooms.ts
      exports.ts
    en/
      common.ts
      course.ts
      rooms.ts
      exports.ts
```

Namespaces :

- `common` : shell, actions, statuts, erreurs et accessibilité ;
- `course` : salles, faces, Vox, glossaire et ordres pédagogiques ;
- `rooms` : contenus propres aux 20 salles, rangés par `RoomId` ;
- `exports` : séance, checklist, Figma, Fontra/UFO et HTML.

Commencer avec ces quatre namespaces. Découper ensuite `rooms` par salle uniquement si la mesure du bundle ou le temps de chargement le justifie ; ne pas complexifier le chargement avant d’avoir une mesure.

Le français est la forme canonique pendant la migration. L’anglais doit satisfaire exactement la même structure :

```ts
type LocaleShape<T> = T extends string ? string : { [K in keyof T]: LocaleShape<T[K]> };

export const en = {
    // …
} satisfies LocaleShape<typeof fr>;
```

La configuration i18next active `returnNull: false`, `strictKeyChecks` et `enableSelector: "optimize"`. Un test complémentaire vérifie la parité des variables d’interpolation, que le type seul ne garantit pas.

### 4. Clés stables, jamais fondées sur la phrase française

Exemples :

```text
common.actions.close
common.storage.savedLocally
course.rooms.specimen.title
course.faces.garamond.anecdote
rooms.fonte.status.glyphImported
rooms.variable.compatibility.failed
exports.session.sections.install
```

Les IDs de domaine restent invariants. Introduire notamment un `FaceId` dérivé d’une constante `FACE_IDS`, à la manière du `RoomId` actuel, afin de typer les accès `course.faces[faceId]`.

### 5. Routage et persistance

Format recommandé :

```text
?lang=fr#/espace/garamond
?lang=en#/composition/didot
```

Ce choix rend la langue partageable tout en conservant intacts le routeur hash et tous les anciens liens `#/salle/face`.

Ordre de résolution :

1. `?lang=fr|en` explicite ;
2. préférence locale valide ;
3. `navigator.languages` ou `navigator.language` ;
4. français.

Règles :

- normaliser `fr-*` vers `fr` et `en-*` vers `en` ;
- ignorer toute locale non prise en charge ;
- seule une action explicite dans le sélecteur écrit la préférence ;
- une URL partagée contrôle la session sans écraser automatiquement la préférence enregistrée ;
- écouter `popstate` pour resynchroniser la langue ;
- conserver le hash, la salle et la face lors du changement.

La préférence vit dans un schéma indépendant des brouillons :

```ts
type PreferencesV1 = {
    version: 1;
    locale: UiLocale;
};

const PREFERENCES_KEY = 'atelier.preferences.v1';
```

L’écriture est protégée par `try/catch`. En cas d’échec, la langue reste active en mémoire.

### 6. Premier rendu sans flash de langue

Initialiser i18next avant `createRoot` dans `main.tsx`, puis fixer `document.documentElement.lang` avant le premier rendu React.

La locale ne doit jamais entrer dans la clé actuelle de `RoomView`. La clé reste `room:face`, sinon un changement de langue détruirait texte saisi, quiz, imports et réglages locaux.

### 7. Données structurelles et textes traduits

Conserver dans les modules métier :

- IDs, dates, nombres et caractères ;
- géométrie, tracés, métriques et valeurs Unicode ;
- noms propres, sources, URLs et licences ;
- mots-épreuves, pangrammes et phrases réellement étudiées ;
- noms techniques, commandes et structures d’exercice.

Déplacer vers les catalogues :

- titres, descriptions et anecdotes ;
- consignes, explications et transitions ;
- erreurs, confirmations et statuts ;
- libellés ARIA et aides clavier ;
- notes de substitut et textes des documents exportés.

Les champs actuels `en` doivent d’abord être renommés en `termEn` ou `glossEn`. Ils décrivent souvent une glose affichée en parallèle — par exemple `Rôles → Hierarchy` — et ne doivent pas être absorbés mécaniquement comme traduction anglaise.

### 8. Nombres et artefacts techniques

Utiliser `Intl.NumberFormat` uniquement pour les valeurs présentées dans l’interface :

- français : `1,250 em` ;
- anglais : `1.250 em`.

Ne jamais localiser les décimales dans SVG, JSON, CSS, UFO, designspace, OpenType ou commandes `fontmake`. Ces sorties doivent rester octet pour octet compatibles lorsque seule la langue de l’interface change.

## Expérience du sélecteur

Pour deux langues, afficher deux liens explicites plutôt qu’un drapeau ou un `<select>` autosoumis :

- `Français`, avec `lang="fr"` et `hreflang="fr"` ;
- `English`, avec `lang="en"` et `hreflang="en"` ;
- langue active exposée avec `aria-current="true"` ;
- navigation nommée `Langue de l’interface / Interface language`.

Le sélecteur apparaît :

- en bas de la barre latérale bureau ;
- dans le dialogue des salles sur mobile.

Comportement requis :

- aucune perte de focus ;
- aucun remontage de la salle ;
- le dialogue mobile reste ouvert ;
- une seule annonce polie après une action utilisateur : « Interface passée en français » ou « Interface language changed to English » ;
- aucune annonce au chargement initial ;
- mise à jour synchronisée de `html[lang]`, du titre et de la meta description.

## Politique éditoriale

### Glossaire obligatoire

Le glossaire doit être validé avant la traduction des salles. Termes prioritaires :

| Français                   | Anglais à valider                              |
| -------------------------- | ---------------------------------------------- |
| police / fonte / caractère | `font`, `typeface`, `type` selon le contexte   |
| approche gauche / droite   | `left / right sidebearing`                     |
| chasse                     | `advance width`                                |
| crénage                    | `kerning`                                      |
| interlettrage              | `tracking`, `letter-spacing`                   |
| interlignage               | `leading`, `line-height`                       |
| cadratin                   | `em square`                                    |
| corps                      | `type size`, `point size`                      |
| graisse                    | `weight`                                       |
| texte courant / titrage    | `body text` / `display type` selon le contexte |
| romain                     | `roman`, `upright`                             |
| panse / contrepoinçon      | `bowl`, `counter`                              |
| plein / délié              | `thick stroke`, `thin stroke`                  |
| épreuve                    | `proof`                                        |
| appariement                | `type pairing`                                 |

Les classes Vox conservent leur terme historique français avec une équivalence anglaise, au lieu d’être remplacées silencieusement.

Relecture du vocabulaire français, 11 octobre 2026 :

- **Approches** : terme retenu pour les espaces latéraux des glyphes (LSB/RSB), dans les explications, les mesures et les exports SVG. « Talus » appartient au vocabulaire des caractères métalliques ; ce n’est pas un mot inventé, mais il est moins précis dans ces vues numériques. Voir [Wikipédia, Approche](<https://fr.wikipedia.org/wiki/Approche_(typographie)>), [Jacques André, Métriques des fontes en typographie traditionnelle, § 6](https://www.numdam.org/article/CG_1989___4_9_0.pdf) et [Brossard, Le Correcteur typographe, définition du talus](<https://fr.wikisource.org/wiki/Le_Correcteur_typographe_(Brossard)/volume_2/02>).
- **Chariot** : terme mécanique correct, expliqué une fois dans la salle Machine. La Selectric a un chariot fixe et une boule mobile ; l’ancienne accroche généralisait à tort le mouvement du chariot. Voir [Wikipédia, Machine à écrire](https://fr.wikipedia.org/wiki/Machine_%C3%A0_%C3%A9crire) et [Centre Pompidou, Selectric I](https://www.centrepompidou.fr/fr/ressources/oeuvre/cX4yLEb).
- **Chasse** : largeur d’avance du glyphe, approches comprises, distincte de la largeur de son contour. « Avance » reste compréhensible, mais les libellés français utilisent « chasse » pour éviter les variantes. Source : [Jacques André, § 5 et 6](https://www.numdam.org/article/CG_1989___4_9_0.pdf).
- **Crénage / interlettrage / interlignage** : correction d’une paire, espacement d’une suite de caractères, distance entre lignes de base. « Approche » peut aussi désigner le réglage global dans certains logiciels ; les vues de ce cours distinguent explicitement les approches du glyphe et l’interlettrage. Voir [Adobe, ressources typographiques](https://helpx.adobe.com/fr/fonts/web/using/adobe-type-resources-faq.html).
- **Cadratin** remplace « cadran » dans les libellés de la grille ; les identifiants internes restent stables. Voir [Wikipédia, Cadratin](https://fr.wikipedia.org/wiki/Cadratin).
- **Texte courant** remplace « labeur » dans les commandes et exemples destinés aux étudiants. « Labeur » reste un terme d’imprimerie attesté, pas une mauvaise traduction ; le choix privilégie la compréhension. Voir [Larousse, labeur](https://www.larousse.fr/dictionnaires/college/labeur/22979). « Titrage » et « corps optique » sont conservés : [Words of Type, Corps optique](https://wiki.wordsoftype.com/fr/entry/corps-optique).
- **Empattement**, **chapeau** et **appariement** sont utilisés dans les textes français ; les termes anglais restent dans les gloses pédagogiques dédiées. Les noms de tables, axes, formats et propriétés CSS ne sont pas traduits.

Les titres de navigation nomment désormais le sujet. Les exemples qui nécessitent un titre pour montrer la hiérarchie ou la ponctuation utilisent un texte neutre. Éviter les slogans et les oppositions artificielles du type « X n’est pas Y ».

### Invariants

Ne pas traduire :

- `Hamburgevons`, `Hamburgefontsiv` et les mots de contrôle ;
- noms de fontes, personnes et lieux ;
- `Regular`, `Bold`, `wght`, `opsz`, `fvar`, `GPOS`, `UFO` ;
- clés JSON, noms de tables, commandes et identifiants de formats ;
- `familyName` choisi par l’utilisateur.

Chaque exemple étranger porte un attribut `lang` BCP 47. Les termes non lexicaux utilisent `lang="zxx"` lorsque pertinent.

### Ton et validation

- Français : ton pédagogique actuel, direct et précis.
- Anglais : anglais britannique clair, sans traduction littérale des expressions françaises.
- Traduire des phrases complètes ; ne pas construire des phrases par concaténation de fragments.
- Conserver exactement sources, degrés de prudence et distinctions entre modèle historique et substitut affiché.
- Relecture finale par une personne anglophone maîtrisant la typographie.

## Lots de réalisation

Les estimations suivent la convention du `ROADMAP.md` :

- **LUNA** : produit, pédagogie, traduction et validation humaine ;
- **SOL** : ingénierie, tests, packaging et release.

Elles sont exprimées en jours-personne, hors attente externe.

| Lot                  | Résultat                                        |    LUNA |     SOL | Sortie publique |
| -------------------- | ----------------------------------------------- | ------: | ------: | --------------- |
| I0 — cadrage         | inventaire, taxonomie et glossaire validé       |   2–3 j | 0,5–1 j | non             |
| I1 — socle invisible | runtime, types, résolution, préférence et tests | 0,5–1 j |   2–3 j | non             |
| I2 — shell           | navigation, composants partagés et métadonnées  |   1–2 j |   2–3 j | preview interne |
| I3 — pilote vertical | Spécimen, Fonte et Composition en FR/EN         | 1,5–3 j |   2–3 j | preview interne |
| I4A — salles 01–10   | dix salles pédagogiques migrées                 |   3–5 j |   3–4 j | non             |
| I4B — salles 11–19   | sept salles restantes migrées                   |   3–5 j |   3–4 j | non             |
| I5 — exports         | documents, HTML, paquets et plugin bilingues    |   2–4 j |   2–4 j | non             |
| I6 — QA et ouverture | relecture, pseudo-locale, a11y et activation    |   2–3 j |   2–4 j | oui             |

Total réaliste : **LUNA 15–26 j · SOL 16–26 j**. Les deux flux peuvent travailler en parallèle. Le pilote technique `I1 → I3`, sans tous les exports, représente environ **6–10 jours-personne SOL** auxquels s’ajoutent la traduction et la validation éditoriale.

Chemin critique : **I0 → I1 → I2 → I3 → I4A/I4B → I5 → I6**. Les lots I4A et I4B peuvent être parallélisés après validation du pilote. Le travail sur les générateurs d’I5 peut commencer après I1.

## Détail des lots et critères d’acceptation

### I0 — Cadrage terminologique et inventaire

Travaux :

1. Classer chaque fragment comme interface, pédagogie, glose bilingue, exemple linguistique, artefact humain ou invariant technique.
2. Renommer les champs `en` ambigus en `termEn` ou `glossEn` sans changement visuel.
3. Valider le glossaire et la politique de ton.
4. Lister les fichiers humains exportés qui auront une version FR, EN ou bilingue.
5. Définir les budgets : couverture, bundle, absence de fallback et non-régression des exports.

Acceptation :

- chaque chaîne visible appartient à une catégorie ;
- aucun champ `en` ambigu ne subsiste ;
- les termes sensibles et les classes Vox ont une traduction validée ;
- le français rendu est strictement inchangé.

### I1 — Socle technique invisible

Travaux :

1. Installer `i18next` et `react-i18next`.
2. Créer `UiLocale`, `IntlLocale`, le résolveur initial et le store de préférences.
3. Ajouter les catalogues typés, l’augmentation i18next et le contrôle de parité.
4. Initialiser avant React et mettre à jour `html[lang]`.
5. Ajouter la prise en charge de `?lang=` sans casser les hash existants.
6. Garder le sélecteur public masqué derrière un flag de preview.

Acceptation :

- priorité URL > préférence > navigateur > FR couverte par tests ;
- préférence invalide ou stockage indisponible gérés sans erreur ;
- aucun flash français avant une session anglaise ;
- sortie française et route historique inchangées ;
- aucune clé absente ne passe le typecheck ou la CI.

### I2 — Shell, navigation et composants partagés

Travaux :

1. Migrer `App`, `AtelierShell`, `SubstituteBanner`, `CharsetPicker`, `GlyphStage` et `TdOrdreBlock`.
2. Localiser `ROOMS`, `VOX_LABEL`, titres, descriptions et statuts communs.
3. Traduire skip-link, dialogue, sélecteur de face, aides clavier, alertes et chargements.
4. Ajouter le sélecteur FR/EN bureau et mobile.
5. Mettre à jour titre et meta description à chaque changement de salle ou de langue.
6. Ajouter `lang` aux gloses et termes étrangers déjà présents.

Acceptation :

- focus, salle, face et dialogue mobile conservés lors du basculement ;
- noms accessibles et textes visibles changent ensemble ;
- une seule annonce live après une action utilisateur ;
- Retour/Avance et liens partagés resynchronisent correctement la langue ;
- aucun texte global français codé en dur dans `App` ou les composants partagés.

### I3 — Pilote vertical

Migrer trois salles représentatives :

- **00 Spécimen** : texte éditorial et langue propre des échantillons ;
- **12 Fonte** : formulaires, persistance, statuts, confirmations et téléchargement ;
- **16 Composition** : exemples FR/EN/ES/IT/DE et formats localisés.

Acceptation :

- texte saisi, brouillon, couche active et import survivent au changement ;
- chaque exemple de Composition possède son propre `lang` ;
- « Hamburgevons » est expliqué dans les deux langues et marqué non lexical ;
- les valeurs UI utilisent FR/EN, tandis que SVG/JSON/UFO restent identiques ;
- revue UX, éditoriale et accessibilité validée avant industrialisation.

### I4A — Salles 01 à 10

Migrer : Ductus, Écriture, Anatomie, Classification, Machine, Fichier, Raster, Espacement, Échelle et Appariement.

Points de vigilance :

- histoire et attributions identiques dans les deux langues ;
- anatomie fondée sur le glossaire contrôlé ;
- exemples et mots de preuve conservés ;
- nombres affichés localisés sans toucher aux calculs ;
- titres de couches et gloses anglaises distingués de la locale UI.

Acceptation :

- dix salles complètes sans fallback français en session anglaise ;
- aucune modification de géométrie, métrique ou logique d’exercice ;
- sources, liens et nuances éditoriales conservés ;
- tests existants explicitement exécutés avec une locale connue.

### I4B — Salles 11 à 19 restantes

Migrer : Figma, Variable, Italique, Épreuve, Approche, Optique et Neural.

Points de vigilance :

- interpolations et pluriels pour les comptes de glyphes ;
- messages de compilation et de compatibilité ;
- attributs de langue de l’épreuve ;
- commandes, axes et noms OpenType invariants ;
- sources Neural rendues dans les deux langues sans surpromesse juridique.

Acceptation :

- sept salles complètes sans fallback en production ;
- locale absente des clés de brouillon et de la clé React des salles ;
- imports, compilations et téléchargements identiques hors texte humain ;
- aucune chaîne fonctionnelle résiduelle détectée dans `rooms`.

### I5 — Exports et plugin Figma

Ajouter un choix :

```ts
type ExportLocale = UiLocale | 'bilingual';
```

Par défaut, un export humain suit la langue de l’interface. Le kit de cours peut proposer Français, English ou Bilingue.

Migrer :

- `SEANCE.txt` et checklist ;
- README du jeu Figma ;
- README UFO/Fontra et messages du script Python ;
- HTML d’épreuve ;
- interface, statuts et erreurs du plugin Figma.

Utiliser une traduction figée avec `getFixedT(exportLocale, "exports")`, pas l’instance globale mutable.

Acceptation :

- goldens FR et EN déterministes ;
- HTML exporté avec `<html lang="fr">` ou `<html lang="en">` ;
- schémas `atelier-td-v1` et `atelier-td-figma-v1` inchangés ;
- clés JSON, glyphes, commandes, `Regular/Bold` et noms techniques invariants ;
- import/export possible entre interfaces de langues différentes ;
- messages Python dédupliqués entre source et chaîne embarquée.

Le plugin est une surface du produit à traduire, mais cette roadmap ne nécessite aucun travail de design dans Figma.

### I6 — Durcissement et ouverture publique

Travaux :

1. Relecture complète par une personne anglophone connaissant la typographie.
2. Pseudo-locale de développement avec expansion d’environ 35 %.
3. Smoke test des 20 salles dans les deux langues.
4. Audit clavier, VoiceOver/Safari puis NVDA/Firefox ou Chrome.
5. Vérification à 320–390 px, zoom 200 % et espacement de texte augmenté.
6. Recherche automatique des chaînes visibles non extraites.
7. Mise à jour du README utilisateur et activation du sélecteur.

Acceptation :

- zéro clé manquante, vide ou inutilisée ;
- zéro fallback français non marqué dans l’interface anglaise ;
- zéro violation axe critique ou sérieuse nouvelle ;
- aucun débordement bloquant en pseudo-locale ;
- anciens liens et projets locaux toujours compatibles ;
- bundle initial dans le budget convenu ;
- sélecteur public activé seulement après validation de toutes les salles et exports.

## Stratégie de tests

### Résolution et préférences

- URL FR/EN ou invalide ;
- préférence FR/EN, corrompue ou inaccessible ;
- `fr-FR`, `fr-CA`, `en-US`, `en-GB` et langue non supportée ;
- priorité des sources ;
- changement utilisateur, reload et navigation historique.

### Catalogues

- structure FR/EN identique ;
- aucune feuille vide ;
- mêmes placeholders `{{count}}`, `{{face}}`, etc. ;
- aucune clé inconnue au typecheck ;
- rapport de couverture par namespace ;
- liste explicite des invariants autorisés.

### React

- shell rendu en FR puis EN ;
- changement sans modification de salle ou face ;
- réglages locaux, imports et brouillons conservés ;
- `html[lang]`, titre et meta description mis à jour ;
- dialogue mobile et noms accessibles traduits ;
- focus conservé et annonce live unique.

Les tests comportementaux ne doivent pas tous être dupliqués. Le helper de rendu fixe explicitement la locale française, puis des tests anglais ciblent les surfaces de traduction.

### Routes

- anciens `#/specimen/garamond` toujours valides ;
- `?lang=en#/specimen/garamond` charge l’anglais ;
- changer de langue conserve le hash ;
- Retour/Avance resynchronise la locale ;
- `lang=de` est ignoré sans erreur.

### Exports

Goldens FR et EN pour séance, checklist, README Figma, HTML d’épreuve et README Fontra. Assertions croisées :

- même schéma et mêmes glyphes JSON ;
- mêmes commandes et noms techniques ;
- bon `lang` HTML ;
- espaces Unicode, accents et ponctuation inchangés ;
- décimales machine toujours avec point.

### Visuel et accessibilité

- bureau et 390 px ;
- 320 px et zoom 200 % ;
- pseudo-locale +35 % ;
- onglets, boutons, barre latérale et dialogue sans texte coupé ;
- parcours Tab, Entrée, Espace et lecteurs d’écran ;
- exemples multilingues correctement prononcés grâce à leurs attributs `lang`.

## Risques et parades

| Risque                                   | Parade                                                                  |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| Traduire le sujet au lieu de l’interface | séparer `UiLocale` et `ExerciseLanguage` dès I0                         |
| Réutiliser aveuglément les champs `en`   | les renommer avant la migration et valider leur sens                    |
| Fallback français masquant des trous     | anglais sous preview jusqu’à 100 % de couverture publiée                |
| Perte d’état au basculement              | ne jamais mettre la locale dans `RoomView key` ou les clés de brouillon |
| Décimales localisées dans les formats    | formateurs UI séparés des sérialiseurs machine                          |
| Faux amis typographiques                 | glossaire validé et relecture spécialisée                               |
| Phrases impossibles à traduire           | phrases complètes avec interpolation, sans concaténation                |
| Débordements                             | pseudo-locale, mobile et zoom 200 % dans I6                             |
| ARIA ou erreurs oubliés                  | inventaire séparé et recherche CI des chaînes visibles                  |
| Plugin divergent du produit              | catalogue partagé ou généré depuis la même source                       |
| Charge éditoriale sous-estimée           | planifier 7 000–8 000 mots et une relecture humaine dédiée              |

## Définition de fini

Le mode FR/EN est terminé lorsque :

1. les 20 salles, le shell et toutes les surfaces accessibles sont complets dans les deux langues ;
2. aucune clé manquante, vide ou non publiée ne passe la CI ;
3. aucun bloc français non marqué n’apparaît dans une session anglaise ;
4. le changement de langue conserve salle, face, focus, dialogue, saisie, brouillon et progression locale ;
5. chaque exemple multilingue porte son propre attribut `lang` ;
6. les documents humains existent dans la langue demandée ;
7. les formats machine et les géométries sont identiques quelle que soit la langue ;
8. les anciens liens et brouillons restent compatibles ;
9. la relecture typographique anglaise est approuvée ;
10. lint, typecheck, tests, build, smoke navigateur et audit accessibilité sont verts en FR et EN.

## Première tranche recommandée

Commencer par **I0 → I3**. Ce pilote valide l’architecture sur les trois cas les plus différents avant d’engager les 17 autres salles :

- contenu éditorial simple dans Spécimen ;
- état, formulaires et export dans Fonte ;
- contenu linguistique indépendant de l’interface dans Composition.

Le sélecteur reste en preview interne jusqu’à la fin d’I6. Cela permet de fusionner le socle progressivement tout en garantissant que le public ne rencontre jamais une interface moitié française, moitié anglaise.
