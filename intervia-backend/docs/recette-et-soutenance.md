# Recette et soutenance Intervia · IN-64

Recette du 13 décembre 2026 sur le MVP local, après intégration du jeu de données IN-61. [Ticket de recette](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-64)

## Résultats

- Docker Compose valide. Backend et frontend démarrés, deux réplicas MongoDB sains. `GET /api/health` et la route de connexion répondent en HTTP 200.
- **79 tests réussis sur 79** dans 6 suites. Les scénarios d’intégration utilisent MongoDB réel et une base de test distincte.
- Build frontend Vite réussi.
- Le seed IN-61 a été validé sur une base MongoDB temporaire avec 12 interventions. Le second lancement n’a créé aucun doublon et a conservé une prise en charge réalisée entre les deux lancements.

| Story | Vérification réalisée | Résultat |
| --- | --- | --- |
| US01 · Connexion | Tests HTTP d’authentification. Connexion et déconnexion des deux rôles dans le navigateur. Accès d’un technicien à l’espace client refusé. | Réussi |
| US02 · Catalogue | Secteurs inactifs exclus du catalogue et sites limités au propriétaire. | Réussi en intégration |
| US03 · Création de site | Création client, refus des coordonnées invalides et du secteur inactif. | Réussi en intégration |
| US04 · Modification | Contrôle du propriétaire, refus des changements de secteur et de position après signalement, modification du nom autorisée. | Réussi en intégration |
| US05 · Signalement | HTTP 201, copie du point et du secteur, historique initial unique. Annulation du verrouillage si l’insertion échoue. | Réussi en intégration |
| US06 · Mes signalements | Filtres seuls et combinés, refus du détail étranger. Liste, chargement et détail ouverts dans le navigateur. | Réussi |
| US07 · Position | Enregistrement conjoint du point et de la date serveur, lecture après rechargement via API. Choix manuel via le centre de la carte observé avec la position existante. | API réussie. Parcours navigateur autorisation/refus et sauvegarde du nouveau pin à rejouer |
| US08 · Proximité | Index `2dsphere`, rayons 0,1–50 km, résultat limité à cinq et trié, missions prises exclues. La projection expose les champs de recherche et le point du marqueur. Chargement et résultat vide observés dans le navigateur. | API réussie. Marqueurs d’un résultat non vide à rejouer dans le navigateur |
| US09 · Prise en charge | Deux techniciens sur un rapport et un technicien sur deux rapports. Un succès, un 409, une seule affectation dans l’historique. | Réussi sur MongoDB |
| US10 · Missions | Clôture prématurée et transitions répétées refusées. Démarrage puis clôture malgré indisponibilité. Le technicien peut reprendre une mission après clôture. | Réussi en intégration |
| US11 · Observations | Ajout par les participants, texte et auteur/date vérifiés, accès étranger et ajout après clôture refusés. État vide et formulaire visibles dans le navigateur. | API réussie |
| US12 · Historique | Cycle complet, un événement par étape, acteur et date, accès après clôture. Première entrée affichée avec nom et date dans le navigateur. | Réussi |
| US13 · Indicateurs | 30 et 90 minutes plus un rapport ouvert donnent 3 rapports, 2 clôturés et 60 minutes. Isolation client, secteur inactif et moyenne absente ou nulle vérifiés. Tableau et période vide observés dans le navigateur. | Réussi |

Tests unitaires requis dans [intervention.service.test.js](../tests/unit/intervention.service.test.js) : préparation de la prise valide avec technicien et date, refus des techniciens indisponibles ou occupés, refus de la clôture avant démarrage.

## Rejouer la recette

Depuis la racine du dépôt, suivre la configuration du [README](../README.md). Pour présenter les chiffres documentés, utiliser une base de démonstration neuve avant l’initialisation. Le seeder conserve les modifications aux rapports existants.

```sh
docker compose up -d
docker compose exec -T backend npm test -- --runInBand
npm --prefix intervia-frontend run build
curl -fsS http://localhost:3000/api/health
```

### Vérifications navigateur à terminer avant la présentation

1. Dans un profil de test, connecter le technicien A. Autoriser puis bloquer la localisation de l’application. Après le refus, choisir un autre point sur la carte, enregistrer et recharger. Vérifier le pin et l’horodatage.
2. Replacer le technicien à Atelier Centre (`[-7.619, 33.592]` en GeoJSON), activer sa disponibilité et rechercher à 1 puis 5 km. Vérifier les marqueurs numérotés et leur correspondance avec la liste.
3. Prendre une demande, retrouver la mission, démarrer et terminer. Vérifier les confirmations et les quatre événements. Ajouter une observation avant clôture et vérifier que le formulaire disparaît après clôture.
4. Depuis les outils réseau du navigateur, simuler une coupure pendant une lecture, rétablir la connexion et vérifier que **Try again** recharge la vue. Tester le conflit de prise avec deux techniciens disponibles sur des comptes de test.

## Déroulé de soutenance · 45 minutes

| Temps | Présentation | Résultat à montrer |
| --- | --- | --- |
| 0–10 min | Démonstration du MVP | Client A : signaler une panne sur un site actif et constater le verrouillage du point. Technicien A : montrer la recherche, prendre un rapport, démarrer puis clôturer. Revenir au détail client pour le journal. Sur les fixtures du 1er avril 2025 UTC, montrer les statistiques Électricité : 3, 2, 60 min. Utiliser un rapport créé le jour de la démonstration pour garder les chiffres du seed stables. |
| 10–20 min | Analyse du code | Suivre route → contrôleur → service → dépôt. Expliquer `[longitude, latitude]`, le verrouillage transactionnel du site, `$geoNear` avec `2dsphere`, l’index unique partiel du technicien et `$avg` sur les clôtures. |
| 20–40 min | Mise en situation | Reproduire les deux courses de prise en charge avec les tests MongoDB, expliquer le 409 et le journal unique, puis montrer une transition refusée et la libération de la mission à la clôture. |
| 40–45 min | Revue et questions | Ouvrir les résultats, le seed, la maquette et le backlog. Expliquer les limites actuelles et les vérifications restantes. |

## Revue des livrables

- [Dépôt GitHub](https://github.com/Mehdi-133/Intervia), [README de démarrage et seed](../README.md), [tests d’intégration](../tests/catalog.test.js) et [planification Jira](planification.md) présents.
- La [maquette](maquette.md) référence le projet Figma. La revue visuelle complète des écrans reste à valider dans Figma.
- Le [diagramme de cas d’utilisation](conception/useCase.drawio) est présent et son XML est valide. Le [diagramme de classes](conception/classDiagram.drawio) est vide. [IN-60](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-60)
- Le [contrat API](api-contract.md) était vide lors de la recette et a depuis été renseigné. [IN-62](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-62)
- Les références Jira figurent dans les commits GitHub. La règle d’automatisation Jira et son exécution restent à confirmer dans le projet.

Les résultats API et le build valident le fonctionnement local. Les contrôles navigateur restants et les lacunes des livrables ci-dessus restent ouverts pour la validation finale.
