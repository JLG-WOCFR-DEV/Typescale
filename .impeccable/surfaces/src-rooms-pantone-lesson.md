# Pantone dans la salle Impression

Mode : Read, avec une palette d’étude interactive. Extension locale de la salle 25, route `#/impression/inter` (famille variable), sans changement d’identité visuelle.

## Direction contract

THESIS : comprendre le rôle d’un référentiel de couleur et l’histoire de son accès dans Adobe. Le nuancier sert l’observation ; la chronologie garde dates, contexte et sources ensemble.

OWN-WORLD : papier/encre, Plex pour la lecture et les commandes, filets droits. La couleur est confinée aux échantillons et au spécimen pédagogique ; la famille active porte le spécimen.

STORY : explorer six couleurs sRGB explicitement originales, distinguer ton direct/CMJN/écran/support, suivre 1963–2023, ouvrir les détails Adobe et consulter les sources.

FIRST VIEWPORT : depuis l’introduction d’Impression, une commande conduit au titre du chapitre. Introduction, puis palette et explications côte à côte sur grand écran, empilées sur mobile. Chronologie linéaire suivie de détails Adobe.

FORM : extension de la composition existante, aucun tirage conceptuel ni comp générée requis. Palette navigable au clavier avec état souligné, code HEX/RVB et spécimen synchronisés. Aucun changement de projet à la sélection.

FINISH : unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Périmètre de vérification

Conserver DESIGN.md et `.impeccable/design.json` : aucune modification du système demandée. Aucun raster livré. Vérifier FR/EN, clavier, saut au chapitre, liens sourcés, ordinateur et mobile, tests Impression existants, TypeScript, build, budget et absence de régression React Doctor.

## Livraison documentée — 11 octobre 2026

Disposition finale : **ship**, sans correction matérielle demandée par la [revue indépendante](../review/pantone/review.md). `PantoneLesson.tsx` et son CSS réemploient le système papier/encre, les contrôles de sélection partagés et les disclosures HTML natifs. Les six teintes originales de `src/data/pantone.ts` restent des données pédagogiques locales : aucun nouveau token ni composant de système à extraire. PRODUCT.md, DESIGN.md et `.impeccable/design.json` sont conservés.

La palette montre le spécimen dans la famille active, les valeurs HEX/RVB et un état sélectionné souligné. Les copies FR/EN annoncent des couleurs sRGB propres à Atelier, sans équivalence Pantone certifiée. Les principes d’impression précèdent une chronologie sourcée de 1963 à octobre 2023 et trois précisions sur le retrait des bibliothèques Adobe. Le bouton d’entrée depuis Impression place le focus au titre du chapitre ; la sélection reste locale et ne modifie aucun projet.

Preuves transmises par l’implémentation et la revue : ordinateur à 1265 px CSS, mobile à 375 px CSS sans débordement, clavier et saut au chapitre vérifiés ; contraste du texte des six spécimens ≥ 5,48:1. Tests ciblés, format, TypeScript, build et budget réussis (Portly `tmp_61d1379c`), lint réussi (`tmp_f2b82cbf`) ; React Doctor inchangé à 82, build à 3,56 Mo pour un budget de 3,60 Mo. La passe documentaire ne relance pas ces contrôles.

Captures locales de vérification, sans asset raster livré : [ordinateur](../review/pantone/desktop.png), [mobile](../review/pantone/mobile.png), [chronologie](../review/pantone/desktop-history.png), [Adobe ordinateur](../review/pantone/desktop-adobe.png), [Adobe mobile](../review/pantone/mobile-adobe.png), [page complète ordinateur](../review/pantone/desktop-full.png), [page complète mobile](../review/pantone/mobile-full.png).
