# Polices de référence manquantes

Vérification : **4 septembre 2026**.

Cet inventaire compare le catalogue pédagogique de [`src/data/library.ts`](../../src/data/library.ts) aux fichiers effectivement chargés par [`src/data/font-files.ts`](../../src/data/font-files.ts). Une police est dite « manquante » lorsque l’app enseigne une famille historique ou commerciale, mais affiche explicitement une autre famille libre. Les dix substituts présents sont légitimes ; ce ne sont simplement pas les dessins annoncés.

## Avant de télécharger

- Les liens Adobe Fonts ci-dessous permettent d’**activer** une famille avec un compte compatible et de l’utiliser dans les usages couverts par Adobe Fonts. Adobe indique que la publication Web passe par un _Web Project_ ; l’auto-hébergement, l’intégration dans une app et la redistribution demandent des droits supplémentaires.
- Les liens MyFonts proposent des licences distinctes : desktop, Web, app, document électronique, publicité, etc. Une licence desktop ne permet pas de copier les fichiers dans ce dépôt ni de les servir depuis l’app.
- Pour l’atelier hors ligne/Tauri, considérer toute police commerciale comme **non embarquable tant qu’une licence app ou auto-hébergement ne l’autorise pas par écrit**.
- Les prix et catalogues changent : vérifier l’EULA affichée au moment de l’achat. Aucun lien de téléchargement non officiel n’est retenu.

## Inventaire priorisé

| Priorité | Face enseignée      | Fichier rendu actuellement | Acquisition recommandée                                                                                                                                                                                                                                    | Statut pour ce projet                                                                                                                                                                                                     |
| -------- | ------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | **Jenson**          | Cormorant Garamond 500     | [Adobe Jenson — Adobe Fonts](https://fonts.adobe.com/fonts/adobe-jenson)                                                                                                                                                                                   | Activation Adobe possible ; licence supplémentaire avant auto-hébergement ou intégration app.                                                                                                                             |
| P1       | **Didot**           | Bodoni Moda 400            | [Linotype Didot — MyFonts](https://www.myfonts.com/collections/didot-font-linotype?tab=licensing)                                                                                                                                                          | Commerciale ; acheter la licence correspondant au canal de diffusion.                                                                                                                                                     |
| P1       | **Futura**          | Jost 400                   | [Futura — Linotype/MyFonts](https://www.myfonts.com/collections/futura-font-linotype) ou [Futura — URW/MyFonts](https://www.myfonts.com/collections/futura-font-urw?tab=licensing)                                                                         | Commerciale ; choisir une seule coupe de référence et documenter la fonderie/version.                                                                                                                                     |
| P1       | **Helvetica**       | Inter 400                  | [Helvetica — Adobe Fonts](https://fonts.adobe.com/fonts/helvetica), [Helvetica — MyFonts](https://www.myfonts.com/collections/helvetica-font-linotype?tab=licensing) ou [Neue Haas Grotesk — Adobe Fonts](https://fonts.adobe.com/fonts/neue-haas-grotesk) | Activation ou achat ; Neue Haas Grotesk est préférable pour étudier le dessin d’origine, Helvetica pour la continuité numérique.                                                                                          |
| P1       | **Gill Sans**       | Source Sans 3 400          | [Gill Sans — MyFonts](https://www.myfonts.com/collections/gill-sans-font-monotype-imaging)                                                                                                                                                                 | Commerciale ; aucune alternative OFL fidèle identifiée.                                                                                                                                                                   |
| P1       | **Frutiger**        | Source Sans 3 400          | [Frutiger — MyFonts](https://www.myfonts.com/collections/frutiger-tr-font-linotype?tab=licensing)                                                                                                                                                          | Commerciale ; utiliser la famille originale plutôt que Frutiger Next si le cours vise Roissy/1975.                                                                                                                        |
| P2       | **Garamond**        | EB Garamond 400            | [Garamond Premier — Adobe Fonts](https://fonts.adobe.com/fonts/garamond-premier) ou [Adobe Garamond — Adobe Fonts](https://fonts.adobe.com/fonts/adobe-garamond)                                                                                           | L’EB Garamond embarqué est déjà un revival sérieux ; acquérir une coupe Adobe seulement pour une comparaison explicitement nommée.                                                                                        |
| P2       | **Baskerville**     | Libre Baskerville 400      | [Baskerville — Adobe Fonts](https://fonts.adobe.com/fonts/baskerville)                                                                                                                                                                                     | L’actuelle Libre Baskerville reste utile pour l’écran ; l’activation commerciale sert à comparer une recoupe plus historique.                                                                                             |
| P2       | **Times New Roman** | Source Serif 4 400         | [Times New Roman — Adobe Fonts](https://fonts.adobe.com/fonts/times-new-roman)                                                                                                                                                                             | Adobe permet l’activation ; [Microsoft indique qu’il n’existe pas de téléchargement autonome](https://learn.microsoft.com/en-us/typography/font-list/times-new-roman). Pour l’embarquement, demander une licence adaptée. |
| P2       | **Franklin Gothic** | Libre Franklin 400         | [ATF Franklin Gothic — Adobe Fonts](https://fonts.adobe.com/fonts/atf-franklin-gothic)                                                                                                                                                                     | Activation Adobe possible ; l’auto-hébergement ou l’intégration app demande une licence de la fonderie.                                                                                                                   |

## Alternative libre immédiatement exploitable

Pour la salle Times, [Tinos — Google Fonts](https://fonts.google.com/specimen/Tinos) est une alternative OFL plus proche des métriques de Times New Roman que Source Serif 4. Elle ne devient pas pour autant « Times » : l’interface doit continuer à afficher **modèle étudié** et **fichier rendu** séparément.

Les autres substituts déjà embarqués — EB Garamond, Cormorant Garamond, Libre Baskerville, Bodoni Moda, Libre Franklin, Jost, Inter et Source Sans 3 — sont préférables à des copies commerciales téléchargées sans licence claire.

## Fichiers minimaux à acquérir si les licences sont obtenues

Pour ne pas gonfler inutilement le produit, commencer par deux styles par famille :

1. romain/regular proche du poids 400 ;
2. véritable italique correspondante lorsqu’elle existe.

Demander du WOFF2 autorisé pour le Web et/ou de l’OTF autorisé pour l’app locale. Conserver à part la facture, l’EULA, la version, la fonderie, la date et le périmètre d’utilisation. Ne pas committer les binaires tant que le droit de redistribution n’est pas explicite.

## Décision produit nécessaire avant intégration

L’acquisition seule ne suffit pas. Il faut choisir l’un des trois modèles :

1. **cours distribuable librement** : conserver uniquement les fontes OFL et renforcer les comparaisons documentaires ;
2. **installation individuelle** : détecter des fontes commerciales installées localement sans les redistribuer ;
3. **distribution licenciée** : acheter les droits Web/app/auto-hébergement pour chaque face réellement embarquée.

Le modèle 1 est le seul compatible aujourd’hui avec une publication publique du dépôt sans nouvelle dépense ni suivi de licences.
