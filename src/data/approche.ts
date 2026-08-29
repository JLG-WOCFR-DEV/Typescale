export type ApprocheLayerId = "n" | "preuve" | "capitale";

export const APPROCHE_LAYERS: {
  id: ApprocheLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "n", title: "n", termEn: "Control" },
  { id: "preuve", title: "nonon", termEn: "Proof" },
  { id: "capitale", title: "H", termEn: "Caps" },
];

export const APPROCHE_WORDS: Record<ApprocheLayerId, readonly string[]> = {
  n: ["nnnn", "oooo"],
  preuve: ["nonon", "ono"],
  capitale: ["HHHH", "HOHO", "OOOO"],
};

export const APPROCHE_COPY = {
  title: "Le n est l’unité",
  n: "On n’espace pas à l’œil vague. On espace le n. Le blanc entre deux n doit tenir le contrepoinçon du n — un peu moins, pas plus. nnnn est une portée, pas un mot.",
  preuve:
    "nonon est l’épreuve. Aste contre ronde. Si nnnn et oooo tiennent mais nonon raye, le couple n–o est trop ouvert : une droite contre une courbe demande moins de blanc.",
  capitale:
    "Même méthode, autre corps. H est le n des capitales. HOHO est le nonon. On ne copie pas les talus du n : la capitale a sa propre unité.",
  honesty:
    "Ce n’est pas une formule. Contre = blanc est un départ, pas une loi. Les didones serrent ; les géométriques égalisent. Ici, pas de crénage : l’approche se juge avant la table kern. La salle 08 mesurait les talus ; ici on les dessine.",
  next: "L’axe optique, salle 18. Ici, on a l’unité du n.",
};

/** Lettre qui porte l’unité : aste d’abord, sinon la première. */
export function controlChar(word: string): string {
  if (word.includes("n")) return "n";
  if (word.includes("H")) return "H";
  return word[0] ?? "n";
}

export function rhythmCall(counter: number, gap: number): string {
  const r = gap / counter;
  if (r > 1.28) return "Trop ouvert — le mot se défait.";
  if (r < 0.72) return "Trop serré — le gris noircit.";
  if (r > 1.08) return "Un peu large. On peut serrer.";
  if (r < 0.88) return "Un peu juste. Le contre déborde.";
  return "Le rythme tient.";
}

export function mixedCall(
  straight: number,
  mixed: number,
  unit: string,
): string | null {
  if (straight <= 0) return null;
  if (mixed >= straight * 0.96) {
    const pair = unit === "H" ? "H–O" : "n–o";
    const ref = unit === "H" ? "H–H" : "n–n";
    return `${pair} est aussi ouvert que ${ref}. La ronde devrait serrer.`;
  }
  return null;
}
