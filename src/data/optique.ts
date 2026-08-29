export type OptiqueLayerId = "zoom" | "paire" | "approche";

export const OPTIQUE_LAYERS: {
  id: OptiqueLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "zoom", title: "Zoom", termEn: "Scale" },
  { id: "paire", title: "Paire", termEn: "opsz" },
  { id: "approche", title: "nnnn", termEn: "Spacing" },
];

export const OPTIQUE_COPY = {
  title: "Ce n’est pas un zoom",
  zoom: "Même dessin, autre corps. Le n à 12 px et le n à 72 px sont homothétiques. Agrandir un labeur ne fait pas un titrage.",
  paire:
    "Deux dessins, même corps CSS. opsz 9 a plus de chair, un x plus haut, des contre-formes ouvertes. opsz 144 affine, contraste, serre. Un titrage n’est pas un labeur photographié.",
  approche:
    "L’unité du n change avec le corps optique. nnnn à opsz 9 n’a pas les talus de nnnn à opsz 144. On espace chaque master, on n’hérite pas.",
  honesty:
    "Fraunces OFL, axe opsz réel. Ce n’est pas le Garamond du cours. La 06 montrait le curseur ; la 07, le pixel. Ici on juge le dessin. fontkit ne produit pas ces contours : c’est le navigateur qui interpole.",
  next: "Les réseaux, salle 19. Ici, on a séparé le zoom de l’optique.",
  html: `<p style="font-size:72px;font-variation-settings:'opsz' 9">nnnn</p>
<p style="font-size:72px;font-variation-settings:'opsz' 144">nnnn</p>`,
};

export const FRAUNCES_VAR = '"Fraunces Variable", Fraunces, Georgia, serif';
