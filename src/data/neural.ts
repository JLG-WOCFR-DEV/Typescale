export type NeuralLayerId = "reve" | "glyphe" | "niv" | "script";

export const NEURAL_LAYERS: {
  id: NeuralLayerId;
  title: string;
  termEn: string;
}[] = [
  { id: "reve", title: "Rêve", termEn: "Image" },
  { id: "glyphe", title: "Glyphe", termEn: "Outlines" },
  { id: "niv", title: "NIV", termEn: "Deltas" },
  { id: "script", title: "Script", termEn: "Python" },
];

export const NEURAL_COPY = {
  title: "Ce n’est pas un poinçon",
  reve:
    "Midjourney dessine une image de lettres, pas une fonte. Zetafonts (Deep Dream, 2022) : on pêche une affiche, on trace l’ADN, on impose un rythme, des talus, un jeu. Le prompt démarre la conversation. Le métier, c’est de systématiser le bruit.",
  glyphe:
    "Mixfont émet des contours. Gothic Gumdrop (TypeDrawers) : 100 % réseau, jeu Latin Google. L’idée tient ; l’approche, les diacritiques, la fréquence spatiale non. La provenance des fontes d’entraînement doit être vérifiée. Dans l’UE, la protection dépend de la contribution humaine et s’apprécie au cas par cas ; une licence suppose des droits que son auteur peut accorder.",
  niv: "NIV (Benedek, Shamir, Fried, 2026) : un Regular statique entre, un TTF variable sort. Pour chaque point, le réseau prédit un déplacement (Δx, Δy) selon wght, wdth, slnt, opsz — appris sur les variables Google Fonts. Ce n’est pas dessiner le Bold. Pas de crénage, pas d’approche, pas de hinting. Arial / Calibri / Times du PDF : hors cours.",
  script:
    "Counterpunch : l’éditeur est GPLv3, l’assistant hébergé est payant. L’IA n’envoie pas les contours : elle écrit du Python qui tourne sur la machine. On peut faire le même geste avec nos modèles et la doc de l’API — sans leur site. Alpha : pas d’export, contours minimaux. Fontra reste l’atelier.",
  honesty:
    "Quatre familles, quatre limites. Une image n’est pas un glyphe. Un glyphe émis n’est pas une famille. Un axe prédit n’est pas deux masters. Un script n’est pas un poinçon. On n’embarque pas NIV. On n’intègre pas Counterpunch.",
  next: "Le semestre tient. Projeter et faire un TD ne sont pas des salles. Ici, on a nommé ce que le réseau ne fait pas.",
};

export const NEURAL_HTML: Record<NeuralLayerId, string> = {
  reve: `<!-- une image n’est pas une fonte -->
<img src="affiche.png" alt="lettres rêvées">`,
  glyphe: `<!-- UE : évaluer la contribution humaine au cas par cas -->
<!-- vérifier droits, provenance et licence avant diffusion -->`,
  niv: `<p style="font-weight:400">édition</p>
<p style="font-variation-settings:'wght' 700">édition</p>
<!-- NIV n’a que la première ligne. Il invente la seconde. -->`,
  script: `# le fichier ne quitte pas la machine
glyph.left_bearing += 50
# Cursor, Claude, un modèle local : même geste
# Fontra + fontTools, pas leur relais Stripe`,
};

export const NEURAL_STAGE: Record<
  NeuralLayerId,
  { kicker: string; line: string; note: string }
> = {
  reve: {
    kicker: "Zetafonts · Deep Dream",
    line: "pêcher, puis graver",
    note: "Canovaro trace un logo Midjourney « eighties movie ». La ligature it sort de l’image. Le reste, c’est un jeu, des talus, une voix qui tient un paragraphe.",
  },
  glyphe: {
    kicker: "Mixfont · Gothic Gumdrop",
    line: "émettre n’est pas composer",
    note: "Hudson : le réseau établit une idée, pas la correction optique. La contribution humaine, la provenance et les droits doivent être documentés. Les exigences publiques de Google Fonts portent ici sur la qualité technique, sans obligation générale de déclarer l’IA.",
  },
  niv: {
    kicker: "arxiv.org/abs/2606.05261",
    line: "déplacer n’est pas dessiner",
    note: "Un Regular. Des Δ par point. Un gvar écrit tout seul. La 13 interpole deux dessins que vous tenez. La 18 montre un opsz gravé. NIV statistise le Bold d’après Google Fonts. Critique possible sur votre TTF OFL — pas sur Arial.",
  },
  script: {
    kicker: "Counterpunch · GPLv3",
    line: "écrire, pas graver",
    note: "L’éditeur est libre. L’assistant de leur site passe par un Worker + Stripe. Forker et brancher nos clés : possible, ce n’est pas une case. Coller l’éditeur dans l’atelier : le GPL suivrait. On le laisse dehors.",
  },
};

export const NIV_COMPARE: { dt: string; dd: string }[] = [
  { dt: "TD · 13", dd: "Deux masters, mêmes points. Vous interpolez." },
  { dt: "NIV", dd: "Un Regular. Le réseau invente les Δ." },
  { dt: "TD · 18", dd: "opsz dessiné : labeur contre titrage." },
  { dt: "NIV", dd: "opsz statistique, appris sur Google Fonts." },
  { dt: "Hors sujet", dd: "Crénage, talus globaux, hinting, GPOS." },
];

export const NEURAL_LINKS = [
  "arxiv.org/abs/2606.05261",
  "ndvbd.github.io/NIV",
  "zetafonts.com/blog/a-walk-in-deep-dreams-designing-type-with-artificial-intelligence",
  "typedrawers.com/discussion/5609",
  "github.com/counterpunchspace/editor",
] as const;
