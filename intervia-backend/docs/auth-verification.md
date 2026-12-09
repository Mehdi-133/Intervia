# US01 — Authentication verification

Verified on 9 December 2026 for Jira IN-7 / IN-22.

## Automated checks

Run from the application root with Docker Compose running:

```sh
docker compose exec -T -e NODE_ENV=test backend npm test -- --runInBand
```

Result: **8 tests passed across 2 suites** (6 authentication tests and 2 health/routing tests).

Authentication covers valid credentials, incorrect credentials, authenticated profile access, missing tokens, expired tokens, and permitted/forbidden access for both roles. Role authorization uses test-only Express routes with the production authentication and role middleware; it does not introduce demonstration endpoints into the API.

## Browser acceptance

Verified against the running frontend and backend using temporary Client and Technician accounts:

| Scenario | Result |
| --- | --- |
| Incorrect password displays an error | Passed for both roles |
| Valid login opens the correct workspace | Passed for both roles |
| Refresh restores the authenticated session | Passed for both roles |
| Opening the other role's workspace blocks access | Passed for both roles |
| Logout clears the stored token and opens login | Passed for both roles |
| Opening a protected page without a session returns to login | Passed for both roles |
| Correctly signed, expired JWT receives 401 and clears the browser session | Passed |

No browser JavaScript errors occurred during the role workflows. Temporary accounts and private test fixtures were removed after verification.

Frontend production build: `npm run build` in `intervia-frontend` — passed.

Logout removes the browser session. JWTs remain stateless and are valid until expiry; server-side token revocation is not implemented by this story.
