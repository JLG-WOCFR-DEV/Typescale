# Prompt de reprise à coller dans Grok

**Addendum du 14 octobre 2026 :** tout le travail est désormais commité et poussé (tag `snapshot-2026-10-13`, puis lots H de [la roadmap technique](../roadmap-2026-10-13/ROADMAP-TECHNIQUE.md)). Les mentions de working tree non commité ci-dessous sont historiques. Les handoffs vivent dans `docs/handoffs/`. Le contrôle qualité est local : hook `.githooks/pre-push`, sans GitHub Actions.

Addendum : l’utilisateur a fourni trente WOFF2 Garamond Premier Pro, inspectés mais non importés. Lis `docs/roadmap-2026-09-19/GARAMOND-PREMIER.md` pour les quatre slots principaux et les groupes optiques. Cette famille est distincte d’Adobe Garamond Pro. Consulte les dernières entrées du journal pour les travaux postérieurs au handoff initial, sans les refaire.

Tu reprends le développement d’Atelier typographie dans `/Volumes/Dev/Code/Typescale_like`. L’utilisateur veut terminer l’app selon la roadmap acceptée : histoire, anatomie comparative, pairing, accessibilité, encodage/hinting, guide de création et dossier de production. Il souhaite économiser les tokens et autorise la parallélisation quand elle sert une tâche indépendante.

Lis d’abord `AGENTS.md`, puis `docs/handoffs/HANDOFF-GROK.md`. Le contrat de fin reste `ROADMAP-ASTRA-SOL.md` T00–T11 ; T12 est optionnel. Le handoff décrit l’état actuel, les fichiers, les preuves et les tickets G00–G11. Le journal détaillé est `docs/roadmap-2026-09-19/EXECUTION.md` ; ne le relis intégralement que si nécessaire.

Attention : le travail récent est non commité et comporte de nombreux fichiers non suivis. HEAD seul ne contient pas la livraison. Ne fais ni reset/clean ni remplacement depuis main. Préserve les changements préexistants de SpecimenRoom/FitHeadline. Consulte `docs/handoffs/HANDOFF-GROK-STATE.json` pour repérer la base transmise, sans écraser les différences ultérieures.

Toute exécution de serveur, test, build ou génération passe par Portly conformément à AGENTS.md. Réutilise le serveur sain `Typescale_like/dev` sur localhost:1420. Dans Codex sur ce Mac, chaque commande Portly nécessite dès le premier appel `sandbox_permissions: require_escalated` et `prefix_rule: ["portly"]`. N’installe pas un superviseur parallèle.

Commence par G00, puis G01 : dissocier proprement dossier historique et fichier de specimen pour ajouter Bodoni et Univers sans récupérer par erreur une fonte locale importée dans les slots Didot/Frutiger. Implémente et vérifie une tranche avant d’étendre la suivante. Les treize références du cours existent déjà ; ne recommence pas leurs dossiers.

Conserve les invariants : famille historique ≠ fichier rendu ; table présente ≠ effet prouvé ; GID ≠ point de code ; trace HarfBuzz figée ≠ moteur interactif ; compilation navigateur = OTF/CFF ; preuve native à quatre glyphes ≠ fonte éditoriale. Les fichiers Adobe Garamond fournis sont restés locaux et non intégrés au dépôt.

Le budget de distribution est proche du plafond : dernier build 3,58 Mo pour 3,6 Mo autorisés. Ne relève pas le plafond silencieusement. Ne retire pas un contenu demandé pour faire passer le contrôle.

Les validations humaines, Fontra versionné, fonte éditoriale complète et installations macOS/Windows restent ouvertes. Ne simule pas des novices ou une plateforme indisponible. Avance sur les parties autonomes et demande uniquement l’information/action réellement nécessaire au bon moment.

À chaque tranche : contrôles ciblés, recette réelle adaptée au changement, journal d’exécution avec limites, puis prochaine action. Ne lance une suite globale qu’aux jalons où elle est utile ; deux workers Vitest par défaut. Aucun commit/push/déploiement n’est demandé. Communique en français et garde FR/EN cohérents dans le produit.
