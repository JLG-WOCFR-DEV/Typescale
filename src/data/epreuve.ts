import { FINE, INSEC } from "./fr-espace";

export { FINE, INSEC };

export type EpreuveLayerId = "page" | "convention" | "manques";

export const EPREUVE_LAYERS: {
  id: EpreuveLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "page", title: "Page", termEn: "Proof" },
  { id: "convention", title: "Convention", termEn: "French" },
  { id: "manques", title: "Manques", termEn: "Missing" },
];

export type EpreuvePage = {
  titre: string;
  chapo: string;
  labeur: string;
  signature: string;
};

/** Page juste — capitales accentuées, guillemets, fines, tirets. */
export const PAGE_JUSTE: EpreuvePage = {
  titre: "L’édition n’est pas l’éditing",
  chapo: `À Paris, on compose encore avec des capitales accentuées${INSEC}: É, À, Î. Les guillemets ne viennent pas du clavier américain.`,
  labeur: `On écrit${INSEC}: «${FINE}Ce n’est pas un hasard${INSEC}: l’œil attend l’espace fine.${FINE}» Les années 1972–2026${FINE}; le prix${INSEC}: 1${FINE}234,56${FINE}€. L’œuvre d’un typographe — ce n’est pas l’œuvre d’un logiciel… L’élève qui n’a gravé que n, o, H, a verra ici des .notdef. C’est l’épreuve.`,
  signature: "Épreuve TD · Master édition contemporaine",
};

/** Même texte, fautes de clavier US / web. */
export const PAGE_FAUTIVE: EpreuvePage = {
  titre: "L'edition n'est pas l'editing",
  chapo:
    "A Paris, on compose encore avec des capitales accentuees: E, A, I. Les \"guillemets\" viennent du clavier americain.",
  labeur:
    "On ecrit: \"Ce n'est pas un hasard: l'oeil attend l'espace fine.\" Les annees 1972-2026; le prix: 1234.56 €. L'oeuvre d'un typographe - ce n'est pas l'oeuvre d'un logiciel... L'eleve qui n'a grave que n, o, H, a verra ici des .notdef. C'est l'epreuve.",
  signature: "Epreuve TD · Master edition contemporaine",
};

export const CONVENTIONS: { mark: string; title: string; termEn: string; body: string }[] =
  [
    {
      mark: "« »",
      title: "Guillemets",
      termEn: "Guillemets",
      body: `Chevrons français, espace fine à l’intérieur. Pas " " ni “ ”.`,
    },
    {
      mark: `${FINE}:`,
      title: "Espace fine",
      termEn: "Thin space",
      body: "IN : insécable (U+00A0) avant : ; fine (U+202F) avant ; ! ? et dans « ». Maison numérique : fine partout. Salle 16.",
    },
    {
      mark: "’",
      title: "Apostrophe",
      termEn: "Quote",
      body: "Typographique (’). L’apostrophe droite du clavier est une machine à écrire.",
    },
    {
      mark: "— –",
      title: "Tirets",
      termEn: "Dashes",
      body: "Cadratin — pour l’incise. Demi-cadratin – pour les plages (1972–2026). Le trait d’union n’est ni l’un ni l’autre.",
    },
    {
      mark: "É À",
      title: "Capitales",
      termEn: "Caps",
      body: "On accentue les capitales. ÉDITION, pas EDITION. L’Imprimerie nationale n’a jamais dit le contraire.",
    },
    {
      mark: "…",
      title: "Suspension",
      termEn: "Ellipsis",
      body: "Un glyphe …, pas trois points. Œ œ : une lettre, pas o+e.",
    },
  ];

export const EPREUVE_COPY = {
  title: "Composer pour être lu",
  page: "Une épreuve, ce n’est pas un spécimen. Titre, chapô, labeur : une page française. Si le TTF vient de Fontra ou du brouillon, c’est leur fonte. Sinon, c’est le substitut — et on le dit.",
  convention:
    "Le clavier américain n’est pas une convention d’édition. À gauche, le fautif. À droite, le juste. L’espace fine, les guillemets, les capitales accentuées : ce n’est pas du style, c’est la langue.",
  manques:
    "On dresse la liste des signes que la page exige. Un glyphe absent tombe sur .notdef ou sur le substitut. Dessiner n et o ne suffit pas à composer « L’édition ».",
  honesty:
    "Le TTF compilé ici n’a pas de GPOS. L’export Fontra, si on le dépose, est la fonte à juger. Le chapô en italique n’existe que sur le substitut du cours.",
  next: "Nommer les blancs : insécable, fine insécable, guillemets. Salle 16.",
};

export function requiredChars(page: EpreuvePage): string[] {
  const raw = `${page.titre}${page.chapo}${page.labeur}${page.signature}`;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const ch of raw) {
    if (seen.has(ch)) continue;
    if (ch === " " || ch === FINE || ch === "\u00A0") continue;
    seen.add(ch);
    out.push(ch);
  }
  return out.sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!);
}

export const REQUIRED = requiredChars(PAGE_JUSTE);
