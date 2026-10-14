# Roadmap technique — consolider Atelier typographie

Établie le 13 octobre 2026 à partir du bilan du même jour : contrôles Portly (format, lint, typecheck, 483 tests, build, budget), parcours des 26 salles dans le navigateur intégré (desktop et 375 px), lecture du code de démarrage, du stockage, de l’i18n et du shell.

Cette roadmap est **technique**. Elle ne remplace pas la roadmap produit [ROADMAP-ASTRA-SOL.md](../../ROADMAP-ASTRA-SOL.md) (T00–T12) ni les tickets Grok G00–G11 de [HANDOFF-GROK.md](../handoffs/HANDOFF-GROK.md). Ses lots portent le préfixe **H** pour ne pas se confondre avec R, L, G et T. Le journal de réalisation de ces lots est [EXECUTION.md](./EXECUTION.md) (à créer au premier lot livré).

## 0. Décisions de l’utilisateur (13 octobre 2026)

- **Acceptées :** toutes les recommandations du bilan.
- **Refusée :** retirer les polices commerciales. `local-fonts/` (Adobe Garamond Pro, Helvetica, Futura Std, Frutiger, Gill Sans Std, etc.) reste en place et reste chargé par le serveur de développement.

Conséquences, à traiter comme des invariants :

1. Aucun fichier de `local-fonts/` (ni copie, ni dérivé, ni sous-ensemble) n’entre dans `dist/`, dans un commit, dans une fixture de test ou dans un paquet distribué.
2. Les captures faites en dev peuvent montrer ces fontes : elles restent locales (non commitées).
3. La QA doit pouvoir voir l’app **comme un étudiant la voit** (sans les fontes locales) sans supprimer le dossier : c’est l’objet de H3.

## 1. Qui fait quoi

| Agent           | À lui confier                                                                                                                                                   | Ne pas lui confier seul                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Codex**       | Architecture et code à risque : démarrage, découpage i18n, migration de stockage, refactor du shell, E2E, PWA                                                   | Choix de formulation pédagogique ; décisions de licence                                                     |
| **Grok**        | Lots bornés et mécaniques : contrôle local vert, licences au build, hygiène du dépôt, dialogue de confirmation, tests, harmonisation de libellés, documentation | Migration de données utilisateur, modification du modèle de projet, moteur typographique, faits non sourcés |
| **Relecteur**   | L’autre agent (Codex relit Grok, Grok relit Codex) ou Claude ; l’utilisateur pour tout texte pédagogique visible                                                | —                                                                                                           |
| **Utilisateur** | H0 (validation du découpage des commits), choix de formulation H11, pilote H14                                                                                  | —                                                                                                           |

Tailles : **S** = une tranche, **M** = 2–3 tranches, **L** = 4 ou plus. Ce ne sont pas des durées.

## 2. Ordre d’exécution et parallélisme

| Vague | Lot                                  | Agent | Taille | Dépend de | Fichiers « propriétaires » (un seul agent à la fois)                              |
| ----- | ------------------------------------ | ----- | ------ | --------- | --------------------------------------------------------------------------------- |
| 0     | **H0** Sauvegarder le working tree   | Codex | S      | —         | Git uniquement                                                                    |
| 0     | **H1** Contrôle local vert           | Grok  | S      | H0a       | `.oxfmtrc.json`, `vite.config.ts`, `VariableFontRoom.test.tsx`                    |
| 1     | **H2** Démarrage robuste             | Codex | S      | H1        | `src/main.tsx`, `src/bootstrap.ts` (nouveau), `src/App.tsx`                       |
| 1     | **H3** Licences et fontes locales    | Grok  | M      | H1        | `scripts/`, `vite.config.ts`, `licenses/`, `project-reference-fonts.ts`           |
| 1     | **H4** Hygiène du dépôt              | Grok  | S      | H0        | racine, `src-tauri/target*`, `.gitignore`, liens des docs                         |
| 1     | **H8** Dialogue de confirmation      | Grok  | S      | H1        | `ConfirmDialog.tsx` (nouveau), 3 fichiers appelants, `common` FR/EN               |
| 2     | **H5** Découper le chunk d’entrée    | Codex | M      | H2        | **tout `src/i18n/`**, `src/rooms/registry.ts`, `src/App.tsx`, `src/test/setup.ts` |
| 2     | **H6** Registre source unique        | Grok  | S      | H5        | `registry.ts`, `place.ts`                                                         |
| 2     | **H10a** Tests découplés du texte    | Grok  | M      | H5        | `*.test.tsx`, `src/test/`                                                         |
| 3     | **H7** Stockage IndexedDB            | Codex | L      | H2, H8    | `project-workspace.ts`, `workspace-idb.ts` (nouveau), `WorkspaceNotice.tsx`       |
| 3     | **H9** Découpage du shell            | Codex | M      | H5, H8    | `AtelierShell.tsx`, `src/components/shell/` (nouveau)                             |
| 3     | **H11** Cohérence UX                 | Grok  | M      | H5        | `SubstituteBanner.tsx`, clés `rooms`/`common` concernées                          |
| 4     | **H10b** Parcours E2E Playwright     | Codex | M      | H7        | `e2e/` (nouveau), `playwright.config.ts`                                          |
| 4     | **H12** Hors ligne (PWA)             | Codex | M      | H3, H5    | `vite.config.ts`, `src/pwa/` (nouveau), budget                                    |
| 4     | **H13** Documentation                | Grok  | S      | H4        | `README.md`, `ROADMAP.md`, `docs/`                                                |
| 4     | **H14** Chronométrage local (pilote) | Grok  | S      | H7        | `learning-progress.ts`, exports de progression                                    |

Règles de coordination :

- **Un seul intégrateur à la fois** pour `src/i18n/`, `src/rooms/registry.ts` et `src/lib/project-workspace.ts`. Pendant H5, aucun autre lot (H ou G) n’ajoute de clés i18n ; pendant H7, personne ne touche au modèle de projet.
- Les tickets G00–G11 en cours restent prioritaires sur leur contenu ; s’ils touchent les mêmes fichiers qu’un lot H de la vague courante, finir le G d’abord.
- Chaque lot laisse `npm run check` vert. Un lot qui ne peut pas y arriver s’arrête et documente pourquoi.
- Aucun relèvement silencieux du budget (`scripts/check-bundle-budget.mjs`) : tout changement de limite est justifié dans le message de commit et dans le journal.

## 3. Règles communes d’exécution

- Lire `AGENTS.md` avant toute action. **Tous** les serveurs, builds, tests et générations passent par Portly. Ne jamais lancer `npm run dev`, `vite`, `&` ou `nohup`.
- Contrôle borné :

    ```bash
    portly temp 'npm run check' --name 'h-check' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json
    ```

    puis `portly wait <id> --json` et `portly logs <id> --tail 200 --json`.

- **Codex sur ce Mac :** chaque appel Portly (y compris `status`, `logs`, `temp`, `wait`) demande dès le premier appel `sandbox_permissions: "require_escalated"` et `prefix_rule: ["portly"]`. Une erreur `kLSNoExecutableErr` signifie qu’il manque cette permission, pas que Portly est cassé.
- Serveur de dev existant : `Typescale_like/dev` sur `http://localhost:1420`. Preview du build : `portly start Typescale_like/preview --json` → `http://localhost:4176` (l’arrêter ensuite).
- Vitest : deux workers par défaut pour les suites ciblées (`npx vitest run <fichiers> --maxWorkers=2`).
- Interface bilingue : toute clé ajoutée existe en FR **et** EN (`src/i18n/resources/{fr,en}/`). Les mots-épreuves ne se traduisent pas.
- Préserver les modifications existantes de `SpecimenRoom`, `FitHeadline` et `fit-headline*` (cf. HANDOFF-GROK §2).
- **Pas de CI GitHub** (décision du 14 octobre) : le contrôle est local. Le hook versionné `.githooks/pre-push` lance `npm run check` comme job Portly et bloque le push en cas d’échec. Il est activé par `npm install` (script `prepare` → `core.hooksPath`) ; sinon `git config core.hooksPath .githooks`. Ne pas le contourner (`--no-verify`) sauf urgence notée dans le journal. Dans Codex, le push demande donc la permission Portly.
- Après H0, travailler sur une branche par lot (`h1-controle-local`, `h5-i18n-split`…) et ouvrir une PR vers `main` ; pas de push direct sur `main` hormis H0.

## 4. Lots

### H0 — Sauvegarder le working tree (Codex, S, bloquant)

**Constat.** Dernier commit : 16 septembre 2026 (`02bf4b1`). 108 fichiers suivis modifiés, 446 fichiers non suivis, +3 993 / −1 755 lignes. Les salles Maquette, Livre, Édition, Impression, le guide de création, l’atlas et le dossier de production n’existent que sur ce disque.

**Étapes.**

1. **H0a — commit local, sans push.**
    1. Ajouter à `.gitignore` : `.impeccable/review/**/*.png`, `.impeccable/review/**/*.jpg` (19 Mo de captures, même politique que `.audit/**/*.png`) et `src-tauri/target*/`.
    2. Vérifier qu’aucune fonte commerciale n’est indexée :

        ```bash
        git add -A --dry-run | grep -iE '\.(otf|ttf|woff2?)$'
        ```

        Seuls sont permis `docs/production-reference/build/Atelier-Construction-Proof-*` et `docs/production-reference/qa/browser-compile-output.otf` (contours propres, voir `docs/production-reference/PROVENANCE.md`). Comparer leur SHA-256 avec `local-fonts/active/manifest.json` : aucune correspondance tolérée.

    3. Trois commits, dans cet ordre :
        - `docs: journaux, roadmaps, handoffs et audits jusqu’au 13 octobre` (fichiers `*.md`, `*.json` de docs, `.impeccable/audit`, `.impeccable/surfaces`, `.impeccable/config.json`) ;
        - `feat: salles 22–25, guide de création, atlas, dossier de production` (tout `src/`, `scripts/`, `licenses/`, `package*.json`, configs) — le corps du message liste les fonctionnalités principales ;
        - `chore: preuves de production de référence` (`docs/production-reference/`).
    4. `git tag snapshot-2026-10-13` sur le dernier commit.
2. **H0b — push** de `main` et du tag (fait le 14 octobre, avant H1, par choix de l’utilisateur).

**Critères.** `git status --short` vide (hors fichiers ignorés) ; aucun binaire de `local-fonts/` dans `git log --all --stat` ; le tag existe sur `origin`.

**Pièges.** Ne jamais faire `git reset`, `git clean` ni `git stash` pendant ce lot. Mettre à jour `HANDOFF-GROK-STATE.json` n’est pas nécessaire : le commit remplace cet inventaire.

---

### H1 — Remettre le contrôle local au vert (Grok, S)

**Constat.** `npm run check` échoue : `oxfmt --check` (5 fichiers) et 1 test sur 483. Le hook `pre-push` bloque donc tout push jusqu’à ce lot.

**Étapes.**

1. [src/rooms/VariableFontRoom.test.tsx:84](../../src/rooms/VariableFontRoom.test.tsx) attend « Deux dessins, un axe » ; le titre est désormais `roomsFr.variableRoom.title` = « Les fontes variables ». Importer `roomsFr` depuis `src/i18n/resources/fr/rooms` et utiliser `roomsFr.variableRoom.title` au lieu du littéral.
2. `.oxfmtrc.json` → ajouter `"docs/research/**"` à `ignorePatterns` (HTML/JSON générés).
3. Formater les deux fichiers restants : `npx oxfmt --write ROADMAP-I18N-FR-EN.md src/lib/project-reference-fonts.test.ts` (via `portly temp`).
4. `vite.config.ts` → `optimizeDeps.include: ['fontkit', 'opentype.js', 'ogl']`. Les journaux Portly du 13 octobre montrent `optimized dependencies changed. reloading` quand `opentype.js` est découvert, ce qui recharge toute la page en dev.

**Critères.** `npm run check` exit 0 via Portly et `git push` accepté par le hook sans `--no-verify` ; ouvrir successivement Fichier, Fonte et Livre sur le serveur de dev ne produit plus de rechargement complet (`portly logs Typescale_like/dev`).

**Hors périmètre.** Toute autre migration de test (c’est H10a).

---

### H2 — Démarrage robuste (Codex, S)

**Constat.**

- [src/main.tsx](../../src/main.tsx) : si `initI18n` ou l’import dynamique de `./packs/en` échoue, la promesse de `bootstrap()` est rejetée → page blanche sans message.
- `window.localStorage` est lu **avant** le `try` de `readLocalePreference` : Safari avec stockage bloqué lève `SecurityError` à l’accès à la propriété.
- `RoomErrorBoundary` protège chaque salle, rien ne protège `AtelierShell`.

**Étapes.**

1. Extraire la logique dans `src/bootstrap.ts` : `export async function bootstrap(deps = defaultDeps)` (injecter `storage`, `initI18n`, `render`, `root`) pour la tester.
2. `safeStorage(): Storage | null` qui encapsule l’accès à `window.localStorage` dans un `try`.
3. Si `initI18n(locale)` échoue et que `locale !== 'fr'`, réessayer en `fr`. Si le second essai échoue, ou si `render` lève, écrire dans `#root` un message statique bilingue (texte brut, sans React) avec un bouton « Recharger / Reload ».
4. Ajouter `ShellErrorBoundary` dans `App.tsx` autour d’`AtelierShell` : message, bouton recharger, `console.error` comme `RoomErrorBoundary`.

**Tests.** `src/bootstrap.test.ts` : stockage qui lève → démarre en FR ; pack EN qui rejette → démarre en FR ; double échec → message statique présent dans `#root`. Test de `ShellErrorBoundary` sur un enfant qui lève.

**Critères.** Tests verts ; dans le navigateur, `?lang=en` avec le chunk EN bloqué (DevTools → bloquer `en-*.js`) affiche l’app en français.

---

### H3 — Licences au build et fontes locales maîtrisées (Grok, M)

**Constat.** `dist/` embarque 68 fichiers de 15 familles OFL (`@fontsource/*`), mais seul `licenses/carbon-icons.txt` existe ; l’OFL exige que la licence accompagne la redistribution (clé USB). En dev, les fontes locales remplacent les substituts : la QA ne voit pas ce que voit un étudiant.

**Étapes.**

1. **Plugin `scripts/licenses-plugin.ts`** (`apply: 'build'`, hook `generateBundle`) :
    - lire la liste des paquets `@fontsource/*` et `@fontsource-variable/*` de `dependencies` dans `package.json` (pas les `devDependencies`) ;
    - pour chacun, lire `node_modules/<pkg>/LICENSE` ; échouer le build si absent ;
    - émettre **un seul** `licenses/OFL-1.1.txt` (texte commun) et `licenses/NOTICE.txt` listant, par famille, le paquet, sa version et la ligne de copyright extraite du LICENSE ; copier `licenses/carbon-icons.txt`.
    - Raison du dédoublonnage : la marge de budget est d’environ 10 Ko ; 16 copies de l’OFL feraient environ 70 Ko.
2. Si le budget casse malgré tout, exclure le dossier `licenses/` du `totalBytes` dans `check-bundle-budget.mjs`, avec un commentaire explicite (« texte juridique, hors performance »), plutôt que de relever la limite.
3. Lien « Licences des polices » dans le panneau **Ressources** du shell (`AuxiliaryPanels` dans `AtelierShell.tsx`), vers `./licenses/NOTICE.txt`. Clés FR/EN dans `common`.
4. **Garde anti-fuite** dans `check-bundle-budget.mjs` : si `local-fonts/active/manifest.json` existe, calculer le SHA-256 de chaque fonte de `dist/` et échouer si l’une correspond à une entrée du manifeste. Garder aussi le contrôle existant `-latin-`.
5. **Vue étudiant en dev** : dans `src/lib/project-reference-fonts.ts`, retourner `[]` si l’URL contient `?polices=cours` (persisté en `sessionStorage` pour survivre à la navigation par hash). Documenter dans `local-fonts/README.md` et dans le README.

**Tests.** Test unitaire du plugin sur un faux `node_modules` (fixtures texte) ; test de `readProjectReferenceFiles` avec et sans le paramètre.

**Critères.** `dist/licenses/OFL-1.1.txt` et `NOTICE.txt` présents, une ligne par famille embarquée ; `npm run check` vert ; `http://localhost:1420/?polices=cours#/anatomie/garamond` affiche le substitut et non `AGaramondPro`.

**Ne pas faire.** Interpréter ou résumer une licence dans l’UI. Supprimer quoi que ce soit dans `local-fonts/`.

---

### H4 — Hygiène du dépôt (Grok, S)

**Étapes.**

1. Supprimer `src-tauri/target(1)` (6,2 Go, doublon Finder) et vider `src-tauri/target` (8,4 Go) via `cargo clean --manifest-path src-tauri/Cargo.toml` ou, sans cargo, `rm -rf src-tauri/target`. Ce sont des sorties de build (ADR-001 : Tauri n’est pas un chemin de release).
2. Supprimer de la racine les fichiers jetables déjà ignorés : `patch.js`, `patch2.js`, `patch3.cjs`, `patch_escapes.cjs`, `patch_escapes.js`, `fix_spacing.cjs`, `rename.cjs`, `tsc.log`, `tsc_errors.txt`, `tsc_output.txt`, `tsc_val.txt`, `view_dump.txt`, puis retirer leurs lignes de `.gitignore`.
3. Déplacer `GROK-HANDOFF.md`, `HANDOFF-GROK.md`, `HANDOFF-GROK-PROMPT.md`, `HANDOFF-GROK-STATE.json` dans `docs/handoffs/`. Mettre à jour **tous** les liens (`grep -rn "HANDOFF-GROK\|GROK-HANDOFF" --include='*.md' .`), y compris dans `ROADMAP-ASTRA-SOL.md` et le prompt Grok.
4. Ne pas toucher à `_archive/` ni à `output/` (ignorés, décision utilisateur nécessaire).

**Critères.** `du -sh src-tauri` < 50 Mo ; `ls` à la racine ne montre plus de scripts jetables ni de handoffs ; aucun lien Markdown cassé (vérifier avec `grep` des chemins cibles) ; `npm run check` vert.

---

### H5 — Découper le chunk d’entrée (Codex, M)

**Constat.** `dist/assets/index-*.js` = **552 Ko (181 Ko gzip)**. `src/i18n/packs/fr.ts` importe statiquement les cinq namespaces FR, dont `rooms` (126 Ko de source + 13 sous-fichiers : `book-course`, `creation-guide`, `history-atlas`…) et `exports`. Les salles sont chargées à la demande, mais pas leurs textes. Le budget ne contrôle que le total (3,59 / 3,6 Mo).

**Conception.**

- Dans l’entrée, garder `common`, `course` et `learning` (shell, navigation, contrats). Rendre **`rooms` et `exports` différés**.
- Le typage i18next (`src/i18n/i18next.d.ts`) dérive de `resources.fr`. Le faire dériver d’un **type** : `import type { roomsFr } …` ne génère aucun import à l’exécution. Créer `type FrenchResources = { common: typeof commonFr; …; rooms: typeof roomsFr; exports: typeof exportsFr }` dans `resources.ts` et l’utiliser dans le `.d.ts`.
- `ensureNamespaces(locale, ['rooms', 'exports'])` dans `src/i18n/config.ts` : `import('./packs/fr-deferred')` (FR) ou le pack EN, puis `i18n.addResourceBundle`. Idempotent ; mémoriser la promesse.
- Comme `react: { useSuspense: false }` est actif, un composant rendu avant le chargement afficherait des clés brutes. Il faut donc **attendre dans les loaders** :
    - `lazyRoom()` dans `App.tsx` : `lazy(async () => { await ensureNamespaces(currentLocale(), ['rooms','exports']); return { default: await loader() }; })` ;
    - les dialogues paresseux du shell (`ReferenceFontsDialog`, `HistoricalAtlas`, `CreationGuide` dans `AtelierShell.tsx:24-34`), même traitement.
- Déplacer dans `common` les deux clés `rooms` lues directement par le shell : `historyAtlas.open` et `creationGuide.open` (`AtelierShell.tsx:799,807`). Vérifier qu’aucun autre composant non paresseux n’utilise `rooms` ou `exports` : `EvidenceNotes`, `AnatomyViewport` et `LearningContractPanel` sont à contrôler.
- `changeLanguage` : quand on passe en EN après avoir chargé `rooms` FR, charger aussi `rooms` EN avant de changer. Le pack EN complet (211 Ko) est déjà différé ; ne pas le redécouper dans ce lot.
- `src/test/setup.ts` : précharger tous les namespaces pour que les tests existants restent synchrones.
- Étape B (facultative, seulement si l’entrée reste au-dessus de la cible) : un fichier de ressources par salle, chargé par le `load()` de `registry.ts`.

**Budget.** Ajouter `entryBytes` à `check-bundle-budget.mjs` : taille du fichier JS référencé par le `<script type="module">` de `dist/index.html`. Limite = mesure après H5 + 5 %, cible ≤ 300 Ko minifié.

**Tests.**

- Rendre chaque salle en FR et EN (`I18nAllRoomsSmoke.test.tsx` peut être étendu) et échouer si un nœud texte correspond à une clé brute (`/^[a-z][A-Za-z]+(\.[A-Za-z0-9]+){1,}$/`).
- Test unitaire de `ensureNamespaces` : idempotence, et échec réseau → rejet propagé au `RoomErrorBoundary`, dont le bouton « Réessayer » relance.

**Critères.** Entrée ≤ 300 Ko ; aucune clé brute visible lors d’un premier accès à chaque salle avec un réseau ralenti (preview + DevTools « Slow 4G ») ; `npm run check` vert ; mesures avant/après dans le journal.

---

### H6 — Le registre comme source unique (Grok, S, après H5)

**Constat.** `src/rooms/registry.ts` duplique en dur `title` et `blurb` FR. L’interface lit `course.rooms[id].title`. Seul `placeTitle` (`src/data/place.ts:31`) utilise `meta.title` en repli.

**Étapes.** Supprimer `title` et `blurb` de `RoomDefinition` et de `ROOMS`. Rendre le titre obligatoire dans `placeTitle`, puis corriger les appelants et les tests. Garder `num`, `contract`, `load`, `readOnlyEntry`.

**Critères.** `grep -n "title:\|blurb:" src/rooms/registry.ts` ne renvoie rien ; tests de navigation et `place.test.ts` verts.

---

### H7 — Stockage des projets dans IndexedDB (Codex, L)

**Constat.** [src/lib/project-workspace.ts](../../src/lib/project-workspace.ts) écrit tout l’espace de travail dans **une seule clé localStorage** (`atelier-workspace-v1`, quota d’environ 5 Mo). Le modèle autorise jusqu’à 100 projets × 20 jalons × 2 048 glyphes par master. Chaque mutation (`setProjectSetting`, appelé notamment par `use-printmaking.ts:29` à chaque changement de contrôle) resérialise et écrit tout de façon synchrone.

Le code est solide (validation, récupération, statut « mémoire », synchronisation entre onglets) : **conserver toute la logique de validation et l’API synchrone existante.**

**Conception (write-behind, API inchangée).**

1. Nouveau module `src/lib/workspace-idb.ts`, sur le modèle de `src/lib/reference-font-storage.ts` (résoudre sur `tx.oncomplete`, pas sur `request.onsuccess`). Base `atelier-workspace`, store `workspace`, une entrée `{ key: 'current', raw: string, revision: number, savedAt: string }`. Garder le **même JSON** que `workspaceJSON()` pour réutiliser `loadRaw()` tel quel.
2. **Hydratation avant rendu** : `hydrateWorkspace()` appelée dans `bootstrap()` (H2) avant `render`.
    - Lire IndexedDB. Si l’entrée est absente, lire `atelier-workspace-v1` en localStorage, écrire dans IndexedDB, **relire et valider**, puis renommer la clé localStorage en `atelier-workspace-v1-migrated` (sauvegarde, jamais supprimée dans ce lot).
    - Si IndexedDB est indisponible (navigation privée, erreur) : conserver exactement le comportement localStorage actuel.
3. `save()` met à jour `snapshot` et émet immédiatement (UI inchangée), puis planifie l’écriture IndexedDB (regroupement à 300 ms). Forcer l’écriture sur `visibilitychange` (hidden) et `pagehide`. Ajouter un statut `'saving'` à `WorkspaceStorageStatus`, qui passe à `'saved'` à la fin de la transaction et à `'memory'` en cas d’échec. `WorkspaceNotice` affiche ces statuts (FR/EN).
4. **Entre onglets** : l’événement `storage` ne se déclenche plus. Utiliser `BroadcastChannel('atelier-workspace')` qui diffuse `{ revision }` ; à réception, relire IndexedDB et appliquer comme `applyExternalWorkspace`. Le dernier qui écrit gagne, comme aujourd’hui.
5. **Persistance et quota** : `navigator.storage.persist()` à la création du premier projet ; afficher `navigator.storage.estimate()` dans `FonteProjectManager` (« x Mo utilisés »).
6. Hors périmètre : `learning-progress`, `session-place`, `reading-preference` et les préférences de langue restent en localStorage (petits, synchrones).

**Tests** (ajouter `fake-indexeddb` en devDependency).

- Migration localStorage → IndexedDB : données identiques et clé renommée.
- Données corrompues → récupération actuelle préservée.
- IndexedDB indisponible → repli localStorage.
- 10 mutations en 100 ms → une seule écriture.
- `pagehide` → écriture immédiate.
- Deux « onglets » simulés via `BroadcastChannel`.
- Espace de 20 Mo enregistré sans erreur.
- Les tests existants de `project-workspace.test.ts` passent sans modification de leurs assertions.

**Critères.** Aucune perte en recharge pendant l’écriture (test E2E dans H10b) ; un curseur actionné en continu ne produit pas plus d’une écriture toutes les 300 ms ; le statut affiché reflète l’état réel.

**Risque.** Perte de données utilisateur. Ne jamais supprimer la clé localStorage d’origine dans ce lot ; la suppression éventuelle sera un lot ultérieur, après une version en usage réel.

---

### H8 — Dialogue de confirmation maison (Grok, S)

**Constat.** `window.confirm` (bloquant, non stylé, boutons non traduits) est utilisé dans :

- `src/rooms/FonteProjectManager.tsx:34` (supprimer un projet) ;
- `src/rooms/FonteProjectManager.tsx:51` (restaurer un jalon) ;
- `src/rooms/FonteRoom.tsx:298` (effacer le brouillon) ;
- `src/components/LearningContractPanel.tsx:106` (réinitialiser la progression).

**Étapes.**

1. Créer `src/components/ConfirmDialog.tsx` : `<dialog>` modal, `containDialogTab` (`src/lib/dialog-focus.ts`), Échap = annuler, focus initial sur **Annuler** pour les actions destructrices, focus rendu au déclencheur à la fermeture, cibles de 44 px, styles du `CommandDialog` existant.
2. API : `const confirm = useConfirm(); if (!(await confirm({ title, body, confirmLabel, tone: 'danger' }))) return;` avec un `ConfirmProvider` monté dans `App.tsx`.
3. Clés `common.confirm.cancel` et `common.confirm.confirm` en FR/EN. Les messages existants (`fonte.project.deleteConfirm`…) servent de `body`.
4. Remplacer les quatre appels.

**Tests.** `ConfirmDialog.test.tsx` : Échap → `false`, focus rendu ; Tab confiné ; bouton confirmer → `true`. Adapter les tests qui simulaient `window.confirm` (`vi.spyOn(window, 'confirm')`).

**Critères.** `grep -rn "window.confirm" src` ne renvoie que des tests (ou rien) ; parcours clavier complet vérifié dans le navigateur, en FR et en EN.

---

### H9 — Découper `AtelierShell` (Codex, M)

**Constat.** `src/components/AtelierShell.tsx` fait 872 lignes. Le composant principal (lignes 96–555) contient 7 `useEffect`, plus cinq sous-composants dans le même fichier.

**Étapes (refactor sans changement de comportement).**

- `src/lib/use-desktop-layout.ts` ← `useDesktopLayout`, `DESKTOP_MQ`.
- `src/components/shell/use-room-keyboard.ts` ← `INTERACTIVE_SELECTOR`, `ownsKeyboardInput`, `isProtectedKeyboardContext` et l’effet clavier (← → hors contrôles, `?`, `⌘/Ctrl K`).
- `src/components/shell/CourseAnnouncements.tsx`, `RoomNavigation.tsx`, `FacePicker.tsx`, `AuxiliaryPanels.tsx`, `LanguagePicker.tsx` (un composant par fichier).

**Critères.** `AtelierShell.test.tsx` (761 lignes) passe **sans modification d’assertions** ; `AtelierShell.tsx` ≤ 350 lignes ; aucun changement visuel sur Spécimen et Anatomie à 1265 × 712 et 375 × 812 (captures avant/après dans le journal, non commitées si des fontes locales y apparaissent).

**Ensuite (facultatif, ticket séparé).** Même traitement pour `FonteRoom.tsx` (849 lignes) et `InterfaceRoom.tsx` (791 lignes).

---

### H10a — Tests découplés du texte, couverture des salles (Grok, M, après H5)

**Constat.** Environ 318 requêtes de test (`getByRole`, `getByText`…) portent sur des littéraux français. Chaque reformulation casse un test (cas de H1). 17 salles n’ont pas de test dédié : Appariement, Approche, Classification, Composition, Échelle, Édition, Espace, Figma, Fonte, Italique, Livre, Maquette, Neural, Optique, Raster, Spécimen, Écriture.

**Étapes.**

1. Créer `src/test/i18n.ts`, qui réexporte les ressources FR (`commonFr`, `roomsFr`, `courseFr`…) pour les assertions : `screen.getByRole('heading', { name: roomsFr.variableRoom.title })`.
2. Migrer les littéraux, par fichier, en commençant par les tests de salles et du shell. **Garder** en littéral les tests qui vérifient volontairement un texte exact (contenu des exports, mots-épreuves) et les annoter `// texte contractuel`.
3. Un test minimal par salle non couverte : rendu avec `FACES[0]`, titre `h1` = clé i18n, une interaction principale (à choisir en lisant la salle), aucune clé brute.

**Critères.** Modifier une valeur de `roomsFr` (titre ou bouton) ne casse que les tests marqués `texte contractuel` ; chaque fichier `*Room.tsx` a un test ; temps de la suite complète < +20 %.

---

### H10b — Parcours E2E (Codex, M, après H7)

**Étapes.**

1. Ajouter `@playwright/test` en devDependency. Installer **Chromium seulement** (`npx playwright install chromium` via `portly temp`). Le téléchargement du navigateur demande l’accord de l’utilisateur.
2. `playwright.config.ts` **sans `webServer`** (règle Portly) : `baseURL: 'http://localhost:4176'`. Le serveur preview est démarré par `portly start Typescale_like/preview --json` après `npm run build`.
3. Script `npm run e2e` (hors de `check`).
4. Six parcours dans `e2e/` :
    1. **Reprise** : démarrage sans hash → Spécimen Inter ; aller en Composition/Garamond ; recharger sans hash → « Reprendre ma séance » ramène en Composition, focus sur `#course-content`.
    2. **Projet** : en Fonte, créer un projet, modifier un réglage, exporter le JSON (événement `download`), supprimer le projet via le dialogue H8, réimporter le JSON → réglage identique.
    3. **Persistance** : modifier un réglage puis recharger immédiatement → valeur conservée (H7).
    4. **Livre sans WebGL** : lancer avec `--disable-webgl` → schéma 2D visible et contenu HTML présent.
    5. **Impression** : `page.emulateMedia({ media: 'print' })` sur l’épreuve commune → les doubles pages ont les dimensions attendues (A5 : 296 × 210 mm).
    6. **Stockage refusé** : `addInitScript` qui fait lever `setItem` et `indexedDB.open` → l’avis « mémoire seulement » est visible et l’app reste utilisable.
5. Viewports : 1265 × 712 et 390 × 844.

**Critères.** `npm run e2e` vert deux fois de suite ; documentation dans le README (H13).

---

### H11 — Cohérence UX (Grok prépare, l’utilisateur valide les textes, M)

**Constats et étapes.**

1. **Bandeau compact sur mobile.** À 375 px, en Anatomie, le premier écran est occupé par le contrat et le bandeau `referenceFonts.banner` (`SubstituteBanner.tsx:10`) qui liste des noms de fichiers ; la lettre étudiée est sous la ligne de flottaison. Sous 768 px : une ligne (« Référence locale · 4 fichiers ») et un `<details>` pour la liste. Même règle pour le bandeau Substitut.
2. **Statut de face unifié.** Pour Garamond en dev, Anatomie affiche « Référence locale pour Garamond : AGaramondPro-… » et Variable affiche « La police Garamond du cours n’est pas chargée … EB Garamond ». Inventorier toutes les variantes (`SubstituteBanner` est importé par 14 salles ; plus `rooms.*.localReference`, notamment `rooms.ts:1009` et `:1326`). Produire un tableau « salle → message → cause » dans le journal, **proposer** une formulation unique par cause, puis implémenter après validation de l’utilisateur.
3. **TTF / OTF.** Invariant du projet : compilation navigateur = OTF/CFF ; Fontra et fontmake = TTF. Renommer la clé `fonte.controls.downloadTtf` en `downloadOtf` (FR `rooms.ts:1639`, EN `rooms.ts:1616`, usage `FonteRoom.tsx:573`). Relire chaque occurrence de « TTF » et « OTF » dans `rooms.ts` FR/EN : seules sont à corriger celles qui contredisent l’invariant.
4. **Machine.** Les boutons-glyphes de 13 px de large sont doublés par le sélecteur « Caractère inspecté » (contrôle équivalent, exception WCAG 2.5.8) : pas de changement de code, consigner l’exception dans `DESIGN.md`.

**Critères.** Captures 375 et 1265 avant/après (locales) ; vérification FR et EN ; aucun texte pédagogique modifié sans validation.

---

### H12 — Hors ligne réel (PWA) (Codex, M)

**Constat.** PRODUCT.md promet une reprise hors ligne et une clé USB, mais `file://` ne fonctionne pas (README). Il n’y a ni service worker ni manifeste.

**Étapes.**

1. `vite-plugin-pwa` (devDependency), `generateSW`, `registerType: 'prompt'`, `base: './'`, `scope: './'`, `navigateFallback: 'index.html'` (routage par hash). Précache de tout `dist/` (fontes comprises, environ 3,6 Mo). Désactivé en dev (aucun risque de mettre en cache les fontes locales).
2. Manifeste : `name: 'Atelier typographie'`, `short_name: 'Atelier'`, couleurs de `index.html`, icônes PNG 192 et 512 générées depuis `public/favicon.svg` (commitées dans `public/`).
3. Bandeau « Nouvelle version disponible — Recharger » dans le shell (FR/EN), qui n’interrompt pas une saisie.
4. Budget : le service worker et Workbox ajoutent environ 20 Ko et dépasseront la marge. **Relever la limite du montant mesuré exactement**, justifié dans le commit (« PWA, décision du 13/10 ») ; ne rien retirer d’autre.
5. Clé USB : documenter dans le README la procédure (lancer un serveur local, puis installer l’app une fois). Les lanceurs `.command` / `.bat` sont une décision à part, hors lot.

**Critères.** Sur la preview : charger l’app, passer DevTools en « Offline », recharger → l’app et une salle jamais visitée s’ouvrent ; le parcours E2E « hors ligne » est ajouté à H10b ; Lighthouse PWA « installable ».

---

### H13 — Documentation (Grok, S, après H4)

**Étapes.**

1. `README.md` ≤ 80 lignes : ce qu’est l’app, lancer avec Portly, commandes (`check`, `e2e`), `?polices=cours`, `?lang=`, liens. Déplacer sans perte les paragraphes de comportement détaillé dans `docs/SPEC-UX.md`, et les consignes de séance et d’impression dans `docs/GUIDE-ENSEIGNANT.md`.
2. `ROADMAP.md` : remplacer « vingt salles » par l’état réel (26), et ouvrir le fichier par un index des plans actifs (ce document, ASTRA-SOL, handoffs) en indiquant lequel fait foi pour quoi.
3. `PRODUCT.md` : refléter H3 (licences, vue étudiant) et H12 (hors ligne).

**Critères.** Aucun contenu supprimé (diff de mots relu) ; tous les liens résolus ; `oxfmt --check` vert.

---

### H14 — Chronométrage local pour le pilote (Grok, S, après H7)

**But.** Donner à l’enseignant une mesure réelle de la durée par salle pendant le pilote (T11/G06), sans télémétrie.

**Étapes.** Dans `src/lib/learning-progress.ts`, cumuler le temps pendant lequel une salle est visible (`visibilitychange`, changement de salle), plafonné à 10 min par tranche d’inactivité clavier/souris. Stockage local uniquement. Ajouter une colonne `minutes` aux exports JSON/CSV de progression. Afficher « durée annoncée / temps passé » dans le contrat de la salle. Bouton « Effacer » géré par H8.

**Critères.** Tests de cumul et de plafond ; aucune requête réseau (`grep -rn "fetch(" src/lib/learning-progress.ts` vide) ; FR/EN.

---

## 5. Hors code — à décider ou à faire par l’utilisateur

- **Gel des nouvelles salles** jusqu’au pilote (T11 / G06) : la roadmap H ne crée aucune salle.
- `_archive/` et `output/` (14 Mo, ignorés) : conserver ou déplacer hors du dépôt.
- Lanceurs pour clé USB (H12, point 5).
- Relecture humaine des formulations H11.

## 6. Format de clôture d’un lot (à copier dans EXECUTION.md)

```markdown
## AAAA-MM-JJ — Hn <titre> (<agent>)

- Branche / PR :
- Fichiers modifiés :
- Ce qui est fait :
- Contrôles Portly : <id> exit <code> — format, lint, tests (n / fichiers), typecheck, build, budget (octets, marge)
- Vérification navigateur : <URL, viewports, langue>
- Écarts au contrat et raisons :
- Limites restantes / lot suivant :
```

Un lot n’est « fait » que si tous ses critères sont vérifiés ; sinon, indiquer « partiel » et lister ce qui manque.

## 7. Prompts prêts à coller

**Codex — lot H\***

> Lis `AGENTS.md`, puis `docs/roadmap-2026-10-13/ROADMAP-TECHNIQUE.md` sections 0, 2, 3 et le lot H\<n\>. Vérifie dans la section 2 que ses dépendances sont livrées (journal `docs/roadmap-2026-10-13/EXECUTION.md`) et qu’aucun autre agent ne travaille sur ses fichiers propriétaires. Crée la branche `h<n>-<slug>`. Implémente le lot tel que spécifié, sans élargir le périmètre ; si le code réel contredit la spec, arrête-toi sur ce point, explique l’écart et propose l’ajustement minimal. Toute commande serveur, test ou build passe par Portly, avec `sandbox_permissions: "require_escalated"` et `prefix_rule: ["portly"]` dès le premier appel. Respecte les invariants de la section 0 : aucune fonte de `local-fonts/` dans un commit, un test ou `dist/`. Termine par `npm run check` vert via Portly, une vérification navigateur sur `localhost:1420` (ou la preview `4176`), une entrée au format de la section 6 dans EXECUTION.md, un commit et une PR. Communique en français.

**Grok — lot H\***

> Lis `AGENTS.md`, puis `docs/roadmap-2026-10-13/ROADMAP-TECHNIQUE.md` sections 0, 2, 3 et le lot H\<n\>. Ne réalise que les étapes listées ; ne modifie ni le modèle de projet, ni les migrations, ni les moteurs typographiques, et n’invente aucun fait ni aucune formulation pédagogique (pour H11, propose les textes et attends la validation). Vérifie que les dépendances du lot sont livrées et que ses fichiers ne sont pas en cours de modification par un autre agent. Travaille sur la branche `h<n>-<slug>`. Exécute tous les contrôles via Portly (`portly temp … --json`, puis `portly wait`). Respecte les invariants de la section 0. Termine par `npm run check` vert, une entrée au format de la section 6 dans `docs/roadmap-2026-10-13/EXECUTION.md`, un commit et une PR à faire relire par Codex. Communique en français.

**Relecture croisée**

> Relis la PR du lot H\<n\> contre sa spécification dans `docs/roadmap-2026-10-13/ROADMAP-TECHNIQUE.md`. Vérifie chaque critère d’acceptation et lance les contrôles via Portly. Signale les écarts au périmètre, les régressions FR/EN ou clavier, et toute fonte de `local-fonts/` présente dans le diff. Ne corrige pas toi-même : liste les constats par gravité.
