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
1. Préparer (15 min). En salle 12, créez un projet et nommez la famille.
2. Dessiner (50 min). Construisez ces lettres en Regular dans l’éditeur :
{{references}}
   Composez {{word}}. {{wordNote}}
3. Construire le Bold (40 min). Partez du Regular. Épaississez les fûts et ouvrez les contreformes.
   Gardez les mêmes contours et les points correspondants dans le même ordre.
4. Dériver (30 min). {{derive}}
5. Éprouver (45 min). Exportez le Regular en OTF (salle 12). En salle 13, parcourez
   les graisses 400, 550 et 700, vérifiez les jonctions, puis exportez le TTF variable.
   Déposez le fichier à tester en salle 15. Notez le mot, la graisse et la correction à faire.

Option : si vos contours viennent de Figma, importez atelier.json en salle 12.
Pour continuer dans Fontra, exportez les sources UFO et le designspace des deux masters.

Salles
   11 Figma  ·  12 Fonte  ·  13 Variable  ·  14 Italique  ·  15 Épreuve  ·  16 Composition  ·  17 Approche  ·  18 Optique  ·  19 Neural
`,
    },
    checklist: {
        template: `Checklist TD
{{regularRows}}
{{boldRows}}
[ ] Projet sauvegardé
[ ] OTF statique exporté en salle 12
[ ] Interpolation vérifiée à 400, 550 et 700 en salle 13
[ ] TTF variable exporté et fichier éprouvé en salle 15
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
Parcours facultatif dans Figma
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

En salle 12, exportez l’OTF statique. En salle 13, exportez le TTF variable.
`,
    },
    fontmake: {
        readme: `Atelier TD — sources UFO

Ce paquet contient les sources UFO. Avec deux masters, ouvrez {{stem}}.designspace dans Fontra pour reprendre le dessin.
Dans l’atelier, la salle 12 exporte directement le Regular en OTF et la salle 13 le TTF variable.

Compilation externe facultative (la seconde commande demande les deux masters) :
  pip install fontmake
  fontmake -u {{stem}}-Regular.ufo -o ttf --output-dir build
  fontmake -m {{stem}}.designspace -o variable --output-path {{stem}}-VF.ttf
`,
        pythonMissing: "fontmake n'est pas installé. pip install fontmake",
        pythonNoSource: 'Pas de {{stem}}.designspace ni de {{stem}}-Regular.ufo',
    },
} as const;
