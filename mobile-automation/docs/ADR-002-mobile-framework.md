# ADR-002: Mobile automation framework (WS4)

**Status:** Accepted · **Date:** 22 December 2026 · **Deciders:** URG independent test team

## Context
URG's companion app (Sauce Labs My Demo App, React Native) ships on Android and iOS from one code base.
The brief requires WebdriverIO, at least 10 automated tests, a page-object layer shared across Android and
iOS where possible, and an Android run on an emulator inside CI.

## Decisions

| Area | Choice | Why | Rejected |
|---|---|---|---|
| Client / runner | **WebdriverIO 9** + Mocha, TypeScript | Required by the brief; same language as WS2/WS3, so one skill set and one `tsc` check | Detox (grey-box, needs app source build), Espresso/XCUITest native (two code bases) |
| Automation server | **Appium 3** with **UiAutomator2** (Android) and **XCUITest** (iOS), installed as project dependencies | One protocol for both platforms; pinned in `package.json`, so a clean clone gets the same versions | Global Appium install (version drift between laptop and CI) |
| Pattern | **Screen Object Model**; one `Navigation` component holds the only platform branch (Android header + drawer vs iOS tab bar) | Keeps platform differences in one file; specs are identical for both platforms | Separate Android and iOS page objects (duplication) |
| Locators | **Accessibility id** (`~id`) first: the app sets RN `accessibilityLabel` on Android and `testID` on iOS to the same value. Exact visible text second (`byText`) | Stable across platforms and languages of layout; also proves the screen is reachable by screen readers | XPath by index (brittle, slow) |
| Set-up | **Deep links** (`mydemoapprn://cart/...`, `product-details/:id`) and `mobile: clearApp` before every test | The mobile equivalent of "set up through the API": no tapping through screens to build state; every test starts clean | Shared state between tests; UI set-up |
| Waits | Explicit waits only (`waitForDisplayed`, `waitUntil`), 15 s default, no `pause()` | Brief forbids sleeps; emulator speed varies a lot in CI | Fixed sleeps |
| Evidence | Spec + JUnit reporters; on failure a screenshot **and** page source (XML) | Page source is the mobile equivalent of a trace: it shows what Appium saw | Video on every test (slow on CI emulators) |
| Configuration | `env/<name>.env` (non-secret), `TEST_ENV` selects it; device names, app path and versions come from env | No hard-coded paths or devices | Values in specs |
| App build | Pinned release **v1.3.0** downloaded from the public GitHub release by `npm run app:download`; binaries are git-ignored | Reproducible; no binaries in Git | Building the RN app from source (slow, toolchain-heavy) |
| CI | GitHub Actions `ubuntu-latest` + `reactivecircus/android-emulator-runner`, KVM enabled, AVD snapshot cached | Only Linux runners give hardware acceleration for free; snapshot cache cuts boot time | macOS runners (10x minute cost), cloud device farm (paid) |

## Consequences
- The iOS configuration and the iOS branch of `Navigation` are written but **not yet executed** (no Mac in this
  project). They must be run once on a Mac before any iOS claim is made in the Test Summary Report.
- Emulator results are not real-device results: performance numbers in D6.4 are for an emulated mid-range
  profile (see `device-matrix.md`).

## AI use
Drafted with an AI assistant; decisions checked against the brief and against a CI run of the suite.
