export type FonteLayerId = "importer" | "ufo" | "compile";

export const FONTE_LAYERS: {
  id: FonteLayerId;
  title: string;
  en: string;
}[] = [
  { id: "importer", title: "Importer", en: "Import" },
  { id: "ufo", title: "UFO", en: "Source" },
  { id: "compile", title: "Compile", en: "TTF" },
];

export const FONTE_GLYPHS = ["n", "o", "H", "a"] as const; // noyau — le jeu FR est dans charset-fr

export const FONTE_COPY = {
  title: "Du SVG à la fonte",
  importer:
    "On importe d’abord les lettres de référence de la famille (onglet Référence). atelier.json ou un SVG. Les calques _guides et le fantôme sont ignorés. Regular ici ; Bold en salle 13.",
  ufo: "Le zip est un paquet Fontra : UFO + designspace. Glisser Atelier.designspace sur Fontra Pak (macOS / Windows). Fontra recharge si le dossier change.",
  compile:
    "Aperçu TTF ici (quelques glyphes). La fonte à installer, c’est l’export Fontra Pak → TTF, lisible sur Windows et macOS. OTF aussi. WOFF2, c’est le web.",
  honesty:
    "Figma dessine sur la grille. Fontra valide l’interpolation, puis exporte le TTF.",
  next: "Axe wght, salle 13. Italique, salle 14 — après le romain.",
};
