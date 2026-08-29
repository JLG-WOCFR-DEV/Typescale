export type AnatomyTermId =
  | "stem"
  | "bowl"
  | "counter"
  | "serif"
  | "shoulder"
  | "aperture"
  | "terminal"
  | "crossbar"
  | "ear"
  | "loop"
  | "tail"
  | "ascender"
  | "descender"
  | "baseline"
  | "xheight"
  | "capheight"
  | "sidebearing";

export type AnatomyTerm = {
  id: AnatomyTermId;
  fr: string;
  termEn: string;
  glyphs: string;
  def: string;
  kind: "part" | "metric";
};

export const ANATOMY_GLYPHS = ["n", "o", "a", "e", "g", "R", "Q", "H", "d", "y"] as const;

export const ANATOMY_TERMS: AnatomyTerm[] = [
  {
    id: "stem",
    fr: "Aste",
    termEn: "Stem",
    glyphs: "n H d l",
    kind: "part",
    def: "Trait vertical principal. C’est l’épine du glyphe : hampe du d, jambages du n, montants du H.",
  },
  {
    id: "bowl",
    fr: "Pleine",
    termEn: "Bowl",
    glyphs: "o d b p q",
    kind: "part",
    def: "Forme courbe fermée qui enferme un contrepoinçon. L’o n’est presque que cela.",
  },
  {
    id: "counter",
    fr: "Contrepoinçon",
    termEn: "Counter",
    glyphs: "o e d a g",
    kind: "part",
    def: "Espace intérieur, blanc du poinçon. Sur le fichier, c’est un contour de winding opposé — pas un dessin à part.",
  },
  {
    id: "serif",
    fr: "Empattement",
    termEn: "Serif",
    glyphs: "n H",
    kind: "part",
    def: "Terminaison qui déborde de l’aste. Absent des linéales. Sur un substitut sans-serif, le terme n’a rien à montrer.",
  },
  {
    id: "shoulder",
    fr: "Épaule",
    termEn: "Shoulder",
    glyphs: "n h m u",
    kind: "part",
    def: "Arc qui relie deux astes. Sa tension dit souvent plus que le serif sur l’origine de la face.",
  },
  {
    id: "aperture",
    fr: "Ouverture",
    termEn: "Aperture",
    glyphs: "c e s a",
    kind: "part",
    def: "Brèche du contrepoinçon vers l’extérieur. Une ouverture étroite (Helvetica) n’est pas une ouverture Frutiger.",
  },
  {
    id: "terminal",
    fr: "Terminaison",
    termEn: "Terminal",
    glyphs: "a c r f",
    kind: "part",
    def: "Fin de trait libre : goutte, bec, coupe. Ce n’est pas un serif.",
  },
  {
    id: "crossbar",
    fr: "Barre",
    termEn: "Crossbar",
    glyphs: "e H A t f",
    kind: "part",
    def: "Trait horizontal qui traverse. Sur l’e, sa hauteur change la couleur du labeur.",
  },
  {
    id: "ear",
    fr: "Oreille",
    termEn: "Ear",
    glyphs: "g",
    kind: "part",
    def: "Appendice en haut à droite du g binoculaire. Un g linéaire (Futura, beaucoup d’écrans) n’en a pas.",
  },
  {
    id: "loop",
    fr: "Boucle",
    termEn: "Loop",
    glyphs: "g",
    kind: "part",
    def: "Contrebas du g binoculaire, sous la ligne de base, relié à la pleine par la liaison.",
  },
  {
    id: "tail",
    fr: "Queue",
    termEn: "Tail",
    glyphs: "Q R y j",
    kind: "part",
    def: "Prolongement sous ou hors du dessin principal. Le Q didone en fait un événement ; le Q géométrique, une barre.",
  },
  {
    id: "ascender",
    fr: "Hampe",
    termEn: "Ascender",
    glyphs: "d b h k l",
    kind: "metric",
    def: "Partie qui dépasse la hauteur d’x. La ligne d’ascendantes vient de hhea / OS/2, pas d’un 0,8 em inventé.",
  },
  {
    id: "descender",
    fr: "Jambage",
    termEn: "Descender",
    glyphs: "g y p q j",
    kind: "metric",
    def: "Partie sous la ligne de base. Ne pas confondre avec la queue du Q, qui peut rester au-dessus.",
  },
  {
    id: "baseline",
    fr: "Ligne de base",
    termEn: "Baseline",
    glyphs: "n",
    kind: "metric",
    def: "Ligne sur laquelle s’asseyent les lettres. y = 0 dans le fichier.",
  },
  {
    id: "xheight",
    fr: "Hauteur d’x",
    termEn: "x-height",
    glyphs: "x n e",
    kind: "metric",
    def: "Hauteur des bas-de-casse sans hampe. OS/2 sxHeight, à défaut le bbox du glyphe x.",
  },
  {
    id: "capheight",
    fr: "Hauteur de capitale",
    termEn: "Cap height",
    glyphs: "H",
    kind: "metric",
    def: "Hauteur des capitales. OS/2 sCapHeight. Ce n’est pas l’ascendante : le d monte souvent plus haut que le H.",
  },
  {
    id: "sidebearing",
    fr: "Approche",
    termEn: "Sidebearing",
    glyphs: "n o H",
    kind: "metric",
    def: "Blanc gauche et droit du glyphe, jusqu’à la chasse (advance). Ce n’est pas le crénage, qui est une paire.",
  },
];

export function preferredGlyph(term: AnatomyTerm, current: string): string {
  const first = term.glyphs.split(/\s+/)[0];
  if (term.glyphs.split(/\s+/).includes(current)) return current;
  return first;
}
