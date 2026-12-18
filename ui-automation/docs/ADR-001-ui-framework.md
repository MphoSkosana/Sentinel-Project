# ADR-001: UI automation framework for the URG Web Store

- **Status:** Accepted
- **Date:** 18 December 2026
- **Workstream:** WS2 (Web UI test automation and CI/CD)

## Context
URG needs evidence, by 30 December, that the web store (OWASP Juice Shop, pinned to v20.5.0) works for its riskiest journeys on Chromium, Firefox and WebKit (NFR-10). The suite has to run from a clean clone with one command in under 15 minutes, run on every pull request and every night, and report results into Xray. One tester will maintain it, and they will extend it every day of the project.

## Decisions

| Area | Decision | Why | Alternatives considered |
|---|---|---|---|
| Language | TypeScript | Type checks catch broken page objects before a run. It is the language Playwright is written in, so it has the best docs and typings | Java (slower feedback loop, more boilerplate) |
| Runner | @playwright/test (pinned to 1.63.0) | Built-in parallelism, cross-browser projects, auto-waiting, traces, HTML report | Selenium WebDriver (needs a separate runner, explicit waits, grid for parallel runs) |
| Pattern | Page Object Model (`src/pages`), injected as fixtures (`src/fixtures/test.ts`) | Locators live in one place, so a UI change is fixed once. Fixtures give each test only what it asks for | Screenplay (more abstraction than a one-person, one-month suite needs) |
| BDD | playwright-bdd with Gherkin in `features/` | Generates real Playwright tests, so BDD scenarios get the same fixtures, browsers, traces and reports as code tests | Cucumber-js (separate runner, loses Playwright fixtures and parallel projects) |
| Assertions | Playwright web-first `expect` (auto-retrying) | Waits for the condition instead of the clock. Fixed sleeps are banned | Chai / plain asserts (no auto-retry) |
| Test data | Set up through the API (`src/api/JuiceShopApi.ts`): unique users, basket items and addresses per test. Login injects an API-issued session. Data sets in `src/data/*.json` | Fast, independent tests that can run in parallel; the UI is only used for the behaviour under test | Clicking through the UI to set up (slow, and a set-up failure hides the real result) |
| Configuration | `env/<TEST_ENV>.env` files loaded by `src/config/env.ts`; shell variables win; `env/*.local.env` is git-ignored | No hard-coded URLs or credentials; one setting switches environment | Hard-coded base URL |
| Reporting | Playwright HTML report (CI artefact), JUnit XML (Xray import), JSON (flakiness analysis). Screenshot, video and trace kept on every failure | Each output serves one consumer: humans, Xray and the flakiness report | Allure (an extra tool to install and host for little extra value here) |
| Retries | 0 by default; set `RETRIES` to change | A retry must never hide a failure. Flakiness is measured, not masked | Retries on in CI |
| CI | GitHub Actions (`.github/workflows/ui-tests.yml`), Juice Shop as a service container, all three browsers | Free for the project's needs; matches the repository host | Azure Pipelines |

## Browser constraint found on the tester's laptop
On Windows 11 with **Smart App Control** on, Windows blocks Playwright's unsigned WebKit files (`ngtcp2.dll`, `harfbuzz.dll`, error `0xc0e90002`). Turning Smart App Control off can be irreversible, so it stays on.

**Decision:** WebKit runs in CI (Linux) and on macOS/Linux machines. On Windows it is skipped unless `RUN_WEBKIT=true`. Chromium and Firefox run everywhere. Evidence for WebKit comes from CI runs.

## Consequences
- Tests are independent and parallel-safe, but they depend on the Juice Shop REST API for set-up. If the API changes in an upgrade, the set-up client fails first, with a clear message.
- WebKit failures are only seen in CI, not on the tester's laptop.
- Any failing test must be linked to a logged defect before a pull request is merged.

## AI use
This framework was scaffolded with an AI assistant. The tester reviewed every file and ran the suite against Juice Shop v20.5.0 before committing.
