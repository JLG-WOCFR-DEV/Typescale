export type EchelleLayerId = "roles" | "rapport" | "mesure";

export const ECHELLE_LAYERS: {
  id: EchelleLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "roles", title: "Rôles", termEn: "Hierarchy" },
  { id: "rapport", title: "Rapport", termEn: "Ratio" },
  { id: "mesure", title: "Mesure", termEn: "Measure" },
];

export type RoleMode = "plat" | "zoom" | "roles";

export const ECHELLE_MODES: { id: RoleMode; title: string; termEn: string }[] = [
  { id: "plat", title: "Plat", termEn: "Flat" },
  { id: "zoom", title: "Agrandi", termEn: "Zoomed" },
  { id: "roles", title: "Rôles", termEn: "Roles" },
];

export const ECHELLE_RATIOS = [
  { id: "seconde", value: 1.125, title: "Seconde", termEn: "Major second" },
  { id: "tierce-m", value: 1.2, title: "Tierce m.", termEn: "Minor third" },
  { id: "tierce", value: 1.25, title: "Tierce M.", termEn: "Major third" },
  { id: "quarte", value: 1.333, title: "Quarte", termEn: "Perfect fourth" },
  { id: "quinte", value: 1.5, title: "Quinte", termEn: "Perfect fifth" },
  { id: "or", value: 1.618, title: "Nombre d’or", termEn: "Golden" },
] as const;

export const ECHELLE_BASES = [11, 12, 14] as const;

export const ECHELLE_CH = [45, 66, 90] as const;

export const ECHELLE_PAGE = {
  titre: "Écrire pour être lu",
  chapo:
    "Une page a trois voix, pas trois polices. Le titrage n’est pas le labeur agrandi.",
  labeur:
    "On ne compose pas un livre comme on compose un écran. L’œil français attend les capitales accentuées, l’espace fine devant le deux-points, les guillemets typographiques. Un Garamond de labeur n’est pas un Garamond de titrage : la graisse change, l’approche aussi, et l’italique porte encore la plume.",
};

export const ECHELLE_COPY = {
  title: "Un titrage n’est pas un labeur agrandi",
  roles:
    "La hiérarchie n’est pas un zoom. Même face, même graisse, trois rôles : titrage, chapô, labeur. L’approche se resserre en titrage ; l’interlignage s’ouvre en labeur. Deux polices, c’est la salle 10.",
  rapport:
    "Les corps sont parents : un rapport, pas trois tailles au hasard. Quinte 1,5 : labeur 12, chapô 18, titrage 27. Ce n’est pas une gamme de fonderie, ni l’axe opsz de la salle 07. C’est un intervalle de compositeur.",
  mesure:
    "La mesure classique : 45 à 75 signes. L’unité CSS ch est la chasse du zéro, pas une lettre moyenne, pas un espace. Sur une mécane, 66 ch = 66 signes. Sur une garalde, le zéro est plus large que l’œil du labeur.",
  honesty:
    "Une échelle CSS (base × rapportⁿ) n’est pas un corps Didot. Ici, c’est le même fichier, agrandi. Le titrage peut sortir de la mesure ; le labeur, non.",
  next: "Font pairing, salle 10. Ici, une seule face, trois rôles.",
};

export function scaleSizes(base: number, ratio: number) {
  return {
    labeur: base,
    chapo: base * ratio,
    titre: base * ratio * ratio,
  };
}
