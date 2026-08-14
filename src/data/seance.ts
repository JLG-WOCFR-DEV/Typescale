import type { Face } from "./library";
import { ordreFor, type TdOrdre } from "./td-ordre";

export function seanceText(face: Face, ordre: TdOrdre = ordreFor(face)): string {
  const subst = face.substitute
    ? `Substitut : ${face.cssFamily.split(",")[0].replace(/"/g, "")} — pas ${face.substitute.of}.\n${face.substitute.note}\n`
    : `Fichier : ${face.cssFamily.split(",")[0].replace(/"/g, "")}.\n`;
  const refs = ordre.start
    .map((s, i) => `  ${i + 1}. ${s.char}  — ${s.why}`)
    .join("\n");
  return `Atelier TD — séance ${face.name}
Durée indicative : 3 h. Master édition contemporaine.

${subst}
0. Installer (10 min)
   Fontra Pak : https://fontra.xyz  (macOS et Windows)
   Figma → Plugins → Development → Import
     figma-plugin/manifest.json  (plugin Atelier TD)

1. Lettres de référence (50 min) — Regular seulement
${refs}
   Mot de preuve : ${ordre.word}
   ${ordre.wordNote}

2. Bold (40 min)
   Dupliquer les points du Regular. Épaissir les astes.
   On n’ajoute pas de point, pas d’anse.

3. Dériver (30 min)
   ${ordre.derive}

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
`;
}

export function checklistText(ordre: TdOrdre): string {
  return `Checklist TD
${ordre.start.map((s, i) => `[ ] ${i + 1}. ${s.char} Regular`).join("\n")}
${ordre.start.map((s, i) => `[ ] ${i + 1}. ${s.char} Bold (mêmes points)`).join("\n")}
[ ] atelier.json exporté
[ ] Fontra : interpolation OK
[ ] TTF installé
`;
}
