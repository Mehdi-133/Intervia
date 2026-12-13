# Contrat API Intervia

URL de base locale : `http://localhost:3000`. Dans Postman, définir `baseUrl` à cette valeur et utiliser les chemins ci-dessous. Pour les corps JSON, envoyer `Content-Type: application/json`. Sauf pour la connexion et la vérification de santé, envoyer `Authorization: Bearer {{token}}`. L’identité et le rôle viennent de la session JWT. Les identifiants MongoDB sont des chaînes hexadécimales de 24 caractères.

## Authentification et catalogue

| Méthode et chemin | Accès | Entrée | Réponse |
| --- | --- | --- | --- |
| `GET /api/health` | Public | — | `200` · `{ status: "ok", service: "intervia-backend" }` |
| `POST /api/auth/login` | Public | `{ email, password }` | `200` · `{ token, user: { id, name, email, role } }`. Corps invalide `400`, identifiants incorrects `401`. |
| `GET /api/auth/me` | Authentifié | — | `200` · `{ user: { id, role } }` |
| `GET /api/secteurs` | Authentifié | — | `200` · `{ sectors }` contenant les secteurs actifs avec `_id`, `code`, `label` et `active`. |

La déconnexion efface la session côté navigateur. Il n’existe pas de route de révocation du JWT.

## Sites clients

| Méthode et chemin | Accès | Entrée | Réponse |
| --- | --- | --- | --- |
| `GET /api/sites` | Client | — | `200` · `{ sites }` du client connecté. |
| `POST /api/sites` | Client | `{ name, address, sector, location }` | `201` · `{ site }`. Le serveur renseigne le propriétaire. Un secteur inexistant ou inactif donne `400`. |
| `GET /api/sites/:id` | Propriétaire | ID du site | `200` · `{ site }` avec `geographyLocked`. Site inexistant ou étranger `404`. |
| `PATCH /api/sites/:id` | Propriétaire | Au moins un champ parmi `name`, `address`, `sector`, `location` | `200` · `{ site }`. Après le premier signalement, un changement de secteur ou de position donne `409`. Le nom et l’adresse restent modifiables. |

```json
{
  "name": "Atelier Centre",
  "address": "Centre-ville, Casablanca",
  "sector": "65f000000000000000000001",
  "location": { "type": "Point", "coordinates": [-7.619, 33.592] }
}
```

Remplacer `sector` par un identifiant du catalogue. Un point contient exactement deux nombres, longitude dans `[-180, 180]` puis latitude dans `[-90, 90]`.

## Signalements, missions et observations

| Méthode et chemin | Accès | Entrée | Réponse |
| --- | --- | --- | --- |
| `POST /api/interventions` | Client | `{ title, description, site }` | `201` · `{ intervention }`. Le site doit appartenir au client et avoir un secteur actif. Le serveur copie le secteur et la position, initialise le statut et écrit le premier événement. Site inaccessible `404`, secteur inactif ou corps invalide `400`. |
| `GET /api/interventions` | Client ou technicien | Paramètres facultatifs `status` et `sector`, combinés avec ET | `200` · `{ interventions }`. Le client reçoit ses signalements, le technicien ses missions affectées. |
| `GET /api/interventions/:id` | Client auteur ou technicien affecté | ID du signalement | `200` · `{ intervention }` avec `site` (nom et adresse), statut, historique et observations. Hors participation `404`. Le détail reste accessible après clôture. |
| `PATCH /api/interventions/:id/prise-en-charge` | Technicien | `{ "radiusKm": 5 }` | `200` · `{ intervention }` au statut `assigned`. Le serveur revérifie disponibilité, position, mission active, statut ouvert et distance. Une prise impossible ou concurrente donne `409`. |
| `PATCH /api/interventions/:id/statut` | Technicien affecté | `{ "status": "en_cours" }` pour démarrer ou `{ "status": "terminee" }` pour terminer | `200` · `{ intervention }`. Une transition hors séquence donne `409`. Une intervention étrangère donne `404`. |
| `POST /api/interventions/:id/notes` | Client auteur ou technicien affecté | `{ "text": "Pompe vérifiée." }` | `201` · `{ note: { _id, text, author, date } }`. Texte de 1 à 1 000 caractères après trim. Auteur et date imposés par le serveur. Hors participation `404`, après clôture `409`. |

Exemples Postman :

```http
GET {{baseUrl}}/api/interventions?status=reported&sector={{sectorId}}
GET {{baseUrl}}/api/interventions/{{interventionId}}
```

```json
{
  "title": "Pompe en panne",
  "description": "La pompe ne redémarre plus.",
  "site": "65f000000000000000000002"
}
```

Remplacer `site` par l’identifiant d’un site du client. Les statuts utilisés dans les **réponses et filtres** sont `reported`, `assigned`, `in_progress` et `completed`. Le PATCH de statut accepte les deux valeurs de commande documentées dans le tableau. Une clôture enregistre `completedAt` et libère la mission active. Le technicien affecté peut démarrer ou terminer sa mission même s’il se met indisponible.

Les événements d’historique du détail contiennent `status`, `author` (ID), `authorName` (nom ou `null`) et `date`. Dans le détail, l’auteur d’une observation est renseigné avec `_id` et `name` lorsque le compte existe. Les dates générées par l’API sont sérialisées au format ISO 8601.

## Position, disponibilité et recherche de proximité

| Méthode et chemin | Accès | Entrée | Réponse |
| --- | --- | --- | --- |
| `GET /api/techniciens/me/position` | Technicien | — | `200` · `{ location, positionUpdatedAt }` ou `{}` si aucune position n’est enregistrée. |
| `PATCH /api/techniciens/me/position` | Technicien | `{ "location": { "type": "Point", "coordinates": [-7.619, 33.592] } }` | `200` · Position et horodatage serveur enregistrés ensemble. |
| `GET /api/techniciens/me/disponibilite` | Technicien | — | `200` · `{ availability }` |
| `PATCH /api/techniciens/me/disponibilite` | Technicien | `{ "availability": true }` ou `false` | `200` · `{ availability }` |
| `GET /api/interventions/proches` | Technicien | `radiusKm` obligatoire, de 0,1 à 50 km | `200` · `{ interventions }` avec au plus cinq demandes ouvertes et non affectées, de la plus proche à la plus éloignée. Disponible, positionné et sans mission active, ou `409`. |

`GET {{baseUrl}}/api/interventions/proches?radiusKm=5` renvoie la projection utilisée par les résultats et la carte :

```json
{
  "interventions": [
    {
      "_id": "65f000000000000000000003",
      "title": "Pompe en panne",
      "siteName": "Atelier Centre",
      "sector": "65f000000000000000000001",
      "distanceKm": 0.52,
      "coordinates": [-7.619, 33.592]
    }
  ]
}
```

La distance est calculée à vol d’oiseau depuis la dernière position enregistrée du technicien. Une recherche sans résultat renvoie `{ "interventions": [] }`.

## Indicateurs par secteur

`GET {{baseUrl}}/api/statistiques/secteurs?from=2025-04-01&to=2025-04-01` est réservé aux clients. Les bornes facultatives `from` et `to` utilisent `YYYY-MM-DD` et sont inclusives en UTC. Elles filtrent la date de création du **signalement**, indépendamment de la date de clôture. Les secteurs inactifs ayant des signalements dans la période restent inclus. Les bornes invalides ou inversées donnent `400`.

```json
{
  "sectors": [
    {
      "sectorId": "65f000000000000000000001",
      "label": "Électricité",
      "total": 3,
      "completed": 2,
      "averageMinutes": 60
    }
  ]
}
```

`averageMinutes` est calculé sur les interventions clôturées avec une date de clôture. La valeur est `null` lorsqu’aucune durée n’est disponible. Une durée calculée de zéro reste `0`. Une période sans signalement renvoie `{ "sectors": [] }`.

## Codes d’erreur

| Code | Signification |
| --- | --- |
| `400` | ID, corps, filtre ou période invalide, ou secteur non éligible. |
| `401` | Identifiants incorrects, jeton absent, invalide ou expiré. |
| `403` | Le rôle connecté n’a pas accès à cette route. |
| `404` | Route ou ressource introuvable, ou ressource hors de la participation du compte. |
| `409` | Conflit métier : site verrouillé, technicien non éligible, prise concurrente, transition interdite ou intervention clôturée. |
| `500` | Erreur interne. |

Les erreurs utilisent `{ "status": "error", "message": "…" }`.
