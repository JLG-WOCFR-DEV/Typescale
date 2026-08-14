import { FINE, FINE_SECABLE, INSEC, MOT, type SpaceId } from "./fr-espace";

export type CompoLayerId = "noms" | "guillemets" | "regles" | "langues";

export const COMPO_LAYERS: {
  id: CompoLayerId;
  title: string;
  en: string;
}[] = [
  { id: "noms", title: "Noms", en: "Spaces" },
  { id: "guillemets", title: "Guillemets", en: "Quotes" },
  { id: "regles", title: "Règles", en: "Rules" },
  { id: "langues", title: "Langues", en: "Languages" },
];

export type LangId = "fr" | "en" | "es" | "it" | "de";

export type LangLine = {
  id: LangId;
  title: string;
  en: string;
  /** Phrase composée, espaces Unicode réels. */
  line: string;
  quotes: string;
  punct: string;
  /** Signes que le clavier FR n’a pas, ou qu’on n’enseigne pas. */
  uniques: string;
  body: string;
};

export const LANGUES: LangLine[] = [
  {
    id: "fr",
    title: "Français",
    en: "French",
    line: `«${FINE}C’est ça${FINE}»${INSEC}: 1${FINE}234${FINE}?`,
    quotes: "« »  ‹ ›",
    punct: "Insécable avant : · fine avant ; ! ? et dans les chevrons",
    uniques: "œ Œ É À ‹ ›",
    body: "Chevrons pointant vers l’extérieur, fines à l’intérieur. Le deux-points tient (IN). Le ‹ › sert à la citation dans la citation. Œ n’est pas o+e.",
  },
  {
    id: "en",
    title: "Anglais",
    en: "English",
    line: "“That’s it”: 1,234?",
    quotes: "“ ”  ‘ ’",
    punct: "Rien avant : ; ! ? · virgule des milliers, point des décimales",
    uniques: "“ ” ‘ ’",
    body: "Courbes 66-99. Pas d’espace avant la ponctuation haute. Tiret cadratin collé—comme ceci. Ce n’est pas « editing ».",
  },
  {
    id: "es",
    title: "Espagnol",
    en: "Spanish",
    line: "«¿Es eso?»: 1.234",
    quotes: "« »  ¿ ¡",
    punct: "¿ et ¡ collés au mot · « » sans fine · rien avant : ?",
    uniques: "¿ ¡ á ñ",
    body: "La RAE colle ¿ ¡ au mot : ¿Qué? Pas d’espace. Les chevrons, en Espagne, n’ont pas la fine française. En Amérique, on voit souvent “ ”.",
  },
  {
    id: "it",
    title: "Italien",
    en: "Italian",
    line: "«È così»: 1.234? L’aquila.",
    quotes: "« »",
    punct: "Rien avant : ; ! ? · caporali sans fine · l’apostrophe soude",
    uniques: "È à ò ’",
    body: "Caporali « » sans fine intérieure — les mêmes chevrons, pas le même blanc. Rien avant la ponctuation : l’espace à la française a existé au plomb, l’usage moderne l’a abandonnée. L’apostrophe soude l’article : l’aquila, un’ora.",
  },
  {
    id: "de",
    title: "Allemand",
    en: "German",
    line: "„Das ist es“: 1.234?",
    quotes: "„ “  » «",
    punct: "Rien avant : ; ! ? · point des milliers · ß",
    uniques: "„ “ » « ß Ä Ö Ü",
    body: "Guillemets bas-haut „Text“. En Suisse et dans beaucoup de livres : »Text« — chevrons inversés, le contraire du français. Pas d’espace avant la ponctuation. ß n’est pas ss.",
  },
];

export type MaisonId = "in" | "numerique";

export const MAISONS: { id: MaisonId; title: string; en: string }[] = [
  { id: "in", title: "Imprimerie nationale", en: "IN" },
  { id: "numerique", title: "Maison numérique", en: "Digital" },
];

export type QuoteKind = "fr" | "en" | "machine";

export const QUOTES: {
  id: QuoteKind;
  title: string;
  en: string;
  sample: string;
  body: string;
}[] = [
  {
    id: "fr",
    title: "Chevrons",
    en: "Guillemets",
    sample: `«${FINE}L’édition${FINE}»`,
    body: "Guillemets français. Fine insécable après « et avant ». Ce n’est pas un chevron mathématique.",
  },
  {
    id: "en",
    title: "Anglais",
    en: "English",
    sample: "“editing”",
    body: "Doubles courbes. Usage anglais, ou citation dans une citation française (parfois). Pas la voix première d’un livre français.",
  },
  {
    id: "machine",
    title: "Machine",
    en: "Dumb quotes",
    sample: '"editing"',
    body: "Apostrophes droites du clavier. Une machine à écrire, pas une édition.",
  },
];

export type RuleId =
  | "colon"
  | "semi"
  | "excl"
  | "quest"
  | "guillemets"
  | "mille"
  | "percent"
  | "numero";

export type CompoRule = {
  id: RuleId;
  title: string;
  en: string;
  mark: string;
  in: SpaceId;
  numerique: SpaceId;
  note: string;
};

export const RULES: CompoRule[] = [
  {
    id: "colon",
    title: "Deux-points",
    en: "Colon",
    mark: ":",
    in: "insec",
    numerique: "fine",
    note: "L’IN met une insécable pleine. Beaucoup de maisons numériques mettent une fine. Les deux sont insécables.",
  },
  {
    id: "semi",
    title: "Point-virgule",
    en: "Semicolon",
    mark: ";",
    in: "fine",
    numerique: "fine",
    note: "Fine insécable. Pas d’espace mot, pas rien.",
  },
  {
    id: "excl",
    title: "Exclamation",
    en: "Exclamation",
    mark: "!",
    in: "fine",
    numerique: "fine",
    note: "Fine insécable. « Non ! » ne se coupe pas.",
  },
  {
    id: "quest",
    title: "Interrogation",
    en: "Question",
    mark: "?",
    in: "fine",
    numerique: "fine",
    note: "Fine insécable. Même sort que le point d’exclamation.",
  },
  {
    id: "guillemets",
    title: "Guillemets",
    en: "Guillemets",
    mark: "« »",
    in: "fine",
    numerique: "fine",
    note: "Fine après « et avant ». Le texte intérieur justifie ; les fines tiennent les chevrons.",
  },
  {
    id: "mille",
    title: "Milliers",
    en: "Thousands",
    mark: "1 234",
    in: "fine",
    numerique: "fine",
    note: "Fine (ou insécable) entre les classes. Pas de point (1.234, c’est l’anglais ou l’allemand).",
  },
  {
    id: "percent",
    title: "Pour cent",
    en: "Percent",
    mark: "%",
    in: "fine",
    numerique: "fine",
    note: "Fine avant %. 50 % ne se coupe pas.",
  },
  {
    id: "numero",
    title: "Numéro",
    en: "No.",
    mark: "n°",
    in: "fine",
    numerique: "fine",
    note: "n° 12 : fine dans n° si on décompose, insécable avant le chiffre.",
  },
];

export const COMPO_COPY = {
  title: "Ce qui ne se coupe pas",
  noms: "Trois blancs, trois noms. L’espace mot justifie et coupe. L’insécable a la même chasse, mais tient. La fine insécable est plus étroite, et tient aussi. U+2009, la fine sécable, n’a rien à faire avant un point d’exclamation.",
  guillemets:
    "« L’édition » n’est pas “editing” ni \"editing\". Les chevrons portent une fine à l’intérieur. Une citation anglaise dans un texte français peut prendre les courbes — ce n’est pas la voix du livre.",
  regles:
    "Deux maisons. L’Imprimerie nationale : insécable pleine avant le deux-points, fine avant ; ! ? et dans « ». La maison numérique : fine partout. On choisit, on ne mélange pas dans la même page.",
  langues:
    "Cinq voix, la même phrase. Les barres montrent où il y a un blanc — et lequel. L’espagnol colle ¿ ¡. L’allemand ouvre en bas. L’italien garde les caporali mais perd la fine. L’anglais ne met rien. Seul le français tient des blancs avant la ponctuation.",
  honesty:
    "Ce n’est pas l’approche de la salle 08. Ici, le blanc est un caractère Unicode, pas un talus. Les barres sont sous les vrais glyphes : un copier-coller emporte U+0020, U+00A0, U+202F, U+2009. Beaucoup de woff2 n’ont pas U+202F, ni „, ni ¿ : le navigateur substitue, ce n’est pas le glyphe gravé. UTF-8 porte les lettres. Les entités portent les blancs et les guillemets. &nnbsp; n’est pas portable : on écrit &#8239;.",
  next: "L’approche dessinée, salle 17. Ici, on a nommé les blancs de la langue.",
};

/** Source HTML : blancs et guillemets en entités. Les lettres restent en UTF-8. */
export function toHtmlSource(text: string): string {
  const pairs: [string, string][] = [
    ["&", "&amp;"],
    ["«", "&laquo;"],
    ["»", "&raquo;"],
    ["‹", "&lsaquo;"],
    ["›", "&rsaquo;"],
    ["“", "&ldquo;"],
    ["”", "&rdquo;"],
    ["‘", "&lsquo;"],
    ["’", "&rsquo;"],
    ["„", "&bdquo;"],
    ["¿", "&iquest;"],
    ["¡", "&iexcl;"],
    ["ß", "&szlig;"],
    ['"', "&quot;"],
    [FINE, "&#8239;"],
    [INSEC, "&nbsp;"],
    [FINE_SECABLE, "&thinsp;"],
  ];
  let out = text;
  for (const [ch, ent] of pairs) out = out.split(ch).join(ent);
  return `<p>${out}</p>`;
}

export function spaceChar(id: SpaceId): string {
  if (id === "insec") return INSEC;
  if (id === "fine") return FINE;
  if (id === "fine-secable") return FINE_SECABLE;
  return MOT;
}

export function applyRule(rule: CompoRule, maison: MaisonId): string {
  const sp = spaceChar(maison === "in" ? rule.in : rule.numerique);
  if (rule.id === "guillemets") return `«${sp}texte${sp}»`;
  if (rule.id === "mille") return `1${sp}234`;
  if (rule.id === "percent") return `50${sp}%`;
  if (rule.id === "numero") return `n°${sp}12`;
  return `Note${sp}${rule.mark}`;
}

export function phraseDemo(maison: MaisonId): string {
  const colon = maison === "in" ? INSEC : FINE;
  return `«${FINE}Paris${FINE}»${colon}: 1${FINE}234${FINE}€${FINE}; oui${FINE}!`;
}

/** Phrase de la couche Noms : les quatre blancs, sans maison. */
export function phraseNoms(): string {
  return `Le${MOT}mot tient${INSEC}: «${FINE}Paris${FINE}» 12${FINE_SECABLE}pt`;
}

export function phraseGuillemets(): string {
  return `«${FINE}L’œil attend l’espace fine${FINE}»`;
}

export type Run =
  | { kind: "text"; text: string }
  | { kind: SpaceId; char: string };

export function tokenize(s: string): Run[] {
  const out: Run[] = [];
  let buf = "";
  const flush = () => {
    if (buf) {
      out.push({ kind: "text", text: buf });
      buf = "";
    }
  };
  const pushSpace = (kind: SpaceId, char: string) => {
    flush();
    out.push({ kind, char });
  };
  for (const ch of s) {
    if (ch === MOT) pushSpace("mot", ch);
    else if (ch === INSEC) pushSpace("insec", ch);
    else if (ch === FINE) pushSpace("fine", ch);
    else if (ch === FINE_SECABLE) pushSpace("fine-secable", ch);
    else buf += ch;
  }
  flush();
  return out;
}
