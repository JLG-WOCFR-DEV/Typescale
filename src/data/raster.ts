export type RasterLayerId = "pixels" | "hinting" | "opsz";

export const RASTER_LAYERS: { id: RasterLayerId; title: string; termEn: string }[] =
  [
    { id: "pixels", title: "Pixels", termEn: "Aliasing" },
    { id: "hinting", title: "Hinting", termEn: "Hinting" },
    { id: "opsz", title: "opsz", termEn: "Optical size" },
  ];

export const RASTER_PX = [11, 14, 21] as const;

export const RASTER_GLYPHS = ["n", "o", "a"] as const;

export const RASTER_COPY = {
  title: "L’écran n’est pas le plomb",
  pixels:
    "Le contour est continu. La dalle est une grille. À 11 px, une lettre est une poignée de carrés. Le gris n’est pas de l’encre : c’est l’antialiasing du navigateur.",
  hinting:
    "Le hinting TrueType forçait les fûts sur la grille, pour Windows et le CRT. Core Text n’applique presque plus ces programmes. Ce woff2 n’en embarque pas que l’on puisse lire ici. Le seuil ci-contre n’est pas du hinting : c’est un binaire pédagogique.",
  opsz:
    "Même corps CSS, autre dessin. opsz 9 à 11 px : un labeur. opsz 144 à 11 px : un titrage trop fin, pas un zoom. L’axe suit la taille si on le laisse faire ; le forcer est une erreur de labeur.",
  honesty:
    "Un carré = un pixel CSS, pas un point de dalle. Le dpr de cet écran est indiqué. Canvas, pas Core Text : c’est le rasteriseur 2D du navigateur.",
  next: "L’approche et le crénage, salle 08. Ici, on n’a pas encore l’espace entre les lettres : on a l’espace entre les pixels.",
};

export const PAPER = "#e6e3db";
export const INK = "#12110e";
export const PAPER_RGB = [230, 227, 219] as [number, number, number];
export const INK_RGB = [18, 17, 14] as [number, number, number];
