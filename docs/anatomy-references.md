# Exemples de la salle Anatomie

Recherche vérifiée le 4 septembre 2026. Les références ci-dessous établissent le vocabulaire et les règles de mesure. Les associations entre un caractère et une fonte sont des observations éditoriales des fichiers WOFF2 embarqués ; elles ne prétendent pas que cette partie anatomique est propre à cette seule fonte.

## Parcours pédagogique

Le même corpus alimente deux modes :

- **Apprendre** suit les notions dans l’ordre des trois chapitres et ouvre chaque notion sur son exemple canonique EB Garamond.
- **Explorer** laisse choisir librement une notion, un caractère et une fonte de référence.

Les trois chapitres sont :

1. **Formes visibles** : aste, panse, empattement, épaule, terminaison, barre, oreille, boucle et queue.
2. **Espaces et ouvertures** : contrepoinçon, ouverture et approche.
3. **Lignes et métriques** : hampe, jambage inférieur, ligne de base, hauteur d’x et hauteur de capitale.

Chaque notion propose quatre études structurées : un exemple **canonique**, deux **variations** et un **contre-exemple**. Le contre-exemple précise la limite de la définition au lieu d’ajouter un caractère ambigu à une simple liste.

## Corpus vérifié

| Notion              | Canonique · EB Garamond | Variations                                     | Contre-exemple                                                                                       | Sources du vocabulaire  |
| ------------------- | ----------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------- |
| Aste                | `H`                     | `n` · Libre Baskerville ; `l` · Bodoni Moda    | `o` · EB Garamond : courbe sans aste verticale distincte                                             | Monotype                |
| Panse               | `o`                     | `d` · Libre Baskerville ; `B` · Source Serif 4 | `c` · EB Garamond : courbe ouverte                                                                   | NBR, Culture, Monotype  |
| Empattement         | `I`                     | `n` · Bodoni Moda ; `E` · Roboto Slab          | `n` · Inter : linéale sans empattement                                                               | Monotype, NBR           |
| Épaule              | `n`                     | `h` · Libre Baskerville ; `m` · Source Serif 4 | `u` · EB Garamond : raccord courbe inférieur                                                         | NBR, Monotype           |
| Terminaison         | `c`                     | `s` · Libre Baskerville ; `f` · Source Serif 4 | `I` · EB Garamond : la fin du trait porte un empattement                                             | Monotype, Culture       |
| Barre               | `H`                     | `A` · Libre Baskerville ; `e` · Source Serif 4 | `t` · EB Garamond : trait transversal (_cross stroke_)                                               | Monotype                |
| Oreille             | `g`                     | `g` · Libre Baskerville ; `g` · Source Serif 4 | `g` · Jost : dessin à un étage sans oreille                                                          | NBR, Monotype           |
| Boucle              | `g`                     | `g` · Libre Baskerville ; `g` · Source Serif 4 | `g` · Jost : dessin à un étage sans lobe inférieur                                                   | NBR, Monotype           |
| Queue               | `Q`                     | `Q` · Bodoni Moda ; `y` · Libre Baskerville    | `j` · EB Garamond : jambage inférieur plutôt que queue                                               | Monotype, NBR           |
| Contrepoinçon       | `o`                     | `c` · Source Sans 3 ; `e` · Libre Baskerville  | `I` · EB Garamond : aucun blanc intérieur                                                            | Monotype                |
| Ouverture           | `c`                     | `e` · Source Sans 3 ; `s` · Inter              | `o` · EB Garamond : contreforme fermée                                                               | Monotype                |
| Approche            | `A`                     | `H` · Libre Baskerville ; `T` · Bodoni Moda    | `V` · Source Serif 4 : son approche reste propre au glyphe ; la correction de `AV` serait du crénage | OpenType hmtx, Monotype |
| Hampe               | `d`                     | `h` · Libre Baskerville ; `l` · Source Serif 4 | `Á` · EB Garamond : l’accent peut dépasser la hampe sans en devenir une                              | NBR, OpenType hhea      |
| Jambage inférieur   | `p`                     | `y` · Libre Baskerville ; `g` · Source Serif 4 | `Q` · Bodoni Moda : queue de capitale                                                                | NBR, OpenType hhea      |
| Ligne de base       | `n`                     | `H` · Libre Baskerville ; `p` · Source Serif 4 | `o` · EB Garamond : dépassement optique possible                                                     | Monotype                |
| Hauteur d’x         | `x`                     | `n` · Libre Baskerville ; `e` · Source Serif 4 | `o` · EB Garamond : dépassement optique possible                                                     | Culture, OpenType OS/2  |
| Hauteur de capitale | `H`                     | `E` · Libre Baskerville ; `T` · Source Serif 4 | `O` · Bodoni Moda : dépassement optique possible                                                     | OpenType OS/2, Monotype |

## Choix terminologiques

- **Aste, hampe et jambage** : l’aste est un trait principal. La hampe et le jambage inférieur désignent les portions visibles qui dépassent respectivement la hauteur d’x et la ligne de base. Dans les exemples de `n` et `H`, « fût » ou « montant » évite de confondre ces notions.
- **Contrepoinçon** : la définition couvre les contreformes fermées et ouvertes. Une contreforme fermée correspond souvent à un contour intérieur dans le fichier ; une contreforme ouverte, comme celle de `c`, communique avec l’extérieur et n’a pas de contour intérieur séparé.
- **Hampe visible et métrique verticale** : la hampe appartient au dessin d’un bas-de-casse. Les champs `hhea` ou `OS/2` ascender servent à la composition des lignes et peuvent se trouver plus haut, notamment pour accueillir les accents.
- **Approche signée** : le _sidebearing_ est la distance signée entre l’encre et une limite de chasse. Il peut être positif, nul ou négatif. Le crénage ajoute une correction propre à une paire telle que `AV`.
- **Hauteurs d’x et de capitale** : `OS/2.sxHeight` et `OS/2.sCapHeight`, lorsqu’ils existent, définissent les valeurs verticales du fichier. À défaut, la hauteur du contour de `x` ou d’une capitale plate comme `H` sert d’observation de repli. La relation entre le sommet d’une capitale et celui d’une hampe dépend de la fonte.
- **Barre et trait transversal** : la barre de `H`, `A` ou `e` relie ou traverse une forme. Les traverses de `t` et `f` sont distinguées comme _cross strokes_ dans le glossaire Fontsmith.
- **Queue et jambage** : la queue du `Q` est le cas le moins ambigu. Selon les glossaires, le terme peut aussi couvrir le `y` ou le trait diagonal du `R` ; toute descente sous la ligne de base n’est donc pas automatiquement une queue.

Le vocabulaire anatomique n’est pas entièrement normalisé entre auteurs. Les libellés de la salle privilégient les cas qui peuvent être montrés sans ambiguïté, puis signalent les variantes dans les explications.

## Données et affichage

`src/data/anatomy.ts` expose un corpus unique :

```ts
ANATOMY_CURRICULUM = {
    modes: ANATOMY_MODES,
    chapters: ANATOMY_CHAPTERS,
    terms: ANATOMY_TERMS,
};
```

Chaque exemple porte `id`, `role`, `char`, `faceId`, `explanationKey` et `source`. Les champs `glyphs` et `sources` d’une notion sont dérivés des exemples et restent disponibles pour compatibilité avec les accès existants.

Le mode Apprendre dépend d’un registre d’annotations exactes pour le couple `{notion, glyphe, face}` canonique. Une annotation rouge est affichée seulement si sa géométrie a été vérifiée sur ce couple précis. Quand aucune annotation fiable n’existe, la salle n’affiche aucun repère anatomique et le signale explicitement. Les contours et les métriques restent lus dans le fichier de fonte.

## Références consultées

- [Monotype / Fontsmith — The A–Z of typographic terms](https://www.monotype.com/resources/typographic-terms)
- [Ministère de la Culture — Anatomie de la lettre](https://garamond.culture.gouv.fr/fr/anatomie-de-la-lettre)
- [NBR Type — Anatomie de la typographie](https://noirblancrouge.com/fr/anatomie-de-la-typographie/)
- [Microsoft — OpenType OS/2](https://learn.microsoft.com/en-us/typography/opentype/spec/os2)
- [Microsoft — OpenType hhea](https://learn.microsoft.com/en-us/typography/opentype/spec/hhea)
- [Microsoft — OpenType hmtx](https://learn.microsoft.com/en-us/typography/opentype/spec/hmtx)
