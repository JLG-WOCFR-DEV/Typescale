export type EspaceLayerId = "approche" | "crenage" | "interligne";

export const ESPACE_LAYERS: {
  id: EspaceLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "approche", title: "Approche", termEn: "Sidebearings" },
  { id: "crenage", title: "Crénage", termEn: "Kerning" },
  { id: "interligne", title: "Interlignage", termEn: "Leading" },
];

export const ESPACE_WORDS = ["Hamburgevons", "nnnn", "AV", "To"] as const;

export const ESPACE_PAIRS = ["AV", "To", "We", "VA", "AT"] as const;

export const ESPACE_LINES = [
  "Écrire pour être lu, pas pour être vu.",
  "Le blanc entre les lignes n’est pas du vide.",
  "C’est la respiration du labeur.",
] as const;

export const ESPACE_COPY = {
  title: "Le blanc est du dessin",
  approche:
    "L’approche est dans le fichier : talus gauche et droit de chaque lettre. L’interlettrage (letter-spacing) est un ajout uniforme, après coup. Ce n’est pas du crénage.",
  crenage:
    "Le crénage n’est pas un tracking. C’est une paire : A puis V, pas toutes les lettres. Ici, la table GPOS kern de ce woff2, lue par fontkit. Pas HarfBuzz, pas le font-kerning CSS du navigateur.",
  interligne:
    "L’interlignage n’est pas un padding. C’est la distance entre lignes de base. La métrique du fichier : ascent − descent + lineGap. Un line-height CSS à 1.2 n’est pas cette métrique.",
  honesty:
    "Ligatures coupées pour isoler le crénage. La chasse sans kern, c’était la salle 05. La table kern listée, c’était la salle 06. Ici on l’applique.",
  next: "La hiérarchie et le rythme, salle 09. Ici, on n’a pas encore l’échelle : on a l’espace entre les lettres et entre les lignes.",
};
