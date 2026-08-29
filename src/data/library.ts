export type VoxClass =
  | "humane"
  | "garalde"
  | "reale"
  | "didone"
  | "mecane"
  | "lineale-grotesque"
  | "lineale-neo"
  | "lineale-geometric"
  | "lineale-humanist"
  | "incise"
  | "scripte"
  | "manuaire"
  | "mono";

export type SpecimenMood = "ink" | "blood" | "bauhaus" | "imperial" | "machine";

export const FACE_IDS = [
  "garamond",
  "jenson",
  "baskerville",
  "times",
  "didot",
  "slab",
  "franklin",
  "futura",
  "helvetica",
  "gill",
  "frutiger",
  "courier",
  "fraunces",
] as const;

export type FaceId = (typeof FACE_IDS)[number];

export interface Face {
  id: FaceId;
  /** Nom pédagogique (ce qu’on enseigne). */
  name: string;
  /** Famille CSS réellement chargée. */
  cssFamily: string;
  vox: VoxClass;
  model: string;
  anecdote: string;
  mood: SpecimenMood;
  /** Face OFL embarquée en attendant l’originale. */
  substitute?: {
    of: string;
    note: string;
  };
}

export const VOX_LABEL: Record<VoxClass, string> = {
  humane: "Humane",
  garalde: "Garalde",
  reale: "Réale",
  didone: "Didone",
  mecane: "Mécane",
  "lineale-grotesque": "Linéale grotesque",
  "lineale-neo": "Linéale néo-grotesque",
  "lineale-geometric": "Linéale géométrique",
  "lineale-humanist": "Linéale humaniste",
  incise: "Incise",
  scripte: "Scripte",
  manuaire: "Manuaire",
  mono: "Mécane / mono",
};

export const VOX_I18N_KEY: Record<
  VoxClass,
  | "humane"
  | "garalde"
  | "reale"
  | "didone"
  | "mecane"
  | "linealeGrotesque"
  | "linealeNeo"
  | "linealeGeometric"
  | "linealeHumanist"
  | "incise"
  | "scripte"
  | "manuaire"
  | "mono"
> = {
  humane: "humane",
  garalde: "garalde",
  reale: "reale",
  didone: "didone",
  mecane: "mecane",
  "lineale-grotesque": "linealeGrotesque",
  "lineale-neo": "linealeNeo",
  "lineale-geometric": "linealeGeometric",
  "lineale-humanist": "linealeHumanist",
  incise: "incise",
  scripte: "scripte",
  manuaire: "manuaire",
  mono: "mono",
};

export const FACES: Face[] = [
  {
    id: "garamond",
    name: "Garamond",
    cssFamily: '"EB Garamond", "Times New Roman", serif',
    vox: "garalde",
    model: "Claude Garamond / Griffo–Alde",
    anecdote:
      "Le romain parisien du XVIe siècle, outil de la langue sous François Ier. EB Garamond suit le spécimen Egenolff-Berner (1592), pas Adobe Garamond.",
    mood: "ink",
    substitute: {
      of: "Adobe Garamond / Garamond Premier / Stempel Garamond",
      note: "Revival Egenolff-Berner. Le e, le a et les italiques diffèrent des coupes Adobe.",
    },
  },
  {
    id: "jenson",
    name: "Jenson",
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    vox: "humane",
    model: "Nicolas Jenson, Venise 1470",
    anecdote:
      "Un romain vénitien majeur de 1470 : axe de plume, e à barre oblique. Cormorant en tient l’écho, pas le poinçon.",
    mood: "ink",
    substitute: {
      of: "Centaur / Adobe Jenson",
      note: "Cormorant est display, plus contrasté qu’une humane de labeur.",
    },
  },
  {
    id: "baskerville",
    name: "Baskerville",
    cssFamily: '"Libre Baskerville", Georgia, serif',
    vox: "reale",
    model: "John Baskerville, Birmingham 1757",
    anecdote:
      "L’axe se redresse, le contraste augmente. Baskerville fait fabriquer par Whatman et popularise le papier vélin ; il développe aussi une encre très noire.",
    mood: "ink",
    substitute: {
      of: "Baskerville (Monotype / ITC)",
      note: "Libre Baskerville est plus large, taillé pour l’écran.",
    },
  },
  {
    id: "times",
    name: "Times",
    cssFamily: '"Source Serif 4", Georgia, serif',
    vox: "reale",
    model: "Stanley Morison / Victor Lardent / Monotype, 1932",
    anecdote:
      "Commande du Times : un labeur étroit pour économiser le papier. Source Serif n’en a pas la chasse.",
    mood: "ink",
    substitute: {
      of: "Times New Roman (Monotype)",
      note: "Chasse et italiques différentes. Tinos serait plus métrique.",
    },
  },
  {
    id: "didot",
    name: "Didot",
    cssFamily: '"Bodoni Moda", "Times New Roman", serif',
    vox: "didone",
    model: "Firmin Didot / Giambattista Bodoni",
    anecdote:
      "Rivalité franco-italienne, Empire, serifs filiformes. Cette coupe statique est fragile au corps 9 ; des tailles optiques peuvent rendre une didone lisible en labeur.",
    mood: "imperial",
    substitute: {
      of: "Linotype Didot / Hoefler Didot / ITC Bodoni",
      note: "Bodoni Moda est un Bodoni d’écran, pas un Didot parisien.",
    },
  },
  {
    id: "slab",
    name: "Égyptienne",
    cssFamily: '"Roboto Slab", Georgia, serif',
    vox: "mecane",
    model: "Vincent Figgins, 1815",
    anecdote:
      "Première présentation connue d’une égyptienne de titrage à empattements en tablette, née pour l’affiche et la réclame.",
    mood: "blood",
  },
  {
    id: "franklin",
    name: "Franklin",
    cssFamily: '"Libre Franklin", system-ui, sans-serif',
    vox: "lineale-grotesque",
    model: "Morris Fuller Benton, ATF 1902",
    anecdote:
      "La grotesque américaine de labeur : irrégulière, g encore maladroit, R plus droit qu’Helvetica. Libre Franklin en tient l’écho, pas le poinçon ATF.",
    mood: "blood",
    substitute: {
      of: "Franklin Gothic (ATF / ITC) / Akzidenz-Grotesk",
      note: "Revival Impallari. Plus régulière que Benton 1902. Ce n’est pas Akzidenz.",
    },
  },
  {
    id: "futura",
    name: "Futura",
    cssFamily: 'Jost, system-ui, sans-serif',
    vox: "lineale-geometric",
    model: "Paul Renner, 1927",
    anecdote:
      "Cercle, carré, triangle. Renner a corrigé le a trop conceptuel. La NASA l’a emportée sur la Lune — en capitales.",
    mood: "bauhaus",
    substitute: {
      of: "Futura (Neufville / Bauer)",
      note: "Jost s’inspire de Futura. Le a, le j et les proportions ne sont pas ceux de Renner.",
    },
  },
  {
    id: "helvetica",
    name: "Helvetica",
    cssFamily: 'Inter, system-ui, sans-serif',
    vox: "lineale-neo",
    model: "Miedinger / Hoffmann, Haas 1957",
    anecdote:
      "Neue Haas Grotesk, puis le monde. Terminaisons horizontales, a fermé, R à jambe courbe. Inter est un écran, pas un Akzidenz affiné.",
    mood: "blood",
    substitute: {
      of: "Helvetica (Linotype) / Neue Haas Grotesk",
      note: "Inter a une hauteur d’x trop haute, des terminaisons ouvertes, un R différent.",
    },
  },
  {
    id: "gill",
    name: "Gill Sans",
    cssFamily: '"Source Sans 3", system-ui, sans-serif',
    vox: "lineale-humanist",
    model: "Eric Gill, 1928",
    anecdote:
      "Humaniste britannique : le R calligraphié, le g binoculaire. Source Sans 3 sert ici de substitut de travail, sans filiation déclarée avec Gill Sans.",
    mood: "ink",
    substitute: {
      of: "Gill Sans (Monotype)",
      note: "Pas d’équivalent OFL fidèle. Source Sans 3 sert de linéale humaniste de travail.",
    },
  },
  {
    id: "frutiger",
    name: "Frutiger",
    cssFamily: '"Source Sans 3", system-ui, sans-serif',
    vox: "lineale-humanist",
    model: "Adrian Frutiger, Roissy 1975",
    anecdote:
      "Dessinée pour être lue en mouvement, dans un aéroport. Ouverture, différenciation des glyphes, anti-Helvetica.",
    mood: "ink",
    substitute: {
      of: "Frutiger (Linotype)",
      note: "Source Sans 3 est une humaniste de travail, pas un dérivé déclaré de Frutiger.",
    },
  },
  {
    id: "courier",
    name: "Courier",
    cssFamily: '"Courier Prime", ui-monospace, monospace',
    vox: "mono",
    model: "Howard Kettler, IBM 1955",
    anecdote:
      "Chasse fixe pour que le chariot avance d’un cran. Pas de crénage : la collision des types l’interdit.",
    mood: "machine",
  },
  {
    id: "fraunces",
    name: "Fraunces",
    cssFamily: 'Fraunces, Georgia, serif',
    vox: "reale",
    model: "Undercase Type, 2020 — axe optique",
    anecdote:
      "Wonky oldstyle contemporain. L’axe opsz montre pourquoi un titrage n’est pas un labeur agrandi.",
    mood: "imperial",
  },
];

export const ROOMS = [
  { id: "specimen", num: "00", title: "Spécimen", blurb: "Juger une face." },
  { id: "ductus", num: "01", title: "Ductus", blurb: "La main avant le plomb." },
  { id: "histoire", num: "02", title: "Écriture", blurb: "De la pierre au romain." },
  { id: "anatomie", num: "03", title: "Anatomie", blurb: "Nommer les parties." },
  { id: "classification", num: "04", title: "Classification", blurb: "Vox, sans naïveté." },
  { id: "machine", num: "05", title: "Machine", blurb: "Chasse fixe, Selectric." },
  { id: "fichier", num: "06", title: "Fichier", blurb: "Bézier, tables, variable." },
  { id: "raster", num: "07", title: "Raster", blurb: "Aliasing, hinting, opsz." },
  { id: "espace", num: "08", title: "Espacement", blurb: "Approche, crénage, interlignage." },
  { id: "echelle", num: "09", title: "Échelle", blurb: "Hiérarchie, rythme." },
  { id: "appariement", num: "10", title: "Font pairing", blurb: "Faire cohabiter." },
  { id: "figma", num: "11", title: "Vers Figma", blurb: "Construire un glyphe." },
  { id: "fonte", num: "12", title: "Fonte", blurb: "Du SVG à la fonte." },
  { id: "variable", num: "13", title: "Variable", blurb: "Deux masters, un axe." },
  { id: "italique", num: "14", title: "Italique", blurb: "Une autre écriture." },
  { id: "epreuve", num: "15", title: "Épreuve", blurb: "Composer une page." },
  { id: "composition", num: "16", title: "Composition", blurb: "Espaces, langues." },
  { id: "approche", num: "17", title: "Approche", blurb: "nnnn, nonon." },
  { id: "optique", num: "18", title: "Optique", blurb: "Labeur n’est pas titrage." },
  { id: "neural", num: "19", title: "Neural", blurb: "Rêve, NIV, script." },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];
