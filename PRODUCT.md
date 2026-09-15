# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Inféré du README et des contrats d’apprentissage : étudiantes et étudiants d’un **Master édition contemporaine et numérique**, en séance (amphi, TD, clé USB) ou en reprise hors ligne. Le job : observer, nommer et produire des décisions typographiques vérifiables, pas administrer une fonderie.

Public secondaire inféré : l’enseignante ou l’enseignant qui pilote le parcours numéroté et récupère des preuves (captures, JSON de progression, kit Figma/Fontra).

## Product Purpose

**Atelier** est un cours interactif en 22 salles (`00`–`21`). Il rend visible ce qu’une face _fait_ (spécimen, ductus, chasse, espaces Unicode, shaping) et ce qu’un projet _exporte_ (JSON portable, UFO, TTF).

Succès inféré : une salle se termine avec une observation nommée, un substitut distingué de la face étudiée, et un livrable conservable localement.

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

- 22 salles lazy-loadées depuis `src/rooms/registry.ts`.
- Faces OFL + import de polices de référence par projet.
- Progression de cours exportable JSON/CSV ; jusqu’à 20 jalons restaurables en salle Fonte.
- Workers pour contour / compile / cover ; budget bundle contrôlé.

Ouvert :

- Relecture éditoriale anglaise et parcours VoiceOver/NVDA réels ; le sélecteur de langue reste derrière `VITE_I18N_PREVIEW` en build public.
- Pilote pédagogique humain des contrats (rédigés, non encore validés en amphi).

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
5. **Preuve conservable** — une salle finit par un artefact (note, JSON, glyphe, kit).

## Accessibility & Inclusion

Inféré de la pratique actuelle, pas d’un audit légal signé : viser WCAG 2.2 AA sur le chrome (contraste, cibles 44 px, landmarks, `inert` du contrat fermé). Les toiles pédagogiques (Machine, raster, humeurs de spécimen) peuvent ignorer le thème OS. L’anglais d’interface n’est pas encore une surface supportée en production.
