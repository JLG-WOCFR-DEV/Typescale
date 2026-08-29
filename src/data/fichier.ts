export type FileLayerId = "contours" | "tables" | "variable";

export const FILE_LAYERS: { id: FileLayerId; title: string; termEn: string }[] = [
  { id: "contours", title: "Contours", termEn: "Outlines" },
  { id: "tables", title: "Tables", termEn: "Tables" },
  { id: "variable", title: "Variable", termEn: "Variable" },
];

export const FILE_GLYPHS = ["a", "g", "o", "R", "n"] as const;

export const FILE_COPY = {
  title: "Le fichier n’est pas la lettre",
  contours:
    "WOFF2 est une enveloppe. Dedans, le dessin est presque toujours TrueType : une courbe, un point de contrôle. Le Bézier cubique d’Illustrator, c’est CFF — une autre table.",
  tables:
    "Un OpenType est un annuaire. name, OS/2, hmtx, glyf ou CFF, GPOS. On lit ce qui est dans ce fichier, pas un schéma générique.",
  variable:
    "La table fvar dit les axes. L’interpolation, ici, est celle du navigateur : fontkit lit fvar sur ce woff2, mais n’instancie pas le glyphe. On ne dessine pas une variation que le parseur n’a pas produite.",
  honesty:
    "Fraunces variable, OFL (Undercase Type). L’instance 400 du cours n’a pas de fvar : c’est un autre fichier, statique.",
  next: "L’aliasing et le hinting, salle 07. L’axe opsz n’est pas un zoom.",
};

export const OUTLINE_LABEL: Record<string, string> = {
  quadratic: "TrueType · quadratique",
  cubic: "CFF · cubique",
  mixed: "Mixte",
  empty: "Pas de dessin",
};
