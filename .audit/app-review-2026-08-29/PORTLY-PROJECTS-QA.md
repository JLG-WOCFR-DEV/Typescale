# Portly et persistance des projets — QA du 3 septembre 2026

## Portly rétabli

Le même `portly status --json` échoue dans le bac à sable Codex avec `kLSNoExecutableErr`, puis réussit avec la permission adaptée. Le diagnostic de signature invalide n’est donc pas confirmé par cette reproduction. Aucune réinstallation, modification de signature ni interruption des autres projets n’a été nécessaire.

Contre-vérification après le nouveau signalement : `codesign --verify --deep --strict` confirme que `/Applications/Portly.app` est valide, son exécutable est présent et les empreintes SHA-256 du CLI installé et de celui livré dans l’application sont identiques. La consigne demande désormais la permission explicite dès le premier appel Portly, au lieu de reproduire l’échec connu puis de réessayer. Aucun réglage global de sécurité n’a été modifié.

- `Typescale_like/dev` : sain, port 1420, réponse HTTP 200.
- `Typescale_like/preview` : sain, port 4176, réponse HTTP 200.
- Le chemin historique `/Users/legoussejerome/Code/Typescale_like` résout vers le dépôt `/Volumes/Dev/Code/Typescale_like`.
- Vite utilise bien `PORT`, fourni par Portly. Le README indiquait à tort 4173 pour le serveur preview enregistré ; il indique désormais 4176.
- La procédure de diagnostic est conservée dans `AGENTS.md` et le README. Les jobs non interactifs utilisent Portly ; React Doctor nécessite `CI=1` pour ne pas rester dans son menu terminal.

## Correctifs issus des tests

| Reproduction                                                                 | Cause vérifiée                                              | Correction                                                                                                          |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Restaurer le plus ancien de vingt jalons laisse le nom actuel inchangé       | Le jalon de sécurité évince la cible avant sa recherche     | Cible et sauvegarde de sécurité sont capturées puis appliquées dans une seule mise à jour                           |
| Un import de police lent revient à la police du cours et perd le nom affiché | La lecture initiale du stockage écrase l’import plus récent | Jeton de requête, lecture unique du fichier, chargement lié au projet et annulation des réponses devenues obsolètes |
| Chromium refuse une fonte compilée avec `Épreuve & école`                    | Le nom PostScript contient des caractères non autorisés     | Nom technique ASCII borné ; nom de famille Unicode inchangé                                                         |

Le nom technique suit les contraintes de la [table OpenType `name`, identifiant 6](https://learn.microsoft.com/en-us/typography/opentype/spec/name). La validation charge aussi le fichier exporté avec le moteur `FontFace` de Chromium, au-delà de sa simple génération.

Sept tests ciblés ont été ajoutés : restauration avec historique plein et retour au jalon de sécurité, import asynchrone, changement de projet pendant un import, et quatre variantes de noms de famille. Les reproductions étaient rouges avant correction et passent ensuite.

## Résultats navigateur

Session Chromium isolée, sans données utilisateur, sur le build statique bilingue servi par Portly. Le serveur statique évite les rechargements à chaud provoqués par les écritures d’artefacts de test dans le dépôt.

- Export du TTF pédagogique puis import et conservation réelle dans IndexedDB après rechargement.
- Texte libre conservé après rechargement et changement FR/EN.
- Création et isolation des projets ; duplication avec texte et police ; modifications de la copie sans effet sur l’original.
- Suppression annulée puis confirmée.
- Jalon restauré avec sauvegarde de sécurité ; aller-retour du projet JSON avec contours, réglages et historique.
- Les trois scénarios de régression passent sur le build statique.
- **40/40 vues mobiles** : vingt salles en FR puis EN à 320 × 800, sans débordement horizontal ni erreur JavaScript `pageerror`.
- Captures desktop et mobile relues. Le navigateur signale séparément une requête 404 sur `favicon.ico`, sans impact sur les parcours testés.

![Espace de travail desktop](../../output/playwright/project-qa/workspace-desktop.png)

![Espace de travail anglais à 320 px](../../output/playwright/project-qa/workspace-mobile-en.png)

## Rejouer

Les scénarios sont dans `output/playwright/project-qa/`. Ils créent des projets jetables : utiliser une session dédiée, jamais le profil utilisateur.

1. Vérifier `portly status --json`, puis démarrer `Typescale_like/preview` si nécessaire.
2. Préparer un build avec `VITE_I18N_PREVIEW=true npm run build`, via un job `portly temp`, pour inclure le sélecteur de langue dans la QA.
3. Ouvrir `http://127.0.0.1:4176/?lang=fr#/fonte/garamond` avec Playwright CLI et prendre un snapshot.
4. Exécuter `run-code --filename output/playwright/project-qa/workspace.cjs`, puis `edge-cases.cjs`, puis `mobile.cjs`.
5. Lire `window.qaWorkspace`, `window.qaEdges` et `window.qaMobile` avec `eval` après chaque scénario. Un résultat n’est présent qu’après son achèvement ; une exception signale l’échec.

Les scripts sont des expressions de fonction consommées par Playwright CLI et les JSON sont des exports bruts de l’application. Ils sont exclus du formatage automatique pour conserver ce format d’exécution et d’échange.

## État des autres contrôles

- La suite a atteint **93 tests réussis sur 23 fichiers** après les correctifs de ce lot. Le build statique bilingue passe également.
- Vérification finale isolée du périmètre persistance : **24 tests réussis sur 6 fichiers**, dont les sept nouveaux tests de régression. `git diff --check` passe.
- La mesure React Doctor courante est **91/100**, avec 16 avertissements de complexité dans des fonctions préexistantes, aucun dans les fonctions modifiées pour ces correctifs. Le précédent score de 100/100 ne décrit donc plus la mesure courante.
- Le contrôle global a ensuite rencontré du travail Anatomie ajouté en parallèle. Dernier échec observé : deux règles oxlint d’accessibilité dans `src/components/AnatomyViewport.tsx`. Ce fichier n’a pas été modifié par ce lot ; le contrôle global ne doit pas être annoncé vert sur cet état intermédiaire.
- Restent les validations humaines déjà prévues : Fontra et installation OS, relecture anglophone, VoiceOver/Safari et NVDA.
