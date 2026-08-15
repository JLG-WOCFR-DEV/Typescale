# Atelier typographie

Cours de Master — édition contemporaine et numérique. Vingt salles, hash routing, faces OFL avec bandeau substitut.

## Lancer

```bash
npm install
```

Le serveur de cours est géré par Portly (`Typescale_like/dev`) : [http://127.0.0.1:1420](http://127.0.0.1:1420).

Les adresses sont des hash : `#/composition/garamond`, `#/approche/franklin`. Pas de rewrite serveur.

## Amphi

```bash
npm run build
```

Le dossier `dist/` se copie sur une clé. N’importe quel serveur statique suffit (`npm run preview`, ou Portly `Typescale_like/preview` → [http://127.0.0.1:4173](http://127.0.0.1:4173)). Ne pas ouvrir `index.html` en `file://` : les woff2 et les modules refusent.

Clavier : `←` `→`, `[` `]`, `PageUp` `PageDown` pour changer de salle.

## TD — salles 11 → 13

1. Figma → Plugins → Development → Import `figma-plugin/manifest.json`
2. Fontra Pak : [https://fontra.xyz](https://fontra.xyz) (macOS et Windows)
3. Plugin → Exporter `atelier.json` → salle 12 → paquet Fontra → salle 13 → TTF

La séance texte se télécharge depuis la salle 11.

Le brouillon est conservé localement et séparément pour chaque face. Un fichier JSON invalide n’écrase pas le travail en cours.

## Qualité

```bash
npm run check
```

Cette commande enchaîne lint, tests, vérification TypeScript et build statique. La [roadmap](./ROADMAP.md) donne les critères de sortie, les lots LUNA/SOL et les validations manuelles encore nécessaires.

La livraison canonique est le site statique. Le squelette Tauri historique n’entre pas dans la définition de fini actuelle ; voir [ADR-001](./docs/adr/001-web-statique-canonique.md).

## Faces

Les noms du cours (Garamond, Helvetica, Franklin…) sont pédagogiques. Les fichiers sont des substituts OFL. Le bandeau le dit.
