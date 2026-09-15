export const exportsFr = {
    localeName: 'Français',
    localePicker: {
        label: 'Langue des documents',
        fr: 'Français',
        en: 'English',
        bilingual: 'Français + English',
    },
    session: {
        substitute: 'Substitut : {{cssName}} — pas {{substituteOf}}.\n{{note}}\n',
        file: 'Fichier : {{cssName}}.\n',
        template: `Atelier TD — séance {{faceName}}
Durée indicative : 3 h. Master édition contemporaine.

{{substitute}}
0. Installer (10 min)
   Fontra Pak : https://fontra.xyz  (macOS et Windows)
   Figma → Plugins → Development → Import
     figma-plugin/manifest.json  (plugin Atelier TD)

1. Lettres de référence (50 min) — Regular seulement
{{references}}
   Mot de preuve : {{word}}
   {{wordNote}}

2. Bold (40 min)
   Dupliquer les points du Regular. Épaissir les astes.
   On n’ajoute pas de point, pas d’anse.

3. Dériver (30 min)
   {{derive}}

4. Export (30 min)
   Plugin → Exporter atelier.json
   Salle 12 → déposer le fichier → Paquet Fontra
   Glisser Atelier.designspace sur Fontra Pak
   Vérifier l’interpolation des lettres de référence
   Export → TTF  (Windows et macOS, même fichier)

Checklist Fontra
   [ ] Regular et Bold : même nombre de points sur chaque glyphe
   [ ] Les lettres de référence interpolent sans torsion
   [ ] Le TTF s’installe sur les deux systèmes
   [ ] On n’a pas passé par un plugin d’icônes

Salles
   11 Figma  ·  12 Fonte  ·  13 Variable  ·  14 Italique  ·  15 Épreuve  ·  16 Composition  ·  17 Approche  ·  18 Optique  ·  19 Neural
`,
    },
    checklist: {
        template: `Checklist TD
{{regularRows}}
{{boldRows}}
[ ] atelier.json exporté
[ ] Fontra : interpolation OK
[ ] TTF installé
`,
        bold: '[ ] {{index}}. {{char}} Bold (mêmes points)',
    },
    figmaReadme: {
        references: `
Commencer par (dans l’ordre) : {{references}}
  Puis : {{derive}}
  Mot de preuve : {{word}} ({{wordNote}})
`,
        template: `Atelier TD — jeu français
{{references}}
Figma
  1. Plugins → Development → Import figma-plugin/manifest.json
  2. Atelier TD → Importer le jeu FR (ce dossier : atelier-figma.json)
  3. Grille du frame : Layout grid → Grid → {{gridUnit}} px
     Snap to pixel. 1 unité fichier = 1 pixel.
     Overshoot : {{overshoot}} px au-dessus du x / cap, sous la base.
  4. Dessiner les lettres de référence, Regular puis Bold.
     Épaissir les astes — ne pas ajouter de point.
  5. Atelier TD → Exporter atelier.json → salle 12.

Frame = chasse × corps (ascent − descent = {{emSize}}).
UPM {{upm}}. Substitut : {{familyName}}.

Fontra Pak : https://fontra.xyz → glisser Atelier.designspace → Export TTF.
`,
    },
    fontmake: {
        readme: `Atelier TD — sources UFO

Chaîne (un export Figma → Fontra → TTF) :

  1. Dessin   Figma, lettres de référence de la famille d’abord
              (onglet Référence), puis le jeu FR. Regular + Bold, mêmes points
  2. Export   Plugin Atelier TD → atelier.json → salle 12
  3. Source   ce dossier : UFO + {{stem}}.designspace
  4. Valider  Fontra Pak : glisser {{stem}}.designspace
              https://fontra.xyz  (macOS et Windows)
  5. Fonte    Dans Fontra Pak : Export → TTF (ou OTF)
              TTF s’installe sur Windows et macOS.

Sans Fontra, en ligne de commande :
  fontmake -u {{stem}}-Regular.ufo -o ttf --output-dir build
  fontmake -m {{stem}}.designspace -o variable --output-path {{stem}}-VF.ttf
  pip install fontmake

Le « shaper » de Fontra prévisualise le texte. Il ne dessine pas les lettres.
`,
        pythonMissing: "fontmake n'est pas installé. pip install fontmake",
        pythonNoSource: 'Pas de {{stem}}.designspace ni de {{stem}}-Regular.ufo',
    },
} as const;
