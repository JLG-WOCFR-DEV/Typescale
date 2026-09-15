---
target: Atelier (shell + salles)
skill: impeccable 4.3.1
engine: 0.1.5
timestamp: 2026-09-15
total_score: 16
max_score: 20
p0_count: 0
p1_count: 0
p2_count: 1
previous_score: 15
previous_audit: .impeccable/audit/2026-09-15__atelier-rescore.md
---

Méthode : audit technique Impeccable 4.3.1, puis correctifs bornés (sans changer le parcours ni les toiles pédagogiques). Détecteur `src/` + live `http://127.0.0.1:1420` anatomie et spécimen (1280×800 et 390×844). Contraste mesuré dans Chrome.

# Audit technique — Atelier (après harden)

## Verdict d’intégrité

**Pass.** Papier, encre, rouge d’épreuve, Plex pour l’UI, faces de cours dans le spécimen. Les toiles (Machine, raster, humeurs) restent hors thème OS.

## Audit Health Score

| # | Dimension | Score | Finding principal |
|---|-----------|------:|-------------------|
| 1 | Accessibility | 4 | Texte preuve `--color-proof-text` **6,45:1** sur papier, **5,82:1** sur papier-2 ; plus de `low-contrast` live |
| 2 | Performance | 3 | Boot Plex + Garamond ; faces de salle à la demande |
| 3 | Responsive Design | 3 | H1 spécimen tient à 390 px ; cascade 72/120 en région scrollable nommée |
| 4 | Theming | 3 | Tokens + sombre + `forced-colors` ; canevas en hex, documentés |
| 5 | Implementation Integrity | 3 | Cohérent ; `disabled:opacity-*` encore sur quelques boutons inactifs |
| **Total** | | **16/20** | **Good** |

Delta vs 15/20 : **+1** (A11y 3→4). P1 anatomie levé.

## Executive Summary

- Score : **16/20** (Good)
- Issues : **0 P0 · 0 P1 · 1 P2**
- Top leftover : hex de canevas pédagogique (volontaire, Canvas Rule)
- Faux positifs live : `gray-on-color` crème sur bannière (4,56:1, opaque)

## Correctifs de cette passe

- Jeton `--color-proof-text` (`#9a1730` clair / `#e85d6c` sombre) pour tout texte d’exception. `--color-proof` reste fond, filet, SVG.
- Légendes Raster / Classification : `ink-muted` à la place de `opacity-50`. Écriture : `color-mix` sur la palette d’ère.
- Spécimen mobile : `clamp` plus bas, `overflow-wrap` ; cascade en `overflow-x-auto` (plus de `truncate` silencieux).

Mesure live Anatomie, chapitre « Visible forms » : `#9a1730` sur `#e6e3db` = **6,45:1**. Exemple canonique sur papier-2 = **5,82:1**. H1 « Garamond » à 390 px : `overViewport -20` (tient).

## Findings restants

### [P2] Canevas pédagogiques hors tokens OS

- **Location** : Machine, Raster, humeurs de spécimen, ères d’Écriture
- **Category** : Theming
- **Impact** : voulu (Canvas Rule). Ne pas inverser ces toiles.
- **Suggested command** : `$impeccable polish` seulement si un *nouveau* contrôle chrome y est posé.

### P3 / faux positifs

| Finding | Verdict |
| --- | --- |
| `gray-on-color` `#e6e3db` sur `#c41e3a` | Bannière substitut, **4,56:1** |
| `cream-palette` | Papier d’atelier |
| `hero-eyebrow-chip` Garalde | Classification Vox |
| `clipped-overflow-container` | Grille de salle / SVG anatomie |
| `disabled:opacity-40` | États disabled, pas du labeur |

## Positive findings

- Anatomie : suivant / précédent, Bowl, guides, toujours opérants après le jeton.
- Composition : couches Noms → Guillemets.
- Spécimen : saisie « Radeau » met à jour phrase + cascade.
- Détecteur live : **0** `low-contrast`, **0** `text-overflow` sur le spécimen 390 px.

## Actions recommandées

1. **[P2] `$impeccable polish`** — seulement si on touche encore aux toiles (Machine / Raster / ères).
2. Relancer `$impeccable audit` après un chantier VoiceOver réel (hors éditeur).

Pas de P1 ouvert. `$impeccable document` régénère `.impeccable/design.json` (sidecar en retard sur DESIGN.md) si besoin.
