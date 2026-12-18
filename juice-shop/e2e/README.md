# UI tests

Playwright suite for the shop's ten biggest product risks: 31 UI tests and 7 Gherkin scenarios, each on Chromium, Firefox and WebKit. The design choices and the risk list are in [ADR 0001](docs/adr/0001-ui-test-framework.md).

## Run everything

From the repository root, with Node.js 22 to 26 installed:

```bash
npm run test:ui
```

This installs and builds whatever is missing, starts the shop, and runs the suite on all three browsers. Arguments after `--` go to Playwright:

```bash
npm run test:ui -- --project=chromium --grep @PR-07
```

- If a shop already runs on the configured port, the local environment tests that one. Tests add customers and orders to it.
- Do not start a second shop from the same folder. Both would use `data/juiceshop.sqlite`, and starting a shop resets that file.
- After changing the shop's code, run `npm run build` first. The suite builds only when there is no build yet.
- The install skips the Cypress download. Run `npx cypress install` if you also need `npm run test:e2e`.

### Windows with Smart App Control

Smart App Control blocks Playwright's unsigned browsers, and tests fail with `spawn UNKNOWN`. Use the installed Chrome and Firefox instead by setting these in `e2e/.env`:

```
CHROMIUM_CHANNEL=chrome
FIREFOX_CHANNEL=moz-firefox
```

Then leave out WebKit, which has no installed version on Windows and needs another machine, such as the CI runner:

```bash
npm run test:ui -- --project=chromium --project=chromium-bdd --project=firefox --project=firefox-bdd
```

Playwright drives the installed Firefox through WebDriver BiDi, not its own patched build as in CI, so results can occasionally differ.

## Reports

`npm --prefix e2e run report` opens the last HTML report. Failed tests include a screenshot and a trace. In CI, download the `ui-test-report` artefact from the workflow run.

## Environments

`TEST_ENV` picks a file from `config/environments/`: `local` (default), `ci` (default in CI) or `staging`. Copy `.env.example` to `.env` to set it and other overrides on your machine. Staging has no URL yet, so it needs `BASE_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Add a test

1. Put it in `specs/`, or write a scenario in `features/` with its steps in `steps/`.
2. Tag it with the next free id and a risk: `@UI-32 @PR-06` or `@BDD-08 @PR-06`.
3. Use the `customer` fixture for a logged-in customer, or `registeredCustomer` for one who still has to log in. Create other data with the `api` fixture.

Run `npm run lint` in the root and `npm run typecheck` in `e2e/` before you commit.

## Publish to Xray

The `UI Tests` workflow publishes after every pull request and nightly run once these are set in the GitHub repository settings:

| Name | Kind | Value |
|---|---|---|
| `XRAY_CLIENT_ID`, `XRAY_CLIENT_SECRET` | Secret | API key from Xray's global settings in Jira |
| `XRAY_PROJECT_KEY` | Variable | Jira project key |
| `XRAY_TEST_PLAN_KEY` | Variable, optional | Test Plan that collects the executions |
| `XRAY_BASE_URL` | Variable, optional | Regional Xray address, if your data is not in the default region |

Without them, the workflow shows a warning and skips the upload. Pull requests from forks never receive secrets, so they are not published.

To complete the traceability, fill in `config/traceability.json`:

- `requirementKey` of a risk: the Jira issue its tests cover.
- `testKeys`: existing Xray Tests by id, for example `"UI-01": "SHOP-12"`. Without an entry, Xray creates a Test on the first import and reuses it afterwards.
