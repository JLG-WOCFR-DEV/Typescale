<!-- readme-explicatif-fr -->

# Typescale · Lire et construire une échelle typographique

Étudier les caractères, le rythme et la composition dans des salles pédagogiques, avec des outils pour comparer et préparer des spécimens.

_Version documentée sur la branche `main`, révision `838b38d3`._

![Spécimen de l’atelier typographique](docs/readme/01-apercu.webp)

_Spécimen de l’atelier typographique_ [Source](https://github.com/JLG-WOCFR-DEV/Typescale/blob/838b38d341b3c95c3c6526c356230e0a7b3ce0c6/docs/roadmap-2026-09-19/01-specimen.png)

![Écran de comparaison de paires typographiques](docs/readme/02-apercu.webp)

_Écran de comparaison de paires typographiques_ [Source](https://github.com/JLG-WOCFR-DEV/Typescale/blob/838b38d341b3c95c3c6526c356230e0a7b3ce0c6/docs/roadmap-2026-09-19/03-pairing.png)

## L’idée centrale

Une échelle relie les tailles par une progression. Le shaping transforme ensuite une suite de caractères en glyphes positionnés selon la fonte, le script et les règles de composition.

## Suivre le code

- [`src/lib/text-pipeline.ts`](https://github.com/JLG-WOCFR-DEV/Typescale/blob/838b38d341b3c95c3c6526c356230e0a7b3ce0c6/src/lib/text-pipeline.ts)
- [`src/lib/specimen-comparison-render.ts`](https://github.com/JLG-WOCFR-DEV/Typescale/blob/838b38d341b3c95c3c6526c356230e0a7b3ce0c6/src/lib/specimen-comparison-render.ts)
- [`src/lib/bezier-edit.ts`](https://github.com/JLG-WOCFR-DEV/Typescale/blob/838b38d341b3c95c3c6526c356230e0a7b3ce0c6/src/lib/bezier-edit.ts)
- [`src/lib/variable-exports.ts`](https://github.com/JLG-WOCFR-DEV/Typescale/blob/838b38d341b3c95c3c6526c356230e0a7b3ce0c6/src/lib/variable-exports.ts)

## Stack technique

TypeScript, React, Vite, Tauri, Fontkit, i18next et outils d’export de fontes et spécimens.

## Essayer

Ouvrir un spécimen, changer la progression ou le couple de fontes, puis consulter une trace de shaping pour relier texte, glyphes et placement.

Installer les dépendances verrouillées et lancer le serveur de développement.

```sh
npm ci
npm run dev
```

## Pour aller plus loin

- [Guide d’origine](README-GUIDE.md)
- [Tutoriel Nodevember de yapitw, modèle éditorial](https://github.com/yapitw/nodevember/blob/main/2026/day02-furniture-v3-corner/tutorial/README.md)
