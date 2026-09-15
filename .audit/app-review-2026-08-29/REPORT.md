# Relecture produit de l’Atelier typographique

Complément : [axes d’amélioration par sujet](./IDEAS-BY-SUBJECT.md).

Date : 29 août 2026  
Périmètre : parcours visuel desktop et mobile, cohérence éditoriale et historique, accessibilité, architecture de personnalisation et persistance.  
Méthode : navigation réelle dans l’application locale, captures à 1280 × 720 et 375 × 812, inspection du code et contre-vérification des affirmations sensibles auprès de sources institutionnelles ou de référence.

## Mise à jour après remédiation

La photographie détaillée ci-dessous reste le **point de départ de l’audit**. Depuis cette capture, le working tree corrige les principaux contenus Caroline/histoire/composition/IA, explique « Hamburgevons », rend les contrôles SVG essentiels utilisables au clavier et introduit le mode FR/EN sur les 20 salles, les exports humains et le plugin Figma.

La QA complémentaire passe sur les 20 salles anglaises à 320 px et les 20 salles pseudo-localisées à 390 px, sans débordement, erreur console ou contrôle ciblé tronqué. Le détail et les captures sont dans [QA FR/EN](./I18N-QA.md). La double déclaration technique des salles est également supprimée : métadonnées, ordre et loader vivent dans un registre typé unique, consommé par le routeur, la navigation et les tests.

Le chantier projet/persistance locale est également réalisé : nom de famille propagé à tous les artefacts, états de sauvegarde accessibles, sauvegarde JSON portable, plusieurs projets par face, migration des anciens brouillons, vingt jalons restaurables et réglages significatifs conservés dans les vingt salles. Le TTF chargé dans Épreuve est attaché au projet dans IndexedDB. Restent ouverts une éventuelle synchronisation entre appareils, la relecture anglaise spécialisée et les essais réels VoiceOver/NVDA.

## Verdict

L’application a une vraie personnalité, une densité pédagogique rare et plusieurs interactions de qualité : elle montre des contours réels, relie théorie et production, rend les substitutions de fontes visibles et propose une chaîne d’export locale ambitieuse. Ce n’est pas une maquette générique ; le produit a déjà une voix.

En revanche, trois sujets empêchent encore de la considérer comme totalement fiable en contexte pédagogique :

1. plusieurs affirmations historiques, linguistiques ou juridiques sont fausses, trop catégoriques ou non sourcées ;
2. la notion de projet, incomplète lors de l’audit, est désormais solide localement ; une synchronisation entre appareils ou plusieurs comptes demanderait encore un service externe ;
3. certaines interactions restent inaccessibles au clavier ou mal annoncées, et plusieurs états ne sont perceptibles que visuellement.

### État synthétique

| Dimension          | État                   | Commentaire                                                                                                |
| ------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| Identité visuelle  | Solide                 | Papier, encre, rouge et typographie produisent un univers cohérent et mémorable.                           |
| Valeur pédagogique | Solide mais fragile    | Les manipulations sont riches, mais des contenus inexacts risquent d’enseigner de mauvaises notions.       |
| Navigation         | À améliorer            | Vingt salles dans une liste plate, sans regroupement, objectif, progression ni prochaine étape.            |
| Mobile             | Globalement utilisable | Pas de débordement horizontal sur le parcours vérifié ; certains contrôles et labels restent trop serrés.  |
| Accessibilité      | Insuffisante           | Interactions SVG réservées à la souris, focus invisible sur fond sombre, raccourcis conflictuels.          |
| Persistance        | Solide localement      | Plusieurs projets, jalons, réglages et binaires IndexedDB sont couverts ; pas de synchronisation distante. |
| Personnalisation   | Prometteuse            | Personnalisation par face déjà riche ; manque encore « mon projet, mon texte, mon parcours ».              |

## Parcours capturé

### 1. Spécimen — entrée de parcours

![Spécimen desktop](./01-specimen-desktop.jpg)

**Santé : bonne, avec une friction éditoriale récurrente.** La composition est forte et immédiatement identifiable. Le bandeau rouge de substitution est utile, mais sa longueur et sa répétition dans presque toutes les salles concurrencent le contenu. Il provoque aussi un changement vertical important lorsqu’une face réellement embarquée, comme Fraunces, le fait disparaître. « Hamburgevons » est un mot-test typographique connu, volontairement non lexical, mais l’application ne l’explique pas.

### 2. Ductus — interaction et démonstration

![Ductus desktop](./02-ductus-desktop.jpg)

**Santé : visuellement forte, pédagogiquement ambiguë.** Le grand tracé donne une belle présence à la salle. L’action attendue et les contrôles utiles sont toutefois relégués sous ou autour du visuel. Surtout, le texte explique l’expansion à la plume pointue alors que la simulation utilise un bec large à 0° : il faut soit simuler réellement l’expansion, soit annoncer clairement l’analogie.

### 3. Écriture — Caroline

![Caroline](./03-histoire-caroline.jpg)

**Santé : bloquante pour un usage pédagogique.** Le dessin du « a » est visiblement cassé et la légende concentre plusieurs raccourcis trompeurs. La Caroline est une écriture livresque développée dans plusieurs centres, attestée tôt à Corbie et perfectionnée notamment à Tours sous Alcuin ; la qualifier uniquement d’« écriture de chancellerie » est réducteur. L’affirmation « le a à deux étages naît ici » doit être retirée tant qu’un manuscrit précis ne la démontre pas. Voir le [dossier pédagogique de la BnF](https://classes.bnf.fr/pdf/carolingiens2.pdf), [Gallica](https://gallica.bnf.fr/selections/fr/html/manuscrits/minuscule-caroline) et [HMML](https://hmmlschool.org/latin-caroline/).

### 4. Espacement — approche, crénage, interlignage

![Espacement desktop](./04-espacement-desktop.jpg)

**Santé : bonne base, personnalisation faible.** La démonstration en trois panneaux fonctionne bien et montre de vrais contours. L’utilisateur ne peut cependant choisir que quatre chaînes prédéfinies ; un champ libre manque. Les intitulés mélangent français et anglais sans convention stable : « Sidebearings / Approche », « Kerning / Crénage », « Leading / Interlignage ».

### 5. Changement de face — Fraunces

![Face Fraunces](./05-face-fraunces.jpg)

**Santé : fonctionnelle.** La salle et la face sont bien conservées dans l’URL, ce qui permet de partager un emplacement. La disparition complète du bandeau de substitution change cependant fortement la position du contenu. Une indication compacte, stable et située dans le chrome serait plus cohérente qu’un grand bandeau conditionnel.

### 6. Fonte variable — desktop

![Variable desktop](./06-variable-desktop.jpg)

**Santé : riche, mais vocabulaire contradictoire.** La comparaison Regular/Bold, l’axe et le schéma de glyphe sont très convaincants. Le module titre « Deux dessins, un axe » puis affirme que le Bold « n’est pas un second dessin ». La formulation juste serait : « un second master compatible, pas un dessin indépendant ». Les libellés bilingues sont parfois concaténés dans le DOM, par exemple « MastersMasters » et « AxisAxe ».

### 7. Fonte variable — mobile

![Variable mobile](./07-variable-mobile.jpg)

**Santé : utilisable.** Aucun débordement horizontal n’a été observé à 375 px. Les légendes du dessin deviennent en revanche trop petites et certaines rangées de commandes ne sont pas garanties de revenir à la ligne sur tous les petits écrans.

### 8. Menu des salles — mobile

![Menu mobile](./08-menu-mobile.jpg)

**Santé : correcte, avec un défaut de responsive modal.** Le dialogue natif place le focus dans le menu et affiche la salle active. La liste des vingt salles reste longue et plate. Si le viewport passe en desktop pendant que le dialogue est ouvert, le CSS masque le dialogue sans remettre son état à fermé : le fond peut rester inerte et le `body` verrouillé. Il faut fermer le dialogue au changement de breakpoint.

### 9. Appariement de fontes

![Appariement](./09-font-pairing.jpg)

**Santé : utile, mais modèle et rendu sont trop mêlés.** Le choix d’un partenaire et le réglage de hauteur d’x donnent une vraie valeur d’atelier. Les substitutions transparentes sont appréciables, mais la salle peut énoncer les propriétés du modèle historique tout en affichant Inter ou Source Sans 3. Il faut séparer explicitement `modèle historique`, `fonte réellement rendue` et `propriété effectivement observée`.

### 10. Fonte — projet et export

![Fonte projet](./10-fonte-projet.jpg)

**Santé au moment de l’audit : ambitieuse, mais pas encore sûre pour un travail étudiant.** La chaîne SVG → contours → masters → compilation est le différenciateur le plus fort de l’app. Les manques alors observés sont corrigés : nom et état visibles, sauvegarde portable, effacement confirmé, plusieurs projets, jalons restaurables et TTF local persistant.

## Corrections prioritaires

### P0 — avant un usage pédagogique encadré

1. **Réparer le visuel Caroline et réécrire sa fiche.**
    - Visuel : le « a » SVG est cassé.
    - Texte : remplacer la définition par une formulation sourcée et supprimer l’origine non démontrée du « a » à deux étages.
    - Fichier : [writing.ts](/Volumes/Dev/Code/Typescale_like/src/data/writing.ts:60).

2. **Corriger les principales erreurs historiques.**
    - Subiaco 1465, Jenson 1470 et Alde/Griffo 1490–1501 sont actuellement confondus.
    - « Alde grave » doit devenir « Griffo grave pour Alde ».
    - Gill Sans n’est pas la police du métro londonien ; cette commande revient à Edward Johnston.
    - Baskerville a fait fabriquer par Whatman et popularisé le papier vélin, il ne l’a pas inventé seul.
    - L’attribution de Times doit mentionner Morison, Victor Lardent et Monotype ; Burgess doit rester une thèse contestée.
    - Fichiers : [writing.ts](/Volumes/Dev/Code/Typescale_like/src/data/writing.ts:77), [italique.ts](/Volumes/Dev/Code/Typescale_like/src/data/italique.ts:53), [library.ts](/Volumes/Dev/Code/Typescale_like/src/data/library.ts:67), [td-ordre.ts](/Volumes/Dev/Code/Typescale_like/src/data/td-ordre.ts:140).
    - Sources de départ : [chronologie APHA](https://printinghistory.org/timeline/), [Alde Manuce — ministère de la Culture](https://garamond.culture.gouv.fr/fr/les-innovations-dalde-manuce), [London Transport Museum](https://library.ltmuseum.co.uk/portal/Default/en-GB/RecordView/Index/31059), [Baskerville — University of Birmingham](https://www.birmingham.ac.uk/facilities/cadbury/rarebooks/fine-printing-private-press/baskerville), [Times — Monotype](https://www.monotype.com/resources/case-studies/times-modern-and-the-modern-times).

3. **Réviser les règles linguistiques de Composition.**
    - Le point n’est pas la convention anglaise de séparation des milliers.
    - FundéuRAE recommande l’espace pour les milliers en espagnol.
    - Les directives fédérales suisses utilisent `«Text»`, pas `»Text«`.
    - Les conventions françaises doivent être nommées explicitement plutôt que présentées comme universelles.
    - Fichier : [composition.ts](/Volumes/Dev/Code/Typescale_like/src/data/composition.ts:35).
    - Sources : [FundéuRAE](https://www.fundeu.es/recomendacion/miles-y-millones-claves-de-escritura/), [Chancellerie fédérale suisse](https://www.bk.admin.ch/dam/de/sd-web/YVHazXZRkqKn/schreibweisungen.pdf), [tableau BnF](https://kitcatng-ext.bnf.fr/consignes-catalogage/consignes-de-transcription).

4. **Nuancer le module IA.**
    - « Pas d’auteur, donc pas d’OFL » est trop catégorique.
    - La contribution humaine et la protection s’apprécient au cas par cas en UE.
    - Les exigences publiques Google Fonts consultées ne demandent pas la déclaration de l’IA annoncée dans l’app.
    - Fichier : [neural.ts](/Volumes/Dev/Code/Typescale_like/src/data/neural.ts:19).
    - Sources : [FAQ de la Commission européenne](https://intellectual-property-helpdesk.ec.europa.eu/regional-helpdesks/european-ip-helpdesk/europe-frequently-asked-questions_en), [exigences Google Fonts](https://googlefonts.github.io/gf-guide/requirements.html).

5. **Rendre les interactions essentielles accessibles.**
    - Les zones SVG cliquables d’Approche et d’Espace n’ont ni focus, ni nom, ni activation Entrée/Espace : [ApprocheRoom.tsx](/Volumes/Dev/Code/Typescale_like/src/rooms/ApprocheRoom.tsx:337), [EspaceRoom.tsx](/Volumes/Dev/Code/Typescale_like/src/rooms/EspaceRoom.tsx:515).
    - `PageUp` et `PageDown` sont détournées pour changer de salle, empêchant le défilement attendu : [AtelierShell.tsx](/Volumes/Dev/Code/Typescale_like/src/components/AtelierShell.tsx:56).
    - Le focus global sombre devient invisible dans Ductus et Machine : [index.css](/Volumes/Dev/Code/Typescale_like/src/index.css:80).
    - Le changement de salle doit déplacer ou annoncer le nouveau titre.

6. **Réalisé — sécuriser le travail étudiant.**
    - Le `familyName` importé est conservé et propagé aux TTF, UFO, designspace, scripts, aperçus et noms de fichiers.
    - Les écritures impossibles et brouillons corrompus produisent un statut visible et accessible ; le travail continue en mémoire.
    - Un projet complet peut être exporté en JSON portable puis réimporté, et « Vider » demande confirmation.
    - Fichiers : [atelier-bundle.ts](/Volumes/Dev/Code/Typescale_like/src/lib/atelier-bundle.ts:53), [td-draft.ts](/Volumes/Dev/Code/Typescale_like/src/lib/td-draft.ts:59), [FonteRoom.tsx](/Volumes/Dev/Code/Typescale_like/src/rooms/FonteRoom.tsx:41).

### P1 — cohérence du produit

1. **Expliquer les termes de métier.** « Hamburgevons » doit porter un badge « mot-test typographique, non lexical », une explication et un texte alternatif personnalisable. Adobe le documente comme mot-clé de travail réunissant droits, ronds, diagonales et courbes en S : [note Adobe, p. 48](https://adobe-type-tools.github.io/font-tech-notes/pdfs/5091.Design_MM_Fonts.pdf).
2. **Créer un lexique bilingue contrôlé.** Harmoniser `approche/sidebearings`, `crénage/kerning`, `fonte/font`, `graisse/weight`, `master`, `display`, `Regular/Bold`, et éviter les libellés concaténés pour les lecteurs d’écran.
3. **Distinguer le modèle de son substitut.** Une propriété de Helvetica ne doit pas être démontrée comme si elle était observée sur Inter. Même principe pour Gill/Frutiger rendus par Source Sans 3.
4. **Corriger les simplifications typographiques.** « Première display de l’histoire », didone toujours illisible en petit corps, « capitale = pierre, bas-de-casse = main », ou `mono` comme classe Vox doivent devenir des formulations contextuelles.
5. **Réparer la logique des masters variables.** Parler d’un second master compatible et vérifier contours, ordre, types de points et composants — pas seulement le nombre de points.
6. **Regrouper les vingt salles.** Proposition : `Voir`, `Comprendre`, `Composer`, `Dessiner`, `Produire`, avec objectif, durée, exercice, preuve de réussite et prochaine étape.
7. **Réalisé — conserver les réglages utiles.** Le contenu reste remonté au changement de salle, mais les réglages significatifs des vingt salles vivent désormais dans le projet actif : texte libre, score Vox, appariement, échelle, tracking, crénage, interlignage, composition, dessin et production.
8. **Uniformiser les états de sélection.** Plusieurs options actives ne sont que visuelles. Créer une primitive `SelectionGroup` avec radios, vrais onglets ou `aria-pressed`.

### P2 — consolidation

1. Centraliser les paragraphes dupliqués et les conventions de composition.
2. **Réalisé pour le socle technique :** la double déclaration (`ROOMS` + switch `RoomView`) est remplacée par un registre unique contenant loader et métadonnées. Objectif, état partageable et preuve de réussite restent à introduire avec le parcours pédagogique.
3. Ajouter des statuts accessibles pour les chargements, copies, imports, erreurs et résultats d’exercice.
4. Créer quatre primitives communes : `RoomHeader`, `SelectionGroup`, `LayerTabs`, `AsyncStatus`.
5. Ajouter des tests de parcours clavier, de focus après navigation, de dialogue au changement de largeur et de persistance.

## Axes de personnalisation

Le meilleur cadre n’est pas un simple choix de couleurs. La personnalisation utile tient en trois idées : **mon projet, mon texte, mon parcours**.

### 1. Mon projet

**Gains rapides — réalisés**

- Champ « Nom du projet / de la famille » propagé aux TTF, UFO, designspace, HTML et noms de fichiers.
- Indicateur `Sauvegardé localement / Mémoire seulement / Erreur de sauvegarde`.
- Export/import d’un JSON de projet versionné et portable.
- Confirmation ou annulation de « Vider ».

**Socle local réalisé**

- `WorkspaceStore` versionné : plusieurs projets isolés par face et migration des brouillons historiques.
- IndexedDB pour la fonte importée dans Épreuve, `localStorage` réservé aux contours et petits réglages.
- Vingt jalons nommés par projet, sauvegarde automatique avant restauration et duplication des binaires.

**Étape suivante**

- Synchronisation optionnelle entre appareils et gestion de plusieurs utilisateurs.
- Comparaison visuelle entre deux jalons et notes plus longues.
- Avancement par face dans le sélecteur, par exemple `Garamond · 3/4 Regular · 2/4 Bold`.
- Chargement d’une fonte personnelle comme face globale dans toutes les salles.

### 2. Mon texte

- Saisie libre et persistante dans Spécimen et Espacement.
- Favoris de textes, alphabet personnel, langue et corpus.
- Mot-test recommandé selon les glyphes déjà dessinés.
- Sélecteur de conventions : `fr-FR Imprimerie nationale`, `fr numérique`, `fr-CH`, `en-US`, `en-GB`, `de-DE`, `de-CH`, `es-ES`.
- Bascule visible entre « modèle historique » et « fonte réellement affichée ».

### 3. Mon parcours

- Modes `Explorer`, `TD guidé` et `Projection`.
- Progression fondée sur des preuves : score Vox, glyphes présents, compatibilité Regular/Bold, couverture du TTF — pas seulement une salle visitée.
- Prochaine étape recommandée mais toujours contournable.
- Paquet enseignant portable : ordre des salles, faces, textes, conventions, durée, objectifs, sources et niveau.
- Modes éditoriaux `Essentiel`, `Historique`, `Expert` pour adapter la densité sans dupliquer les contenus.

### Préférences d’usage

- Contraste renforcé, taille de texte et densité des contrôles.
- Réduction manuelle du mouvement.
- Raccourcis désactivables et aide adaptée à AZERTY/QWERTY.
- Mode lecture sans contrôles secondaires et mode atelier complet.
- Mode Projection appliqué au chrome uniquement, pour ne pas fausser le jugement des couleurs du spécimen.

## Ce qui fonctionne déjà bien

- Identité visuelle forte, cohérente et non générique.
- URL partageable par salle et par face.
- Contours et métriques réels dans plusieurs démonstrations.
- Transparence sur les substitutions de fontes, même si leur présentation doit être simplifiée.
- Brouillons Regular/Bold locaux et partagés entre les salles de production.
- Imports JSON validés avant mutation.
- Exports SVG, JSON, ZIP, UFO, designspace, TTF et HTML.
- Document en français, lien d’évitement, cible `<main>`, dialogue natif, cibles tactiles généralement correctes et respect de `prefers-reduced-motion`.

## Limites de l’audit

- Dix états représentatifs ont été capturés ; il ne s’agit pas d’une matrice exhaustive de chaque contrôle dans les vingt salles.
- Les captures prouvent les défauts visuels, pas à elles seules la conformité WCAG. Les observations clavier et sémantiques ont donc été complétées par l’inspection du code.
- Le balayage automatisé de toutes les consoles n’a pas abouti ; aucune conclusion globale n’est formulée sur l’absence d’erreurs runtime.
- Certaines conventions typographiques varient selon les maisons. L’amélioration attendue est de nommer la convention choisie, pas de présenter une unique règle comme universelle.
- Les passages juridiques du module IA doivent rester informatifs et ne constituent pas un avis juridique.

## Ordre de réalisation recommandé

1. Caroline et corrections historiques/linguistiques P0.
2. Interactions clavier, focus, états sélectionnés et navigation annoncée.
3. **Réalisé :** nom du projet, exports correctement nommés, état de sauvegarde, sauvegarde portable et sécurisation de « Vider ».
4. Texte de spécimen libre et explicitation de « Hamburgevons ».
5. Regroupement des salles, objectifs et progression.
6. **Réalisé localement :** modèle multi-projets, historique et fonte attachée au projet ; reste la fonte personnelle comme face globale.
7. Paquets enseignants et parcours adaptatifs.
