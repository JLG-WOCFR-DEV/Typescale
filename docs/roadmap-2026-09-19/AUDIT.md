# Observation ciblée pour la roadmap

19 septembre 2026 — app servie par le serveur Portly existant `Typescale_like/dev`, sain, port 1420. Inspection du working tree courant dans le navigateur intégré de Codex.

But : préparer les priorités de la [roadmap](../../ROADMAP-ASTRA-SOL.md), en particulier la lecture, l’anatomie et le choix des fontes. Il s’agit d’un audit limité à quatre vues, complété par la lecture du code, et non d’une recette exhaustive des 22 salles.

## 1. Spécimen — fonctionnel, informations secondaires petites

![Spécimen au format bureau](01-specimen.png)

Le spécimen a une forte présence et le nom du substitut est explicite. Le champ de texte et l’accès aux références locales sont visibles. Les libellés de navigation, les aides et le bandeau font appel à de petits textes ; les tokens associés vont de 11 à 13 px à taille de base standard. Le bandeau prend une place importante tout en restant dense.

À préserver : identité visuelle, grand spécimen, provenance visible. Priorités : T01 pour la lecture, T02 pour porter l’identité du fichier directement dans les choix. Cette vue ne valide pas le comportement du titre à tous les zooms ; `FitHeadline` fait déjà l’objet de changements préexistants.

## 2. Anatomie — base pédagogique riche, comparaison à élargir

![Anatomie au format bureau](02-anatomie.png)

Modes Apprendre/Explorer, exemples, contre-exemple, définition, référence et agrandissement du glyphe sont présents. La vue observée porte sur la contreforme du `o` ; elle expose aussi un exemple Source Sans 3. Le corpus n’est donc pas exclusivement serif, mais la liste de familles du comparateur de référence ne propose que trois familles à empattements dans le code.

Les explications des vignettes utilisent `text-ui-caption`, soit 12 px avec la base actuelle. Le panneau de droite et la navigation comportent des zones de défilement locales ; agrandir seulement les tokens ne suffira pas à vérifier la lisibilité du cadre.

Priorités : T01 pour texte et défilement ; T04 pour comparer un même caractère entre genres, avec des annotations attachées à la fonte précise. Aucune nouvelle annotation n’a été validée pendant cette visite.

## 3. Font pairing — interaction disponible, choix et conseils trop généraux

![Appariement au format bureau](03-pairing.png)

Les familles proposées, la permutation des rôles et les couches Voix/Hauteur d’x/Pièges existent. Les boutons portent surtout les noms des modèles historiques alors que le rendu utilise les substituts. Le texte explicatif reconnaît cette différence, mais elle impose au lecteur une traduction mentale permanente.

Le code confirme une recommandation par défaut binaire selon le groupe typographique et une liste fixe de suggestions. Il contient des formulations générales sur deux garaldes et sur le Didot de labeur qui méritent d’être contextualisées. Le partage du même fichier par Gill/Frutiger est déjà détecté : conserver cette protection.

Priorités : T02 pour les identités réelles ; T03 pour recettes par usage et explications vérifiables. Les huit recettes de la roadmap n’ont pas été testées dans cette session ; elles constituent le corpus proposé pour ce lot.

## 4. Font pairing mobile — repli en colonne lisible dans la vue observée

![Appariement à 390 × 844](04-pairing-mobile.png)

À une largeur demandée de 390 CSS px, la navigation devient compacte, les choix reviennent à la ligne et le contenu principal reste accessible dans la vue capturée. Le bandeau de substitution occupe une part importante du début de page ; le résumé du contrat est tronqué dans cette largeur.

Ce contrôle visuel ne prouve pas le reflow à 320 px, la lecture à 200 %, le zoom à 400 %, la suite du défilement ou la navigation assistive. T01/T11 contiennent ces contrôles. L’override de viewport a été réinitialisé après capture.

## Limites et conclusion de cadrage

Les captures enregistrées ont été rouvertes et inspectées. Les tailles sont étayées par les styles du dépôt et un relevé DOM des libellés de navigation, dont des groupes à 11 px et des numéros à 12 px. Aucun contraste global, parcours complet au clavier, VoiceOver/NVDA, import/export, installation de fonte ou test multi-OS n’a été exécuté ici.

La priorité de lecture vient de la demande utilisateur et des tailles observées ; elle n’est pas présentée comme une déclaration générale de non-conformité WCAG. L’app possède déjà une base cohérente à enrichir. Le plan privilégie les textes lisibles, les noms de fontes exacts, les comparaisons contextualisées et les exercices suivis.
