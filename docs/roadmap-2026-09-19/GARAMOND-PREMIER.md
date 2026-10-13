# Garamond Premier Pro — réception et intégration à prévoir

Inspection du 19 septembre 2026 : **30 WOFF2 lisibles**, total **5 038 572 octets**, dans `/Users/legoussejerome/Downloads/`. Version interne commune : `Version 2.000;PS 2.000;hotconv 1.0.50;makeotf.lib2.0.16970`. [Inventaire avec noms, poids, tables et SHA-256](GARAMOND-PREMIER-INVENTORY.json).

Garamond Premier Pro est distinct d’Adobe Garamond Pro fourni auparavant en ZIP. Conserver cette distinction dans les noms affichés, les sources historiques et les preuves de rendu.

## Mapping des quatre slots actuels

| Slot         | Fichier                       | Poids |
| ------------ | ----------------------------- | ----- |
| `regular`    | `GaramondPremrPro.woff2`      | 400   |
| `italic`     | `GaramondPremrPro-It.woff2`   | 400   |
| `bold`       | `GaramondPremrPro-Bd.woff2`   | 700   |
| `boldItalic` | `GaramondPremrPro-BdIt.woff2` | 700   |

Ces quatre fichiers suffisent pour les coupes principales du spécimen Garamond. Après import, afficher Garamond Premier Pro comme famille rendue ; ne pas conserver les caractéristiques ou GID du substitut EB Garamond comme preuves du nouveau fichier.

## Tailles optiques disponibles

La fonction GPOS `size` déclare quatre groupes statiques ; aucun axe `fvar` n’est présent. Ce corpus ne constitue pas une démonstration d’axe variable `opsz`.

| Groupe  | Suffixe | Taille de dessin déclarée | Coupes fournies                                                                                 |
| ------- | ------- | ------------------------- | ----------------------------------------------------------------------------------------------- |
| Caption | `Capt`  | 8 pt                      | Regular, Italic, Medium, Medium Italic, Semibold Italic, Bold, Bold Italic                      |
| Texte   | aucun   | 11 pt                     | Regular, Italic, Medium, Medium Italic, Bold, Bold Italic                                       |
| Subhead | `Subh`  | 18 pt                     | Regular, Italic, Medium, Medium Italic, Semibold, Semibold Italic, Bold, Bold Italic            |
| Display | `Disp`  | 36 pt                     | Light, Light Italic, Regular, Italic, Medium, Medium Italic, Semibold Italic, Bold, Bold Italic |

La sélection Semibold est partielle, sans bloquer l’utilisation des autres coupes. Ne pas annoncer une famille exhaustive. Certains noms hérités incorporent le poids dans la famille et indiquent « Regular » en style : consulter aussi le poids OS/2.

Tous les fichiers couvrent nominalement l’échantillon français `ÀÂÄÉÈÊËÎÏÔÖÙÛÜŸÇàâäéèêëîïôöùûüÿçœŒæÆ«»€`. Cette vérification ne prouve pas toutes les langues ni tous les comportements de shaping.

## Prochaine tranche pour Grok

1. Exercer l’import local des quatre fichiers Texte dans les slots existants. Vérifier famille rendue, poids, italique, contours, persistance après rechargement et restauration du substitut après retrait.
2. Pour le comparateur optique, prévoir des références locales distinctes par groupe : les quatre slots existants décrivent les styles, pas les tailles optiques. Ne pas remplacer silencieusement Texte par Caption ou Display.
3. Comparer à corps égal `a`, `e`, `n`, `o`, `g` et un paragraphe, puis montrer les coupes à leurs tailles d’usage. Observer les contours et espacements réels ; distinguer dessin optique et simple agrandissement. Les points déclarés ne constituent pas des seuils CSS obligatoires.
4. Garder les exemples lisibles et la provenance visible en FR/EN. Tester import WOFF2, parsing, sélection explicite, rechargement, retrait et absence de requêtes manquantes. Ajouter des tests d’association si une interface optique est implémentée.

**État : inventaire uniquement.** Aucun binaire copié dans le dépôt ou importé dans le navigateur, aucun code applicatif modifié pour cette réception. L’intégration locale et le comparateur restent à réaliser. Ne pas ajouter automatiquement ces 5 Mo au bundle dont le budget est presque atteint.

Preuve : job Portly `tmp_35c87a11`, exit 0, terminé à 16:00:04 UTC. FontTools a lu uniquement les trente fichiers désignés. Le script temporaire `/private/tmp/inspect-garamond-premier.py` n’est pas une dépendance durable du projet.
