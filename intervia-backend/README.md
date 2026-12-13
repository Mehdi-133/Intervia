# Intervia

Voir la [documentation du projet](../README.md) et le [contrat API](docs/api-contract.md).

## Local demo dataset

From the repository root, start the local Compose services and run the seeder with a password you choose for the demo accounts.

```sh
docker compose up -d
docker compose exec -T -e NODE_ENV=development -e INTERVIA_SEED_PASSWORD='InterviaDemoLocal123!' backend npm run seed
```

On an empty database, the script creates four demo accounts, three sectors (one inactive), six geolocated sites, and twelve reports in the reported, assigned, and completed states. It creates the intervention indexes, including `2dsphere` on the report location. Demo passwords are hashed in MongoDB.

Rerunning updates the demo password and sector definitions and inserts any missing fixtures. It preserves existing demo sites, reports and their history, and technician availability and saved positions. If Technician B already has an active mission, the seeder skips the additional assigned fixture to respect the one-active-mission rule.

| Role | Account |
| --- | --- |
| Client A | `demo-client-a@intervia.test` |
| Client B | `demo-client-b@intervia.test` |
| Technician A | `demo-tech-a@intervia.test` |
| Technician B | `demo-tech-b@intervia.test` |

Use the password you passed as `INTERVIA_SEED_PASSWORD` for all four accounts.

## Demo scenarios

These results assume a fresh local dataset.

- **Nearby search (US08).** Sign in as Technician A and turn on availability. The seed places this technician at Atelier Centre in Casablanca. A 1 km search finds the closest open report. A 5 km search returns five reports sorted by distance. Enter longitude `-7.654` and latitude `33.449` as the technician position to search near the farther Bouskoura report. The assigned pump report is excluded from nearby results. Technician B starts with an assigned mission.
- **Claiming (US09).** As Technician A, turn on availability and claim the open report within 1 km of Atelier Centre. Repeating that claim returns 409. The report history shows one assignment.
- **Sector statistics (US13).** As Client A, filter from April 1 to April 1, 2025 (UTC). Électricité shows 3 reports, 2 completed, and an average of 60 minutes. The inactive Équipements anciens sector also appears. Client B has a separate report set.

## Verify the catalog

```sh
docker compose exec -T -e NODE_ENV=test backend npm test -- --runInBand
```

In Postman, import [the US02 collection](tests/postman/intervia-us02.postman_collection.json), set its `demoPassword` variable to the seed password, and run the requests in order. The collection defaults to `http://localhost:3000` and stores temporary login tokens as collection variables during the run.

## Recette et soutenance

Voir les [résultats de recette et le déroulé de soutenance](docs/recette-et-soutenance.md).
