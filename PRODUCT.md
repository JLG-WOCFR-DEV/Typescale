# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Inféré du README et des contrats d’apprentissage : étudiantes et étudiants d’un **Master édition contemporaine et numérique**, en séance (amphi, TD, clé USB) ou en reprise hors ligne. Le job : observer, nommer et produire des décisions typographiques vérifiables, pas administrer une fonderie.

Public secondaire inféré : l’enseignante ou l’enseignant qui pilote le parcours numéroté et récupère des preuves (captures, JSON de progression, kit Figma/Fontra).

## Product Purpose

**Atelier** est un cours interactif en 26 salles (`00`–`25`). Il rend visible ce qu’une face _fait_ (spécimen, ductus, chasse, espaces Unicode, shaping, maquette, pagination et séparations d’encres) et ce qu’un projet _exporte_ (JSON portable, preuves éditoriales, UFO, TTF).

Succès inféré : une salle permet de nommer une observation et de distinguer le substitut de la face étudiée. Les ateliers facultatifs complètent la lecture par un livrable conservable localement ; aucun exercice ni export n’est requis pour accéder au cours.

## Positioning

Pas un spécimen marketing ni un éditeur de fonte. Le mécanisme que le voisin ne peut pas copier sans mentir : **bandeau substitut honnête** (la face du cours n’est souvent pas le fichier rendu), **contrats d’apprentissage par salle**, et **stockage local** (localStorage / IndexedDB) sans compte.

## Operating Context

- Hash routing (`#/composition/garamond`) ; pas de rewrite serveur.
- Livraison canonique : `npm run build` puis `dist/` sur serveur statique ou clé USB (ADR-001). Tauri existe dans le dépôt mais n’est **pas** un chemin de release.
- Dev / preview : Portly (`Typescale_like/dev` :1420, preview :4176).
- TD salles 11–13 : plugin Figma du dépôt, Fontra Pak, `fontmake`.
- Clavier : `←` `→` changent de salle hors contrôles ; `PageUp`/`PageDown` restent natifs.
- Interface FR par défaut ; EN en développement (`?lang=`) ; les mots-épreuves ne se traduisent pas.

## Capabilities and Constraints

Confirmé dans le code :

- 26 salles lazy-loadées depuis `src/rooms/registry.ts`, dont Maquette, Livre, Édition et Impression ajoutées après les 22 salles originales. Les routes, identifiants et ateliers existants sont conservés.
- Texte d’exercice et réglages de page partagés entre ces trois ateliers ; observations par salle, vue de lecture et preuves JSON sans fichiers de fonte.
- Parcours éditorial repliable avec trois étapes autoévaluées par projet ; épreuve commune imprimable avec doubles pages, réglages, observations et traitement éditorial complet. La sortie reste soumise à la pagination et aux options du navigateur.
- Maquette ouvre « Lire une page » : cinq comparaisons annotées de gris typographique, rythme, composition du paragraphe, blancs et hiérarchie.
- Livre ouvre « L’anatomie du livre » : quatre chapitres, deux modèles contemporains distincts (relié toilé cousu, broché collé) et huit extraits originaux d’un ouvrage fictif. Le livre se ferme, s’ouvre, s’éclate, s’oriente et se feuillette par repères ; tranches naturelles et jaspées, avec distinction explicite entre jaspure, marbrure, dorure et impression.
- Édition ouvre le cours illustré « La construction du paragraphe » : alinéas, espacement, retraits, lettrines et ouvertures. Les trois cours partagent sommaire, navigation de focus et passage vers leur atelier facultatif. Leur lecture et l’exploration du livre ne créent pas de projet et ne modifient pas le travail existant ; elles restent accessibles à capacité maximale. Le blocage de création reste applicable à l’atelier si nécessaire.
- La scène du livre est procédurale, locale et chargée à la demande (OGL 1.0.11), sans téléchargement de modèles ou textures. Le HTML et le schéma 2D conservent le contenu sans WebGL ; clavier local, commandes nommées et mouvement réduit complètent la manipulation. Les huit extraits ne constituent ni une simulation physique intégrale ni une génération de livre depuis le projet.
- Impression : encres, surimpression/défonce, repiquage, trame AM, cinq procédés, cahier piqué et contrôles prépresse déclarés. Simulation RVB sans ICC ; comparaison JSON par projet, sans séparations imprimables ni approbation de tirage.
- Faces OFL + import de polices de référence par projet.
- Progression de cours exportable JSON/CSV ; jusqu’à 20 jalons restaurables en salle Fonte.
- Workers pour contour / compile / cover ; budget bundle contrôlé.

Ouvert :

- Relecture éditoriale anglaise et parcours VoiceOver/NVDA réels ; le sélecteur de langue reste derrière `VITE_I18N_PREVIEW` en build public.
- Pilote pédagogique humain des contrats (rédigés, non encore validés en amphi) et relecture matérielle du modèle par un relieur.

## Brand Commitments

Nom produit : **Atelier** / **Atelier typographie**. Voix : cours, pas tableau de bord. L’UI parle IBM Plex Sans ; les faces enseignées n’apparaissent que dans le spécimen. Voir DESIGN.md pour le système visuel.

## Evidence on Hand

- Contrats et sources par salle (`src/data/learning.ts`) : Lupton, Unicode, HarfBuzz, etc.
- Audits : `.impeccable/audit/2026-09-15__atelier.md`, `.audit/`.
- Pas de témoignages, chiffres d’audience ni captures marketing à réutiliser. Ne pas en inventer.

## Product Principles

1. **Montrer le fichier, pas le mythe** — un substitut s’annonce.
2. **Le numéro porte l’ordre du cours** — les salles ne sont pas un dashboard.
3. **Local d’abord** — le travail survit sans compte ni réseau.
4. **Deux voix** — Plex pour l’atelier, la face du cours pour le contenu.
5. **Cours d’abord** — priorité aux explications et aux exemples annotés, préférence explicite de l’utilisateur. Les manipulations et preuves (note, JSON, glyphe, kit) complètent la lecture sans devenir une condition d’accès au cours.

## Accessibility & Inclusion

Inféré de la pratique actuelle, pas d’un audit légal signé : viser WCAG 2.2 AA sur le chrome (contraste, cibles 44 px, landmarks, `inert` du contrat fermé). Les toiles pédagogiques (Machine, raster, humeurs de spécimen) peuvent ignorer le thème OS. L’anglais d’interface n’est pas encore une surface supportée en production.
