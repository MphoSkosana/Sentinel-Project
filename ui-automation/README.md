# Sentinel UI automation (WS2)

Playwright + TypeScript UI tests for the URG Web Store (OWASP Juice Shop v20.5.0), with a BDD layer in Gherkin. The tests run on Chromium, Firefox and WebKit, in parallel, locally and in GitHub Actions.

## Run it in under 10 minutes

You need **Node.js 22** and either **Docker** or another way to run Juice Shop.

1. Start Juice Shop:

```bash
docker run -d --name juice-shop -p 3000:3000 bkimminich/juice-shop:v20.5.0
```

2. From this folder, install the packages and browsers:

```bash
npm ci
```

```bash
npx playwright install
```

3. Run the whole suite (UI tests and BDD scenarios, every browser):

```bash
npm test
```

4. Open the report:

```bash
npm run report
```

### Other commands

| Command | Runs |
|---|---|
| `npm run test:ui` | Code-based UI tests only |
| `npm run test:bdd` | BDD scenarios only |
| `npm run test:chromium` | Everything on Chromium only (fastest local check) |
| `npm run test:headed` | Chromium with a visible browser |
| `npx playwright test --grep @PR-03` | Tests for one product risk |
| `npx playwright test --grep @smoke` | Smoke tests |
| `npm run typecheck` | Type checks every file |

### Windows and WebKit
Windows 11 Smart App Control blocks Playwright's WebKit build, so WebKit is skipped on Windows and runs in CI instead. If your machine allows it, run WebKit with `RUN_WEBKIT=true`. See `docs/ADR-001-ui-framework.md`.

## Configuration
- `env/local.env` and `env/ci.env` hold the settings for each environment (only `BASE_URL` today). `TEST_ENV` picks the file; it defaults to `ci` when `CI` is set, otherwise `local`.
- Put personal overrides or credentials in `env/local.local.env`. It is git-ignored. Never commit secrets.
- `RETRIES` (default 0) and `WORKERS` can be set in the shell.

## Layout

```
ui-automation/
├── env/                 per-environment settings
├── features/            Gherkin feature files (BDD layer)
│   └── steps/           step definitions
├── src/
│   ├── api/             REST client used only for test set-up
│   ├── config/          environment loading
│   ├── data/            data sets for data-driven tests
│   ├── fixtures/        Playwright fixtures (pages, API, logged-in user)
│   ├── pages/           page objects
│   └── utils/           unique test data helpers
├── tests/               code-based UI tests, grouped by feature
├── docs/                ADR and risk coverage map
└── playwright.config.ts
```

## Writing a test
- **Set up through the API, test through the UI.** Use the `customer` fixture for a fresh user and `loginAs(customer)` to start logged in; use `api.addToBasket` and `api.createAddress` for other data.
- **No fixed waits.** Use web-first assertions (`await expect(locator).toBeVisible()`); never `waitForTimeout`.
- **Tag every test** with its risk (`@PR-xx`) and, where one exists, its test case ID (`TC-REG-xxx`) in the title.
- **Link results to Xray:** add `test.info().annotations.push({ type: 'test_key', description: 'SEN-12' })` in a test to send its result to that Xray Test issue.
- **Known defect:** a failing test must have a logged defect. Record it with `test.info().annotations.push({ type: 'defect', description: 'SEN-45' })` and in `docs/risk-coverage-map.md`. Do not add retries or skips to hide it.

## Evidence on failure
Every failing test keeps a screenshot, a video and a trace in `test-results/`. Open a trace with `npx playwright show-trace <path to trace.zip>`.

## CI
`.github/workflows/ui-tests.yml` (at the repository root) runs on every pull request, on pushes to `main`, nightly and on demand. It starts Juice Shop as a service container, runs `npm test` on all three browsers, and uploads the HTML report and raw results as artefacts.

To publish results to **Xray Cloud**, add repository secrets `XRAY_CLIENT_ID` and `XRAY_CLIENT_SECRET` and a repository variable `XRAY_PROJECT_KEY`. Without them, the step is skipped. For **Xray Server / Data Center**, change that step to post `reports/junit.xml` to `<your Jira URL>/rest/raven/1.0/import/execution/junit?projectKey=<KEY>` with a personal access token.

## AI use
Scaffolded with an AI assistant; reviewed and run against Juice Shop v20.5.0 by the tester. See the ADR.
