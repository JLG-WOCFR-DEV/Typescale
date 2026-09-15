import type { LocaleShape } from '../../catalog-shape';
import { exportsFr } from '../fr/exports';

export const exportsEn = {
    localeName: 'English',
    localePicker: {
        label: 'Document language',
        fr: 'Français',
        en: 'English',
        bilingual: 'Français + English',
    },
    session: {
        substitute: 'Substitute: {{cssName}} — not {{substituteOf}}.\n{{note}}\n',
        file: 'File: {{cssName}}.\n',
        template: `Type workshop — {{faceName}} session
Suggested duration: 3 hours. Contemporary Publishing MA.

{{substitute}}
0. Install (10 min)
   Fontra Pak: https://fontra.xyz  (macOS and Windows)
   Figma → Plugins → Development → Import
     figma-plugin/manifest.json  (Atelier TD plugin)

1. Reference letters (50 min) — Regular only
{{references}}
   Proof word: {{word}}
   {{wordNote}}

2. Bold (40 min)
   Duplicate the Regular points, then thicken the stems.
   Do not add points or handles.

3. Derive (30 min)
   {{derive}}

4. Export (30 min)
   Plugin → Export atelier.json
   Room 12 → drop the file → Fontra package
   Drop Atelier.designspace onto Fontra Pak
   Verify interpolation on the reference letters
   Export → TTF  (the same file for Windows and macOS)

Fontra checklist
   [ ] Regular and Bold have the same number of points on every glyph
   [ ] Reference letters interpolate without twisting
   [ ] The TTF installs on both systems
   [ ] No icon-font plugin was used

Rooms
   11 Figma  ·  12 Font  ·  13 Variable  ·  14 Italic  ·  15 Proof  ·  16 Composition  ·  17 Sidebearings  ·  18 Optical size  ·  19 Neural
`,
    },
    checklist: {
        template: `Workshop checklist
{{regularRows}}
{{boldRows}}
[ ] atelier.json exported
[ ] Fontra interpolation checked
[ ] TTF installed
`,
        bold: '[ ] {{index}}. {{char}} Bold (matching points)',
    },
    figmaReadme: {
        references: `
Begin in this order: {{references}}
  Then: {{derive}}
  Proof word: {{word}} ({{wordNote}})
`,
        template: `Atelier TD — French character set
{{references}}
Figma
  1. Plugins → Development → Import figma-plugin/manifest.json
  2. Atelier TD → Import character set (atelier-figma.json in this folder)
  3. Frame grid: Layout grid → Grid → {{gridUnit}} px
     Snap to pixel. One font unit equals one pixel.
     Overshoot: {{overshoot}} px above x / cap and below the baseline.
  4. Draw the reference letters, Regular then Bold.
     Thicken stems; do not add points.
  5. Atelier TD → Export atelier.json → room 12.

Frame = advance × em size (ascent − descent = {{emSize}}).
UPM {{upm}}. Substitute: {{familyName}}.

Fontra Pak: https://fontra.xyz → drop Atelier.designspace → Export TTF.
`,
    },
    fontmake: {
        readme: `Atelier TD — UFO sources

Pipeline (one Figma → Fontra → TTF export):

  1. Draw     Figma, beginning with the family’s reference letters
              in the Reference tab, followed by the French character set.
              Regular + Bold with matching points
  2. Export   Atelier TD plugin → atelier.json → room 12
  3. Source   this folder: UFO + {{stem}}.designspace
  4. Validate Fontra Pak: drop {{stem}}.designspace
              https://fontra.xyz  (macOS and Windows)
  5. Font     In Fontra Pak: Export → TTF (or OTF)
              The TTF installs on Windows and macOS.

Without Fontra, from the command line:
  fontmake -u {{stem}}-Regular.ufo -o ttf --output-dir build
  fontmake -m {{stem}}.designspace -o variable --output-path {{stem}}-VF.ttf
  pip install fontmake

Fontra’s shaper previews text. It does not draw the letters.
`,
        pythonMissing: 'fontmake is not installed. pip install fontmake',
        pythonNoSource: 'Neither {{stem}}.designspace nor {{stem}}-Regular.ufo was found',
    },
} as const satisfies LocaleShape<typeof exportsFr>;
