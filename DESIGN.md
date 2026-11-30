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
    specimen-default:
        fontFamily: 'Inter, system-ui, sans-serif'
        fontWeight: 400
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
        lineHeight: 1.5
    label:
        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif'
        fontSize: '0.875rem'
        fontWeight: 500
        lineHeight: 1.43
        letterSpacing: '0.16em'
rounded:
    none: '0px'
spacing:
    control: '44px'
    page-x: '32px'
    page-x-mobile: '20px'
    aside: '240px'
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
    button-icon:
        backgroundColor: 'transparent'
        textColor: '{colors.ink}'
        rounded: '{rounded.none}'
        padding: '0'
        height: '{spacing.control}'
        width: '{spacing.control}'
---

# Design System: Atelier

## Overview

**Creative North Star: "La salle d’épreuve"**

L’interface se comporte comme une feuille d’atelier : papier chaud, encre presque noire, rouge de correction pour ce qui n’est pas la face du cours. Rien n’est arrondi. Les salles sont numérotées parce que le parcours est un cours, pas un tableau de bord.

L’UI parle IBM Plex Sans. Les faces enseignées (Garamond, Jenson, Didot…) n’apparaissent que dans le spécimen, jamais dans le chrome. Un canevas pédagogique (Selectric, raster encre, humeur de spécimen, livre) peut garder sa propre palette ; le chrome autour suit les tokens papier / encre / preuve.

**Key Characteristics:**

- Papier `#e6e3db` et encre `#12110e` comme couple unique de surface
- Rouge d’épreuve réservé à l’exception (substitut, focus SVG, statut)
- Coins à 0, filets 1px, pas d’ombre dans le chrome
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

**The Canvas Rule.** Un canevas d’enseignement (Machine `#2a2a28` / `#d4cfc4`, humeurs de spécimen, bitmap raster, scène du livre) peut ignorer le thème OS. Le chrome (titres de salle hors canevas, navigation, contrat) utilise `--color-*`.

**The No-Alpha Rule.** L’état inactif est une couleur de token (`ink-muted`, `machine-muted`), jamais `opacity-*` sur du texte.

## Typography

**Display Font:** la face du cours (spécimen uniquement)
**Default Specimen Font:** Inter, embarquée en romain, italique et gras ; les exemples conservent la famille active. Les liens explicites et séances mémorisées gardent leur famille.
**Body Font:** IBM Plex Sans (`--font-ui`)
**Label/Mono Font:** IBM Plex Sans en petites capitales trackées ; `ui-monospace` pour le source HTML

**Character:** Plex porte l’atelier. Les faces de cours portent le contenu. Les mélanger dans un bouton ou un libellé est une erreur.

### Hierarchy

- **Display** (400, `clamp(1.75rem, 3vw, 2.35rem)`, 1.15, tracking −0.03em): titres de salle
- **Headline** (400, 1.375rem): sous-titres de panneau
- **Title** (500, 1.0625rem): résumé de contrat, titre mobile
- **Body** (400, 1rem, 1.5): labeur d’interface ; mesure ~65ch dans les asides
- **Label** (500, 0.875rem, tracking 0.14–0.18em, uppercase): groupes de salles, légendes

### Named Rules

**The Two-Voices Rule.** Plex pour l’UI. La face du cours uniquement dans le spécimen, les glyphes et les comparaisons.

**The Tracking Floor.** Tracking d’affichage ≥ −0.04em. Le tracking large est réservé aux labels uppercase courts.

## Layout

Colonne de salles fixe 240px à partir de `md` (768px). Mobile : barre collante + `dialog` latéral. Le contenu de salle est une grille 1 col puis `lg` 1.2fr / 0.8fr, padding horizontal 2rem (1.25rem sous `md`).

Rythme : groupes serrés (`gap-1` / `gap-2`), séparation de sections par filet + `py-8` / `py-10`. Cible minimale 44×44px.

Les commandes auxiliaires sont regroupées dans Ressources et Réglages, fermés au démarrage et mutuellement exclusifs. La famille active reste accessible. Les options défilent dans une hauteur bornée ; la liste conserve au moins 176px. À partir de 600px de largeur et sous 500px de hauteur, le dialogue mobile place les salles et les commandes dans deux colonnes. Sur ordinateur, panneaux fermés à 1265 × 712, au moins six lignes de salles restent complètes.

Le Spécimen donne la priorité au titre de la famille ; le champ de texte libre suit le premier spécimen. Le confort de lecture reste global dans Réglages, avec les modes Standard, Confort et Projection.

Le comparateur A/B de Spécimen s’ouvre depuis une bande de commandes avant le spécimen. A conserve la fonte épinglée, B suit la famille active et dispose de son propre sélecteur. « Permuter A et B » échange les copies exactes des deux fontes et sélectionne la nouvelle B dans le cours, en conservant le texte et le corps ; le bouton conserve le focus et reste utilisable pour revenir à l’ordre précédent. Les deux colonnes partagent le texte, le corps, l’interligne et la surface papier ; leurs en-têtes s’alignent. Sous `md`, A puis B se suivent à largeur identique. Le nom de la fonte réellement rendue et sa provenance restent visibles. La comparaison est sauvegardée localement dans ce navigateur et survit aux navigations comme aux rechargements, y compris les fichiers romains importés. Un message discret distingue enregistrement en cours, sauvegarde réussie et échec récupérable. Au rechargement, B retrouve la famille choisie ; les changements suivants de famille active continuent de piloter B. Fermer la comparaison supprime également sa sauvegarde. Le bouton « Exporter en PNG » produit un diptyque autonome avec les noms et la provenance des fontes réellement rendues, le corps et le texte partagés. L’image garde deux colonnes sur mobile, reprend les couleurs du thème courant et attend les fichiers exacts ; les états de création, de téléchargement lancé et d’erreur récupérable sont explicites. « Exporter en PDF » utilise le même rendu sur des pages A4 paysage. Les deux colonnes, leurs noms et le corps restent visibles sur chaque page ; les textes longs sont coupés entre les lignes et les pages sont numérotées. Le PDF capture une image sans perte en haute résolution pour préserver les coupes importées et le façonnage du navigateur, sans intégrer les fichiers de police.

Le cadre de lecture partagé des cours Maquette, Livre et Édition occupe la largeur de la salle. Introduction, sommaire repliable, chapitres séparés par filets et atelier facultatif forment une progression continue ; les explications restent à 70ch au maximum. Les comparaisons de page passent de deux colonnes à une sous 700px. Dans Livre, scène et définition se suivent sous 900px ; les pages HTML se suivent sous 560px. Les commandes se replient sur plusieurs lignes et suivent les trois préférences de lecture.

Les tableaux larges (shaping, lab interface) scrollent dans un `overflow-x-auto` avec `tabIndex={0}`.

## Elevation & Depth

Le chrome reste sans ombres décoratives. Sa profondeur est tonale : papier vs papier-2 vs encre inversée. Un focus visible est un anneau encre 4px + outline papier 2px, pas un halo.

**The Flat-By-Default Rule.** Ni ombre, ni blur de chrome. Le blur `era-swap` n’existe que derrière `prefers-reduced-motion: no-preference`.

**The Book Material Rule.** Matières mates, courbure du papier et ombre de contact sont limitées au canevas du livre pour expliquer sa construction. Cette exception ne crée aucun token d’élévation pour le chrome : commandes, définitions et schéma HTML/2D restent papier–encre, plats et à angles droits.

## Shapes

Tout est à angle droit. Filet 1px `var(--color-rule)`. Pas de radius, pas de pilule, pas de chip. Les radios pédagogiques sont des boutons rectangulaires soulignés d’un filet intérieur 2px encre.

## Components

### Buttons

- **Shape:** rectangle, 0 radius, hauteur ≥ 44px
- **Quiet:** texte encre douce, hover encre
- **Active / current page:** fond encre, texte papier
- **On proof:** fond preuve, texte papier **opaque** (jamais d’alpha)
- **Focus:** outline papier 2px + ombre encre 4px

### Icon actions

Des pictogrammes locaux rendent les actions courantes compactes sans changer la voix du chrome.

- **Drawing:** SVG Carbon 11.90.0 sélectionnés, dessin de 20 × 20px, couleur héritée de l’encre. Le SVG est décoratif (`aria-hidden`, non focalisable) ; aucun paquet d’icônes ni téléchargement d’exécution. Licence Apache-2.0 conservée dans `licenses/carbon-icons.txt`.
- **Control:** rectangle de 44 × 44px, fond transparent, filet 1px, coins à 0 ; au survol, papier-2 et bordure encre. Le focus du chrome reste visible.
- **Name:** les actions iconiques seules sont fermer, ouvrir l’aide clavier, orienter, zoomer et réinitialiser. Leur nom d’action FR/EN reste porté par le bouton.
- **Tooltip:** un seul libellé visible à la fois au focus ou au survol, y compris entre commandes voisines. L’infobulle reste survolable et Échap la ferme sans empêcher la fermeture du dialogue.
- **Icon with text:** recherche, Ressources, Réglages et téléchargements gardent un libellé visible. Les exports affichent leur format court JSON, ZIP ou CSS avec l’icône de téléchargement ; le format reste une information utile à la décision.

### Inputs / Fields

- **Style:** fond transparent, soulignement encre, pas de boîte
- **Focus:** le ring global des contrôles
- Sur mobile, `font-size` ≥ 1rem pour éviter le zoom iOS

### Navigation

- Aside 240px, groupes uppercase micro, item `min-h-11`
- Famille active accessible ; Ressources et Réglages repliés, un panneau ouvert au maximum
- Ressources : polices de référence, atlas, guide ; Réglages : lecture et langue sous le garde de prévisualisation
- Ressources et Réglages gardent icône et libellé : en colonne dans l’aside à partir de 768px, sur une ligne dans le dialogue mobile, y compris en paysage
- Recherche visible avec icône et libellé ; aide par icône clavier ou raccourci `?`, palette par `⌘/Ctrl K`
- Recherche par notions, titres, résumés et objectifs FR/EN, insensible aux accents et à la ponctuation. Les résultats filtrés occupent une colonne et présentent le numéro, le titre et les notions abordées ; le nom accessible reste court, les notions forment sa description.
- Le premier objectif reste visible au-dessus du contrat repliable, en Plex sur papier-2. Les prérequis et les renvois numérotés de continuation sont des liens soulignés. Le pied de chaque salle propose les salles précédente/suivante sans boucler aux extrémités ; tous ces liens conservent la famille active et la langue.
- Mobile : icône clavier et `Salles` dans la barre ; liste dans un `dialog`, avec boucle Tab et retour au déclencheur après Échap
- Lien d’évitement : `preventDefault`, focus `#course-content`
- Liens entre cours : focus au contenu et défilement au début ; enregistrer la page sortante dans l’historique avant de la remplacer. Précédent/suivant conservent la restauration native.

### Substitute banner

Fond `--color-proof`, texte `--color-paper` sans opacité. C’est le seul ruban couleur du chrome.

### Recovery and resume

La récupération est annoncée globalement, avec une action explicite de téléchargement de l’original. Le statut mémoire explique la limite rencontrée. À capacité maximale, un panneau remplace l’atelier et permet de rejoindre Fonte pour gérer les projets existants. Les cours Maquette, Livre et Édition conservent leur entrée en lecture ; leur atelier facultatif porte ce panneau seulement si la famille ne dispose pas de projet. Aucun identifiant n’est évincé automatiquement.

La reprise de séance est une action volontaire sur l’accueil : salle, numéro et famille accompagnent le bouton. Un lien avec hash garde la priorité.

### Reading course

Le cadre partagé conserve le titre de salle, l’introduction, le sommaire et le rythme de filets du système. Les explications et commandes utilisent Plex ; les exemples utilisent la famille active. Les liens du sommaire placent le focus au chapitre sans changer le hash ; le retour rouvre le sommaire et vise son bouton. L’entrée dans l’atelier et le retour au cours placent le focus au titre. Les contrôles gardent une cible de 44px ; leur focus associe outline papier 2px et anneau encre 3px.

### Book teaching canvas

La scène mate montre des constructions distinctes : carton toilé avec chasse et cahiers cousus, couverture souple et collage pour le broché. Le fond matériel reste limité au canevas ; les contrôles nommés gardent les couleurs et angles du chrome. La sélection d’une partie affiche un seul repère numéroté, associé à une définition HTML. Dans le schéma, un trait de rappel situe la partie sans masquer l’assemblage.

Les commandes iconiques du livre forment deux groupes nommés : orientation, puis zoom et réinitialisation. À 390px, les quatre commandes d’orientation puis les trois de zoom/réinitialisation occupent 100px de hauteur, avec des cibles de 44 × 44px dans les trois préférences de lecture. Les vues Fermé, Ouvert et Vue éclatée gardent leur texte visible.

Les menus de construction, de repères, de parties et de finition utilisent `--text-ui-control` : 16, 18 ou 20 px selon la préférence globale, sans modifier l’échelle du modèle.

**The Book Equivalence Rule.** Les pages HTML et le schéma 2D partagent le contenu de la scène ; toutes les explications restent accessibles sans WebGL. L’état de chargement ou d’échec est nommé, et les couleurs forcées utilisent le schéma. Aucun apprentissage ne dépend du rendu 3D.

**The Local Motion Rule.** Les flèches du visualiseur orientent le livre sans changer de salle. Les boutons reproduisent orientation, zoom et feuilletage ; le glissement vertical reste disponible pour lire. Le feuilletage animé (900ms) respecte `prefers-reduced-motion` et le rendu s’arrête au repos.

### Machine canvas

Fond `--color-machine`, texte `--color-machine-ink`. Les inactifs utilisent `.machine-muted` (mélange 74/26), pas de `/50`.

Le diagramme conserve les chasses réelles. Chaque rangée possède aussi un sélecteur natif nommé « Caractère inspecté », en Plex, d’au moins 44 px de hauteur et limité à la largeur disponible. Les occurrences répétées sont distinguées par leur position ; sélectionner dans l’un des contrôles synchronise l’autre.

## Do's and Don'ts

### Do:

- **Do** garder le papier et l’encre comme couple de surface, y compris en sombre (les tokens s’inversent).
- **Do** charger Plex + Inter en critique ; les autres faces, dont Garamond, à la demande de la salle.
- **Do** numéroter les salles : le numéro porte l’ordre du cours.
- **Do** séparer canevas pédagogique et chrome par la Canvas Rule.
- **Do** conserver une définition HTML et un repère unique qui laisse visible la partie étudiée du livre.

### Don't:

- **Don't** arrondir un bouton, une carte ou un champ.
- **Don't** mettre Inter / Fraunces / une face de cours dans le chrome.
- **Don't** fader du texte avec `opacity` pour dire « inactif ».
- **Don't** poser `--color-proof` comme couleur de texte (utiliser `--color-proof-text`).
- **Don't** utiliser le rouge d’épreuve comme fond de page ou comme marque décorative.
- **Don't** animer `width` / `height` hors de la salle Échelle, et jamais sous `prefers-reduced-motion`.
