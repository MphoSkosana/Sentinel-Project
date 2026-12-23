# Device matrix: cost versus coverage (WS4)

The question is not "which devices exist" but "which few devices buy the most risk coverage for the least
money and time". URG's customers are South African, where Android has roughly 80%+ of the smartphone market
and budget/mid-range phones dominate. So the matrix is weighted towards mid-range Android.

## Tiers

| Tier | Device / config | Platform | Why it is in the matrix (risk it covers) | Cost | Runs |
|---|---|---|---|---|---|
| **T1 – every PR / nightly** | Emulator, Pixel 3a profile, API 31 (Android 12), 2 cores, 2 GB RAM | Android | Mid-range performance budget (cold start, memory); all functional flows; deep links; backgrounding | **Free** (GitHub Linux runner, ~15–25 min) | CI, automatic |
| **T1 – local** | Same AVD in Android Studio on the tester's laptop | Android | Pass bar (local run); Android Studio CPU/memory profiler | Free | Manual, daily |
| **T2 – before go-live** | One **real** low/mid-range Android (e.g. Samsung Galaxy A-series), Android 13/14 | Android | Real CPU/GPU, OEM skin (One UI), real keyboard autocomplete (MOB-08), battery/thermal | ~R3,000 once, or borrowed | Manual, 1× per release candidate |
| **T2 – before go-live** | iOS Simulator, current iPhone, latest iOS | iOS | Shared page objects, iOS navigation (tab bar), alerts | Free but needs a Mac | Manual on a Mac, 1× per RC |
| **T3 – optional** | Cloud real-device farm (Sauce Labs / BrowserStack): 1 old Android (API 26–28), 1 small-screen iPhone, 1 tablet | Both | Fragmentation edge cases: old OS, small screen, tablet layout | Paid per minute (free trials limited) | Only if T1/T2 show layout or OS-specific defects |

## Trade-offs, stated plainly
- **Emulator vs real device:** the emulator gives free, repeatable runs on every change, but hides real-world
  CPU throttling, OEM changes and real keyboards. We accept this for regression and pay for one real
  device at T2 to check the numbers.
- **API 31 only in CI:** one API level keeps CI under 30 minutes. Older Android versions (8–10), still common
  on budget phones, are covered only at T3. **Risk accepted:** OS-version-specific defects can escape.
- **iOS has no CI run:** macOS runners cost about 10× Linux minutes. iOS is checked by hand on a Mac before
  go-live. **Risk accepted:** an iOS-only regression between RCs can go unnoticed until then.
- **Coverage vs time:** 20 tests on one emulator take ~10 minutes. Adding a second AVD in a matrix doubles
  minutes for maybe 5% more coverage; we only add one if a defect turns out to be device-specific.

## Coverage per tier

| Risk (see `mobile-risk-coverage.md`) | T1 emulator CI | T2 real Android | T2 iOS sim | T3 farm |
|---|---|---|---|---|
| MR-01/02 Login and lockout | ✔ | ✔ | ✔ | |
| MR-03 Keyboard autocomplete | partial (typed, not real keyboard) | ✔ | ✔ | |
| MR-04/05 Cart and catalogue | ✔ | ✔ | ✔ | |
| MR-06 Checkout | ✔ | ✔ | ✔ | |
| MR-07 Interruptions | ✔ | ✔ | ✔ | |
| MR-08 Deep links | ✔ | ✔ | ✔ | |
| MR-09 Start time / memory (NFR-08) | ✔ (emulated) | ✔ (real) | | |
| Old OS / small screen / tablet | | | | ✔ |

## AI use
Drafted with an AI assistant; market share figure is approximate and should be checked against a current
source (e.g. StatCounter, South Africa) before it goes in the final report.
