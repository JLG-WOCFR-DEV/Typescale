/** Jeu français d’édition. Un caractère = un frame Figma. */

export type CharsetGroupId =
  | "noyau"
  | "minuscules"
  | "capitales"
  | "accents"
  | "ponctuation"
  | "chiffres";

export type CharSpec = {
  char: string;
  /** Nom du frame Figma (caractère, sauf homoglyphes). */
  name: string;
  /** Nom de fichier ASCII. */
  file: string;
  /** Chasse de secours, en em, si le substitut n’a pas le glyphe. */
  advanceEm?: number;
  /** Hériter la chasse de cette lettre (accents). */
  base?: string;
};

export type CharsetGroup = {
  id: CharsetGroupId;
  title: string;
  en: string;
  glyphs: CharSpec[];
};

function letter(ch: string): CharSpec {
  return { char: ch, name: ch, file: ch };
}

function accent(ch: string, file: string, base: string): CharSpec {
  return { char: ch, name: ch, file, base };
}

const MINUSCULES = [..."abcdefghijklmnopqrstuvwxyz"].map(letter);
const CAPITALES = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(letter);

const ACCENTS: CharSpec[] = [
  accent("à", "agrave", "a"),
  accent("â", "acircumflex", "a"),
  accent("æ", "ae", "a"),
  accent("ç", "ccedilla", "c"),
  accent("é", "eacute", "e"),
  accent("è", "egrave", "e"),
  accent("ê", "ecircumflex", "e"),
  accent("ë", "edieresis", "e"),
  accent("î", "icircumflex", "i"),
  accent("ï", "idieresis", "i"),
  accent("ô", "ocircumflex", "o"),
  accent("œ", "oe", "o"),
  accent("ù", "ugrave", "u"),
  accent("û", "ucircumflex", "u"),
  accent("ü", "udieresis", "u"),
  accent("ÿ", "ydieresis", "y"),
  accent("À", "Agrave", "A"),
  accent("Â", "Acircumflex", "A"),
  accent("Æ", "AE", "A"),
  accent("Ç", "Ccedilla", "C"),
  accent("É", "Eacute", "E"),
  accent("È", "Egrave", "E"),
  accent("Ê", "Ecircumflex", "E"),
  accent("Ë", "Edieresis", "E"),
  accent("Î", "Icircumflex", "I"),
  accent("Ï", "Idieresis", "I"),
  accent("Ô", "Ocircumflex", "O"),
  accent("Œ", "OE", "O"),
  accent("Ù", "Ugrave", "U"),
  accent("Û", "Ucircumflex", "U"),
  accent("Ü", "Udieresis", "U"),
  accent("Ÿ", "Ydieresis", "Y"),
];

const PONCTUATION: CharSpec[] = [
  { char: " ", name: "space", file: "space", advanceEm: 0.25 },
  { char: ".", name: "period", file: "period", advanceEm: 0.22 },
  { char: ",", name: "comma", file: "comma", advanceEm: 0.22 },
  { char: ";", name: "semicolon", file: "semicolon", advanceEm: 0.25 },
  { char: ":", name: "colon", file: "colon", advanceEm: 0.25 },
  { char: "!", name: "exclam", file: "exclam", advanceEm: 0.28 },
  { char: "?", name: "question", file: "question", advanceEm: 0.5 },
  { char: "'", name: "quotesingle", file: "quotesingle", advanceEm: 0.18 },
  { char: "’", name: "quoteright", file: "quoteright", advanceEm: 0.22 },
  { char: "«", name: "guillemotleft", file: "guillemotleft", advanceEm: 0.45 },
  { char: "»", name: "guillemotright", file: "guillemotright", advanceEm: 0.45 },
  { char: "-", name: "hyphen", file: "hyphen", advanceEm: 0.33 },
  { char: "–", name: "endash", file: "endash", advanceEm: 0.5 },
  { char: "—", name: "emdash", file: "emdash", advanceEm: 1 },
  { char: "…", name: "ellipsis", file: "ellipsis", advanceEm: 0.75 },
  { char: "(", name: "parenleft", file: "parenleft", advanceEm: 0.32 },
  { char: ")", name: "parenright", file: "parenright", advanceEm: 0.32 },
];

const CHIFFRES = [..."0123456789"].map(letter);

const NOYAU_CHARS = ["n", "o", "H", "a"] as const;

export const CHARSET_GROUPS: CharsetGroup[] = [
  {
    id: "noyau",
    title: "Noyau",
    en: "Core",
    glyphs: NOYAU_CHARS.map((ch) => letter(ch)),
  },
  { id: "minuscules", title: "Minuscules", en: "Lowercase", glyphs: MINUSCULES },
  { id: "capitales", title: "Capitales", en: "Uppercase", glyphs: CAPITALES },
  { id: "accents", title: "Accents", en: "French", glyphs: ACCENTS },
  {
    id: "ponctuation",
    title: "Ponctuation",
    en: "Punctuation",
    glyphs: PONCTUATION,
  },
  { id: "chiffres", title: "Chiffres", en: "Figures", glyphs: CHIFFRES },
];

/** Jeu unique, ordre d’export Figma (pas de doublon n / o / H / a). */
export const CHARSET_FR: CharSpec[] = (() => {
  const seen = new Set<string>();
  const out: CharSpec[] = [];
  for (const group of CHARSET_GROUPS) {
    if (group.id === "noyau") continue;
    for (const g of group.glyphs) {
      if (seen.has(g.char)) continue;
      seen.add(g.char);
      out.push(g);
    }
  }
  return out;
})();

export const CHARSET_BY_CHAR = new Map(CHARSET_FR.map((g) => [g.char, g]));
export const CHARSET_BY_NAME = new Map(CHARSET_FR.map((g) => [g.name, g]));

export const NOYAU = NOYAU_CHARS;

export const FIGMA_FRAME_NAMES = [
  ...CHARSET_FR.map((g) => g.name),
  ...NOYAU_CHARS,
];

export function displayChar(spec: CharSpec): string {
  return spec.char === " " ? "␣" : spec.char;
}

export function specForChar(char: string): CharSpec {
  return CHARSET_BY_CHAR.get(char) ?? { char, name: char, file: char };
}

export function groupOfChar(char: string, start?: string[]): CharsetGroupId {
  if (start?.includes(char)) return "noyau";
  for (const g of CHARSET_GROUPS) {
    if (g.glyphs.some((x) => x.char === char)) return g.id;
  }
  return "noyau";
}

export function groupsWithStart(chars: string[]): CharsetGroup[] {
  return CHARSET_GROUPS.map((g) =>
    g.id === "noyau"
      ? {
          ...g,
          title: "Référence",
          en: "Start",
          glyphs: chars.map((ch) => specForChar(ch)),
        }
      : g,
  );
}
