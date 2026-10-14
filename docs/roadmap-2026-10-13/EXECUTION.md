# Journal d’exécution — roadmap technique H0–H14

Contrat : [ROADMAP-TECHNIQUE.md](./ROADMAP-TECHNIQUE.md). Une entrée par lot, au format de la section 6.

## 2026-10-13 — H0a Sauvegarder le working tree (Claude)

- Branche / PR : `main`, commits locaux, pas de push (H0b après H1).
- Fichiers modifiés : `.gitignore` (captures `.impeccable/review/**/*.png|jpg` ignorées).
- Ce qui est fait :
    - `f2713b0` docs : journaux, roadmaps, handoffs et audits (71 fichiers) ;
    - `62a0d2b` feat : salles 22–25, guide de création, atlas, dossier de production (276 fichiers) ;
    - `30d68e9` chore : preuves de production de référence (39 fichiers) ;
    - tag local `snapshot-2026-10-13` sur `30d68e9` ;
    - `git status` vide après commit.
- Contrôles :
    - les fontes indexées se limitent à `docs/production-reference/build/Atelier-Construction-Proof-*` et `qa/browser-compile-output.otf` ;
    - aucune de leurs empreintes SHA-256 ne correspond aux 71 fichiers de `local-fonts/` (30 entrées du manifeste comprises) ;
    - seule fonte encodée en base64 dans les fichiers indexés : IBM Plex Sans (OFL, licence jointe) dans `docs/research/anatomy-variations-2026-10-11.html` ;
    - aucun secret détecté.
- Vérification navigateur : sans objet.
- Écarts au contrat : `src-tauri/target*` était déjà ignoré, aucune règle ajoutée.
- Limites restantes / lot suivant :
    - les commits contiennent encore les 5 fichiers mal formatés et le test cassé de `VariableFontRoom`, donc la CI distante serait rouge ;
    - suivant : **H1** (Grok), puis **H0b** : `git push origin main --follow-tags`.

## 2026-10-14 — H0b Push (utilisateur, Claude pour le tag)

- `main` poussé par l’utilisateur jusqu’à `8151939`, avant H1, par choix de sécurité.
- Le tag `snapshot-2026-10-13` est léger : `--follow-tags` ne l’a pas poussé, il a été poussé explicitement (`origin` → `30d68e9`).
- **CI GitHub inactive en pratique :**
    - aucun run n’a été déclenché par ce push ;
    - le dernier run « Quality » (29 août 2026) n’a pas démarré : « recent account payments have failed or your spending limit needs to be increased » ;
    - depuis, les seuls contrôles réels sont les jobs Portly locaux ;
    - à régler par l’utilisateur dans GitHub → Billing & plans. En attendant, H1 se valide par `npm run check` via Portly.

## 2026-10-14 — Contrôle local à la place de la CI GitHub (Claude)

- Décision de l’utilisateur : pas de GitHub Actions, contrôle en local.
- `.github/workflows/quality.yml` supprimé.
- Hook versionné `.githooks/pre-push` :
    - lance `npm run check` comme job Portly (`portly temp`, puis `wait`) ;
    - affiche les 60 dernières lignes en cas d’échec ;
    - se replie sur `npm run check` direct si Portly est absent.
- Script `prepare` dans `package.json` : `git config core.hooksPath .githooks` (activé à chaque `npm install`) ; déjà configuré sur ce dépôt.
- Essai : job `tmp_3e91b809`, code 1 sur `oxfmt --check` (les 5 fichiers connus), push refusé comme attendu. Tout push reste bloqué jusqu’à **H1**.
- Roadmap mise à jour : H1 devient « Remettre le contrôle local au vert », section 3 décrit le hook.

## 2026-10-14 — H1 Remettre le contrôle local au vert (Claude)

- Branche : `h1-controle-local`, fusionnée en avance rapide dans `main` (pas de PR, sur demande de l’utilisateur).
- Fichiers modifiés :
    - `src/rooms/VariableFontRoom.test.tsx` : titre lu depuis `roomsFr.variableRoom.title` ;
    - `.oxfmtrc.json` : `docs/research/**` ignoré ;
    - `ROADMAP-I18N-FR-EN.md` et `src/lib/project-reference-fonts.test.ts` : formatés ;
    - `vite.config.ts` : `optimizeDeps.include: ['fontkit', 'opentype.js', 'ogl']`.
- Contrôles Portly : `tmp_10e0f739` exit 0. Format OK, lint OK, **483 tests / 108 fichiers**, TypeScript, build, budget 3,59 Mo (68 fontes, 1,44 Mo).
- Vérification navigateur : `localhost:1420`, Spécimen puis Fichier, Fonte, Livre, Variable, Raster et Épreuve en Garamond. Un marqueur posé sur `window` survit à toute la séquence (aucun rechargement complet). Après le redémarrage dû au changement de config, les journaux du serveur de dev ne montrent plus « optimized dependencies changed. reloading ».
- Écarts au contrat : aucun.
- Limites / remarques :
    - Vite signale que `vite.config.ts` importe `./scripts/local-fonts-plugin` sans extension, ce qui sera incompatible avec `configLoader: 'native'` dans une future version majeure. À traiter dans H3, qui touche ce plugin.
    - Suivant : vague 1 (H2 Codex ; H3, H4, H8 Grok).

## 2026-10-14 — H4 Hygiène du dépôt (Claude)

- Branche : `h4-hygiene`, fusionnée en avance rapide dans `main`.
- Ce qui est fait :
    - `src-tauri/target(1)` supprimé et `cargo clean` (14 761 fichiers, 8,6 Gio) : `src-tauri` passe d’environ 14,6 Go à 880 Ko ;
    - douze fichiers jetables supprimés de la racine (`patch*.js|cjs`, `fix_spacing.cjs`, `rename.cjs`, `tsc*.txt|log`, `view_dump.txt`) et retirés de `.gitignore` ;
    - les quatre handoffs Grok déplacés dans `docs/handoffs/` :
        - liens relatifs internes réécrits en `../../` ;
        - liens entrants corrigés dans `ROADMAP.md`, `ROADMAP-ASTRA-SOL.md`, `docs/roadmap-2026-09-19/{EXECUTION,SOURCES}.md`, `.audit/…/EXECUTION-PLAN.md` et la roadmap technique ;
        - chemins des consignes du prompt Grok mis à jour ;
        - addendum « travail commité, contrôle local » en tête de `HANDOFF-GROK.md` et du prompt ;
    - `HANDOFF-GROK-STATE.json` déplacé sans modification : c’est un instantané historique.
- Contrôles :
    - Portly `tmp_a73b1eec` exit 0 (`npm run check`) ;
    - script de vérification de tous les liens Markdown relatifs des fichiers suivis : aucun lien cassé (deux faux positifs, des autoliens `<https://…(…)>` dans `ROADMAP-I18N-FR-EN.md`).
- Écarts : aucun. `_archive/` et `output/` sont laissés en place, comme prévu.

## 2026-10-14 — H2 Démarrage robuste (Claude)

- Branche : `h2-demarrage`, fusionnée en avance rapide dans `main`.
- Fichiers :
    - `src/bootstrap.ts` (nouveau) : `bootstrap(deps)` testable, plus `renderStartupFailure`, un message statique bilingue en DOM pur avec bouton « Recharger · Reload » ;
    - `src/lib/safe-storage.ts` (nouveau) : `safeLocalStorage()` ;
    - `src/main.tsx` : délègue à `bootstrap` ;
    - `src/components/ShellErrorBoundary.tsx` (nouveau) : englobe `<App />` ;
    - `src/i18n/config.ts` : l’échec du pack de langue laisse l’app en français au lieu de rejeter le démarrage ;
    - `src/i18n/use-locale.ts` : le changement de langue gère l’échec (annonce `language.failed`, préférence non écrite) et utilise le stockage sûr ;
    - `common` FR/EN : `app.shellErrorTitle`, `app.shellErrorMessage`, `language.failed`.
- Écart au contrat : le point 3 (« réessayer en `fr` ») est assuré dans `initI18n` lui-même, ce qui est plus sûr puisque sa promesse est mémorisée. Un appel ultérieur ne pourrait pas relancer l’initialisation.
- Contrôles : Portly `tmp_5356bf31` exit 0. **491 tests / 110 fichiers** (8 nouveaux), lint, TypeScript, build, budget 3,59 Mo. Chunk d’entrée : 555 113 octets (+3 Ko).
- Vérification navigateur : `?lang=en` puis `?lang=fr` sur `localhost:1420` ; langue, navigation et `<html lang>` corrects, aucune erreur console.
- Limite : le blocage réel du chunk EN dans le navigateur n’a pas été simulé (le navigateur intégré ne bloque pas de requête). Le cas est couvert par le test `initI18n › stays in French when the English pack cannot load`.

## 2026-10-14 — H8 Dialogue de confirmation (Claude)

- Branche : `h8-confirmation`, fusionnée en avance rapide dans `main`.
- Fichiers :
    - `src/components/ConfirmDialog.tsx` (nouveau) : hook `useConfirmDialog()` → `{ confirm, dialog }`, `<dialog>` modal, `containDialogTab`, Échap = annuler, focus initial sur Annuler pour les actions destructrices, focus rendu au déclencheur, cibles de 44 px ;
    - quatre appels remplacés : `FonteProjectManager` (supprimer, restaurer), `FonteRoom` (vider) et `LearningContractPanel` (réinitialiser) ; le bouton de confirmation reprend le libellé de l’action ;
    - `common.confirm.cancel` FR/EN ;
    - tests adaptés : `AtelierShell`, `ProjectHistory`, `I18nPilot` ; nouveau `ConfirmDialog.test.tsx` rendu sous `StrictMode`.
- Écart au contrat : pas de `ConfirmProvider` dans `App.tsx`. Le hook est local au composant qui demande, ce qui garde les salles autonomes : elles sont rendues sans `App` dans les tests et via les loaders.
- Défaut trouvé et corrigé pendant la recette : en développement, `StrictMode` rejoue l’effet d’ouverture alors que le dialogue est déjà modal. La première version mémorisait alors son propre bouton « Annuler » comme cible de retour, et le focus tombait sur `body` à la fermeture. Le déclencheur est désormais capturé à l’appel de `confirm()` et refocalisé une fois le dialogue retiré du DOM. Le test sous `StrictMode` couvre le cas.
- Contrôles : Portly `tmp_82986f10` exit 0, **495 tests / 111 fichiers**.
- **Budget : 3 596 635 octets, marge de 3 365 octets.** H3 doit dédoublonner les licences et, au besoin, exclure `licenses/` du total (voir le contrat H3).
- Vérification navigateur : `localhost:1420`, contrat d’apprentissage → « Réinitialiser la progression ». Dialogue modal, focus initial sur Annuler, Tab confiné, Échap et Annuler ferment sans effet (progression inchangée, 0/26), focus rendu au bouton.

## 2026-10-14 — H3 Licences et fontes locales maîtrisées (Claude)

- Branche : `h3-licences`, fusionnée en avance rapide dans `main`.
- Fichiers :
    - `scripts/licenses-plugin.ts` (nouveau) : `collectLicenses()` lit le `LICENSE` de chaque paquet `@fontsource*` de `dependencies` et reconnaît OFL 1.1 ou Apache 2.0 (build en échec sinon). Il émet `licenses/OFL-1.1.txt` (texte commun aux 14 paquets OFL, vérifié identique ; un texte divergent aurait son propre fichier), `licenses/Apache-2.0.txt` (Roboto Slab), `licenses/carbon-icons.txt` et `licenses/NOTICE.txt` (paquet, version, licence et copyright par famille). Les fichiers sont servis aussi en dev sous `/licenses/`.
    - Garde de build : toute fonte du bundle dont la famille ne correspond à aucun paquet déclaré fait échouer le build.
    - `vite.config.ts` : plugin branché ; imports `./scripts/*.ts` avec extension, ce qui fait disparaître l’avertissement `configLoader: 'native'` relevé en H1.
    - `scripts/check-bundle-budget.mjs` :
        - `licenses/` exclu du total, avec commentaire, sans relever la limite ;
        - présence de `NOTICE.txt` et `OFL-1.1.txt` exigée ;
        - **garde anti-fuite** : SHA-256 de chaque fonte de `dist/` comparé aux 71 fichiers de `local-fonts/` et aux 30 entrées du manifeste ;
        - marge affichée.
    - `src/lib/project-reference-fonts.ts` : `courseFontsOnly()`. `?polices=cours` ignore les fontes locales pour la session de l’onglet ; `?polices=locales` les rétablit.
    - Ressources : lien « Licences des polices » → `./licenses/NOTICE.txt` (nouvel onglet annoncé aux lecteurs d’écran), clés FR/EN `navigation.fontLicenses` et `navigation.opensInNewTab`.
    - Documentation : `README.md` et `local-fonts/README.md`. Ce dernier est local et ignoré par Git.
- Constats en cours de lot :
    - Roboto Slab est sous **Apache 2.0**, pas OFL ;
    - Source Sans 3 et Source Serif 4 n’ont pour copyright que « Google Inc. » dans leur `LICENSE` ;
    - pour Apache, le titulaire est lu dans l’annexe (« Copyright 2018 The Roboto Slab Project Authors ») et non dans le champ `author` du paquet (« Google Inc. »), qui était inexact.
- Contrôles :
    - Portly `tmp_73771ff3` exit 0, **500 tests / 112 fichiers** ;
    - essai du garde-fou : une fonte de `local-fonts/` copiée dans `dist/assets` fait échouer `check:bundle` avec son nom, et le contrôle repasse une fois le fichier retiré.
- Budget : 3 597 084 octets hors licences, **marge 2 916 octets**. H5 ne réduira pas le total ; H12 (PWA) dépassera, ce qui était prévu.
- Vérification navigateur :
    - `?polices=cours#/anatomie/garamond` : EB Garamond et bandeau « Substitut » ;
    - le mode persiste sur `#/variable/garamond` sans le paramètre ;
    - `/licenses/NOTICE.txt` est servi en `text/plain` ;
    - le lien Ressources est visible et fait 44 px de haut ;
    - l’onglet a été remis en `?polices=locales`.
