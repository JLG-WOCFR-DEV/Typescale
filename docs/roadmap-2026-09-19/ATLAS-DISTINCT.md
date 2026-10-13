# Atlas historique — Bodoni, Univers et contrat de spécimen

## Décision

L’identité d’un dossier historique n’est plus l’identifiant d’une face du cours. Chaque dossier déclare un `specimen` :

| `kind`         | Fichier affiché                                           | Import local d’une autre face  |
| -------------- | --------------------------------------------------------- | ------------------------------ |
| `course-face`  | Fichier actuel de cette face du cours (embarqué ou local) | Oui, pour cette face seulement |
| `bundled-file` | Fichier embarqué nommé par `fileId`, hors slots du cours  | Non                            |
| `unavailable`  | Aucun contour                                             | Non                            |

Les treize références du cours restent en `course-face`. Leur contenu n’a pas été réécrit.

Le repli d’un identifiant inconnu reste Garamond. La clé de projet `historyAtlas.family` est inchangée.

## Bodoni

- Dossier distinct, pas un alias de Didot.
- Spécimen : `fileId: atlas-bodoni`, mêmes octets Bodoni Moda déjà distribués pour le substitut Didot, mais **sans** passer par le slot `didot`. Un import local de Didot ne remplace pas ce contour.
- Bodoni Moda est le projet d’Owen Earl, pas le Manuale de 1818.
- Dates retenues : installation à Parme 1768 ; premier Manuale 1788 ; publication posthume 1818 par Margherita Dall’Aglio. La date contradictoire « 1768 » pour le départ vers Rome, dans la traduction anglaise du musée, n’est pas utilisée comme fait.

## Univers

- Dossier distinct, pas un alias de Frutiger ni de Gill.
- Spécimen : `unavailable`. Aucun binaire commercial n’est ajouté. Source Sans 3, Inter ou un import Frutiger/Gill ne sont pas affichés à sa place.
- 1957 : publication Deberny & Peignot. 21 graisses prévues et numérotation à deux chiffres d’après Ulrich. 1997 : Univers Next selon la notice Linotype (59 + 4 machine à écrire), projet distinct. Le paquet commercial actuel de 27 styles n’est pas le compte de 1957.

## Limites

- Revue pédagogique experte encore ouverte.
- Aucun nouveau binaire dans le bundle.
- Le fichier Bodoni Moda ne prouve pas le poinçon historique.
- Univers reste lisible sans contour ; un import dédié à ce dossier n’est pas encore prévu.
