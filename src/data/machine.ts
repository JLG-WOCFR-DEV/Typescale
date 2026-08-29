export type MachineSample = {
  id: string;
  label: string;
  text: string;
};

export const MACHINE_SAMPLES: MachineSample[] = [
  { id: "mm", label: "millimètre", text: "millimètre" },
  { id: "im", label: "i / m", text: "im" },
  { id: "av", label: "AV", text: "AV" },
  { id: "ham", label: "Hamburgevons", text: "Hamburgevons" },
];

export const MACHINE_COPY = {
  title: "Le chariot avance d’un cran",
  termEn: "Fixed pitch",
  body: "IBM, Howard Kettler, 1955. Chaque caractère paie le même loyer : le i maigre et le m large, le point et le W. Le chariot ne sait pas reculer d’un demi-cadratin. Pas de crénage : la collision des types l’interdit.",
  selectric:
    "La Selectric (1961) remplace les barres par une boule. Le geste change, le pas non. L’exception — la Composer, 1966 — est déjà une autre machine : elle redevient proportionnelle.",
  honesty:
    "Courier Prime, OFL. Ce n’est pas le Courier IBM, ni une boule Selectric. C’est assez juste pour enseigner la chasse fixe.",
  next: "Le crénage est une correction du romain, pas de la machine. Salle 08.",
};
