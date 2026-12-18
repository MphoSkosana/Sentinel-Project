# ADR 0001: UI test framework

- **Status**: Proposed
- **Date**: 2026-12-18

## Context

The shop needs an automated UI regression suite that covers its ten biggest product risks on Chromium, Firefox and WebKit. It must run on every pull request and every night, finish in under 15 minutes from a clean clone, and report to the test management tool.

The existing Cypress suite checks that the hacking challenges can be solved. It stays as it is. This suite checks that the shop works for customers.

## Decisions

| Topic | Decision | Why | Rejected |
|---|---|---|---|
| Language | TypeScript | The shop is written in it, so developers can read and fix tests | Java and Python add a second toolchain |
| Runner | Playwright Test | Runs all three engines in parallel, waits for elements by itself, and records traces | Cypress: WebKit support is experimental, and parallel runs need a paid service or extra tooling. Selenium: needs its own runner, waits and reports |
| Pattern | Page Object Model, passed to tests as fixtures | The shop has about ten screens, and page objects are widely known | Screenplay: its actors and tasks pay off with several user roles per test, which this suite does not have |
| BDD | Gherkin through `playwright-bdd` | Scenarios run in the same runner, with the same fixtures, reports and traces | Cucumber.js: a second runner with its own parallelism and reports |
| Assertions | Playwright's retrying `expect`, in specs and steps only | Retries until the page settles, so no sleeps. Page objects expose elements and never assert | Chai or plain `assert`: they check once, which makes UI tests flaky |
| Reports | Playwright HTML report as CI artefact, JUnit XML for Xray | The HTML report includes screenshots and traces without extra services | Allure: needs Java and a history store. Worth revisiting if trends over time are needed |
| Test data | Each test creates its own customer through the API, with random email and password | Tests can run in parallel and in any order, with no clean-up | Shared seeded users: parallel tests would change each other's basket |
| Test management | Xray Cloud, one Test Execution per browser | The manual WS1 cases already use the Xray import format | Azure Pipelines |

## Rules that follow

- **Set up through the API, test through the UI.** The UI is used for setup only when it is the thing under test, such as registration or a visitor's basket, which exists only in the browser.
- **No sleeps and no waits in tests.** Timeouts live in `config/environments/`.
- **No URLs or credentials in code.** URLs come from the environment file or `BASE_URL`. Customer passwords are random. The admin login comes from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, or from the shop's own seed file when the suite starts the shop.
- **Every test has an id and a risk tag**, for example `@UI-21 @PR-07`. A test without them fails.
- **The suite is its own npm package**, so the shop's dependencies do not change.

## Consequences

- The shop is vulnerable on purpose. Tests cover behaviour that is meant to work and do not assert that the deliberate vulnerabilities are absent.
- The suite switches off the "challenge solved" banners in the shop it starts, because they appear in every open browser and would disturb parallel tests.
- Tests share one shop. Orders reduce its stock, so a long-lived environment needs restocking. A shop started by the suite gets a fresh database.
- CI retries a failed test once. Tests that pass on retry are marked as flaky in the report and need fixing.
- Xray creates a Test for each automated test on the first import. Link them to existing issues in `config/traceability.json`.

## Product risks

These were derived from the shop's main customer journeys. WS1 risks R-01 to R-07 are mapped by what their test cases cover. R-08 (accessibility) stays manual.

| Risk | Description | WS1 | Tests |
|---|---|---|---|
| PR-01 | New customers cannot register | R-01 | UI-01 |
| PR-02 | Registration accepts invalid or duplicate data | R-02, R-03 | UI-02 to UI-06 |
| PR-03 | Customers cannot log in, or login reveals who has an account | R-05, R-06 | UI-07 to UI-09, BDD-01, BDD-02 |
| PR-04 | Protected pages open without the right session or role | R-07 | UI-10 to UI-13 |
| PR-05 | Customers cannot find products or see wrong product details | | UI-14 to UI-16 |
| PR-06 | Basket holds the wrong items, quantities or totals | | UI-17 to UI-20, BDD-03, BDD-04 |
| PR-07 | Customers cannot complete checkout | | UI-21, BDD-05, BDD-06 |
| PR-08 | Customers are charged the wrong amount | | UI-22 to UI-25, BDD-06, BDD-07 |
| PR-09 | Account data is lost or wrong: password, addresses, orders | | UI-26 to UI-29 |
| PR-10 | Customer content is lost, or runs as code in the page | R-04 | UI-30, UI-31 |
