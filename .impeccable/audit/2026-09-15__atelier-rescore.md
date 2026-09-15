---
target: Atelier (shell + salles)
skill: impeccable 4.3.1
engine: 0.1.5
timestamp: 2026-09-15
total_score: 15
max_score: 20
p0_count: 0
p1_count: 1
p2_count: 3
previous_score: 12
previous_audit: .impeccable/audit/2026-09-15__atelier.md
---

Méthode : audit technique Impeccable 4.3.1 (pas une critique UX). Détecteur mécanique `impeccable detect --json` sur `src/` + `index.html` (19 hits, surtout faux positifs design-system), puis URL live `http://127.0.0.1:1420` (desktop 1280×800 : spécimen, anatomie, composition, machine, interface ; mobile 390×844 : spécimen, composition, anatomie). Vérification navigateur (chrome desktop, contrat, aide, EN preview, composition, machine, ductus mobile). Mesures de contraste calculées sur les tokens.

PRODUCT.md et DESIGN.md sont en place (schéma produit 1 ; north star « La salle d’épreuve »).

# Audit technique — Atelier (rescore)

## Verdict d’intégrité

**Pass.** Le chrome est un atelier numéroté (papier, encre, rouge d’épreuve, IBM Plex). Les faces de cours n’apparaissent que dans le spécimen. Les toiles pédagogiques (Machine, raster, humeurs) restent hors thème OS, conformément à DESIGN.md. Ce n’est pas une coquille SaaS.

Les P1 du 12/20 (bannière, composition mobile, Machine `/50`, 39 faces au boot, double nav, fuites d’aide/contrat) sont résolus en live. Il reste un vrai écart AA localisé : le rouge d’épreuve sur papier-2.

## Audit Health Score

| # | Dimension | Score | Finding principal |
|---|-----------|------:|-------------------|
| 1 | Accessibility | 3 | Label de chapitre Anatomie : preuve `#c41e3a` sur papier-2 `#dcd8cf` à **4,11:1** |
| 2 | Performance | 3 | Boot : IBM Plex Sans + EB Garamond ; Courier Prime chargé seulement en salle Machine |
| 3 | Responsive Design | 3 | Chrome exclusif md ; Composition lisible ; overflow display du spécimen à 390 px |
| 4 | Theming | 3 | Tokens + sombre + `forced-colors` ; canevas pédagogiques en hex, documentés |
| 5 | Implementation Integrity | 3 | Système cohérent ; `opacity-50` encore sur quelques légendes de salles |
| **Total** | | **15/20** | **Good** |

Bandes : 18–20 Excellent · 14–17 Good · 10–13 Acceptable · 6–9 Poor · 0–5 Critical.

Delta vs 12/20 : **+3** (A11y 2→3, Perf 2→3, Responsive 2→3). Theming et intégrité restent à 3.

## Executive Summary

- Score : **15/20** (Good), contre 12/20 (Acceptable)
- Issues : **0 P0 · 1 P1 · 3 P2** (P3 et faux positifs exclus)
- Top issues :
  1. Anatomie : libellé de chapitre en `--color-proof` sur `--color-paper-2` (4,11:1)
  2. Spécimen mobile : glyphes display qui débordent encore de 150 / 436 px
  3. Légendes `opacity-50` (Raster, Classification, Écriture)
- Suite : `$impeccable harden` (preuve sur papier-2 + alpha restant), `$impeccable adapt` (spécimen 390 px), `$impeccable polish`

Non couvert par cet audit (hors éditeur) : pilote pédagogique en amphi ; parcours VoiceOver / NVDA réel ; relecture éditoriale des 22 salles EN (le chrome EN preview dit bien **Atelier**).

---

## Findings détaillés

### [P1] Texte preuve sur papier-2 sous AA

- **Location** : `src/rooms/AnatomyPanels.tsx` l.115 (`text-(--color-proof)` sur fond aside papier-2). Même couple ailleurs (TdOrdre, Variable, Épreuve, Fonte…) dès que le rouge n’est plus sur papier ou sur fond preuve.
- **Category** : Accessibility
- **Impact** : le chapitre Anatomie (« Formes », etc.) est le premier texte de statut de la salle. À **4,11:1** il manque AA pour le labeur / caption. Le détecteur live le confirme : `4.1:1 — text #c41e3a on #dcd8cf` (`#/anatomie/garamond`).
- **WCAG** : 1.4.3 Contrast (Minimum) AA
- **Mesures** :
  - papier `#e6e3db` sur preuve `#c41e3a` (bannière) : **4,56:1** (AA)
  - preuve sur papier : **4,56:1**
  - preuve sur papier-2 : **4,11:1** (sous le seuil)
  - encre atténuée sur papier : **5,03:1**
- **Recommendation** : réserver `--color-proof` au fond (bannière) ou au filet. Sur papier-2, encre ou `--color-proof-dim` mesuré ≥ 4,5:1 ; ou poser le libellé sur un fond preuve avec texte papier opaque.
- **Suggested command** : `$impeccable harden`

### [P2] Spécimen mobile : display encore trop large

- **Location** : `src/rooms/SpecimenRoom.tsx` (hero display)
- **Category** : Responsive
- **Impact** : à 390×844 le détecteur mesure encore deux `span` qui débordent de **150 px** et **436 px**. La lecture du labeur et de la cascade reste possible ; le second spécimen monumental dépasse le cadre. Composition, elle, n’est plus illisible (P1 précédent levé).
- **WCAG** : 1.4.10 Reflow
- **Recommendation** : baisser encore le floor des `clamp` sous `md`, ou scroller le hero display dans un cadre nommé.
- **Suggested command** : `$impeccable adapt`

### [P2] Alpha encore utilisée pour des légendes

- **Location** : `RasterRoom.tsx` l.126–132 (`figcaption … opacity-50`) ; `ClassificationRoom.tsx` l.196 ; `WritingRoom.tsx` l.63 (`uppercase opacity-50`) et l.93 (`opacity: on ? 1 : 0.8` sur fond d’ère)
- **Category** : Accessibility / Implementation Integrity
- **Impact** : DESIGN.md interdit l’alpha sur le texte d’interface. Ces légendes retombent sous 4,5:1 dès que le fond n’est plus du papier (Raster bitmap, ère d’Écriture). Machine et bannière ont déjà basculé sur des tokens (`machine-muted`, papier opaque).
- **WCAG** : 1.4.3
- **Recommendation** : même geste que Machine — couleur mixée (`ink-muted` / equivalent canevas), pas `opacity-*`.
- **Suggested command** : `$impeccable harden`

### [P2] Hex de canevas pédagogique (documenté, pas à « tokeniser »)

- **Location** : Machine (`--color-machine`), Raster `PAPER`/`INK`, humeurs de spécimen, ères d’Écriture
- **Category** : Theming
- **Impact** : volontaire (Canvas Rule dans DESIGN.md). Le chrome autour (titres hors canevas, nav, contrat) suit les tokens. Risque : un nouveau contrôle posé *dans* le canevas avec `--color-ink` ou `opacity`.
- **Recommendation** : ne pas inverser les toiles. Vérifier que tout texte de chrome adjacent reste en tokens. Pas un chantier `document` : DESIGN.md existe.
- **Suggested command** : `$impeccable polish` (garde-fou, pas une réécriture)

### P3 / faux positifs (ne pas chasser le détecteur)

| Finding | Verdict |
| --- | --- |
| `gray-on-color` crème `#e6e3db` sur preuve | Faux positif. **4,56:1**, texte opaque. |
| `cream-palette` | Papier d’atelier, pas un beige IA. |
| `overused-font` / `design-system-font` Fraunces | Face d’enseignement (Raster / variable), pas l’UI. UI = IBM Plex. |
| `hero-eyebrow-chip` « Garalde · Claude Garamond » | Classification Vox. |
| `wide-tracking` 0.08 em | Labels uppercase. |
| `layout-transition` | `::details-content` / interpolation, pas une anim UI globale. |
| `line-length` ~106 car. Machine | Rangée machine à écrire. |
| `text-overflow` 17 px sur résumé de contrat | `truncate` volontaire du summary. |
| `body-text-viewport-edge` | Demos internes (Composition / Anatomie), pas le chrome. |
| `design-system-font-size` dans `rooms.ts` | Copy pédagogique (« 12 px »), pas du CSS. |
| Dialog mobile `<dialog>` fermé encore au DOM | Hors arbre a11y (snapshot interactif : 0 nav « Course rooms »). Moins grave que l’aide, qui est maintenant démontée. |

---

## P1/P2 du 12/20 — état

| Ancien finding | État live |
| --- | --- |
| Bannière substitut < 4,5:1 | **Levé.** Papier opaque sur preuve, **4,56:1** ; note sans alpha. |
| Composition mobile illisible | **Levé.** Desktop et 390 px : phrase, radios, couches lisibles ; `HtmlCode` dans une région scrollable. |
| Machine `/50` | **Levé.** `.machine-muted` ; inactifs lisibles. |
| 39 faces au boot | **Levé.** `document.fonts` spécimen : IBM Plex Sans, EB Garamond. Machine ajoute Courier Prime. |
| Contrat fermé dans l’arbre | **Levé.** Corps démonté si `!open` ; 0 heading « Objectifs » fermé, headings présents à l’ouverture. |
| Aide / palette fermées dans l’arbre | **Levé.** `CommandDialog` monté seulement si `commandDialogMode` ; 0 `dialog` commandes au repos. |
| Double nav « Salles du cours » | **Levé.** Desktop : 1 nav. Mobile fermé : 0 nav. Mobile ouvert : 1 nav. |
| Aide qui casse dans 220 px | **Levé.** `?` + libellé tronqué. |
| Ductus / onglets < 44 px | **En grande partie levé** (`min-h-11`). Reste l’alpha des légendes (P2 ci-dessus). |

---

## Patterns systémiques

1. **Le rouge d’épreuve comme *texte* sur papier-2** casse AA, alors qu’il passe comme *fond* (bannière).
2. **`opacity-*` pour l’inactif** n’existe plus sur Machine / bannière, mais survit en légendes de salles.
3. **Display monumental** reste un choix pédagogique ; le reflow 390 px n’est pas fini sur le spécimen.

## Positive findings

- Chrome exclusif `(min-width: 768px)` : plus de double landmark de cours.
- Aide et palette absentes de l’arbre tant qu’elles sont fermées ; focus restauré à la fermeture.
- Contrat : summary seul quand fermé ; export / objectifs seulement à l’ouverture.
- Boot fontes : Plex + Garamond ; face de salle à la demande.
- Bannière substitut AA ; `machine-muted` sans alpha.
- EN preview : marque **Atelier** / Typography, skip, salles, contrat, bannière. Les mots-épreuves restent en français.
- Lien d’évitement, `main` nommé, live region de salle, `forced-colors`, `prefers-reduced-motion` autour des vraies anims.
- Ductus mobile : radio o/n, Broad nib / Even stroke, slider d’angle qui se désactive en trait égal.

---

## Actions recommandées

1. **[P1] `$impeccable harden`** — preuve sur papier-2 (Anatomie et mêmes couples) ; remplacer l’`opacity-50` restant par des tokens.
2. **[P2] `$impeccable adapt`** — hero du spécimen à 390 px.
3. **[P2] `$impeccable polish`** — passer le canevas vs chrome, dialog mobile fermé, cibles restantes.

`$impeccable document` n’est plus bloquant (DESIGN.md existe). Le sidecar `.impeccable/design.json` est en retard sur DESIGN.md : un `document` le régénère si besoin.
