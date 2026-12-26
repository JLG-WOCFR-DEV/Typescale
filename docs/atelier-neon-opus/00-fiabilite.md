# Lot 0 · Retrouver son travail après une interruption

[Plan](../../ROADMAP-NEON-OPUS.md) · [Pilotage](PILOTAGE.md) · [Suivi](SUIVI.md) · [Recette](RECETTE.md)

**But.** Une étudiante dessine dans deux projets, ferme son ordinateur, retrouve sa dernière sauvegarde puis change de machine. Elle sait à tout moment ce qui est enregistré, ce qu’elle peut récupérer et ce qu’il faudra rattacher.

**Constat au 26 décembre, révision `2140de9`.** [project-workspace.ts](../../src/lib/project-workspace.ts) sérialise ensemble les projets et leurs jalons. Une mutation trop grande peut être refusée avant écriture. Si l’écriture locale échoue après validation, l’état accepté peut rester en mémoire. [import-limits.ts](../../src/lib/import-limits.ts) fixe un seuil texte de 8 Mio, comparé selon le chemin à une longueur de chaîne ou à des octets. Le quota du navigateur est une autre limite, à mesurer. Les tailles projetées de l’audit sont des hypothèses à reproduire.

**Réutiliser** [les pistes H7, H10b et H12](../roadmap-2026-10-13/ROADMAP-TECHNIQUE.md), [les fichiers d’épreuve](../../src/lib/project-assets.ts), [les références](../../src/lib/reference-font-storage.ts) et [l’ADR de livraison](../adr/001-web-statique-canonique.md). Garder les anciennes données lisibles jusqu’au contrôle de la migration. Toute opération destructive du protocole se fait sur des profils jetables.

**Ordre conseillé.** 0.1, puis 0.6, puis 0.2 → 0.3 → 0.4 → 0.5. Le ticket 0.6 passe en deuxième parce que le contrôle de poids bloque tout ajout de code tant que les doublons de fontes occupent la place. Ces six tickets appartiennent au jalon V1. 0.7 et 0.8 attendent l’arbitrage qui le suit.

<a id="ticket-0-1"></a>

## 0.1 — Reproduire les limites de sauvegarde

**Aucun prérequis.**

1. Recenser les propriétaires de chaque donnée, clé, base, version et point de restauration. Inclure progression globale, préférences, séance, projets, jalons, essais locaux, références, fichiers d’épreuve et sauvegarde de récupération.
2. Créer des projets synthétiques de 2 puis 116 glyphes, deux masters, 0, 1 et 20 jalons. Varier complexité des contours et accents. Mesurer octets UTF-8 du fichier réellement exporté, longueur de chaîne, durée des écritures et taille des copies. Inclure un projet voisin intact.
3. Ajouter des tests autour de la limite, juste avant, à la limite et au-delà, puis simuler un quota refusé. Distinguer refus de mutation, mémoire seule et rechargement réussi. Capturer la première divergence en passant par les commandes visibles.

**Preuve attendue** — Tableau reproductible de RECETTE, première commande de test et exemple minimal. Un échec préexistant est documenté et isolé. Le ticket peut être validé lorsque le diagnostic est reproductible.

<a id="ticket-0-2"></a>

## 0.2 — Sauvegarder tout le travail pédagogique

**Dépend de** 0.1.

1. Définir un format de sauvegarde versionné avec manifeste, inventaire, date, identifiants stables, relations entre face et projet actif, progression, réglages, observations, dessins et jalons. Énumérer séparément les préférences et la séance. Distinguer ce format du dossier de remise de 5.8.
2. Produire une copie cohérente depuis l’état courant, y compris les changements acceptés en mémoire. Lister les actifs exclus et les instructions de rattachement. Exclure les binaires de référence, les polices locales et les chemins privés. Garder les exports individuels existants.
3. Fournir dès ce ticket un lecteur de vérification sans écriture. Relire le fichier produit, comparer les données et montrer les limites avant téléchargement. Choisir et documenter des bornes d’octets, d’objets et de mémoire par élément et pour l’ensemble.

**Preuve attendue** — Deux projets homonymes, un jalon et une note accentuée restent distincts après lecture. Tester une sauvegarde globale dépassant le seuil historique d’un projet, une archive tronquée et l’annulation. Le bouton de sauvegarde reste accessible en mode mémoire.

<a id="ticket-0-3"></a>

## 0.3 — Migrer les projets et jalons dans IndexedDB

**Dépend de** 0.2.

**Contrat d’architecture, fixé avant la première ligne de code.** À la révision `2140de9`, 44 modules et 25 fichiers de test importent le store et supposent une lecture synchrone. Le contrat évite de les réécrire.

- **Façade inchangée.** `project-workspace.ts` garde ses fonctions exportées, leurs signatures et leurs retours immédiats. L’état en mémoire reste la seule source lue par React à travers `useSyncExternalStore`. Aucun composant n’attend une promesse pour lire un projet.
- **Hydratation avant le premier rendu.** Ajouter la lecture du stockage aux dépendances injectées de [bootstrap.ts](../../src/bootstrap.ts), après les traductions et avant `render`. `ensureProject` ne peut donc pas créer un projet vide pendant l’ouverture. `learning-progress.ts` relit lui aussi les projets au démarrage et vient après l’hydratation. Une ouverture trop longue ou refusée démarre en mémoire seule, avec un message et une nouvelle tentative. Elle n’écrit rien par-dessus les données existantes.
- **Écriture en file.** Une mutation change la mémoire, rend la main, puis entre dans une file ordonnée et regroupée par projet. L’adaptateur expose lire, écrire un lot et s’abonner aux changements extérieurs. Il ne connaît ni React ni l’historique d’annulation.
- **Deux adaptateurs, un même jeu de tests.** IndexedDB en production, mémoire synchrone injectée par `src/test/setup.ts` dans Vitest. La même suite de contrat s’exécute sur les deux. Le dépôt n’a pas de simulateur IndexedDB partagé, `project-assets.test.ts` écrit le sien. Décider en premier entre l’extraire et ajouter une dépendance de développement.
- **États affichés.** Ajouter « écriture en cours » à enregistré, mémoire seule et récupéré. Adapter les quatre écrans qui lisent `storageStatus` (WorkspaceNotice, FonteRoom, PrintmakingPanels, EditorialControls) et leur relais `td-draft.ts`.

**Découpage.** 0.3a adaptateur mémoire et suite de contrat, sans changement visible. 0.3b hydratation dans `bootstrap`, toujours sur l’ancien stockage. 0.3c adaptateur IndexedDB et migration. 0.3d bascule et retour arrière. Chaque sous-étape laisse `npm run check` au vert.

1. Réaliser 0.3a et 0.3b. Rejouer les tests existants. Huit fichiers citent directement la clé de l’ancien stockage. Seuls ceux-là peuvent changer, avec la raison dans SUIVI. Tous les autres passent sans modification.
2. Écrire par projet et par jalon, vérifier les relations et le numéro de révision en transaction. Prévoir une migration idempotente depuis les clés actuelles et historiques. Ne marquer la migration achevée qu’après validation de la transaction puis relecture. Conserver l’original et éviter de le réimporter au démarrage suivant.
3. Tester absence d’IndexedDB, mise à niveau bloquée, interruption, quota et données récupérées. N’afficher « enregistré » qu’après confirmation. Si la migration échoue, permettre reprise et export depuis les données encore présentes. Documenter le retour à l’ancien lecteur sans écraser un projet récent.

**Repli** — Déclencheur, 0.3c échoue encore à l’un des trois essais d’interruption après trois sessions. Garder les projets courants dans `localStorage` et déplacer seulement les jalons dans IndexedDB. Dans l’estimation de l’audit, 20 jalons représentent environ 95 % du volume d’un projet complet. Le bénéfice principal est donc conservé avec une migration plus simple.

**Preuve attendue** — Ancien projet, deux masters, historique plein, sélection active et progrès retrouvés après deux démarrages. Tuer la migration à trois étapes et vérifier une seule copie cohérente à la reprise. La modification d’un glyphe ne réécrit plus tous les projets. La suite de contrat passe sur les deux adaptateurs et la liste des tests modifiés est justifiée.

<a id="ticket-0-4"></a>

## 0.4 — Résoudre les écritures concurrentes

**Dépend de** 0.3.

1. Rattacher chaque écriture à un projet, une version de départ et une séquence. Regrouper les événements d’un glissement. La dernière valeur doit être enregistrée même si elle arrive juste avant le changement de salle.
2. Vérifier la révision en transaction. Notifier les autres onglets après validation. Si deux essais divergent sur un même projet, offrir comparer, conserver une copie ou recharger, avec protection de l’essai local. Gérer aussi un ancien onglet qui écrit encore dans l’ancien stockage.
3. Déclencher un rechargement avant et après confirmation et un arrêt forcé du profil de test. Vérifier la dernière version réellement durable. Tenter la persistance navigateur sur action volontaire quand disponible. Expliquer refus et espace insuffisant sans garantir la conservation.

**Repli** — Déclencheur, l’écran de comparaison entre deux versions retarde la protection. Livrer la détection et deux issues, garder une copie ou recharger. La comparaison visuelle rejoint alors 1.6. Perdre une écriture sans avertissement n’est jamais un repli acceptable.

**Preuve attendue** — Deux onglets sur deux projets, puis sur le même projet. Aucune écriture tardive ne remplace une révision plus récente sans avertissement. Pendant une panne, l’utilisateur peut extraire sa copie en mémoire.

<a id="ticket-0-5"></a>

## 0.5 — Restaurer avec aperçu et retour arrière

**Dépend de** 0.4.

1. Valider intégralement la sauvegarde de 0.2 avant mutation. Prévisualiser ajouts, doublons, collisions, capacité et actifs absents. Préférer l’ajout comme copies. Proposer le remplacement explicite après copie de secours vérifiable.
2. Préparer les références entre projets, réglages, jalons et séance dans une nouvelle génération de données. En cas de stockages distincts, publier un seul pointeur après validation et prévoir la reprise en cas d’interruption. Remapper les identifiants et ne rattacher aucun fichier sur son seul nom.
3. Réimporter dans un navigateur vierge et dans un espace occupé. Tester refus de quota, version inconnue, doublon interne, annulation, interruption après préparation et restauration de la copie de secours.

**Preuve attendue** — Concordance des contenus avec 0.2, inventaire des exclusions, aucun changement de l’espace précédent en cas d’échec. Restaurer une deuxième fois demande un choix de collision clair.

<a id="ticket-0-6"></a>

## 0.6 — Mesurer le chargement et éliminer les doublons de fontes

**Dépend de** 0.1.

**Pourquoi si tôt.** Au 26 décembre, la distribution contient 28 fichiers `.woff` pour 584 584 octets, à côté des `.woff2`. Le contrôle de poids ne laisse que quelques centaines d’octets. Livrer l’étape 2 en premier, puis fixer un plafond égal à la nouvelle mesure plus une réserve explicite pour le jalon V1. Ne pas laisser le gain disparaître sans trace.

1. Mesurer sur build propre entrée JS, CSS, textes FR/EN, fontes référencées par CSS et par JS, workers et premier écran. Distinguer poids distribué, octets demandés et transfert compressé. Vérifier les chiffres de l’audit avant de fixer une cible.
2. Essayer WOFF2 seul pour les paires strictement équivalentes. Vérifier formats lus par les parseurs, tracés, métriques, licences et références des leçons. Garder les fichiers nécessaires et documenter chaque exception.
3. Différer les ressources de salles non ouvertes. Garder la recherche, les messages d’erreur et les intitulés de navigation disponibles. Comparer les temps d’entrée à froid sur cinq chargements puis le coût de la première visite d’une autre salle.

**Preuve attendue** — Tableau avant/après, aucune requête de fichier manquant, même provenance dans les 26 salles et respect du budget. Donner les gains mesurés et la solution retenue même si le prototype est écarté.

<a id="ticket-0-7"></a>

## 0.7 — Rouvrir le cours avec le réseau coupé

**Dépend de** 0.6.

1. Valider d’abord le dossier statique servi localement depuis une clé ou un disque, sans accès externe. Documenter le lancement et la restauration des projets si l’origine change. Séparer cet usage de la réouverture d’une adresse web sans serveur joignable.
2. Pour le second usage, tester les capacités de l’hébergement, puis prévoir manifeste et service worker versionné avec installation volontaire. Préparer les salles différées, fontes embarquées, traductions utiles et workers. Limiter le cache aux ressources distribuées, exclure références personnelles et téléchargements Google.
3. Signaler « prêt hors ligne » après contrôle de disponibilité. Simuler installation incomplète, actualisation pendant une séance, ancienne version active et reprise après coupure. Garder une version cohérente tant que la suivante est incomplète.

**Repli** — Déclencheur, l’hébergement refuse le service worker ou sert une version incohérente. Livrer le dossier statique avec serveur local, documenté et testé, et retirer la promesse de réouverture du site sans réseau.

**Preuve attendue** — Après préparation, fermer, couper le réseau et rouvrir une salle jamais visitée. Composer et exporter. Consigner séparément serveur local, site hébergé et contexte embarqué. En cas de limite d’hébergement, conserver l’option locale et laisser l’autre résultat ouvert.

<a id="ticket-0-8"></a>

## 0.8 — Automatiser le parcours de récupération

**Dépend de** 0.5, 0.7.

1. Rassembler les tests en une campagne Playwright locale sans fenêtre sur le build de diffusion. Créer n et o avec la fabrique existante, modifier une courbe, ajouter un jalon et une observation puis recharger. La conversion du geste du lot 2 reste indépendante.
2. Télécharger la sauvegarde, ouvrir un second profil, restaurer, modifier le deuxième master et exporter une épreuve. Vérifier un mauvais fichier puis rejouer avec le réseau externe coupé et une transaction annulée.
3. Faire échouer volontairement une assertion sur une copie de test pour vérifier que la campagne repère une perte de donnée. Consigner commande, version du navigateur, durée et traces minimales anonymes.

**Preuve attendue** — Recette D et matrice de récupération complète. Trois exécutions consécutives depuis des profils vides. Les pannes produisent un résultat explicite. Aucun test ne touche au profil quotidien.

## Démonstration de sortie

L’élève sauvegarde son atelier, restaure sur une autre machine et retrouve l’avant-dernier jalon du bon projet. Une référence absente est signalée. En revenant à la première machine, il peut continuer sur la version qui y était restée.
