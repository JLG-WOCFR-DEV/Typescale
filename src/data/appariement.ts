import { FACES, VOX_LABEL, type Face, type VoxClass } from "./library";
import { FACE_FILES } from "./font-files";

export type PairLayerId = "voix" | "xheight" | "pieges";

export const PAIR_LAYERS: { id: PairLayerId; title: string; termEn: string }[] = [
  { id: "voix", title: "Voix", termEn: "Voices" },
  { id: "xheight", title: "Hauteur d’x", termEn: "x-height" },
  { id: "pieges", title: "Pièges", termEn: "Traps" },
];

const SERIF: VoxClass[] = [
  "humane",
  "garalde",
  "reale",
  "didone",
  "mecane",
];

export function defaultPartnerId(face: Face): string {
  if (SERIF.includes(face.vox) || face.vox === "mono") return "helvetica";
  return "garamond";
}

export function sameFontFile(a: string, b: string): boolean {
  return FACE_FILES[a] === FACE_FILES[b];
}

export const PAIR_SUGGEST = [
  "helvetica",
  "franklin",
  "futura",
  "didot",
  "courier",
  "garamond",
  "gill",
] as const;

export const PAIR_PAGE = {
  titre: "Faire cohabiter",
  labeur:
    "On ne compose pas un livre comme on compose un écran. L’œil français attend les capitales accentuées, l’espace fine devant le deux-points, les guillemets typographiques. Deux familles se parlent si l’une titre et l’autre labeur — pas si elles se disputent le même rôle.",
};

export type PairTrap = {
  id: string;
  title: string;
  titreId: string;
  labeurId: string;
  labeurPx?: number;
  verdict: string;
};

export const PAIR_TRAPS: PairTrap[] = [
  {
    id: "fichier",
    title: "Même fichier",
    titreId: "gill",
    labeurId: "frutiger",
    verdict:
      "Gill Sans et Frutiger du cours chargent le même Source Sans 3. Deux noms, une fonte. Ce n’est pas un font pairing.",
  },
  {
    id: "cousins",
    title: "Même couleur",
    titreId: "garamond",
    labeurId: "baskerville",
    verdict:
      "Garalde et réale, deux romains de labeur. Ils se marchent sur les serifs. Il manque un contraste de structure.",
  },
  {
    id: "corps",
    title: "Didot de labeur",
    titreId: "helvetica",
    labeurId: "didot",
    labeurPx: 11,
    verdict:
      "Didot au corps 11. Les serifs filiformes disparaissent. Un titrage n’est pas un labeur — salle 09, et la notice de la face.",
  },
];

export const PAIR_COPY = {
  title: "Deux familles, une page",
  voix:
    "Le font pairing n’est pas un score. C’est une distribution des voix : qui titre, qui labeur. Une garalde et une linéale se parlent. Deux garaldes se marchent dessus. L’échelle, c’était une seule face.",
  xheight:
    "Le même corps CSS ne donne pas la même hauteur d’x. Aligner les x, pas les px. Les chiffres viennent des tables OS/2 de ces woff2, pas d’un œil.",
  pieges:
    "Trois erreurs de TD. Le même fichier sous deux noms. Deux romains de même couleur. Un Didot de labeur. On ne note pas un font pairing : on le lit.",
  honesty:
    "Jost n’est pas Futura, Inter n’est pas Helvetica. Gill et Frutiger du cours sont le même fichier. Pas d’algorithme de pairing.",
  next: "Construire un glyphe, salle 11. Ici, on n’a pas dessiné : on a fait cohabiter.",
};

export function faceById(id: string): Face {
  return FACES.find((f) => f.id === id) ?? FACES[0];
}

export function voxOf(face: Face): string {
  return VOX_LABEL[face.vox];
}
