# Sentinel API tests (WS3)

- `docs/api-endpoint-inventory.md`: the endpoint inventory (D5.1).
- `postman/URG-Web-Store.postman_collection.json`: the Postman collection, with token chaining and pre-request scripts.
- `postman/local.postman_environment.json`: the Postman environment for a local Juice Shop at `http://localhost:3000`.

## Run in Postman
Import both files (**Import** in Postman), pick the **URG local** environment (top right), then run the collection with the **Collection Runner**. Run the folders in order: folder 2 creates the user whose token the later folders use.

## Run headless with Newman
With Juice Shop running on port 3000:

```bash
npm ci
```

```bash
npm run newman
```

On Windows, if PowerShell blocks `npm`, use `npm.cmd` instead.

The JUnit result is written to `reports/newman-junit.xml`. CI runs the same command (`.github/workflows/api-tests.yml`).

## AI use
The collection and inventory were drafted with an AI assistant from the web store's front-end routes, then run with Newman against Juice Shop v20.5.0 (17 requests, 67 assertions passed). Confirm each endpoint in DevTools or a HAR capture before relying on it.
