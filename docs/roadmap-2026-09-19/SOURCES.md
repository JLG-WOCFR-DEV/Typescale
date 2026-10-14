# Sources pour la roadmap du 19 septembre 2026

Consultation le 19 septembre 2026. Retour à la [roadmap Astra / Sol / Grok](../../ROADMAP-ASTRA-SOL.md).

## Méthode et limites

Le repérage bibliographique repose sur les descriptions des éditeurs, les présentations d’auteurs et les sommaires accessibles, confrontés aux salles et au code de l’app. Il ne constitue pas une lecture intégrale des livres. Les propositions d’exercices sont une synthèse pour ce produit ; elles ne sont pas attribuées textuellement aux auteurs. Aucun numéro de page ni extrait de livre non consulté n’est cité.

Les documents historiques du dépôt ont servi à repérer ce qui avait déjà été livré. Leurs anciens tests et captures n’ont pas été réutilisés comme preuves de l’état actuel. Les quatre captures de cet audit ont été réalisées pendant cette session.

Avant rédaction définitive d’une leçon : consulter le passage pertinent de l’édition retenue, préciser l’édition et la page si disponibles, puis croiser les faits techniques avec la documentation normative. Une source historique, un conseil de praticien et une recherche expérimentale ne répondent pas aux mêmes questions.

## Livres : ce qu’ils peuvent apporter à l’app

| Ouvrage et source consultée                                                                                                                                                | Sujet établi par la présentation                                                                                                    | Application proposée dans la roadmap                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Ellen Lupton, **Thinking with Type**, 3e édition, 2024 — [Princeton Architectural Press](https://papress.com/products/thinking-with-type-3-edition)                        | Familles, espacement, grilles, mise en page ; édition élargie aux écritures, fontes variables et questions de lecture/accessibilité | T03/T06 : vrais contextes de composition ; T05 : corpus plus divers ; articuler lettre, paragraphe et page |
| Karen Cheng, **Designing Type**, 2e édition — [Yale University Press](https://yalebooks.yale.edu/book/9780300249927/designing-type/)                                       | Processus de création, formes de lettres, classification et évolution des méthodes                                                  | T04/T09 : séries de glyphes, cohérence du dessin, comparaisons et exercices de construction                |
| Gerrit Noordzij, **The Stroke** — [présentation chez Typotheque](https://www.typotheque.com/books/the-stroke)                                                              | Relation entre écriture et lettre typographique ; forme et espace                                                                   | T04/T09 : relier Ductus aux contreformes et au système de dessin, puis à l’espacement                      |
| Jost Hochuli, **Detail in Typography** — [éditions B42](https://editions-b42.com/en/produit/detail-in-typography/)                                                         | Lettre, mot, ligne, espaces et colonnes ; effort de lecture                                                                         | T06 : exercices de gris typographique, intermot et mesure à contenu constant                               |
| Jan Middendorp, **Shaping Text** — [Hachette / BIS](https://www.hachette.co.uk/titles/jan-middendorp/shaping-text/9789063692230/)                                          | Composition de textes et exemples historiques de pratiques typographiques                                                           | T03/T06 : penser le choix de famille à l’échelle d’un usage et d’un document                               |
| Robin Kinross, **Modern Typography: An Essay in Critical History** — [Hyphen Press, présentation et sommaire](https://hyphenpress.co.uk/products/books/978-0-907259-18-3/) | Histoire des idées, contextes sociaux et procédés ; au-delà d’une succession de styles                                              | T05 : raconter commandes, supports, techniques et diffusion, en plus des dates et des silhouettes          |
| Sofie Beier, **Type Tricks: User Design** — [Hachette / BIS](https://www.hachette.co.uk/titles/sofie-beier/type-tricks-user-design/9789063696368/)                         | Conseils de conception liés aux recherches de lisibilité et aux situations de lecture                                               | T01/T06 : travailler corps, différences de lettres, conditions d’observation et besoins des lecteurs       |

**Complément à reprendre en lecture directe** : Robert Bringhurst, _The Elements of Typographic Style_, déjà présent dans la bibliographie du dépôt. La [présentation de l’adaptation Web par Richard Rutter](https://webtypography.net/intro) situe son projet, mais ne remplace pas le texte de Bringhurst. Aucun précepte précis du livre n’a été utilisé ici comme norme universelle.

Les sujets à ajouter ou approfondir découlent du rapprochement avec le code : microtypographie en contexte, hiérarchie d’une page complète, critères de pairing, diversité historique, observation de la lecture et passage du dessin au contrôle de production. Ce rapprochement est notre analyse, pas une conclusion formulée par les éditeurs.

## Histoire

- [Ministère de la Culture — Qui est l’inventeur du Garamond ?](https://garamond.culture.gouv.fr/fr/qui-est-linventeur-du-garamond) : point de départ pour expliquer les filiations plutôt qu’une invention isolée.
- [Ministère de la Culture — Garamont ou Garamond ?](https://garamond.culture.gouv.fr/fr/garamont-ou-garamond) : exemple utile d’attribution et de vocabulaire à sourcer.
- [BnF — _De quoi Garamond est-il le nom ?_, Stéphane Darricau](https://catalogue.bnf.fr/ark%3A/12148/cb46967525h) : notice et résumé sur la diversité des caractères numériques portant ce nom. Le livre lui-même n’a pas été consulté.
- [BnF — _Typographies, la loi du marché_](https://www.bnf.fr/fr/agenda/typographies-la-loi-du-marche) : corpus documentaire autour de plusieurs familles connues ; piste pour l’atlas, sans réutilisation automatique des vidéos.

Les dossiers Helvetica, Futura et autres doivent recevoir leur propre recherche primaire au démarrage de T05 : archives, spécimens, fonderies, institutions et bibliographie de spécialistes. Les noms proposés dans la roadmap sont un programme de recherche ; leurs biographies et dates ne sont pas déclarées vérifiées par ce document.

## Technique

| Référence primaire                                                                                                  | Usage dans les lots                                                                | Précaution pédagogique                                                                                   |
| ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [OpenType, Microsoft](https://learn.microsoft.com/en-us/typography/opentype/spec/) — page consultée affichant 1.9.1 | T07/T10 : fichier, tables, layout et variations                                    | Versionner la référence ; distinguer spécification, support du moteur et présence dans la fonte          |
| [Table `cmap`](https://learn.microsoft.com/en-us/typography/opentype/spec/cmap)                                     | T07 : mapping des caractères vers les glyphes                                      | Ne pas confondre mapping nominal et shaping complet                                                      |
| [Unicode UAX #15 — normalisation](https://www.unicode.org/reports/tr15/)                                            | T07/T10 : accents composés/décomposés                                              | Enregistrer la révision utilisée et ne pas supposer qu’elle correspond aux données Unicode du navigateur |
| [HarfBuzz — What is HarfBuzz?](https://harfbuzz.github.io/what-is-harfbuzz.html)                                    | T07 : sélection et positionnement des glyphes selon texte, fonte, langue et script | Les traces existantes sont des résultats calculés ; l’app n’est pas déjà un moteur interactif complet    |
| [WOFF2, W3C](https://www.w3.org/TR/WOFF2/)                                                                          | T07/T10 : conteneur de fonte et compression pour le Web                            | La compression ne crée pas les glyphes ou les features absents                                           |
| [FreeType — hinting et rendu du texte](https://freetype.org/freetype2/docs/hinting/text-rendering-general.html)     | T08 : protocole de comparaison, hinting et rasterisation                           | Fixer moteur, version et paramètres ; ne pas généraliser un rendu à tous les OS                          |
| [fontTools](https://fonttools.readthedocs.io/en/latest/)                                                            | T10 : inspection TTX, features, conversion, subset et variations                   | Conserver les sources, commandes et versions du build                                                    |
| [FontBakery — dépôt officiel](https://github.com/fonttools/fontbakery)                                              | T10 : contrôles de qualité et rapport                                              | Choisir le profil adapté ; un rapport réussi ne valide pas le dessin ou la pédagogie                     |
| [Fontra — site officiel](https://fontra.xyz/)                                                                       | T09/T10 : parcours d’édition spécialisé                                            | Tester le guide sur une version identifiée et sur les plateformes retenues                               |

L’ancienne adresse `googlefonts.github.io/fontbakery/` n’a pas été accessible avec l’outil de recherche pendant cette session ; le dépôt officiel ci-dessus sert de référence. Aucune installation ni mise à jour de ces outils n’a été effectuée pour cette roadmap.

## Accessibilite

Les seuils typographiques proposés pour l’app sont un choix de confort de lecture. WCAG 2.2 ne fixe pas un corps minimum général de 16 px.

- [1.4.3 — Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) : contraste du texte ; 4,5:1 pour le texte courant, 3:1 pour le grand texte selon la définition et les exceptions du critère.
- [1.4.4 — Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) : agrandissement jusqu’à 200 % sans perte de contenu ou fonctionnalité, sous les conditions du critère.
- [1.4.10 — Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) : réorganisation du contenu à une largeur équivalente à 320 CSS px ; traiter à part les visualisations dont la compréhension exige deux dimensions, tout en rendant leurs textes et contrôles accessibles.
- [1.4.12 — Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) : résister aux espacements imposés par l’utilisateur ; les valeurs du test ne sont pas une mise en page obligatoire par défaut.
- [2.5.8 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) : cibles de 24 CSS px ou conditions alternatives/exceptions précisées par le critère ; 44 px reste la préférence produit pour les commandes principales.

Ces pages explicatives accompagnent les critères normatifs. Une capture ne démontre ni une conformité WCAG complète ni la compatibilité avec un lecteur d’écran. T01 et T11 prévoient les essais manquants.

## Preuves et sources locales principales

- [Registre actuel des 22 salles](../../src/rooms/registry.ts).
- [Tokens de taille de l’interface](../../src/index.css).
- [Choix et conseils du pairing](../../src/data/appariement.ts).
- [Exemples et familles du comparateur anatomique](../../src/data/anatomy.ts).
- [Fichiers de fontes réellement chargés](../../src/data/font-files.ts).
- [Rasterisation Canvas et seuillage](../../src/lib/raster.ts).
- [Répertoire français existant](../../src/data/charset-fr.ts).
- [Passation historique G1–G9](../handoffs/GROK-HANDOFF.md).

Le code est la preuve des capacités existantes ; les fichiers de passation indiquent l’historique et les limites à revérifier. Leur ancien état de validation ne remplace pas une nouvelle recette.

## Sources de la deuxième tranche — consultation du 19 septembre 2026

Les trois dossiers historiques reposent sur les pages primaires suivantes, consultées directement. Leurs énoncés sont des synthèses originales ; aucune image de spécimen n’a été copiée.

- Garamond : ministère de la Culture, [origine du style](https://garamond.culture.gouv.fr/fr/qui-est-linventeur-du-garamond), [Jacques Sabon et spécimen Berner](https://garamond.culture.gouv.fr/fr/jacques-sabon), [étude de Beatrice Warde](https://garamond.culture.gouv.fr/fr/larticle-de-beatrice-warde) ; [README EB Garamond](https://github.com/georgd/EB-Garamond). Le nom du projet ne vérifie pas la version exacte du fichier embarqué.
- Helvetica : Allan Haley, [Helvetica: the Prequel](https://www.myfonts.com/pages/fontscom-2011-06-06-helvetica-the-prequel), 2011 ; Monotype, [histoire de sa réception](https://www.monotype.com/resources/articles/complicated-legacy-helvetica), 2019, actualisée en 2025 ; [Helvetica Now](https://www.monotype.com/fonts/helvetica-now) ; Rasmus Andersson, [Inter](https://rsms.me/inter/). 2014 désigne le début du travail sur Now, pas sa publication.
- Futura : Bauer, [Futura](https://bauertypes.com/fonts/futura) et [spécimen Futura ND](https://bauertypes.com/wp-content/uploads/2024/05/FuturaND-specimen-1.pdf), notamment la période de dessin 1924–1927 et les épreuves commerciales ; indestructible type*, [Jost](https://indestructibletype.com/Jost.html). Ces sources commerciales décrivent leurs projets ; elles ne constituent pas une expérience indépendante de lisibilité.
- Encodage : [OpenType 1.9.1](https://learn.microsoft.com/en-us/typography/opentype/spec/), [UAX #15 révision 58, Unicode 18.0.0, 12 août 2026](https://www.unicode.org/reports/tr15/tr15-58.html), [WOFF2, recommandation du 8 août 2024](https://www.w3.org/TR/2024/REC-WOFF2-20240808/) et [manuel HarfBuzz](https://harfbuzz.github.io/what-is-harfbuzz.html). La version normative citée n’est pas une affirmation sur les données Unicode du navigateur.
- Hinting : [API de chargement FreeType](https://freetype.org/freetype2/docs/reference/ft2-glyph_retrieval.html) et [principes de rendu](https://freetype.org/freetype2/docs/hinting/text-rendering-general.html), complétés par les résultats du générateur local versionné. La preuve concerne exactement ces fichiers et ces paramètres.

## Sources de la troisième tranche — consultation du 19 septembre 2026

- [UFO 3](https://unifiedfontobject.org/versions/ufo3/) : structure des sources ; le dossier exporté n’acquiert pas des ancres, composants ou règles que le modèle de projet ne contient pas.
- [Fontra README](https://github.com/fontra/fontra/blob/main/README.md) et [site officiel](https://fontra.xyz/) : parcours d’édition à vérifier. Le site annonçait 2026.9.0, alors que le résultat GitHub consulté présentait encore 2026.8.0 ; aucune de ces versions n’a été exécutée pour valider le guide.
- [Glyphs — Spacing](https://glyphsapp.com/learn/spacing) et [manuel — Export](https://handbook.glyphsapp.com/export/) : références du guide sur l’espacement et les vérifications d’export. Les exercices et critères proposés sont des consignes originales, sans prétendre reproduire ces logiciels.
- [Recommandations OpenType 1.9.1](https://learn.microsoft.com/en-us/typography/opentype/spec/recom) : distinction du contenu binaire et de l’extension, noms/styles et contrôles. L’inspection locale `OTTO`/CFF a motivé la correction `.otf` du compilateur navigateur.
- [FontBakery 1.1.0 — usage CLI](https://fontbakery.readthedocs.io/en/stable/user/USAGE.html), [fontmake](https://pypi.org/project/fontmake/), [fontTools TTFont](https://fonttools.readthedocs.io/en/latest/ttLib/ttFont.html) et [WOFF2](https://fonttools.readthedocs.io/en/latest/ttLib/woff2.html) : références primaires de la chaîne locale. Les versions réellement exécutées, commandes, empreintes et résultats sont conservés dans le [dossier de preuve](../production-reference/README.md). Cela actualise l’état initial « aucune installation » de la phase de roadmap : un environnement Python temporaire dédié a depuis été créé ; aucune fonte n’a été installée dans le système.

## Extension de l’atlas — consultation du 19 septembre 2026

- Fraunces : [présentation par Undercase Type](https://fraunces.undercase.xyz/) et [entretien publié par Google Design](https://design.google/library/a-new-take-on-old-style-typeface). 2018 date la commande, 2019 les retours de Google ; 2020 est présenté uniquement comme l’année du copyright du spécimen. Phaedra Charles et Flavia Zimbardi sont les dessinatrices, les autres contributions sont distinguées. Les usages montrés sur le spécimen ne sont pas une expérience indépendante de lecture. Le fichier statique présent dans l’atelier a été inspecté avec fontTools : pas de table `fvar` (`tmp_87fe7b79`). Aucune image ni aucun texte-épreuve du site n’a été copié.
- Recherche préparatoire Bodoni : [biographie du Museo Bodoniano](https://museobodoniano.com/biography/), [œuvres présentées par le musée](https://museobodoniano.it/opera/), [description Bodoni Moda dans Google Fonts](https://github.com/google/fonts/blob/main/ofl/bodonimoda/DESCRIPTION.en_us.html). Le futur dossier doit distinguer le travail historique, le rôle de Margherita Dall’Aglio et le fichier moderne. Le dossier distinct et son choix de fichier restent à intégrer ; ne pas compter cette recherche comme une fiche livrée.

### Répertoires de tables et limites de lecture

- [OpenType 1.9.1 — organisation des tables](https://learn.microsoft.com/en-us/typography/opentype/spec/otff), [WOFF 1](https://www.w3.org/TR/WOFF/) et [WOFF 2 Recommendation du 8 août 2024](https://www.w3.org/TR/2024/REC-WOFF2-20240808/) : signatures, répertoires, tags et encodage Base128. Le lecteur local énumère les tags ; il ne valide pas la sémantique, les checksums ni le rendu de chaque table.
- [OpenType kern](https://learn.microsoft.com/en-us/typography/opentype/spec/kern) : distinguer une table `kern` de la fonction de crénage, également fournie par `GPOS`.
- [OpenType STAT](https://learn.microsoft.com/en-us/typography/opentype/spec/stat) : la présence de cette table ne prouve pas qu’un fichier comporte des axes variables.
- Hinting natif : voir [HINTING-NATIVE.md](HINTING-NATIVE.md) pour les versions, licences, hashes, commandes et limites du corpus FreeType.

### Mapping nominal exposé dans Shaping

- [Fontkit — API publique](https://github.com/foliojs/fontkit#character-to-glyph-mapping) : `glyphForCodePoint` fournit le glyphe d’un point de code sans substitution contextuelle. Le code local de Fontkit 2.0.4 et son accesseur `Glyph.name` ont été inspectés ; aucun accès privé n’est ajouté à l’application.
- [OpenType 1.9.1 — cmap](https://learn.microsoft.com/en-us/typography/opentype/spec/cmap) : correspondance caractères/indices de glyphes. Les indices affichés concernent le fichier courant, et les noms sont facultatifs. Les glyphes sans mapping Unicode ne sont pas inventoriés par cette vue.

### Dossiers distincts Bodoni / Univers (intégrés, revue pédagogique ouverte)

- [Museo Bodoniano — biographie](https://museobodoniano.com/biography/) : installation à Parme en 1768, premier Manuale en 1788, poursuite de l’atelier et publication posthume de 1818 par Margherita Dall’Aglio. La date contradictoire du départ pour Rome dans cette traduction (section 1758–1766 mais phrase « 1768 ») n’est pas utilisée comme fait.
- [Museo Bodoniano — Manuale de 1818](https://museobodoniano.it/bodoniinuse/manuale-tipografico-ristampa/) et [notice Library of Congress](https://www.loc.gov/item/02018918/) : objets utilisés pour distinguer le travail historique et Bodoni Moda.
- [Owen Earl · Bodoni](https://github.com/indestructible-type/Bodoni) : projet numérique observé via le fichier Bodoni Moda déjà embarqué, hors slot Didot.
- [Univers — Linotype / MyFonts](https://www.myfonts.com/collections/univers-font-linotype) : publication 1957, chaîne Haas/Linotype, Univers Next 1997 (59 + 4). Le paquet commercial de 27 styles n’est pas le compte de 1957.
- [Ferdinand Ulrich · From compressed light to extended ultra](https://www.myfonts.com/pages/fontshop-from-compressed-light-to-extended-ultra) : 21 graisses prévues et numérotation à deux chiffres ; diagramme TM 1957 et spécimen 1964.
- Contrat de spécimen : voir [ATLAS-DISTINCT.md](ATLAS-DISTINCT.md). Revue pédagogique experte encore ouverte.

### Sélection contemporaine (G02)

- [MoMA · Graphic icon sketch](https://www.moma.org/collection/works/188390) : papier quadrillé, un carreau = un pixel ; don conjoint MoMA/SFMOMA, n° 113.2015.5.
- [Smithsonian Magazine · Susan Kare](https://www.smithsonianmag.com/innovation/how-susan-kare-designed-user-friendly-icons-for-first-macintosh-180973286/) : Chicago / Elefont, capitales de neuf pixels, traits horizontaux, verticaux ou à 45°.
- [Adobe Fonts · Trajan](https://fonts.adobe.com/fonts/trajan) et [Carol Twombly](https://fonts.adobe.com/designers/carol-twombly) : 1989, colonne Trajane, Adobe Originals, prix Peignot 1994.
- [Google Fonts · Noto](https://fonts.google.com/noto), [Use Noto](https://fonts.google.com/noto/use) et [blog 2020](https://blog.google/outreach-initiatives/accessibility/preserving-endangered-languages-noto-fonts/) : développement depuis 2012, tofu, sources par écriture en 2020. Les effectifs de familles varient selon la page.
- Choix et limites : [ATLAS-CONTEMPORARY.md](ATLAS-CONTEMPORARY.md). Licko / Lo-Res instruite, non retenue comme quatrième fiche.
