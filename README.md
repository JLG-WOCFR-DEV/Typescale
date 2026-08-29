# Atelier typographie

Cours de Master — édition contemporaine et numérique. Vingt salles, hash routing, faces OFL avec bandeau substitut.

## Lancer

```bash
npm install
```

Le serveur de cours est géré par Portly (`Typescale_like/dev`) : [http://127.0.0.1:1420](http://127.0.0.1:1420).

Les adresses sont des hash : `#/composition/garamond`, `#/approche/franklin`. Pas de rewrite serveur.

## Français / English

En développement, le sélecteur de langue est disponible dans la barre latérale et dans le dialogue mobile. La langue explicite reste partageable dans l’URL sans changer la salle ni la face :

- `?lang=fr#/espace/garamond`
- `?lang=en#/composition/didot`

Le choix utilisateur est mémorisé localement. Les exemples typographiques conservent leur propre langue : changer l’interface ne traduit ni les mots-épreuves ni les chaînes réellement étudiées.

Les documents téléchargés suivent par défaut la langue de l’interface. Le kit de la salle 11 propose aussi `Français`, `English` ou `Français + English` ; les fichiers JSON, SVG, UFO et designspace restent invariants.

La pseudo-locale de développement s’active avec `?pseudo=1`. Elle développe les textes anglais pour repérer les débordements. Un build de QA peut l’inclure avec `VITE_I18N_PSEUDO=true`. En build public, le sélecteur reste protégé par `VITE_I18N_PREVIEW=true` jusqu’à la relecture éditoriale anglaise et aux parcours réels VoiceOver/NVDA ; la matrice visuelle automatisée est déjà validée.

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
