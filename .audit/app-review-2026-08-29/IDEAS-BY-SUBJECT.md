# Axes d’amélioration par sujet

Date : 29 août 2026  
Périmètre : les 20 salles de l’Atelier typographique.  
Méthode : relecture des contenus, états, interactions et exports du code actuel, complétée par une matrice navigateur du build statique. Les 20 salles ont été contrôlées en anglais à 320 px et en pseudo-locale à 390 px ; voir [QA FR/EN](./I18N-QA.md). Les propositions ci-dessous restent un backlog produit, au-delà des correctifs déjà intégrés.

## Principe directeur

Chaque salle devrait répondre à quatre questions visibles :

1. **Quel geste vais-je apprendre ?**
2. **Qu’est-ce que je peux modifier moi-même ?**
3. **Comment savoir si mon résultat tient ?**
4. **Qu’est-ce qui est conservé dans mon projet ?**

Le meilleur gain de personnalisation n’est pas cosmétique. Il consiste à injecter **ma fonte, mon texte, ma convention et mon niveau** dans les démonstrations existantes.

## 00 — Spécimen

**À améliorer maintenant**

- Ajouter un champ de texte libre persistant à côté des échantillons canoniques.
- Afficher pour chaque échantillon son rôle : mot-test, pangramme, diacritiques, ponctuation ou labeur.
- Donner un indicateur de couverture : caractères présents, substitués ou absents dans la fonte chargée.

**Personnalisation forte**

- Corpus personnel avec langue, favoris et taille de lecture.
- Mot-test recommandé selon les glyphes déjà dessinés, au lieu de toujours proposer le même.
- Comparaison verrouillée entre deux faces ou deux versions d’un projet.

**Preuve de réussite** : l’utilisateur enregistre trois échantillons adaptés à sa fonte et aucun caractère critique n’est substitué sans avertissement.

## 01 — Ductus

**À améliorer maintenant**

- Séparer visuellement les modèles `translation`, `expansion` et `trait égal` ; le contrôle doit toujours correspondre à l’explication affichée.
- Montrer l’ordre et la direction des traits, pas seulement la silhouette finale.
- Relier explicitement l’angle simulé à l’axe mesuré sur le glyphe réel.

**Personnalisation forte**

- Tracé guidé au pointeur ou au stylet, superposé au squelette.
- Exercice « retrouver l’angle » avec comparaison avant/après et tolérance adaptée à la classe.
- Préréglages par outil : calame, plume large, plume pointue, monoline.

**Preuve de réussite** : l’utilisateur produit un tracé dont l’angle et le contraste sont cohérents avec la face étudiée et peut expliquer l’écart avec le contour réel.

## 02 — Écriture

**À améliorer maintenant**

- Ajouter une source visible et datée à chaque étape, comme cela existe désormais pour la Caroline.
- Marquer les reconstructions, substituts et points historiquement discutés avec un niveau de certitude.
- Comparer le même signe à deux époques pour rendre les transformations lisibles.

**Personnalisation forte**

- Frise filtrable par forme (`a`, `e`, capitales), lieu, support ou technique.
- Mode « essentiel » pour le récit et mode « sources » avec notices et liens primaires.
- Carnet de repères dans lequel l’utilisateur épingle une forme et sa source.

**Preuve de réussite** : l’utilisateur peut relier une forme observée à une période, un support et une source, sans confondre schéma pédagogique et fac-similé.

## 03 — Anatomie

**À améliorer maintenant**

- Masquer ou signaler les termes qui n’existent pas réellement sur le glyphe ou le substitut affiché.
- Faire pointer chaque définition vers la zone exacte du contour, avec un état clavier équivalent au survol.
- Regrouper les termes en `traits`, `contreformes`, `terminaisons`, `métriques` et `espacement`.

**Personnalisation forte**

- Quiz sur la fonte de l’utilisateur, avec difficulté progressive.
- Lexique FR/EN exportable et liste personnelle des termes à revoir.
- Comparaison d’un même terme sur deux classes Vox.

**Preuve de réussite** : l’utilisateur identifie un terme sur un contour inconnu et justifie son choix à partir de la forme observée.

## 04 — Classification

**À améliorer maintenant**

- Transformer le score ponctuel en progression sauvegardée.
- Après chaque réponse, montrer les indices qui prouvent la classe et ceux qui constituaient le piège.
- Distinguer clairement classes Vox, adaptations pédagogiques et catégorie monospaced.

**Personnalisation forte**

- Série adaptative centrée sur les confusions de l’utilisateur.
- Mode comparaison à deux ou trois glyphes plutôt qu’un seul signe isolé.
- Import d’une fonte personnelle et proposition de classement avec niveau d’incertitude.

**Preuve de réussite** : le taux de réussite augmente sur les confusions récurrentes, avec une justification morphologique et non le seul nom de la fonte.

## 05 — Machine

**À améliorer maintenant**

- Rendre visible la grille de chasse et l’alignement vertical des caractères.
- Comparer le même texte en chasse fixe et proportionnelle, crénage désactivé.
- Expliquer plus clairement la différence entre machine à barres, Selectric et Composer.

**Personnalisation forte**

- Texte libre déjà amorcé, sauvegardé dans le projet.
- Exercice d’alignement en colonnes et détection des lignes qui reposent sur la chasse fixe.
- Choix d’une largeur de terminal et aperçu de retours à la ligne réels.

**Preuve de réussite** : l’utilisateur montre pourquoi `i`, `m` et `W` occupent la même chasse sans attribuer cet effet au crénage.

## 06 — Fichier

**À améliorer maintenant**

- Passer du schéma à un inspecteur : table, valeur réelle, provenance et effet visible.
- Différencier explicitement enveloppe WOFF2, contours TrueType/CFF et tables OpenType.
- Afficher ce que l’outil ne sait pas instancier plutôt que laisser croire à une variation de contour.

**Personnalisation forte**

- Dépôt d’un TTF/OTF/WOFF2 personnel et inventaire des tables.
- Comparaison de deux versions d’un fichier avec les changements de métriques et d’axes.
- Export d’un rapport technique lisible par l’étudiant et par l’enseignant.

**Preuve de réussite** : l’utilisateur retrouve dans son fichier la table responsable d’une métrique, d’un axe ou d’un positionnement.

## 07 — Raster

**À améliorer maintenant**

- Nommer le rasteriseur réellement utilisé et ce qui relève d’une simulation pédagogique.
- Verrouiller les comparaisons à taille CSS et DPR identiques.
- Ajouter une vue côte à côte du contour continu, du gris antialiasé et du seuil binaire.

**Personnalisation forte**

- Tester une fonte personnelle à plusieurs tailles, DPR et niveaux de zoom.
- Matrice de lisibilité par caractère critique, avec notes de l’utilisateur.
- Profil « texte écran », « UI » ou « affichage » qui choisit les tailles pertinentes.

**Preuve de réussite** : l’utilisateur distingue aliasing, antialiasing, hinting et taille optique sans attribuer au navigateur ce qu’il ne mesure pas.

## 08 — Espacement

**À améliorer maintenant**

- Ajouter un texte libre en plus des quatre chaînes imposées.
- Superposer boîtes de glyphe, chasses, talus et correction de paire avec une légende stable.
- Conserver tracking, paire et interlignage lors de la navigation.

**Personnalisation forte**

- Liste de paires problématiques détectées dans le texte de l’utilisateur.
- Comparaison aveugle A/B avant/après pour éviter de régler uniquement au chiffre.
- Enregistrement de réglages comme notes de projet, sans modifier silencieusement le fichier.

**Preuve de réussite** : l’utilisateur explique séparément approche, tracking, crénage et interlignage sur son propre texte.

## 09 — Échelle

**À améliorer maintenant**

- Partir d’un usage concret : labeur imprimé, article web, projection ou interface.
- Afficher simultanément taille, rapport, interlignage et mesure afin de montrer leurs dépendances.
- Signaler les mesures trop longues et les corps trop petits comme risques, pas comme interdictions universelles.

**Personnalisation forte**

- Saisie du texte, du support, de la largeur et de la distance de lecture.
- Génération de tokens typographiques CSS à partir d’une échelle validée.
- Sauvegarde de plusieurs échelles par projet et comparaison de leur rythme vertical.

**Preuve de réussite** : l’utilisateur produit une hiérarchie à trois rôles lisible dans le contexte choisi, et sait pourquoi elle ne se résume pas à un zoom.

## 10 — Appariement

**À améliorer maintenant**

- Séparer partout `modèle historique`, `fichier rendu` et `propriété réellement mesurée`.
- Demander d’abord le rôle de chaque face : titre, chapô, labeur ou interface.
- Expliquer les choix par structure, contraste et hauteur d’x plutôt que donner un score magique.

**Personnalisation forte**

- Bibliothèque de paires enregistrées avec contexte, texte et justification.
- Comparaison A/B de deux partenaires sur la même page.
- Suggestions filtrées par rôle, couverture linguistique et fichiers réellement disponibles.

**Preuve de réussite** : l’utilisateur choisit une paire, attribue les rôles et formule le contraste recherché sans confondre deux noms qui chargent le même fichier.

## 11 — Vers Figma

**À améliorer maintenant**

- Transformer la salle en checklist de production : références, Regular, Bold, compatibilité, export.
- Afficher la progression par glyphe et le prochain caractère recommandé.
- Prévisualiser précisément ce que chaque export contient avant téléchargement.

**Personnalisation forte**

- Kit TD généré avec nom de famille, durée, références et convention de calques du projet.
- Reprise automatique du brouillon après réimport d’`atelier.json`.
- Profil enseignant pour choisir l’ordre des glyphes et les critères de validation.

**Preuve de réussite** : le paquet exporté peut faire un aller-retour sans perdre le nom, les masters, l’ordre ou les glyphes déjà dessinés.

## 12 — Fonte

**À améliorer maintenant**

- Découper le grand composant en étapes explicites `Importer`, `Vérifier`, `Source`, `Compiler`.
- Ajouter un résumé de validation avant export : contours, commandes, glyphes, masters et nom de famille.
- Donner aux avertissements une action corrective directe.

**Personnalisation forte**

- Plusieurs projets, jalons, duplication et import/export `atelier-project-v1.json`.
- Notes par glyphe, état Regular/Bold et historique de la dernière importation.
- Fonte du projet disponible comme face globale dans les autres salles.

**Preuve de réussite** : un projet nommé survit à la fermeture, s’exporte de façon portable et génère des fichiers aux noms et métadonnées cohérents.

## 13 — Variable

**À améliorer maintenant**

- Valider la compatibilité au-delà du nombre de points : contours, ordre, types, composants et sens.
- Montrer les deltas et les points qui se déplacent lorsque le curseur varie.
- Distinguer instance statique, fonte variable et simple interpolation de démonstration.

**Personnalisation forte**

- Carte d’axe avec instances nommées et zones à vérifier.
- Détection des ruptures de courbe ou inversions entre masters.
- Comparaison de l’interpolation du projet avec une variable de référence.

**Preuve de réussite** : Regular et Bold interpolent sans erreur topologique et l’utilisateur exporte une instance en sachant ce qui reste statique.

## 14 — Italique

**À améliorer maintenant**

- Superposer romain, romain cisaillé et vraie italique sur les mêmes caractères.
- Mettre en évidence les changements de construction, de chasse, de sorties et de rythme.
- Nommer les cas où un oblique est un choix cohérent plutôt qu’une fausse italique.

**Personnalisation forte**

- Ordre de références adapté à la face et suivi de progression séparé du romain.
- Texte de preuve selon la langue et les glyphes disponibles.
- Exercice de diagnostic : `italique`, `oblique` ou `romain penché`, avec justification.

**Preuve de réussite** : l’utilisateur produit ou identifie une coupe cohérente sans réduire l’italique à un angle de cisaillement.

## 15 — Épreuve

**À améliorer maintenant**

- Rendre titre, chapô et labeur éditables tout en gardant un texte de référence.
- Transformer la couverture en préflight : présents, absents, substitués et caractères invisibles.
- Afficher la convention choisie au-dessus de la page et dans l’export.

**Personnalisation forte**

- Jeux d’épreuves par langue, genre éditorial et niveau de difficulté.
- Export HTML bilingue et, à terme, PDF d’impression avec métadonnées du projet.
- Historique de deux versions à comparer sur la même page.

**Preuve de réussite** : aucun manque ou substitut n’est silencieux et la page exportée reproduit le texte, la convention et la fonte testés.

## 16 — Composition

**À améliorer maintenant**

- Faire de la convention un vrai préréglage : `fr-FR IN`, `fr numérique`, `fr-CH`, `en-GB`, `en-US`, `de-DE`, `de-CH`, `es-ES`.
- Montrer les possibilités de coupure en plus du caractère Unicode.
- Lier chaque règle sensible à une source et à une date de vérification.

**Personnalisation forte**

- Texte libre avec diagnostic des espaces et guillemets, sans correction automatique destructive.
- Profil de maison enregistré dans le projet et réutilisé dans Épreuve et les exports.
- Comparaison entre deux conventions sur la même phrase.

**Preuve de réussite** : l’utilisateur peut nommer le caractère, la coupure et la convention appliquée à chaque blanc de son texte.

## 17 — Approche

**À améliorer maintenant**

- Ajouter des valeurs numériques et une activation clavier à toutes les zones de réglage.
- Proposer une comparaison aveugle avant/après et un bouton de remise à zéro.
- Distinguer l’indication pédagogique d’une validation absolue : le rythme reste un jugement.

**Personnalisation forte**

- Appliquer les talus au brouillon du projet avec aperçu réversible.
- File de mots de contrôle adaptée aux glyphes disponibles.
- Notes et versions par master et par taille optique.

**Preuve de réussite** : `nnnn`, `oooo` et `nonon` tiennent ensemble, et la modification peut être annulée ou enregistrée explicitement.

## 18 — Optique

**À améliorer maintenant**

- Montrer `auto` contre axe `opsz` forcé au même corps CSS.
- Garder texte, largeur et taille identiques dans chaque comparaison.
- Rendre visibles les différences de graisse, x-height, ouvertures, contraste et approche.

**Personnalisation forte**

- Dépôt d’une variable personnelle avec détection de l’axe `opsz`.
- Notes par taille d’usage et comparaison de deux instances verrouillées.
- Lien avec la salle Approche pour conserver des talus spécifiques à chaque master optique.

**Preuve de réussite** : l’utilisateur distingue agrandissement et correction optique sur plusieurs critères, pas seulement sur la finesse apparente.

## 19 — Neural

**À améliorer maintenant**

- Transformer les exemples en fiches sourcées avec date, entrée, sortie, droits, limites et reproductibilité.
- Séparer nettement génération d’image, génération de contours, prédiction d’axes et écriture de script.
- Ajouter un avertissement temporel aux affirmations juridiques et aux outils en alpha.

**Personnalisation forte**

- Grille de provenance pour documenter données, licence, contribution humaine et corrections.
- Inspecteur de deltas sur un fichier généré, sans envoyer les contours à un service externe.
- Journal d’expérience comparant résultat du réseau et corrections humaines nécessaires.

**Preuve de réussite** : l’utilisateur peut décrire précisément ce que le système a produit, ce que l’humain a corrigé et quels droits permettent la diffusion.

## Chantiers transversaux

### P0 — confiance et continuité

1. Conserver la matrice visuelle FR/EN en CI et ajouter les parcours clavier complets aux cinq vues de référence.
2. Finir la relecture des affirmations historiques, linguistiques et juridiques avec sources datées.
3. Conserver l’état pédagogique des salles dans un `WorkspaceStore` versionné.
4. Rendre les statuts, erreurs et sélections perceptibles autrement que par la couleur.

### P1 — transformer le cours en parcours

1. Regrouper les salles en `Voir`, `Comprendre`, `Composer`, `Dessiner`, `Produire`.
2. Afficher objectif, durée, prérequis, exercice et preuve de réussite.
3. Proposer trois modes : `Explorer`, `TD guidé`, `Projection`.
4. Permettre de reprendre une session et de partager un projet, pas seulement une URL de salle.

### P2 — industrialiser la personnalisation

1. Injecter une fonte personnelle comme face globale.
2. Partager corpus, langue et convention entre Spécimen, Échelle, Épreuve et Composition.
3. Exporter un paquet enseignant : ordre, textes, faces, conventions, durée et critères.
4. Ajouter une vue de progression fondée sur des preuves produites, pas sur les seules salles visitées.

## Ordre recommandé

1. **Projet et persistance** : le travail de l’étudiant ne doit plus disparaître.
2. **Texte et fonte personnels** : réutiliser les mêmes entrées dans tout le parcours.
3. **Objectifs et preuves** : rendre chaque salle actionnable et évaluable.
4. **Sources et conventions** : consolider la confiance pédagogique.
5. **FR/EN complet** : faire relire l’anglais spécialisé, valider VoiceOver/NVDA sur matériel réel puis lever le flag de preview.
6. **Parcours enseignant** : composer et distribuer un TD portable.
