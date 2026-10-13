---
version: 1
slug: "src-rooms-bookcourse-tsx"
primary_target: "src/rooms/BookCourse.tsx"
related_targets: ["src/rooms/PageCourse.tsx", "src/rooms/BookViewer.tsx", "src/rooms/BookCanvas.tsx", "src/rooms/BookDiagram.tsx", "src/rooms/BookSpread.tsx", "src/rooms/BookCourse.css", "src/rooms/CourseFrame.tsx", "src/lib/book-scene.ts", "src/lib/book-geometry.ts", "src/lib/book-camera.ts", "src/lib/book-pages.ts"]
---

# Lire la page et comprendre le livre

Mode : Read. Extension des salles Maquette et Livre, direction expressément approuvée dans le plan utilisateur.

## Direction contract

THESIS: Relier l'analyse typographique à l'objet construit. Le cours reste complet sans manipulation et les ateliers sont facultatifs.

OWN-WORLD: Identité papier/encre/rouge et IBM Plex conservée. La famille active porte les spécimens. Matières et ombres réalistes restent dans la scène WebGL, avec couverture toilée, épaisseur et pages courbes.

STORY: Lire une page par cinq comparaisons annotées ; découvrir extérieur, assemblage, organisation et lecture d'un livre. Comparer relié cousu et broché collé, huit extraits, tranches naturelles et jaspées. Sources BnF, Hochuli et Tschichold contextualisées.

FIRST VIEWPORT: Titre, introduction et sommaire repliable. Le livre occupe une grande scène à gauche, sa définition à droite ; sur mobile la scène précède l'explication. Commandes nommées et repères numérotés.

FORM: Extension code-led du monde existant, plan utilisateur fixé, aucun tirage de direction. Trois vues, orientation libre, feuilletage et vue éclatée. Même contenu en HTML/2D, repli WebGL, clavier, mouvement réduit. Aucune écriture du projet en lisant.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Implementation record — 2026-10-07

Le cadre cours/atelier est partagé avec Édition. Le registre déclare ces trois entrées `readOnlyEntry` : lecture sans création de projet, y compris à capacité maximale ; l’atelier conserve le contrôle de capacité. Les routes des 26 salles, réglages, observations et exports existants sont conservés. Les trois préférences de lecture, le garde de prévisualisation EN, Plex et le bandeau de substitution restent applicables.

La scène OGL 1.0.11 se charge à la demande. Deux géométries procédurales distinguent relié toilé cousu et broché collé ; les huit extraits originaux proviennent des mêmes données que les pages HTML. Les quatre chapitres restent complets sans 3D. Jaspure, marbrure, dorure et impression sur tranche sont distinguées en FR/EN ; la finition naturelle ou jaspée du modèle est illustrative.

Un seul repère accompagne la partie sélectionnée, avec définition HTML et équivalent 2D. Les touches du visualiseur restent locales ; boutons nommés, défilement vertical et réduction des animations sont préservés. Matières mates et ombres restent dans le canevas, selon la Book Material Rule de DESIGN.md.

La construction est un modèle pédagogique contemporain, pas une simulation physique intégrale ni un livre généré depuis le projet. Aucun modèle, texture externe ou raster n’est distribué par ce lot ; les captures de développement sont hors distribution, donc la provenance de raster livré est sans objet. Aucun essai VoiceOver/NVDA ni avis de relieur humain n’est revendiqué.

La revue initiale `../review/book-course/review.md`, la revue après reconstruction `../review/book-course/review-rebuilt.md` et les verdicts ciblés `../review/book-course/verdict.md` puis `../review/book-course/verdict-final.md` sont conservés. Ce dernier accepte les trois corrections identifiées : cadrage mobile, faces du feuillet en sens inverse et couture visible en 2D. L’état final et les preuves de conformité sont consignés dans `../../output/book-course-2026-10-06/design-conformance.md` et `verification.md`.
