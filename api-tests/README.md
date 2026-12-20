# Sentinel API tests (WS3)

| Deliverable | Where |
|---|---|
| D5.1 Endpoint inventory | `docs/api-endpoint-inventory.md` (20 endpoints) |
| D5.2 Postman collection with Newman CI run | `postman/` and `.github/workflows/api-tests.yml` |
| D5.3 Code-based API suite | `tests/` (42 Playwright API tests) |
| D5.4 API defect findings | `docs/api-test-results.md` lists the failing tests; log each confirmed defect in Jira |

## Run it
Start Juice Shop first:

```bash
docker run -d --name juice-shop -p 3000:3000 bkimminich/juice-shop:v20.5.0
```

Install (on Windows, use `npm.cmd` if PowerShell blocks `npm`):

```bash
npm ci
```

Run the code-based suite:

```bash
npm test
```

Run the Postman collection headless:

```bash
npm run newman
```

Open the HTML report of the code-based suite:

```bash
npm run report
```

Settings are in `env/local.env` and `env/ci.env` (`TEST_ENV` picks one). No browsers are needed.

## Postman
Import `postman/URG-Web-Store.postman_collection.json` and `postman/local.postman_environment.json`, select the **URG local** environment, and run the collection. Folder 2 registers a fresh user (pre-request script makes the email unique) and the **Log in** request stores the token, which every later request sends through collection-level Bearer auth (token chaining). Every request also checks response time and the JSON content type at collection level.

If you change the collection in Postman, export it (collection **⋯ → Export**, v2.1) over the file in `postman/` and commit it.

## How the code-based suite works
- **Every response is schema-checked.** Tests call `api.call(method, path, contracts, options)`, where `contracts` maps each *expected* status code to a JSON Schema (`src/contracts/schemas.ts`). The response is validated against the schema for its status; any other status fails the test with the body in the message. A test cannot get a response without this check.
- **Strict schemas.** Data objects list every field as required and allow no extra fields, so a version upgrade that adds, removes or retypes a field fails loudly (the WS3 distinction bar).
- **Non-JSON responses** (some errors are `text/html`) have text contracts: expected content type and body.
- **Set-up through the API.** The `customer` and `otherCustomer` fixtures each create and log in a fresh user, so tests are independent and parallel-safe, and authorization tests can check whether customer A can reach customer B's data.
- **Tags** in titles: category (`@positive`, `@negative`, `@boundary`, `@authz`, `@security`, `@headers`) and risk (`@PR-xx`). Run one group with `npx playwright test --grep @authz`.

## Linking failures to defects
A failing test must be linked to a logged defect. Add the key inside the test:

```ts
test.info().annotations.push({ type: 'defect', description: 'SEN-45' });
```

Do not change the expected result to match the defect, and do not add retries or skips to hide it.

## AI use
The collection, schemas and tests were drafted with an AI assistant from the web store's front-end routes and real responses, then run against Juice Shop v20.5.0. Failures were checked to rule out test mistakes (for example, fixed test emails colliding across runs) before being listed as candidate defects.
