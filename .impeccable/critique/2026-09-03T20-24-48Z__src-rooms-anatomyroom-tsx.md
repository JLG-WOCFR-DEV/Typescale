---
target: src/rooms/AnatomyRoom.tsx
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
timestamp: 2026-09-03T20-24-48Z
slug: src-rooms-anatomyroom-tsx
---
Method: dual-agent (A: /root/anatomy_content_audit · B: /root/anatomy_code_audit)

# Audit de la salle Anatomie

## Design Health Score

| Heuristique de Nielsen | Score /4 | Diagnostic |
| --- | ---: | --- |
| Visibilité de l’état | 3 | Le terme, le glyphe, la fonte et le zoom actifs sont lisibles. Le sens exact du rouge reste trop éloigné, dans le pied de panneau. |
| Correspondance avec le réel | 2 | Les contours et métriques sont réels, mais certaines zones anatomiques sont des approximations géométriques trompeuses. |
| Contrôle utilisateur | 3 | Changement de glyphe, de fonte, zoom et déplacement sont directs et réversibles. |
| Cohérence | 3 | L’ensemble est cohérent visuellement, avec quelques contradictions terminologiques internes. |
| Prévention des erreurs | 2 | L’avertissement pour les linéales aide, mais rien n’empêche un surlignage faux ou invisible d’être pris pour une vérité. |
| Reconnaissance plutôt que mémorisation | 3 | Les termes et exemples restent visibles, mais les notions ne sont ni groupées ni mises en relation. |
| Flexibilité et efficacité | 2 | L’exploration fonctionne, mais la liste plate de 17 termes et les comparaisons limitées ralentissent l’étude. |
| Esthétique et minimalisme | 3 | La direction d’atlas typographique est forte. Le canevas laisse toutefois beaucoup de vide et réduit trop le glyphe. |
| Diagnostic et récupération | 2 | Les états dégradés sont peu expliqués : annotation indisponible, glyphe manquant ou métrique ambiguë. |
| Aide et documentation | 3 | Les sources et les notes de prudence sont présentes, mais trop générales pour auditer chaque exemple. |

**Total : 26/40 — solide visuellement, encore fragile comme outil d’apprentissage.**

## Design Specificity

La salle a une identité nette : papier, règles, rouge d’épreuve, grands contours et métriques de fonte. Elle ne ressemble pas à une interface générique. Sa spécificité pédagogique est plus faible : plusieurs notions différentes passent par les mêmes bandes rectangulaires et les mêmes trois romains. L’interface donne alors une impression de précision supérieure à la précision réelle de ses annotations.

## Impression générale

La base est bonne : on manipule de vrais glyphes, on voit leurs métriques et les sources sont accessibles. Le risque principal tient à la confiance. Un débutant interprète naturellement la zone rouge comme « voici exactement la partie nommée ». Or la panse de `o` colore tout le disque, l’ouverture de `c` peut ne rien montrer parce que son vide est découpé par le contour d’encre, et la queue de `y` peut viser la mauvaise zone. La priorité consiste donc à rendre la preuve visuelle aussi fiable que le texte.

## Ce qui fonctionne

- Les exemples multiples rendent déjà l’exploration plus riche que le caractère unique initial.
- Les contours, chasses et approches viennent des fontes chargées ; le substitut actif est nommé.
- Les états actifs, le zoom, le déplacement et les cibles de glyphes sont compréhensibles.
- Les avertissements sur les fontes sans empattement et les liens vers Monotype, le ministère de la Culture, NBR Type et OpenType instaurent une bonne transparence éditoriale.
- Le dispositif visuel est sobre et cohérent avec une salle d’étude typographique.

## Axes prioritaires

### [P1] 1. Remplacer les surlignages heuristiques par des annotations vérifiées

**Pourquoi.** La panse choisit le plus grand contour externe sans soustraire le contrepoinçon. L’ouverture et plusieurs terminaisons sont dessinées par des bandes génériques découpées dans l’encre. Selon le glyphe, le repère devient faux, trop large ou invisible. C’est le défaut qui menace le plus directement l’apprentissage.

**Correction.** Décrire l’annotation dans les données pour chaque triplet `terme + glyphe + fonte` : chemin, segment, point, accolade ou zone de vide, avec une courte justification et une source. Afficher « annotation à vérifier » ou masquer le repère lorsqu’aucune annotation sûre n’existe. Ajouter une légende près du canevas qui distingue une partie exacte d’une zone indicative.

**Commande suggérée :** `/clarify`, puis `/polish`.

### [P1] 2. Stabiliser le vocabulaire et séparer anatomie visible, lignes de référence et métriques de fichier

**Pourquoi.** « Aste » cite les « jambages du n », tandis que « Jambage » désigne plus bas une descendante. Le contrepoinçon est réduit à un contour de winding opposé, ce qui exclut les contrepoinçons ouverts. La hampe visible est rapprochée de l’ascendante `hhea`, qui est une métrique de mise en page. L’approche est décrite comme un blanc alors qu’elle peut être négative.

**Correction.** Choisir une convention française principale et afficher les variantes d’usage. Diviser le parcours en trois familles : parties du glyphe, espaces et ouvertures, lignes et métriques. Pour chaque terme, préciser « forme visible », « mesure calculée » ou « valeur de table OpenType ». Représenter les approches avec leur signe, l’origine et la chasse.

**Commande suggérée :** `/clarify`.

### [P1] 3. Réparer le parcours de lecture, surtout sur mobile

**Pourquoi.** Les 17 termes forment une liste unique. Sur mobile, la définition arrive après presque un écran de bannière, d’exemples et de canevas. Après la sélection d’un terme bas, la position de défilement est conservée et la nouvelle définition peut se retrouver au-dessus de l’écran. Les boutons de termes mesurés à environ 35 px sont aussi trop petits pour une cible tactile confortable.

**Correction.** Utiliser le champ `kind` pour créer des chapitres, rendre la fiche active collante ou la replacer en vue au changement, et garder la liste comme seule zone défilante sur grand écran. Sur mobile, placer le résumé du terme directement avant le canevas et porter les cibles à 44 px minimum. Un petit index de progression réduirait la sensation d’encyclopédie plate.

**Commande suggérée :** `/onboard`, puis `/distill`.

### [P2] 4. Transformer les exemples en démonstrations comparatives

**Pourquoi.** Les exemples sont plus nombreux, mais ils expliquent peu ce que chacun démontre. Les comparaisons de fonte sont limitées à l’oreille, la boucle et l’empattement, avec trois romains proches. Le texte oppose Helvetica et Frutiger pour l’ouverture sans les montrer. Une suite `Q y j` ne garantit pas non plus que la même définition de « queue » soit illustrée de façon comparable.

**Correction.** Donner à chaque exemple un rôle : **cas canonique**, **variante**, **contre-exemple**. Stocker `caractère`, `fonte`, `cible anatomique`, `raison` et `source`, puis afficher deux ou trois formes côte à côte avec la même échelle. Montrer réellement les comparaisons citées dans le texte et inclure, lorsque cela aide, une linéale ou un `g` à un étage.

**Commande suggérée :** `/shape`.

### [P2] 5. Renforcer accessibilité, tests et coût d’interaction

**Pourquoi.** Les 17 choix exclusifs sont des boutons `aria-pressed` tous tabulables ; le canevas porte `role="application"` sans modèle d’interaction assez riche pour le justifier. Le lecteur d’écran connaît le glyphe, pas la zone rouge. Le texte anglais à 11 px et 50 % d’opacité est discret au point de perdre en lisibilité. Côté code, les tests n’exercent aucun contour réel, et chaque rendu peut recalculer contours et tiges puis persister deux fois le workspace.

**Correction.** Employer un radiogroupe avec navigation aux flèches et roving tabindex, un vrai titre `h2`, une description textuelle de l’annotation et un contraste plus robuste. Ajouter une matrice de captures sur les fontes embarquées pour les 17 termes et leurs états dégradés. Mettre les contours en cache par fonte et code point, calculer les tiges seulement lorsqu’elles servent, regrouper la mise à jour `terme + caractère` et ignorer les écritures identiques.

**Commande suggérée :** `/harden`.

## Persona Red Flags

- **Jordan, débutant :** ne sait pas par quel terme commencer, prend le rouge au pied de la lettre et rencontre tôt `winding`, `bbox`, `OS/2` et `hhea`.
- **Sam, lecteur clavier ou basse vision :** traverse 17 boutons, reçoit peu d’information sur la partie surlignée et peut peiner avec les glosses très petites et atténuées.
- **Alex, typographe expérimenté :** veut comparer rapidement plusieurs dessins, épingler des variantes et connaître la convention terminologique exacte de chaque source.

## Points secondaires

- Les liens de référence pointent vers des pages générales plutôt que vers un passage ou une entrée précise.
- Les contenus `fr`, `termEn` et `def` de `anatomy.ts` doublonnent les traductions réellement lues dans les fichiers i18n et peuvent diverger.
- Le rouge de la bannière de substitution et le rouge de preuve se concurrencent visuellement.
- Le grand cadrage fondé sur l’ascendante et la descendante `hhea` réduit inutilement le glyphe principal sur ordinateur.
- Les comparaisons gagneraient à conserver une échelle optique commune et à expliciter les substitutions de fonte.
