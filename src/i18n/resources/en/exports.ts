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
1. Prepare (15 min). Create a project in room 12 and name the family.
2. Draw (50 min). Build these reference letters in Regular in the editor:
{{references}}
   Set {{word}}. {{wordNote}}
3. Build the Bold (40 min). Start with the Regular. Thicken stems and open up counters.
   Keep the same contours and corresponding points in the same order.
4. Derive (30 min). {{derive}}
5. Proof (45 min). Export the Regular OTF in room 12. In room 13, inspect weights
   400, 550 and 700, check the joins, then export the variable TTF.
   Drop the file into room 15. Record the word, weight and correction it needs.

Optional: import atelier.json in room 12 if you drew in Figma.
To continue in Fontra, export the UFO sources and the two-master designspace.

Rooms
   11 Figma  ·  12 Font  ·  13 Variable  ·  14 Italic  ·  15 Proof  ·  16 Composition  ·  17 Sidebearings  ·  18 Optical size  ·  19 Neural
`,
    },
    checklist: {
        template: `Workshop checklist
{{regularRows}}
{{boldRows}}
[ ] Project saved
[ ] Static OTF exported in room 12
[ ] Interpolation checked at 400, 550 and 700 in room 13
[ ] Variable TTF exported and file proofed in room 15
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
Optional Figma workflow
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

Export the static OTF in room 12 and the variable TTF in room 13.
`,
    },
    fontmake: {
        readme: `Atelier TD — UFO sources

Pipeline for these UFO sources: with two masters, open {{stem}}.designspace in Fontra to continue editing.
The workshop exports the Regular OTF in room 12 and the variable TTF in room 13.

Optional external build (the second command requires both masters):
  pip install fontmake
  fontmake -u {{stem}}-Regular.ufo -o ttf --output-dir build
  fontmake -m {{stem}}.designspace -o variable --output-path {{stem}}-VF.ttf
`,
        pythonMissing: 'fontmake is not installed. pip install fontmake',
        pythonNoSource: 'Neither {{stem}}.designspace nor {{stem}}-Regular.ufo was found',
    },
} as const satisfies LocaleShape<typeof exportsFr>;
