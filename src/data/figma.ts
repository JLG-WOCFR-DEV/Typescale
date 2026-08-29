export type FigmaLayerId = "cadran" | "calques" | "exporter";

export const FIGMA_LAYERS: {
  id: FigmaLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "cadran", title: "Cadran", termEn: "Em square" },
  { id: "calques", title: "Calques", termEn: "Regular / Bold" },
  { id: "exporter", title: "Kit TD", termEn: "Workshop pack" },
];

export const FIGMA_COPY = {
  title: "Par où commencer",
  cadran:
    "On ne dessine pas a–z d’un coup. Chaque famille a ses lettres de référence — onglet Référence, dans l’ordre. Le frame, c’est la chasse × le corps. Grille UPM, snap to pixel, overshoot en pointillés.",
  calques:
    "Regular puis Bold, sur les lettres de référence d’abord. Même nombre de points. Le Bold épaissit les astes. Le mot sous le cadran n’est pas Hamburgevons : c’est le mot qui juge cette famille.",
  exporter:
    "Kit TD : SEANCE.txt (3 h, ordre de cette famille), checklist, atelier-figma.json. Plugin → Importer le jeu FR. On dessine les lettres de référence d’abord. Puis Exporter atelier.json → salle 12.",
  honesty:
    "Le fantôme est le substitut du cours. Figma dessine. Fontra valide et exporte le TTF.",
  next: "Dessiner les lettres de référence, puis dériver. Italique, salle 14 — après le romain.",
};
