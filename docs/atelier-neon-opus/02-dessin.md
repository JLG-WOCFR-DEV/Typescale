# Lot 2 · Du geste à une lettre éditable

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Donner à l’élève un conseil précis après son essai et lui faire comprendre ce qui change entre le trajet de la plume, l’encre et un contour vectoriel.

**Points d’entrée.** `src/rooms/DuctusRoomPractice.tsx`, `DuctusRoom.tsx`, `DrawingPractice.tsx`, `FigmaConstruction.tsx`, `src/lib/ductus-alphabet.ts`, `ductus.ts`, `path-geom.ts`, `td-outline.ts`, `glyph-factory.ts`, `src/data/td-ordre.ts` et `src/components/BezierGlyphEditor.tsx`.

**Exemple pédagogique.** « Pose la plume au sommet du fût. Descends jusqu’à la ligne de base. Observe maintenant à quelle hauteur le second trait quitte le fût. » Afficher seulement la consigne correspondant au modèle et à l’outil sélectionnés. Une autre construction de lettre peut être légitime.

<a id="ticket-2-1"></a>

## 2.1 — Conserver un essai exploitable

**Dépend de** 2.11.

1. Séparer les points bruts du geste, les traits après levée et les points rééchantillonnés. Conserver caractère, outil, repères, coordonnées de planche, ordre et temps relatif. Ne déduire aucune pression d’une souris.
2. Utiliser la transformation inverse du SVG et vérifier les marges du dessin. Gérer stylet, doigt, souris et flèches avec Espace. Ignorer les doublons, borner la taille et traiter une interruption sans segment fantôme.
3. Proposer Rejouer mon essai, Annuler le dernier trait et Recommencer. Garder l’essai en mémoire pendant la séance et expliquer quand il est remplacé. Aucun enregistrement de trajectoire dans les statistiques.

**Preuve attendue** — Un même tracé synthétique garde ses coordonnées à deux tailles, y compris après rotation. Un appui bref, une pointe levée et un pointeur annulé ne provoquent ni liaison accidentelle ni plantage.

<a id="ticket-2-2"></a>

## 2.2 — Comparer les trajectoires sans confondre les erreurs

**Dépend de** 2.1.

1. Réutiliser `evenlySpaced` pour échantillonner par distance. Calculer séparément départ, arrivée, direction, étendue et distance au chemin. Traiter points, très petits traits et boucles fermées séparément.
2. Comparer dans le repère du modèle. Présenter éventuellement une superposition recentrée pour expliquer la forme en conservant la mesure du décalage. Ne pas effacer l’écart de taille par une mise à l’échelle automatique.
3. Tester nombre de traits différent, traits inversés, ordre alternatif et absence d’information. Si l’appariement est ambigu, proposer une comparaison visuelle au lieu d’attribuer l’erreur à un trait arbitraire.

**Preuve attendue** — Jeu de tests avec copie exacte, vitesse différente, translation connue, taille réduite, sens inverse, boucle démarrée ailleurs et accent manquant. Les mesures distinguent ces cas et ne produisent aucune valeur non finie.

<a id="ticket-2-3"></a>

## 2.3 — Donner un conseil actionnable dans Ductus

**Dépend de** 2.2.

1. Après une tentative, proposer Comparer. Montrer modèle, essai et écarts par traits et motifs distincts. Laisser isoler chaque trajet et rejouer le passage concerné à vitesse réduite.
2. Sélectionner un seul conseil prioritaire et proposer Réessayer ce trait. Exemple si la mesure le justifie, « Ton départ est plus bas que le modèle. Repars de la hauteur d’x. » Ajouter une description textuelle et le droit d’ignorer le conseil.
3. Étalonner d’abord sur `n o i é O 8 ?` avec les trois outils. Définir les tolérances dans les unités du modèle, consigner leur justification et tester juste en dessous et au-dessus. Réserver les conseils incertains à la comparaison libre.

**Preuve attendue** — Deux essais volontairement différents reçoivent des indications différentes et vérifiables. Un point de i est reconnu. Le mode libre garde une sortie sans évaluation. Aucun jugement de qualité fondé sur la vitesse.

<a id="ticket-2-4"></a>

## 2.4 — Passer du squelette à l’encre, puis aux points

**Dépend de** 2.3.

1. Construire trois vues synchronisées sur le même tracé. Montrer la pointe, l’orientation du bec, l’enveloppe produite par `inkOutline` et les limites du modèle. Faire varier un seul paramètre à la fois.
2. Introduire les étapes fixer le squelette, lire le contraste, identifier les contours et placer les tangentes. Relier la rotation du bec à une modification visible sur le o.
3. Autoriser pause, déplacement manuel, retour, superposition et lecture sans animation. Tester les géométries très courtes et plusieurs passages sur un même segment.

**Preuve attendue** — À position de lecture égale, les trois vues correspondent au même geste. Changer d’outil conserve le trajet lorsque l’exercice compare les outils sur ce trajet. Une étiquette distingue contour illustratif et données éditables.

<a id="ticket-2-5"></a>

## 2.5 — Créer un n et un o depuis l’essai

**Dépend de** 2.4.

1. Commencer par les gestes contrôlés de `n` et `o`. Transformer le repère de la planche en unités du projet avec inversion verticale, ligne de base et hauteur d’x explicites. Produire des contours fermés, une contreforme cohérente et une chasse réglable.
2. Gérer raccords, chevauchements et simplification avec un contrôle de distance au contour initial. Tester les courbes et la direction des contours. En cas de croisement ambigu, conserver le tracé comme référence non destructive et expliquer comment le reprendre.
3. Prévisualiser dans l’éditeur, comparer à l’essai, choisir le projet et confirmer le remplacement éventuel. Examiner la provenance `TdGlyph.source` avant de l’étendre. Préparer les deux masters compatibles ou indiquer la limite. Réaliser une seule opération annulable.

**Repli** — Déclencheur, les contours de `n` ou `o` se croisent encore sur les gestes témoins après trois sessions. Livrer l’essai comme calque verrouillé dans l’éditeur, avec les points de départ de `glyph-factory.ts` déjà compatibles entre masters. L’élève redessine par-dessus. La conversion automatique est retirée de l’interface, et 5.3 utilise ces glyphes redessinés.

**Preuve attendue** — Une variation volontaire du tracé change réellement le contour obtenu. Éditer un point, annuler, composer « non » depuis le brouillon, exporter et rouvrir. Une conversion refusée préserve le dessin et l’ancien glyphe.

<a id="ticket-2-6"></a>

## 2.6 — Construire des familles de formes

**Dépend de** 2.5.

1. Transformer les suggestions par face de `td-ordre.ts` en démonstrations. Partir de n pour h, m, u et r, puis de o pour c, e, d et p. Colorer ce qui est repris et décrire la partie à redessiner.
2. Faire corriger hauteur de hampe, raccord, épaule, ouverture, traverse et descendante. Un miroir fournit seulement un départ. Ajouter les contrôles H et O pour relier bas de casse et capitales.
3. Donner des mots lisibles avec les lettres disponibles, par exemple « non », « mon », « une », « monde ». Lister les lettres qui manquent avant d’afficher un exemple de substitution.

**Preuve attendue** — Chaque dérivation comprend un dessin de départ, une opération réversible, une correction argumentée et une épreuve. Modifier le dérivé ne modifie pas sa source. Un projet existant reste intact au refus.

<a id="ticket-2-7"></a>

## 2.7 — Apprendre à corriger les contours dans l’éditeur et Figma

**Dépend de** 2.5.

1. Préparer quatre expériences avant/après sur débord des rondes, égalité optique des épaisseurs, raccord trop noir et accent trop proche. Afficher agrandissement et taille d’usage ensemble.
2. Dans Figma, distinguer formes superposées, opérations booléennes éditables, contours de traits et copie aplatie pour l’échange. Conserver la construction d’origine, montrer un trou perdu et un point inutile. Tester l’import de la copie.
3. Dans l’éditeur, déplacer une poignée, constater une cassure puis rétablir la continuité. Relier l’explication à la contreforme réelle. Présenter les valeurs de démonstration comme des choix pour ces lettres.

**Preuve attendue** — Pour chaque expérience, l’élève peut revenir à l’original, identifier le défaut, produire une variante et expliquer le résultat. Un exemple importé conserve la contreforme du o.

<a id="ticket-2-8"></a>

## 2.8 — Étendre et contrôler les 119 caractères

**Dépend de** 2.6, 2.7.

1. Générer la matrice depuis `DUCTUS_SERIES` et les trois outils. Par tranche, vérifier minuscules, capitales, chiffres, formes accentuées et ligatures, ponctuation. Contrôler départs, levées, sens et cohérence de l’indication.
2. Proposer la comparaison descriptive pour chaque combinaison. Étendre la conversion par familles de topologie validées, noter séparément pour chaque signe les modes modèle, comparaison et contour éditable. Indiquer clairement tout signe limité à la référence.
3. Relire manuellement les changements de forme, accents, signes courts et symboles à plusieurs traits. Vérifier la parité FR/EN et la version sans animation.

**Repli** — Déclencheur, une famille de formes ne passe pas la relecture. Livrer la comparaison pour les 119 signes et la conversion pour les seules familles validées, avec le statut de chaque signe.

**Preuve attendue** — Rapport de 357 combinaisons à répertoire constant, avec tests de données et statut de relecture distincts. Les conseils couvrent chaque catégorie. Documenter le périmètre exact des conversions sans annoncer une conversion universelle.

<a id="ticket-2-9"></a>

## 2.9 — Dessiner avec la pression du stylet

**Dépend de** 2.1, 2.4.

1. Conserver les échantillons de pression réellement disponibles et les points intermédiaires pris en charge. Distinguer une valeur fixe, une plume levée et un outil sans capteur. Prévoir un réglage manuel et un interrupteur de pression.
2. Calibrer sur trois gestes légers, moyens et appuyés. Comparer, à squelette constant, le trait égal, la plume pointue et le bec. Expliquer le rôle propre de l’outil et éviter de modifier la largeur du trait égal par inadvertance.
3. Vérifier perte de capture, paume, zoom, annulation et changement d’outil. Un rejeu utilise les mesures du geste enregistré.

**Preuve attendue** — Courbe synthétique de pression et essai réel sur un stylet identifié. Au clavier ou à la souris, tous les exercices restent faisables. Documenter la validation matérielle manquante le cas échéant.

<a id="ticket-2-10"></a>

## 2.10 — Utiliser un dessin sur papier comme calque

**Dépend de** 2.5, 0.5.

1. Importer une photo locale, contrôler type, dimensions et poids décodé avant de l’afficher. Recadrer et redresser avec deux repères de ligne de base. Régler hauteur d’x, opacité, verrouillage et visibilité.
2. Décalquer le dessin dans l’éditeur en conservant séparément la référence et les contours. Montrer comment choisir les points aux extrema et éviter de reproduire chaque défaut du papier.
3. Garder la photo en séance par défaut. Si l’élève choisit de la conserver, l’associer au bon projet, informer des exclusions de la sauvegarde et proposer sa suppression indépendante.

**Preuve attendue** — Une photo inclinée permet d’aligner puis de redessiner un o. Masquer ou supprimer la photo laisse le contour intact. Aucun envoi réseau, aucune image ou métadonnée privée dans le dossier partagé.

<a id="ticket-2-11"></a>

## 2.11 — Garder ses essais et une lecture continue

**Aucun prérequis.**

**Défauts reproduits le 30 décembre, révision `2189177`.** Tracer un _o_, passer de Bec à Plume pointue puis revenir, l’essai a disparu. La clé React de `DuctusRoom.tsx` contient l’outil et recrée la planche. Choisir « Lent » pendant le tracé a fait reculer la lecture de 34 % à 7 %, parce que le changement de vitesse relance l’animation au début du trait.

1. Écrire d’abord deux tests qui échouent sur ces deux cas. Conserver ensuite les essais par lettre, outil et mode pendant la séance, avec Annuler et Effacer limités à l’essai affiché. Permettre la superposition de deux essais, demandée par le cours.
2. Remplacer le chronomètre relancé par une position de lecture unique, en temps du geste. Vitesse, boucle, pause et curseur agissent sur cette position sans la remettre à zéro. Ajouter une vraie pause avec reprise.
3. Lier la consigne à la phase réelle, poser, tracer, lever. Vérifier que le dernier trait est complet à la fin et que le mouvement réduit garde les étapes fixes.

**Preuve attendue** — Les deux tests passent. Dix changements de vitesse pendant un _n_ ne font jamais reculer la lecture. Deux essais au bec et à la plume pointue sont visibles ensemble après trois allers-retours entre outils.

<a id="ticket-2-12"></a>

## 2.12 — Montrer une main qui trace n, o et é

**Dépend de** 2.11.

**Choix de départ.** Commencer par une main illustrée en SVG, articulée et pilotée par la position de lecture de 2.11. Elle réutilise les trajectoires de `ductus-alphabet.ts`, pèse peu et ne demande aucun tournage. Son rythme est indiqué comme « simulé ». Un film de calligraphe reste une option, il ne conditionne pas ce ticket.

**Poids.** Le 30 décembre, après 2.11, la distribution garde 28 139 octets de marge. Viser 20 Ko au plus pour la main, dans un module chargé avec Ductus. Tout film demande d’abord un plafond distinct, décidé par le responsable.

**Découpage.** 2.12a plume seule, inclinée et verrouillée sur l’encre. 2.12b main droite avec trois segments par doigt utile et poignet. 2.12c levées, masquage, transparence et loupe. 2.12d main gauche.

1. Placer la pointe exactement sur le trajet, puis calculer poignet et doigts à partir d’elle. Prévoir une tenue par outil. Ne jamais déplacer une image de main en un seul bloc.
2. Pendant une levée, soulever la main, arrêter l’encre et montrer son ombre qui s’éloigne. Proposer main droite, main gauche, plume seule et main translucide. La main ne cache jamais le prochain point de contact.
3. Pour la main gauche, garder le sens de l’écriture et faire relire la posture par une personne gauchère. En mouvement réduit, montrer une image par étape. Intituler la vue « Un geste possible », sans l’attribuer à l’auteur de la fonte.

**Repli** — Déclencheur, les doigts se déforment ou la main paraît glisser sur le papier après trois sessions. Livrer 2.12a avec la plume, son ombre et les levées, et retirer la main. La leçon 2.13 fonctionne avec cette version.

**Preuve attendue** — Sur 100 positions de chacune des trois lettres, l’écart entre la pointe et le trajet reste sous une unité de planche. Aucune encre pendant les levées. Temps de trame et poids mesurés, puis relecture visuelle par le responsable.

<a id="ticket-2-13"></a>

## 2.13 — Anticiper la reprise puis refaire de mémoire

**Dépend de** 2.12, 2.3.

**Question de la leçon.** « Où faut-il reposer la plume pour dessiner l’épaule du _n_ ? » Le détail pédagogique est dans [les propositions par salle](PROPOSITIONS-SALLES.md).

1. Arrêter la démonstration après le premier fût et faire choisir le prochain point de contact, au clic ou au clavier. Montrer l’effet de trois départs, sans traiter un autre dessin viable comme une faute. Reprendre ensuite le geste.
2. Faire décalquer, masquer le modèle, puis tracer de mémoire. Rejouer l’essai et le modèle au même avancement avec le conseil de 2.3.
3. Passer au _m_ sans guide et demander où commence la deuxième arche. Donner accès à la suite même sans bonne réponse. N’afficher aucune note.

**Preuve attendue** — La leçon se termine à la souris, au clavier et en mouvement réduit, en français et en anglais. Les trois essais restent consultables. Quitter puis revenir pendant la séance retrouve l’étape.

## Démonstration de sortie

Choisir « n », suivre le geste, inverser volontairement un trait, consulter le conseil et recommencer. Convertir un n et un o, retoucher l’épaule, vérifier « non » en deux tailles. Comparer les contours avant/après puis retrouver les deux dessins après réimportation. Exécuter la recette D.

Vérifier séparément les extensions avec un stylet et une feuille photographiée. Le parcours de base fonctionne sans les deux périphériques.
