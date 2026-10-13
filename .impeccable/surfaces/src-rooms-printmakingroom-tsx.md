---
version: 1
slug: "src-rooms-printmakingroom-tsx"
primary_target: "src/rooms/PrintmakingRoom.tsx"
related_targets: ["src/rooms/PrintInkProof.tsx","src/rooms/PrintmakingRoom.css"]
---

# Impression et prépresse

## Direction contract

THESIS: La séparation d’encres explique comment une page est fabriquée ; le repiquage explique un nouveau passage sur une feuille existante.

OWN-WORLD: Extension du cours papier/encre/rouge, IBM Plex pour les commandes, face active dans l’épreuve. Palette des encres limitée au canevas pédagogique blanc. Aucun raster ni nouvelle dépendance.

STORY: Comparer noir seul, deux tons directs, CMJN et noir enrichi ; isoler les encres, observer la réserve d’une défonce et un défaut de repérage. Examiner le premier passage et le repiquage. Comprendre une trame AM agrandie, le choix de cinq procédés, un cahier piqué et les contrôles prépresse. Conserver réglages, observations et déclarations dans le projet actif ; exporter leur preuve JSON.

FIRST VIEWPORT: Titre, consigne courte et épreuve à encres superposées. Sur ordinateur les commandes occupent la colonne droite existante ; sur mobile elles suivent l’épreuve. La séparation affichée est accessible immédiatement au-dessus du canevas.

FORM: Extension directe du modèle de salle existant, selon les six thèmes proposés et acceptés. Pas de concept tournament ni de remplacement du système. Interaction signature : une séparation révèle réellement la réserve sous le titre, et le défaut de repérage expose le papier. Géométrie originale et simulations explicitement indiquées, sans profil ICC ni certification de fichier imprimable. Contrôles natifs, 44 px, progression déclarée par projet et états capacité/mémoire conservés.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
