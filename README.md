# Intervia

Intervia est un MVP de gestion des interventions de maintenance géolocalisées. Le client enregistre ses sites, signale des pannes et suit ses interventions. Le technicien enregistre sa position, recherche des demandes proches et traite ses missions. Les deux participants consultent le journal et ajoutent des observations avant clôture.

## Démarrage local

Prérequis : Git et Docker avec Compose v2. Pour lancer un build frontend hors Docker, installer Node.js 24 et npm.

Depuis la racine du dépôt :

```sh
test -f intervia-backend/.env || cp intervia-backend/.env.example intervia-backend/.env
openssl rand -hex 32
```

Pour une première installation, enregistrer la valeur générée dans `JWT_SECRET` du fichier `intervia-backend/.env`. Si le fichier existe déjà, conserver sa configuration. Le secret doit faire au moins 32 caractères. Compose configure les URI des réplicas MongoDB, les ports et le proxy frontend. `JWT_EXPIRES_IN` règle la durée du jeton. Le fichier `.env` reste local.

```sh
docker compose up -d --build
docker compose ps
curl -fsS http://localhost:3000/api/health
```

L’application est disponible sur [localhost:5174](http://localhost:5174) et l’API sur [localhost:3000](http://localhost:3000). Compose utilise un réplica MongoDB de développement persistant et un réplica de test dédié.

## Données et vérifications

```sh
docker compose exec -T -e NODE_ENV=development -e INTERVIA_SEED_PASSWORD='InterviaDemoLocal123!' backend npm run seed
docker compose exec -T backend npm test -- --runInBand
docker compose exec -T frontend npm run build
```

Le jeu d’initialisation comprend 2 clients, 2 techniciens, 3 secteurs, 6 sites et 12 interventions sur une base neuve. Le mot de passe fourni au seed est commun aux quatre comptes de démonstration et stocké sous forme de hachage bcrypt. Le seed réutilise les identifiants des fixtures et préserve les modifications des interventions existantes.

| Comptes de démonstration | Identifiants |
| --- | --- |
| Clients | `demo-client-a@intervia.test`, `demo-client-b@intervia.test` |
| Techniciens | `demo-tech-a@intervia.test`, `demo-tech-b@intervia.test` |

Sur une base de démonstration neuve, activer la disponibilité de Technicien A et rechercher à 1 puis à 5 km autour de sa position initiale à Atelier Centre. Le premier rayon donne un résultat, le second en affiche cinq. Pour retrouver l’exemple d’indicateurs, filtrer le **1er avril 2025 UTC** comme Client A. Le secteur Électricité affiche 3 rapports, 2 clôturés et une moyenne de 60 min. [Scénarios détaillés du seed](intervia-backend/README.md#demo-scenarios)

## Architecture

| Brique | Rôle |
| --- | --- |
| React, Vite et React Router | Écrans et navigation protégée selon le rôle. |
| TanStack Query et Axios | Lectures, mutations, cache et requêtes HTTP. |
| Leaflet, React Leaflet, OpenStreetMap et Lucide | Cartes, sélection de position, rayon, marqueurs et icônes. |
| Node.js et Express | API REST. Les routes appliquent l’authentification et les rôles, les contrôleurs valident les entrées, les services portent les règles métier et les dépôts accèdent à MongoDB. |
| Zod, Helmet et CORS | Validation des entrées, en-têtes HTTP de protection et contrôle des origines. |
| MongoDB et Mongoose | Persistance, références, validations de schéma, transactions et agrégations. |
| bcryptjs et jsonwebtoken | Hachage des mots de passe et authentification par JWT. |
| Jest et Supertest | Tests unitaires et tests d’intégration de l’API avec MongoDB. |

| Collection | Contenu |
| --- | --- |
| `users` | Compte, rôle, disponibilité, position et date de dernière mise à jour. |
| `sectors` | Code, libellé et état actif. |
| `sites` | Références vers le client et le secteur, adresse, point et date du premier signalement. |
| `interventions` | Références vers le site, le client, le secteur et éventuellement le technicien. Contient le point copié au signalement, le statut, la clôture, l’historique et les observations. |

Les points GeoJSON utilisent `[longitude, latitude]`. Le serveur valide la forme et les bornes. Au premier signalement, une transaction enregistre l’intervention et verrouille le secteur et la position du site. Les opérations de prise en charge, de changement de statut et d’ajout d’une observation appliquent leurs conditions dans la mise à jour du document. Un index unique partiel limite chaque technicien à une mission active.

L’index `2dsphere` sur la position des interventions permet à `$geoNear`, placé en tête du pipeline, de sélectionner les demandes ouvertes par distance croissante. Le rayon est converti en mètres, la distance en kilomètres et seuls les cinq premiers résultats sont gardés. Les statistiques filtrent d’abord le client et la date de signalement avec `$match`, regroupent par secteur avec `$group`, calculent le délai des clôtures avec `$avg` et exposent les indicateurs via `$project`.

Le MVP couvre des comptes précréés et le cycle `reported → assigned → in_progress → completed`. L’inscription, le changement de rôle, la suppression de site, l’abandon, le transfert et la réouverture sont hors périmètre.

## Livrables

- [Contrat API et exemples Postman](intervia-backend/docs/api-contract.md)
- [Planification Jira et backlog](intervia-backend/docs/planification.md)
- [Maquette et parcours Figma](intervia-backend/docs/maquette.md)
- [Diagramme de cas d’utilisation](intervia-backend/docs/conception/useCase.drawio) et [suivi du diagramme de classes](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-60)
- [Recette et soutenance](intervia-backend/docs/recette-et-soutenance.md)
