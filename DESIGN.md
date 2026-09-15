---
name: Atelier
description: Atelier de cours typographique — papier d’épreuve, encre, rouge de correction.
colors:
    paper: '#e6e3db'
    paper-2: '#dcd8cf'
    ink: '#12110e'
    ink-soft: '#3c3933'
    ink-muted: '#625e56'
    paper-soft: '#b9b5ac'
    rule: '#12110e33'
    proof: '#c41e3a'
    proof-dim: '#9a1730'
    proof-text: '#9a1730'
    machine: '#2a2a28'
    machine-ink: '#d4cfc4'
    paper-dark: '#1a1814'
    paper-2-dark: '#221f1a'
    ink-dark: '#f1ece3'
    proof-dark: '#e85d6c'
    proof-text-dark: '#e85d6c'
typography:
    display:
        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif'
        fontSize: 'clamp(1.75rem, 3vw, 2.35rem)'
        fontWeight: 400
        lineHeight: 1.15
        letterSpacing: '-0.03em'
    headline:
        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif'
        fontSize: '1.375rem'
        fontWeight: 400
        lineHeight: 1.27
    title:
        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif'
        fontSize: '1.0625rem'
        fontWeight: 500
        lineHeight: 1.41
    body:
        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif'
        fontSize: '1rem'
        fontWeight: 400
        lineHeight: 1.45
    label:
        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif'
        fontSize: '0.75rem'
        fontWeight: 500
        lineHeight: 1.5
        letterSpacing: '0.16em'
rounded:
    none: '0px'
spacing:
    control: '44px'
    page-x: '32px'
    page-x-mobile: '20px'
    aside: '220px'
components:
    button-quiet:
        backgroundColor: 'transparent'
        textColor: '{colors.ink-soft}'
        rounded: '{rounded.none}'
        padding: '8px 12px'
        height: '{spacing.control}'
    button-quiet-hover:
        textColor: '{colors.ink}'
    button-active:
        backgroundColor: '{colors.ink}'
        textColor: '{colors.paper}'
        rounded: '{rounded.none}'
        height: '{spacing.control}'
    button-on-proof:
        backgroundColor: '{colors.proof}'
        textColor: '{colors.paper}'
        rounded: '{rounded.none}'
        padding: '10px 16px'
    input-line:
        backgroundColor: 'transparent'
        textColor: '{colors.ink}'
        rounded: '{rounded.none}'
        padding: '8px 0'
    nav-item:
        backgroundColor: 'transparent'
        textColor: '{colors.ink-soft}'
        rounded: '{rounded.none}'
        padding: '0 16px'
        height: '{spacing.control}'
    nav-item-current:
        backgroundColor: '{colors.ink}'
        textColor: '{colors.paper}'
        height: '{spacing.control}'
---

# Design System: Atelier

## Overview

**Creative North Star: "La salle d’épreuve"**

L’interface se comporte comme une feuille d’atelier : papier chaud, encre presque noire, rouge de correction pour ce qui n’est pas la face du cours. Rien n’est arrondi. Les salles sont numérotées parce que le parcours est un cours, pas un tableau de bord.

L’UI parle IBM Plex Sans. Les faces enseignées (Garamond, Jenson, Didot…) n’apparaissent que dans le spécimen, jamais dans le chrome. Un canevas pédagogique (Selectric, raster encre, humeur de spécimen) peut garder sa propre palette ; le chrome autour suit les tokens papier / encre / preuve.

**Key Characteristics:**

- Papier `#e6e3db` et encre `#12110e` comme couple unique de surface
- Rouge d’épreuve réservé à l’exception (substitut, focus SVG, statut)
- Coins à 0, filets 1px, pas d’ombre
- Cible tactile 44px (`min-h-11`) sur les contrôles de cours
- Thème sombre par `prefers-color-scheme` ; `forced-colors` mappe Canvas / CanvasText / Mark

## Colors

La palette est un couple papier–encre plus un rouge d’atelier. Pas de secondaire « marque ».

### Primary

- **Preuve** (`{colors.proof}`): bannière substitut, focus des zones SVG, pastilles d’état anatomique. Jamais un fond de page.
- **Preuve texte** (`{colors.proof-text}`): rouge lisible sur papier / papier-2 (`proof-dim` en clair, `proof` en sombre). Ne pas poser `{colors.proof}` comme couleur de texte.

### Neutral

- **Papier** (`{colors.paper}`): fond de l’application et texte sur preuve / encre inversée
- **Papier 2** (`{colors.paper-2}`): aside, contrat, barres
- **Encre** (`{colors.ink}`): texte, salle active, focus ring extérieur
- **Encre douce** (`{colors.ink-soft}`): labels, navigation inactive
- **Encre atténuée** (`{colors.ink-muted}`): méta moins prioritaire, toujours ≥ 4,5:1 sur papier
- **Filet** (`{colors.rule}`): séparations 1px

### Named Rules

**The Proof Rule.** Le rouge n’apparaît que pour une exception pédagogique ou un focus. Il ne décore pas. En _fond_, `{colors.proof}` + texte papier. En _texte_, `{colors.proof-text}` (≥ 4,5:1 sur papier-2).

**The Canvas Rule.** Un canevas d’enseignement (Machine `#2a2a28` / `#d4cfc4`, humeurs de spécimen, bitmap raster) peut ignorer le thème OS. Le chrome (titres de salle hors canevas, navigation, contrat) utilise `--color-*`.

**The No-Alpha Rule.** L’état inactif est une couleur de token (`ink-muted`, `machine-muted`), jamais `opacity-*` sur du texte.

## Typography

**Display Font:** la face du cours (spécimen uniquement)
**Body Font:** IBM Plex Sans (`--font-ui`)
**Label/Mono Font:** IBM Plex Sans en petites capitales trackées ; `ui-monospace` pour le source HTML

**Character:** Plex porte l’atelier. Les faces de cours portent le contenu. Les mélanger dans un bouton ou un libellé est une erreur.

### Hierarchy

- **Display** (400, `clamp(1.75rem, 3vw, 2.35rem)`, 1.15, tracking −0.03em): titres de salle
- **Headline** (400, 1.375rem): sous-titres de panneau
- **Title** (500, 1.0625rem): résumé de contrat, titre mobile
- **Body** (400, 1rem, 1.45): labeur d’interface ; mesure ~65ch dans les asides
- **Label** (500, 0.75–0.8125rem, tracking 0.14–0.18em, uppercase): groupes de salles, légendes

### Named Rules

**The Two-Voices Rule.** Plex pour l’UI. La face du cours uniquement dans le spécimen, les glyphes et les comparaisons.

**The Tracking Floor.** Tracking d’affichage ≥ −0.04em. Le tracking large est réservé aux labels uppercase courts.

## Layout

Colonne de salles fixe 220px à partir de `md` (768px). Mobile : barre collante + `dialog` latéral. Le contenu de salle est une grille 1 col puis `lg` 1.2fr / 0.8fr, padding horizontal 2rem (1.25rem sous `md`).

Rythme : groupes serrés (`gap-1` / `gap-2`), séparation de sections par filet + `py-8` / `py-10`. Cible minimale 44×44px.

Les tableaux larges (shaping, lab interface) scrollent dans un `overflow-x-auto` avec `tabIndex={0}`.

## Elevation & Depth

Pas d’ombres. La profondeur est tonale : papier vs papier-2 vs encre inversée. Un focus visible est un anneau encre 4px + outline papier 2px, pas un halo.

**The Flat-By-Default Rule.** Ni ombre, ni blur de chrome. Le blur `era-swap` n’existe que derrière `prefers-reduced-motion: no-preference`.

## Shapes

Tout est à angle droit. Filet 1px `var(--color-rule)`. Pas de radius, pas de pilule, pas de chip. Les radios pédagogiques sont des boutons rectangulaires soulignés d’un filet intérieur 2px encre.

## Components

### Buttons

- **Shape:** rectangle, 0 radius, hauteur ≥ 44px
- **Quiet:** texte encre douce, hover encre
- **Active / current page:** fond encre, texte papier
- **On proof:** fond preuve, texte papier **opaque** (jamais d’alpha)
- **Focus:** outline papier 2px + ombre encre 4px

### Inputs / Fields

- **Style:** fond transparent, soulignement encre, pas de boîte
- **Focus:** le ring global des contrôles
- Sur mobile, `font-size` ≥ 1rem pour éviter le zoom iOS

### Navigation

- Aside 220px, groupes uppercase micro, item `min-h-11`
- Mobile : `?` et `Salles` dans la barre ; liste dans un `dialog`
- Lien d’évitement : `preventDefault`, focus `#course-content`

### Substitute banner

Fond `--color-proof`, texte `--color-paper` sans opacité. C’est le seul ruban couleur du chrome.

### Machine canvas

Fond `--color-machine`, texte `--color-machine-ink`. Les inactifs utilisent `.machine-muted` (mélange 74/26), pas de `/50`.

## Do's and Don'ts

### Do:

- **Do** garder le papier et l’encre comme couple de surface, y compris en sombre (les tokens s’inversent).
- **Do** charger Plex + Garamond en critique ; les autres faces à la demande de la salle.
- **Do** numéroter les salles : le numéro porte l’ordre du cours.
- **Do** séparer canevas pédagogique et chrome par la Canvas Rule.

### Don't:

- **Don't** arrondir un bouton, une carte ou un champ.
- **Don't** mettre Inter / Fraunces / une face de cours dans le chrome.
- **Don't** fader du texte avec `opacity` pour dire « inactif ».
- **Don't** poser `--color-proof` comme couleur de texte (utiliser `--color-proof-text`).
- **Don't** utiliser le rouge d’épreuve comme fond de page ou comme marque décorative.
- **Don't** animer `width` / `height` hors de la salle Échelle, et jamais sous `prefers-reduced-motion`.
