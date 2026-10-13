---
version: 1
slug: "src-rooms-paragraphcourse-tsx"
primary_target: "src/rooms/ParagraphCourse.tsx"
related_targets: ["src/rooms/ParagraphProof.tsx","src/rooms/ParagraphCourse.css","src/rooms/EditionRoom.tsx"]
---

# La construction du paragraphe

## Direction contract

THESIS: L’utilisateur veut surtout du cours. Édition ouvre donc un chapitre explicatif illustré : comprendre les repères du paragraphe avant de manipuler une maquette. Aucune consigne à rendre, coche ou progression exigée pour lire.

OWN-WORLD: Extension des salles éditoriales, avec leur papier, leur encre, leur rouge de correction et leurs filets. IBM Plex pour le cours et les annotations ; famille active pour les spécimens. Bandeau de substitution conservé. Aucun changement durable du système de design, fonte, dépendance ou raster ajouté.

STORY: Le lecteur distingue paragraphe et retour à la ligne, compare alinéa et espacement sur un texte identique, comprend retrait de bloc et retrait suspendu, voit lettrine et initiale surélevée, puis observe l’ouverture d’un chapitre. Exemples fictifs, sources vérifiables, conventions et limites explicitement nommées. FR et EN, avec le réglage de prévisualisation existant.

FIRST VIEWPORT: Le titre et une introduction courte précèdent un sommaire repliable fermé. La première explication mène directement à deux traitements du même texte, côte à côte sur ordinateur, empilés sur mobile. Ni formulaire d’observation ni panneau d’exercice ne concurrence la lecture. Mesure maximale de 70 ch pour les explications.

FORM: Le sommaire mène aux titres avec déplacement du focus et défilement, sans modifier le hash de la salle. Retour au sommaire rouvre la liste et rend le focus au summary. Maquette et Livre renvoient au chapitre en conservant la famille. Les liens de fin de cours rejoignent ces salles ; un bouton ouvre l’atelier d’édition existant et permet de revenir au cours, avec focus au titre. Le cours ne modifie aucun réglage de projet. Les lettrines utilisent initial-letter lorsqu’il est disponible et un repli flottant annoncé sinon.

FINISH: Recette FR/EN aux quatre dimensions demandées et aux trois conforts de lecture ; deux rounds de QA au maximum, revue fraîche indépendante et rapport de conformité. DESIGN.md et .impeccable/design.json conservés pour cette extension.
