# URG mobile app – WebdriverIO suite (WS4)

Automated tests for the URG companion app (Sauce Labs **My Demo App**, React Native, pinned to **v1.3.0**),
written with **WebdriverIO 9 + Appium 3** in TypeScript. One screen-object layer serves Android and iOS.
The Android suite runs on an emulator in GitHub Actions on every push and pull request, and nightly.

| Deliverable | Where |
|---|---|
| **D6.1** WebdriverIO suite running in CI | `test/specs/` (20 tests), `src/screens/`, `.github/workflows/mobile-tests.yml` |
| **D6.4** Mobile performance measurements | `docs/mobile-performance.md`, `scripts/cold-start.mjs`, `scripts/resource-sample.mjs` |
| Framework decisions (ADR) | `docs/ADR-002-mobile-framework.md` |
| Device matrix (cost vs coverage) | `docs/device-matrix.md` |
| What it took to run in CI | `docs/ci-emulator.md` |
| Risk coverage | `docs/mobile-risk-coverage.md` |
| Results and candidate defects | `docs/mobile-test-results.md` |

## Run it locally on Android (pass bar)

You need: **Node 22**, **Java 17**, **Android Studio** (it installs the Android SDK and emulator).

1. **Make an emulator.** In Android Studio, open *Device Manager* > *Create device* > **Pixel 3a** >
   system image **API 31 (Android 12), x86_64, Google APIs** > Finish. Start it with the ▶ button.
2. **Point the tools at the SDK** (once). Windows PowerShell:
   ```powershell
   setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
   setx PATH "$env:PATH;$env:LOCALAPPDATA\Android\Sdk\platform-tools"
   ```
   Close and reopen the terminal, then check `adb devices` lists `emulator-5554  device`.
3. **Install and download the app** (from this folder):
   ```bash
   npm ci
   npm run app:download
   ```
   `npm ci` also installs the pinned Appium UiAutomator2 driver into `.appium/`.
   `app:download` saves the pinned APK to `apps/android.apk` (git-ignored).
4. **Run the suite:**
   ```bash
   npm run test:android
   ```
   Run one file with `npx wdio run config/wdio.android.conf.ts --spec test/specs/login.spec.ts`.

Reports: `reports/junit/*.xml`; on failure `reports/screenshots/` gets a PNG, the page source (XML) and,
if the app crashed, the Android crash log. `reports/appium.log` has the Appium server log.

> Windows note: if `npm` is blocked by the PowerShell execution policy, run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd`.

## Run it on iOS (needs a Mac)
```bash
npx appium driver install xcuitest   # or: npm ci on macOS installs it
npm run app:download -- --ios        # then unzip apps/ios-simulator.zip to apps/ios-simulator.app
IOS_DEVICE_NAME="iPhone 15" npm run test:ios
```
The iOS configuration and the iOS branch of `src/screens/Navigation.ts` are written but **not yet run**.

## Performance measurements (D6.4)
With the emulator running and the app installed:
```bash
npm run perf:cold-start -- --runs 10 --label pixel3a-api31          # adb shell am start -W, 10 cold starts
npm run perf:resources -- --seconds 120 --label manual-journey      # CPU % and PSS memory every second
```
Results go to `results/`. Then profile CPU and memory in **Android Studio** (*View > Tool Windows > Profiler*,
pick `com.saucelabs.mydemoapp.rn`) while you do the purchase journey; save screenshots of the CPU and Memory
timelines next to the numbers in `docs/mobile-performance.md`.

## How the framework works
- **Shared screen objects** (`src/screens/`): locators are accessibility ids (`~login screen`), which the app
  exposes identically on Android and iOS. Only `Navigation.ts` branches by platform (Android header and drawer
  vs iOS tab bar).
- **Set-up without the UI:** `resetApp()` clears app data before every test; `openDeepLink()` puts products in
  the cart or opens a product page directly (`mydemoapprn://cart/id=1&amount=2`).
- **No sleeps:** only `waitForDisplayed` / `waitUntil` (15 s default).
- **Configuration:** `env/local.env` and `env/ci.env` (selected by `TEST_ENV`); nothing device- or
  path-specific is in the specs.
- **Test data:** the demo usernames and password are printed on the app's own login screen, so they are not
  secrets. They can still be overridden with `MOBILE_STANDARD_USER`, `MOBILE_LOCKED_USER`, `MOBILE_PASSWORD`.

## Tests

| ID | Test | Risk |
|---|---|---|
| MOB-01 | Standard user logs in; checkout then skips login | MR-01 |
| MOB-02 | Empty username → "Username is required" | MR-01 |
| MOB-03 | Empty password → "Password is required" | MR-01 |
| MOB-04 | Wrong password → generic message | MR-02 |
| MOB-05 | Unknown user → same message as wrong password | MR-02 |
| MOB-06 | Locked-out user cannot log in | MR-02 |
| MOB-07 | Autofill link fills the form and logs in | MR-01 |
| MOB-08 | Username with trailing space (keyboard autocomplete) is accepted | MR-03 |
| MOB-09 | Log out via native dialog; checkout asks to log in again | MR-01 |
| MOB-10 | Catalogue price = product page price | MR-04 |
| MOB-11 | Quantity 2 → badge, item count, total | MR-04 |
| MOB-12 | Counter BVA: 0 adds nothing, 1 adds one | MR-04 |
| MOB-13 | Same product added twice → quantities and price add up | MR-04 |
| MOB-14 | Removing the only item empties the cart | MR-04 |
| MOB-15 | Sort by price ascending | MR-05 |
| MOB-16 | Full purchase journey | MR-06 |
| MOB-17 | Address form required-field errors | MR-06 |
| MOB-18 | Cart survives backgrounding (interruption) | MR-07 |
| MOB-19 | Deep link to unknown product → friendly message | MR-08 |
| MOB-20 | Deep link adding unknown product does not crash | MR-08 |

A failing test is either a test defect (fix the test) or a product defect (log it in Jira and put the key in
the test title, e.g. `MOB-20 … [MR-08] [URG-123]`). Never retry a failure away.

## AI use
The framework, tests, scripts and documents were drafted with an AI assistant (Claude). Locators were taken
from the app's accessibility ids and confirmed by running every test on an Android emulator in CI; each
failure was checked against the on-screen element dump and crash log before being called a defect.
The tester must reproduce each candidate defect by hand before logging it.
