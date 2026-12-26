# Recette locale et preuves attendues

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md)

Les commandes décrivent la machine macOS du dépôt. Vérifier [AGENTS.md](../../AGENTS.md) et [package.json](../../package.json) avant exécution. CI exclusivement locale. Réutiliser le serveur Portly sain. Pour les vérifications de documents et les tests unitaires, aucun serveur de développement n’est nécessaire.

## Commandes existantes

Depuis la racine du dépôt, relever l’état sans le modifier.

```sh
git status --short --branch
git rev-parse HEAD
git diff --stat
git diff --cached --stat
portly status --json
```

Dans un outil Codex qui gère les permissions, suivre la consigne Portly de la racine dès le premier appel. Le serveur usuel est `Typescale_like/dev`. Si le serveur géré est arrêté et qu’un test navigateur est nécessaire, utiliser `portly start Typescale_like/dev --json`. Pour un serveur existant hors gestion, suivre la procédure de reprise de la racine. Vérifier l’adresse renvoyée avant d’utiliser `ATELIER_URL`.

Fonction pratique à définir dans la session de terminal. Chaque appel soumet une tâche bornée et lit son résultat. Avec des outils imposant une permission par commande, lancer séparément les deux appels Portly équivalents.

```sh
atelier_controle_local() {
    local travail
    travail="$(portly temp "$2" --name "$1" --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json |
        node -e 'let s=""; process.stdin.on("data",d=>s+=d).on("end",()=>{const id=JSON.parse(s).id;if(!id)process.exit(1);console.log(id)})')" || return 1
    printf '%s\n' "$travail"
    portly wait "$travail" --json
}
```

Exemples pour une modification de Ductus et du shell. Adapter la liste de fichiers et de salles à la fiche. Lire le champ `exitCode` de chaque résultat et conserver les échecs. Ne pas déduire une réussite du seul lancement de la tâche.

```sh
atelier_controle_local ciblage 'npm test -- src/rooms/DuctusRoom.test.tsx src/components/SelectionGroup.test.tsx'
atelier_controle_local types 'npm run typecheck'
atelier_controle_local controle 'npm run check'
atelier_controle_local survol 'ATELIER_URL=http://127.0.0.1:1420 A11Y_ROOMS=ductus,anatomie A11Y_PROFILE=light,dark,forced,forcedLight A11Y_REPORT=/tmp/atelier-survol.json npm run check:accessibility'
atelier_controle_local parcours 'ATELIER_URL=http://127.0.0.1:1420 A11Y_REPORT=/tmp/atelier-parcours.json npm run check:accessibility'
```

- `npm run check` regroupe format, lint, Vitest, build avec les deux contrôles TypeScript, puis budget. L’accessibilité se lance séparément sur le serveur. Vérifier dans [le script](../../scripts/check-accessibility.mjs) les environnements et les profils disponibles.
- Pour chaque langue, ajouter `A11Y_LANG=fr` ou `A11Y_LANG=en` si nécessaire. Pour un autre moteur installé, utiliser `A11Y_ENGINE=webkit` ou `firefox`. Si un lot dépasse dix minutes, séparer par profils et groupes de salles, puis réunir les résultats avec le même SHA et le même diff.
- Pour une inspection ponctuelle, employer `agent-browser` avec une session dédiée puis la fermer. Pour les campagnes, Playwright avec `headless: true`. Pour Chromium et le GPU, conserver `--enable-unsafe-webgpu` et `--ignore-gpu-blocklist`. Lire les mesures du DOM et l’état du rendu. Capturer sur disque uniquement en cas de défaut ou de vérification visuelle nécessaire.
- Les contrôles proposés dans les tickets, notamment géométrie, interpolation et textures, sont à créer quand ils manquent. Ne pas les présenter comme des scripts existants. Donner leur commande réelle dans SUIVI.

### Tests de départ par lot

Utiliser les suites suivantes comme points d’entrée, puis ajouter les tests des comportements nouveaux. Le nom de la suite ne garantit pas la couverture d’un ticket.

```sh
atelier_controle_local interface 'npm test -- src/components/SelectionGroup.test.tsx src/components/AnatomyViewport.test.tsx src/components/FitProof.test.tsx src/rooms/ProjectHistory.test.tsx'
atelier_controle_local dessin 'npm test -- src/rooms/DuctusRoom.test.tsx src/lib/ductus-alphabet.test.ts src/lib/glyph-factory.test.ts src/components/BezierGlyphEditor.test.tsx'
atelier_controle_local regard 'npm test -- src/rooms/LessonPractices.test.tsx src/rooms/KerningPractice.test.tsx src/rooms/PairingWorkshop.test.tsx src/rooms/SpecimenComparison.test.tsx'
atelier_controle_local variable 'npm test -- src/lib/variable-masters.test.ts src/lib/variable-ttf.test.ts src/rooms/VariableFontRoom.edit.test.tsx src/lib/variable-exports.test.ts'
atelier_controle_local projets 'npm test -- src/components/CreationGuide.test.tsx src/lib/project-workspace.test.ts src/lib/production-dossier.test.ts src/rooms/ProductionDossier.test.tsx'
atelier_controle_local livre 'npm test -- src/rooms/BookCourse.test.tsx src/lib/book-scene.test.ts src/lib/book-camera.test.ts src/rooms/EditorialWorkshop.test.tsx'
```

## Recette de récupération du lot 0

Utiliser des profils vierges isolés, des tracés synthétiques et un répertoire temporaire de téléchargement. Les seuils de l’application et les quotas du navigateur se mesurent séparément. Éviter de remplir le disque réel pour simuler un échec. Injecter une panne contrôlée dans le stockage de test et l’identifier dans le rapport.

| Cas               | Préparation et action                                                                                                                                                                              | Résultat à relever                                                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 · Référence    | Deux projets sur la même face, mêmes noms, dessins différents, marqueur dans chaque note                                                                                                           | Identité du projet actif, ordre et contenu des jalons, projet voisin intact                                                                                          |
| R2 · Taille       | 2 et 116 glyphes, deux masters, 0, 1, 20 jalons. Refaire avec textes accentués                                                                                                                     | Octets du fichier réellement téléchargé, longueur de chaîne et taille du JSON compact. Rouvrir dans Fonte et Variable                                                |
| R3 · Limites      | Pour chaque chemin, produire des entrées valides à la limite moins un, à la limite, puis plus un. Inclure un fichier multioctet dont la longueur de chaîne passe et dont le poids dépasse le seuil | Refus annoncé ou succès relu. Si une sortie existante est refusée par le propre lecteur de l’app, conserver le cas de régression et proposer la voie de récupération |
| R4 · Quota        | Autoriser la lecture, puis refuser l’écriture après modification d’un glyphe                                                                                                                       | Message visible, absence de faux succès, export de la copie en mémoire, dernière version durable intacte après rechargement                                          |
| R5 · Migration    | Interrompre avant écriture, pendant la copie puis juste après validation. Rouvrir deux fois                                                                                                        | Une génération complète à chaque ouverture, aucun projet vide ajouté, aucune duplication, accès à l’original                                                         |
| R6 · Concurrence  | Deux onglets, même version de départ. Sauvegarder B avant la fin d’un changement dans A, puis recommencer sur deux projets différents                                                              | Conflit détecté sur le même projet, deux versions récupérables, modifications indépendantes préservées                                                               |
| R7 · Restauration | Charger un fichier incomplet, une version future et un fichier valide dans un espace occupé. Interrompre après préparation                                                                         | Refus ou annulation sans mutation. Sur succès, vérifier par contenu les relations remappées et les exclusions                                                        |
| R8 · Coupure      | A. Servir le dossier statique depuis le disque sans accès externe. B. Préparer le site, fermer ses onglets, couper le réseau et rouvrir dans le même profil                                        | Deux résultats distincts. Vérifier une salle différée, un worker de fonte, une épreuve, une sauvegarde et la reprise après mise à jour                               |

**Exemple de ligne à renseigner** — R2 · moteur et version · révision · origine · nombre de glyphes et jalons · octets UTF-8 · longueur de chaîne · état affiché · dernière modification relue · anomalie ou succès · commande de reproduction.

**Contrôle des nouveaux formats.** Répéter R1, R3 et R7 à l’ajout d’un axe, de paires, de variantes sans point de code, d’une photo locale ou de révisions pédagogiques. Vérifier les exclusions de la sauvegarde et celles du rendu de classe séparément. Un ancien projet doit rester ouvrable après chaque évolution.

## Niveaux de contrôle

| Niveau         | Quand                                       | Preuves minimales                                                                                                                          |
| -------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| A · Ticket     | Toute modification                          | Cas nominal et cas limite, test qui protège l’existant, contrôle ciblé et diff relu                                                        |
| B · Interface  | Écran ou interaction                        | A, parcours clavier et pointeur, petit et grand écran, FR/EN, clair/sombre et conditions spécifiques                                       |
| C · Données    | Écriture, import, export, moteur            | A, aller-retour, entrée invalide, projet voisin intact, annulation et cas de stockage indisponible                                         |
| D · Fin de lot | Dernier ticket ou modification transversale | A à C selon impact, `npm run check`, campagne d’accessibilité, démo du lot, évolution du poids et liste des réserves                       |
| E · Diffusion  | Avant une publication demandée              | D sur la révision à livrer, test du build statique, déconnexion, machine cible, réouverture des preuves et vérification humaine identifiée |

## Matrice d’interface

Le script existant fournit six profils mixtes. Ajouter les conditions absentes dans une campagne ciblée. Le journal distingue la couverture exécutée et celle prévue.

| Cas                 | Paramètres                                                                                                      | Action et résultat                                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Petit écran         | 320 × 800, 390 × 844 et 667 × 375 paysage                                                                       | Ouvrir la navigation, lire, atteindre la commande principale, revenir. Aucun défilement horizontal du document. Un tableau large possède sa propre zone accessible. |
| Bureau              | 1366 × 768 et 1440 × 900                                                                                        | Alterner modes de lecture, ouvrir l’énoncé, charger une police, changer de famille. Texte complet et focus atteignable.                                             |
| Ultrawide           | 3440 × 1304 et 3440 × 1440, puis 2560 × 1080                                                                    | Ouvrir sans centrage artificiel, mesurer avant et après redimensionnement, changement de panneau et Ajuster.                                                        |
| Zoom                | Zoom du navigateur à 200 % et 400 % quand disponible, repli à 320 px CSS, zoom interne à 125 %                  | Distinguer les trois essais. Libellés et sortie toujours accessibles. Aucun zoom forcé sur le document.                                                             |
| États des commandes | Repos, survol réel, focus clavier, pression, sélection, sélection survolée, désactivation, erreur et chargement | Contrôler texte, fond composé, bordure, rôle, nom, état et déclenchement. Inclure « Apprendre le geste » avec le pointeur immobile pendant les flèches.             |
| Préférences         | Clair, sombre, couleurs forcées claires et sombres, réduction des animations, Standard, Confort et Projection   | Une autre indication que la couleur porte la sélection. Aucun contenu essentiel réservé à l’animation.                                                              |
| Pannes              | Hors ligne, chargement lent, remplacement de projet, quota refusé, fonte absente, perte WebGL                   | Message compréhensible, action de reprise, cours disponible et travail antérieur intact.                                                                            |

**Couverture attendue.** Les 26 routes passent les six profils existants à chaque fin de lot touchant l’interface partagée. Les parcours modifiés passent en plus les deux langues, la matrice de commandes et les cas de panne pertinents. Exécuter explicitement les deux hauteurs ultrawide sur Anatomie, Épreuve, Maquette, Édition et Livre, ainsi que tout atelier ajouté. Inscrire les combinaisons essayées. Une campagne finie ne prouve pas toutes les combinaisons possibles.

### Mesurer un cadrage

1. Ouvrir le lien direct avec un profil neuf. Entrer dans l’atelier si la salle commence par un cours. Attendre les fontes et deux mesures stables. Consigner `scrollY`. Mesurer à l’ouverture, puis à `scrollY = 0` si les deux états diffèrent.
2. Lire le rectangle de la planche, des libellés, des commandes et des ancêtres masquants. Comparer à la zone utile, hors barre de défilement. Tester les quatre coins intérieurs et le centre des éléments interactifs avec `elementFromPoint`, en acceptant leurs descendants.
3. En vue ajustée ultrawide standard, les quatre coins et les commandes utiles tiennent sans défilement préalable. Viser 12 px de réserve sous les commandes, avec 1 px de tolérance d’arrondi. Si la hauteur devient insuffisante en confort accru, conserver la lecture et une sortie visible. Documenter le passage au défilement.
4. Grossir, déplacer si prévu, ajuster. Vérifier que les dimensions initiales reviennent à 1 px près à environnement constant. Dans Anatomie, tester les cinq repères et les indicateurs hors champ. Le défilement volontaire ne redimensionne pas la planche.
5. Pour des commandes de même rôle sur une même ligne, comparer centres et hauteurs à 1 px près. Distinguer un retour à la ligne intentionnel d’un décalage. Ne pas aligner arbitrairement des glyphes d’étude par leur boîte d’encre.

### Accessibilité et validation humaine

Cibles de projet pour l’interface courante — 44 × 44 px pour les commandes principales, texte normal à 4,5:1 ou mieux, gros texte et repères graphiques utiles à 3:1 ou mieux. Vérifier le focus sur les deux fonds. Tester Tab, Maj+Tab, Entrée, Espace, flèches et Échap selon le rôle. Les flèches d’un curseur ne changent pas de salle. Prévoir une action sans glisser et une alternative textuelle au canevas.

Pour la recette réelle Windows, viser le PC JEJE_12900K et l’Alienware 3440 × 1440 si disponibles. Relever OS, navigateur, zone CSS, DPI, zoom, GPU et type de session. Distinguer émulation sur Mac, navigateur sans fenêtre sous Windows et observation humaine de l’écran. Refaire le scénario avec NVDA sur Windows et VoiceOver sur Mac quand une personne peut les essayer. Ne pas attribuer une validation humaine à un résultat automatisé.

## Données, poids et sortie

- **Échantillons** — profil vide, projet ancien `atelier-project-v1`, import historique `atelier-td-v1`, deux projets sur une face, Regular sans Bold compatible, espace seul, répertoire incomplet, plafond de projets et historique plein. Générer les cas extrêmes dans un profil de test.
- **Intégrité** — exporter A, modifier B, restaurer A, importer dans un profil vierge. Comparer géométrie, réglages, observations et jalons en neutralisant uniquement dates et identifiants régénérés. Essayer fichier tronqué, version future, données trop grandes et écriture refusée. Aucun écrasement partiel.
- **Distribution** — relever les chiffres de [check-bundle-budget.mjs](../../scripts/check-bundle-budget.mjs) sur le build de référence et le nouveau build. À la révision initiale, les plafonds sont 4 192 200 octets hors licences, 2 000 000 octets de fontes et 90 fichiers de fonte. Mesurer séparément le chargement initial, le coût des modules différés et le total. Garder les contrôles de licences, sous-ensembles et fichiers locaux.
- **Arbitrage** — en cas de dépassement, identifier la contribution exacte, éliminer doublons et données inutilisées, comparer deux solutions et noter le coût incompressible. Documenter séparément tout nouveau plafond proposé et sa justification. Ne pas masquer une régression en relevant le seuil dans le correctif.
- **Hors ligne** — charger le build depuis le serveur statique local géré, interdire les requêtes externes, reprendre une séance et exporter. Le catalogue distant indisponible propose un repli local. Inspecter le contenu des archives pour exclure les binaires de référence, chemins locaux et données d’autres projets.
- **Essai de cours** — donner à un novice une commande et cinq minutes sans aide pour trouver le premier geste. Observer sa première hésitation, faire verbaliser la correction puis lui faire retrouver son résultat. Consigner sans données personnelles les erreurs et une action à prendre. L’essai n’est accompli qu’après une séance réelle.
