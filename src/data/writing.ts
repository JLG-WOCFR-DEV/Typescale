export type EraId =
  | "pierre"
  | "onciale"
  | "caroline"
  | "gothique"
  | "humaniste"
  | "romain";

export type EraKind = "cinzel" | "uncial" | "caroline" | "textura" | "jenson" | "course";

export type Era = {
  id: EraId;
  year: string;
  title: string;
  en: string;
  kind: EraKind;
  /** Capitalis vs minuscule : le basculement est le cours. */
  glyph: string;
  field: string;
  ink: string;
  honesty: string;
  body: string;
};

export const ERAS: Era[] = [
  {
    id: "pierre",
    year: "Ier s.",
    title: "Capitalis",
    en: "Square capitals",
    kind: "cinzel",
    glyph: "A",
    field: "#2a2722",
    ink: "#e6e3db",
    honesty:
      "Cinzel, OFL, d’après l’inscription. Ce n’est pas le Trajan de la colonne, ni Adobe Trajan.",
    body: "La capitale monumentale est gravée, pas écrite. Pas de bas-de-casse, pas de j ni de u distincts, peu d’espace entre les mots. C’est encore la moitié de notre alphabet.",
  },
  {
    id: "onciale",
    year: "IVe s.",
    title: "Onciale",
    en: "Uncial",
    kind: "uncial",
    glyph: "A",
    field: "#cbb79a",
    ink: "#1c140c",
    honesty: "Schéma pédagogique. Pas une onciale historique, pas une fonte d’époque.",
    body: "Le calame accélère. Les angles s’arrondissent, le calame pose des pleins plus souples. On n’est plus dans le ciseau : on est dans la page.",
  },
  {
    id: "caroline",
    year: "IXe s.",
    title: "Caroline",
    en: "Carolingian minuscule",
    kind: "caroline",
    glyph: "a",
    field: "#efe6d4",
    ink: "#1a120c",
    honesty: "Schéma. La caroline n’est pas un Garamond agrandi : c’est une écriture de chancellerie.",
    body: "Alcuin, Tours, Charlemagne. Une minuscule lisible, séparée, qui deviendra — sans que les humanistes le sachent — le modèle du romain. Le a à deux étages naît ici.",
  },
  {
    id: "gothique",
    year: "XIIIe s.",
    title: "Textura",
    en: "Blackletter",
    kind: "textura",
    glyph: "a",
    field: "#141312",
    ink: "#e6e3db",
    honesty: "Schéma de compression, pas une Fraktur ni une Textura de missel.",
    body: "Plus de livres, moins de peau. L’écriture se tasse, se brise, devient un textile. Ce n’est pas une régression : c’est une économie de la page.",
  },
  {
    id: "humaniste",
    year: "1465",
    title: "Littera antiqua",
    en: "Humanist roman",
    kind: "jenson",
    glyph: "a",
    field: "#f3eee4",
    ink: "#12110e",
    honesty:
      "Cormorant tient lieu de Jenson. Ce n’est pas le poinçon vénitien. Les humanistes croyaient retrouver l’Antique : ils copiaient la caroline.",
    body: "Subiaco, Venise, Jenson. On grave ce qu’on croit romain. C’est une méprise féconde : le romain d’imprimerie est une caroline du IXe siècle, figée dans le plomb.",
  },
  {
    id: "romain",
    year: "1530",
    title: "Poinçon",
    en: "Punchcut roman",
    kind: "course",
    glyph: "a",
    field: "#e6e3db",
    ink: "#12110e",
    honesty:
      "Le romain du cours, ou son substitut. L’italique n’est pas ce romain penché : c’est une autre écriture, chancellerie, que Griffo grave pour Alde.",
    body: "Garamond, puis tout le labeur occidental. Capitales de pierre et minuscules de la main cohabitent dans le même casier, puis dans le même fichier. Quinze siècles, un glyphe.",
  },
];
