# Atelier typographie

Cours de Master — édition contemporaine et numérique. Vingt salles, hash routing, faces OFL avec bandeau substitut.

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

Le dossier `dist/` se copie sur une clé. Pour servir le build localement, utiliser `portly start Typescale_like/preview --json` → [http://127.0.0.1:4176](http://127.0.0.1:4176). Vite respecte le port fourni par Portly (`PORT`) ; sa valeur de preview par défaut hors Portly est 4173. Ne pas ouvrir `index.html` en `file://` : les woff2 et les modules refusent.

Clavier : `←` `→` pour changer de salle hors des contrôles interactifs. `PageUp` et `PageDown` conservent leur fonction native de défilement.

## TD — salles 11 → 13

1. Figma → Plugins → Development → Import `figma-plugin/manifest.json`
2. Fontra Pak : [https://fontra.xyz](https://fontra.xyz) (macOS et Windows)
3. Plugin → Exporter `atelier.json` → salle 12 → paquet Fontra → salle 13 → TTF

La séance texte se télécharge depuis la salle 11.

Chaque face peut contenir plusieurs projets locaux. La salle Fonte permet de créer, sélectionner, dupliquer et supprimer un projet, puis de créer jusqu’à vingt jalons restaurables. Une restauration conserve automatiquement l’état qu’elle remplace. Les anciens brouillons `atelier-td-font-v3` sont migrés sans supprimer leur copie d’origine.

Les réglages utiles des vingt salles appartiennent au projet actif : texte libre de Spécimen, classification et score, approche, tracking, crénage, interlignage, appariement, échelle, composition, dessin, raster, fonte variable et autres sélections pédagogiques. La salle Fonte affiche l’état réel de la sauvegarde (`sauvegardé`, `mémoire seulement` ou `brouillon corrompu ignoré`) et demande confirmation avant de vider ou supprimer.

Le nom de famille est conservé et propagé aux TTF, dossiers UFO, designspace, scripts et commandes `fontmake`. Le bouton « Exporter le projet JSON » produit une sauvegarde portable `NomDuProjet-atelier.json` au format `atelier-project-v1`, réimportable avec les masters Regular/Bold, les réglages et les jalons. Les anciens échanges `atelier-td-v1` restent importables. Un fichier JSON invalide n’écrase jamais le travail en cours.

Le TTF/OTF chargé dans Épreuve est stocké par projet dans IndexedDB. Si ce stockage est indisponible, l’interface annonce explicitement que le fichier reste seulement en mémoire pour la session.

## Qualité

```bash
npm run format       # applique oxfmt
npm run format:check # vérifie le formatage sans écrire
npm run lint         # oxlint puis les règles ESLint complémentaires
npm run lint:fix     # applique les corrections sûres des deux linters
npm run check
```

`npm run check` enchaîne le contrôle oxfmt, oxlint, les règles ESLint complémentaires, les tests, la vérification TypeScript, le build statique et son budget de poids. L’extension VS Code officielle `oxc.oxc-vscode` est recommandée et utilise les binaires locaux du projet.

Le typecheck utilise le compilateur natif TypeScript 7 (`@typescript/native`). Le paquet nommé `typescript` pointe provisoirement vers TypeScript 6 pour fournir l’API attendue par `typescript-eslint` ; conserver cette installation parallèle jusqu’à ce que l’écosystème ESLint prenne en charge l’API du compilateur 7.

`src/rooms/registry.ts` est la source de vérité pour l’ordre, les métadonnées et le chargement différé des vingt salles. Une nouvelle salle doit être ajoutée à ce registre ; le routeur, la navigation et le smoke test la découvrent automatiquement.

Le build n’embarque que les sous-ensembles latins nécessaires au cours FR/EN. `npm run check:bundle` bloque le retour accidentel des alphabets inutiles ou un dépassement du budget statique.

La [roadmap](./ROADMAP.md) donne les critères de sortie, les lots LUNA/SOL et les validations manuelles encore nécessaires.

Le [bilan Portly et projets du 3 septembre](./.audit/app-review-2026-08-29/PORTLY-PROJECTS-QA.md) détaille la reprise du serveur, les correctifs de persistance et la validation navigateur des projets en FR/EN.

La livraison canonique est le site statique. Le squelette Tauri historique n’entre pas dans la définition de fini actuelle ; voir [ADR-001](./docs/adr/001-web-statique-canonique.md).

## Faces

Les noms du cours (Garamond, Helvetica, Franklin…) sont pédagogiques. Les fichiers sont des substituts OFL. Le bandeau le dit.
