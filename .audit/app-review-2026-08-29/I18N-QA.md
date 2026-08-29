# QA du mode FR / EN

Date : 29 août 2026  
Périmètre : build statique avec `VITE_I18N_PREVIEW=true` et `VITE_I18N_PSEUDO=true`.

## Résultat

- 20/20 salles en anglais à 320 × 800 : `lang="en"`, titre traduit et aucun débordement horizontal.
- 20/20 salles en pseudo-locale à 390 × 844 : `lang="en-XA"` et aucun débordement horizontal, même au pixel près.
- Aucune erreur `pageerror` ou `console.error` pendant la matrice.
- Vues ciblées sans contrôle tronqué : Spécimen anglais desktop, Vers Figma anglais desktop, menu anglais mobile, Composition pseudo-mobile et Épreuve française à zoom 200 %.
- Vérification visuelle manuelle des cinq captures ci-dessous.

La matrice a révélé puis permis de corriger les navigations mobiles de Composition, Espacement, Épreuve, Optique et Neural, le contrôle de plume de Ductus, la largeur des blocs de code et l’attribut `lang="en-XA"`.

## Captures

![Spécimen anglais desktop](../../output/playwright/i18n-qa/en-desktop-specimen.png)

![Vers Figma anglais desktop](../../output/playwright/i18n-qa/en-desktop-figma.png)

![Menu anglais mobile](../../output/playwright/i18n-qa/en-mobile-figma.png)

![Composition pseudo-mobile](../../output/playwright/i18n-qa/pseudo-mobile-composition.png)

![Épreuve française à zoom 200 %](../../output/playwright/i18n-qa/fr-zoom200-proof.png)

## Méthode reproductible

Le build est servi au navigateur par interception de routes Playwright, sans ouvrir de port ni démarrer un serveur persistant. Les scripts sont dans [`output/playwright/i18n-qa`](../../output/playwright/i18n-qa/).

## Validations encore humaines

- Relecture de l’anglais par une personne anglophone maîtrisant la terminologie typographique.
- Parcours VoiceOver avec Safari.
- Parcours NVDA avec Chrome ou Firefox.

Ces validations conditionnent la levée de `VITE_I18N_PREVIEW` dans le build public.
