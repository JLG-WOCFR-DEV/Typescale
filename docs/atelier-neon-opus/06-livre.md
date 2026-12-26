# Lot 6 · Feuilleter et présenter son propre livre

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Retrouver dans le livre le texte, les lettres, le format et les décisions de composition du projet. Conserver intégralement le livre pédagogique, ses deux reliures et ses huit extraits.

**Points d’entrée.** `src/rooms/BookCourse.tsx`, `LivreRoom.tsx`, `BookViewer.tsx`, `BookCanvas.tsx`, `BookSpread.tsx`, `EditorialPages.tsx`, `EditorialPrintDocument.tsx`, `src/lib/book-pages.ts`, `book-scene.ts`, `book-camera.ts`, `book-geometry.ts` et `book-edge-art.ts`.

**Repère visuel.** Utiliser un livre témoin de huit pages avec un mot différent au début de chaque page, un titre personnel et un motif asymétrique sur la tranche. Une inversion, un décalage d’un feuillet ou une texture périmée deviennent faciles à repérer.

<a id="ticket-6-1"></a>

## 6.1 — Séparer le livre du cours et celui du projet

**Dépend de** 1.5.

1. Ajouter une entrée explicite « Mon livre » depuis l’atelier. L’ouverture du cours conserve la démonstration actuelle sans écrire dans le projet. Si aucun projet n’est disponible, expliquer les deux chemins possibles.
2. Définir un instantané de lecture dérivé du projet actif avec identifiant de révision, langue du texte, dimensions, marges, contenu, styles, sources et couverture. Identifier ce qui nécessite une recomposition.
3. Présenter la couverture et les pages à plat dans une vue HTML. Distinguer préparer, prêt, incomplet et échec. Conserver l’ancienne épreuve disponible pendant le recalcul avec une indication claire.

**Preuve attendue** — Changer de projet pendant la préparation ne mélange pas les pages. Retour au cours et visite sans projet conservent les huit extraits et la navigation initiale.

<a id="ticket-6-2"></a>

## 6.2 — Partager la pagination et les fontes entre 2D et 3D

**Dépend de** 6.1.

1. Relever les positions de la composition existante après chargement effectif des fontes. Produire un modèle de pages avec ordre, lignes, fragments, styles, positions, folios et pages blanches. Préserver la source textuelle intégrale.
2. Compiler et charger les glyphes personnels dans une famille isolée. Autoriser une famille différente pour l’intérieur. Vérifier la couverture avant composition. Utiliser une tâche annulable identifiée par projet et révision pour invalider les résultats tardifs.
3. Tester l’égalité des mots de début et fin de ligne, folios, coupures, accents et ordre des pages entre la vue de lecture et les données remises au moteur. Signaler toute différence d’arrondi ou de rendu.

**Repli** — Déclencheur, les coupures de ligne diffèrent encore entre la vue et le modèle de pages. Rendre chaque page depuis la composition HTML existante et utiliser cette image comme texture, avec le texte accessible à côté. Aucun second moteur de pagination.

**Preuve attendue** — Sur les huit pages témoins, aucun fragment perdu ni dupliqué. Modifier une marge ou une lettre personnelle déclenche la mise à jour attendue. Un chargement tardif ne remplace jamais le dernier choix.

<a id="ticket-6-3"></a>

## 6.3 — Appliquer les pages au volume et au feuilletage

**Dépend de** 6.2.

1. Adapter `drawPage` et la scène pour recevoir les pages du projet. Préparer les surfaces visibles, le recto et le verso du feuillet mobile et la double page suivante. Précharger les voisines avec une limite mémoire.
2. Coordonner page logique, progression, sens, courbure et déplacement des blocs. Gérer couverture, première page à droite, fin impaire, changement rapide de sens et interruption pendant l’animation.
3. Lire le même passage sous le canevas. Avec mouvement réduit, aller directement à la destination. Libérer textures, ressources et écouteurs au démontage ou à la perte de contexte.

**Repli** — Déclencheur, une page s’affiche au mauvais endroit pendant l’animation ou la mémoire dépasse la limite fixée. Remplacer le feuilletage par un passage direct d’une double page à l’autre, livre ouvert, avec les pages du projet.

**Preuve attendue** — Vérifier aux positions 0, 25, 50, 75 et 100 % l’identité des textures et la destination. Un aller-retour retrouve exactement la page de départ. Le feuillet n’est jamais imprimé à l’envers.

<a id="ticket-6-4"></a>

## 6.4 — Composer le plat, le dos et la quatrième

**Dépend de** 6.2.

1. Créer un patron à plat avec marges, charnières, orientation, zones sûres et repères du dos. Relier titre, auteur, texte de quatrième et marque éditoriale au projet.
2. Calculer une épaisseur illustrative à partir des feuillets et de l’épaisseur de papier choisie. Distinguer les pages, les feuilles du bloc et les éléments de couverture. Signaler les limites du calcul.
3. Contrôler le débordement d’un titre long, proposer un retour à la ligne et permettre le masquage du titre de dos si la place manque. Garder les réglages réversibles.

**Preuve attendue** — Contrôler un dos mince, un volume épais et un titre accentué. Les faces planes et le volume présentent le même contenu dans le bon sens. Aucun patron proposé comme gabarit d’imprimeur validé.

<a id="ticket-6-5"></a>

## 6.5 — Donner une fonction aux matières et à la lumière

**Dépend de** 6.3, 6.4.

1. Établir des vues fixes comparables. Préparer trois papiers illustratifs et deux matériaux de couverture, toile et papier. Distinguer grain, rugosité, couleur et reflet. Comparer à lumière constante.
2. Appliquer dorure et gaufrage à des masques précis du titre. Montrer l’effet d’une lumière rasante et d’un déplacement de caméra sans déplacer le décor sur l’objet.
3. Prévoir qualité réduite, arrêt du rendu au repos et comparaison textuelle des matières. Mesurer temps de trame et mémoire des textures avant et après.

**Preuve attendue** — Le titre reste lisible sur trois orientations, le reflet se déplace avec la lumière, les surfaces mates se distinguent des surfaces métalliques. La lecture 2D reste complète sans WebGL.

<a id="ticket-6-6"></a>

## 6.6 — Créer un décor de tranche personnel

**Dépend de** 6.3.

1. Distinguer jaspure, marbrure, dorure et décor imprimé dans l’interface. Concevoir trois motifs originaux, par exemple constellation d’encre, veines minérales et paysage découpé. Associer références vérifiées et légendes pédagogiques sans copier une illustration d’éditeur.
2. Exposer palette, densité, orientation, graine et application sur tête, gouttière ou queue. Conserver les paramètres et un aperçu à plat. Permettre retour au papier naturel.
3. Mapper le décor dans les coordonnées physiques du bloc. Pour un effet éventaillé, prototyper des tranches par feuillet ou par groupes et mesurer le coût. Si seuls les blocs fermés sont convaincants, restreindre le décor à cette présentation et noter le mode éventaillé restant.

**Preuve attendue** — Une même graine restitue le même motif. Examiner les raccords sur les trois tranches, les deux reliures, à livre fermé et partiellement ouvert. Aucun motif flottant dans le vide. Statut de l’éventail explicite.

<a id="ticket-6-7"></a>

## 6.7 — Exporter les visuels de présentation

**Dépend de** 6.4, 6.5, 6.6.

1. Proposer trois cadrages reproductibles, couverture, double page et tranche. Laisser choisir fond et résolution. Afficher les dimensions réellement possibles selon les limites du matériel avant calcul.
2. Rendre une image nette hors animation sans modifier durablement caméra, zoom ou folio. Prévoir annulation, erreur de mémoire, fonte indisponible et solution plane en l’absence de GPU.
3. Exporter des PNG nommés par projet et vue, ainsi qu’une légende de provenance. Si 5.8 est disponible, ajouter les visuels choisis au dossier sans incorporer les fichiers de référence.

**Preuve attendue** — Rouvrir chaque image, contrôler taille, orientation, marges, texte et absence de rendu noir. La session retrouve son cadrage et sa page. Vérifier séparément l’image plane et la vue du volume.

<a id="ticket-6-8"></a>

## 6.8 — Valider le parcours du premier trait au livre

**Dépend de** 6.7, 5.8, 1.8, 2.8, 3.8, 4.8.

1. Rejouer les deux scénarios de la roadmap dans un profil vierge, hors réseau externe. Vérifier que le dossier de 5.8 accueille les visuels de 6.7, puis le rouvrir dans un second profil.
2. Sur Mac et sur Windows si disponibles, mesurer après échauffement 20 changements de page dans les deux sens. Relever taille de rendu, DPR, GPU, médiane et p95 des temps de trame, mémoire estimée et activité au repos. Décrire toute dégradation en qualité réduite.
3. Sur la RTX 4080 à 3440 × 1304 et DPR 1, viser une médiane proche de 16,7 ms ou moins sur écran à 60 Hz, avec p95 sous 33,4 ms. Consigner la fréquence effective et séparer mesures automatisées et sensation humaine. Répéter sans GPU et en mouvement réduit.

**Preuve attendue** — Recettes D et E, liste des machines réellement utilisées, mesures de cadrage, test de perte de contexte et comparaison après 20 tours. Dossier complet et preuves réouvertes. Les limites de simulation sont expliquées.

## Démonstration de sortie

L’élève montre son « non » manuscrit, son contour, deux espacements et la couverture. Il ouvre la double page, revient à la tranche puis exporte les trois visuels. Une autre personne lit le texte sans WebGL, retrouve la provenance de chaque police et réimporte le projet.
