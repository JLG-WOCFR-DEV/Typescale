export type VariableLayerId = "masters" | "axe" | "fontmake";

export const VARIABLE_LAYERS: {
  id: VariableLayerId;
  title: string;
  en: string;
}[] = [
  { id: "masters", title: "Masters", en: "Masters" },
  { id: "axe", title: "Axe", en: "Axis" },
  { id: "fontmake", title: "fontmake", en: "Compile" },
];

export const VARIABLE_COPY = {
  title: "Deux dessins, un axe",
  masters:
    "On interpolera d’abord les lettres de référence de la famille. Regular et Bold : même nombre de points. Le Bold épaissit les astes — ce n’est pas un second dessin.",
  axe: "Le curseur montre l’interpolation. Le mot de preuve change avec la famille. Instance TTF = une graisse figée. La VF, c’est Fontra / fontmake.",
  fontmake:
    "Zip → Fontra Pak → vérifier que les lettres de référence interpolent → Export TTF. Windows et macOS installent le même fichier.",
  honesty:
    "Si Figma a ajouté des points sur le Bold, Fontra refusera l’axe. On corrige les calques, on réexporte atelier.json.",
  next: "L’italique n’est pas ce romain penché. Salle 14.",
};

export const FONTMAKE_CMD =
  "fontmake -m Atelier.designspace -o variable --output-path Atelier-VF.ttf";
