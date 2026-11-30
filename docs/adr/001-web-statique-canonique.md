# ADR-001 — Le web statique est la livraison canonique

- Statut : accepté pour la roadmap courante
- Date : 15 août 2026

## Contexte

Le produit doit fonctionner en cours, hors ligne et depuis une clé USB. Le dépôt contient également un squelette Tauri encore nommé `typeflow`, avec une commande d’exemple et une version différente de l’application web. Aucun besoin métier actuel ne dépend d’une API native.

## Décision

La cible supportée est `npm run build`, puis la distribution du dossier `dist/` derrière un serveur statique local. Le hash routing évite toute règle de réécriture.

Le squelette Tauri est différé et exclu des critères de release tant qu’un besoin natif mesurable n’est pas établi. Il ne doit pas servir de chemin de démonstration ou de packaging officiel. Sa suppression fera l’objet d’un changement séparé, afin de ne pas effacer silencieusement un éventuel travail desktop.

## Conséquences

- une seule version produit et un seul protocole de validation ;
- packaging hors ligne plus simple et testable ;
- pas de promesse desktop implicite ;
- les tests de release ciblent un serveur statique sur macOS et Windows ;
- toute réactivation de Tauri exige un ADR qui précise le besoin natif, la sécurité, les mises à jour et la matrice de support.

## Extension facultative du Spécimen

Le catalogue Google Fonts est un index local versionné. Ouvrir le catalogue puis sélectionner une famille autorise son chargement depuis Google. Les textes saisis restent dans le navigateur. La comparaison de familles du cours et ses exports restent disponibles hors connexion. Une famille en ligne indisponible garde sa place et propose une nouvelle tentative. La version Tauri conserve sa politique réseau locale.
