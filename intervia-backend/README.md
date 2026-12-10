# Intervia

## Demo data for sectors and sites

From the repository root, start the local Compose services and run the seeder with a password you choose for the demo accounts.

```sh
docker compose up -d
docker compose exec -T -e NODE_ENV=development -e INTERVIA_SEED_PASSWORD='InterviaDemoLocal123!' backend npm run seed
```

The script creates or updates four demo accounts, three sectors (one inactive), and six sites (three per client). Existing data outside the demo records is preserved. Rerunning the script updates the demo password and reuses the same records.

| Role | Account |
| --- | --- |
| Client A | `demo-client-a@intervia.test` |
| Client B | `demo-client-b@intervia.test` |
| Technician A | `demo-tech-a@intervia.test` |
| Technician B | `demo-tech-b@intervia.test` |

## Verify the catalog

```sh
docker compose exec -T -e NODE_ENV=test backend npm test -- --runInBand
```

In Postman, import [the US02 collection](tests/postman/intervia-us02.postman_collection.json), set its `demoPassword` variable to the seed password, and run the requests in order. The collection defaults to `http://localhost:3000` and stores temporary login tokens as collection variables during the run.
