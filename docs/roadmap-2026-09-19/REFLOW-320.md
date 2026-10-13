# Reflow à 320 px — recette du 19 septembre 2026

## Méthode et périmètre

Navigation réelle dans les 22 salles, via le menu mobile de l’application sur localhost:1420. Viewport 320×800, français, face de cours Garamond (substitut EB Garamond), états sauvegardés courants. Deux passes après correction : Standard et Projection, soit 44 observations. Mesures DOM en lecture seule de `documentElement.clientWidth` et `scrollWidth`, après apparition du contenu. Les [mesures brutes avant/après](REFLOW-320.json) conservent également quelques éléments qui dépassent leur cadre : ceux-ci peuvent appartenir à une zone de défilement local autorisée et ne prouvent pas un débordement de page.

## Défauts constatés et corrigés

- Standard : Échelle 310 px et Vers Figma 313 px pour une largeur cliente de 305 px.
- Projection : Fichier 358 px, Échelle 367 px, Vers Figma 371 px, Variable 314 px et Italique 337 px. Leurs boutons de couches avaient une largeur minimale intrinsèque trop grande. Les barres peuvent maintenant revenir à la ligne ; chaque bouton garde une hauteur minimale de 44 px, une base de 8 rem et un texte qui peut se couper. Le même patron est corrigé dans Approche.
- Composition en Projection : 362 px, dus aux métadonnées de l’espace fine insécable accolées par des marges sans points de retour fiables. Le groupe utilise désormais flex-wrap et des espaces entre éléments.
- Interface en Projection : 306 px, dus au libellé de salle dans l’en-tête partagé. Cet en-tête autorise désormais le retour à la ligne.

## Résultat et limites

Les 22 salles mesurent après correction 305 px de largeur cliente et 305 px de largeur défilante dans les deux modes. Les 15 px restants du viewport correspondent à la barre de défilement. Les grandes cascades de spécimens, comparaisons et tables peuvent toujours défiler localement. Les textes et corps pédagogiques n’ont pas été réduits pour faire passer le contrôle.

Ce contrôle ne valide pas toutes les coupes, toutes les langues, tous les états, le zoom natif du navigateur, les espacements utilisateur ni les technologies d’assistance. Projection est un réglage de lecture de l’application, pas un équivalent du zoom navigateur. Les vérifications correspondantes de T01/T11 restent ouvertes.

Préférence Standard restaurée, viewport réinitialisé et onglet temporaire fermé après recette.
