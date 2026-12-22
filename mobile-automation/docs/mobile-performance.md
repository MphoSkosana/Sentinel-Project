# D6.4 Mobile performance measurements (WS4)

**App:** My Demo App RN v1.3.0 (`com.saucelabs.mydemoapp.rn`) · **Date:** 22 December 2026

## 1. What we are measuring against: NFR-08
The brief asks us to compare results with **NFR-08**, but the NFR table in the brief lists NFR-01 to NFR-05 and
NFR-10 only, so **NFR-08's wording and number are missing**. *Action for the tester: ask the iLAB lead / cohort for
NFR-08 and log the gap as a requirements issue.* Until then we compare against a published benchmark, clearly
labelled as such:

- **Android vitals (Google Play):** a cold start of **5 s or longer** is treated as *excessive*.
- Once NFR-08 is known, set `NFR08_COLD_START_MS` in the workflow (or pass `--threshold`) and the
  script prints PASS/FAIL against p90 automatically.

## 2. Device under test

| Item | Value |
|---|---|
| Device | Android emulator, **Pixel 3a** profile (a mid-range phone), `sdk_gphone64_x86_64` |
| OS | Android 12 (API 31), Google APIs image |
| CPU / RAM | 2 virtual cores, 1,968 MB RAM (AVD set to 2 GB) |
| Host | GitHub Actions `ubuntu-latest`, KVM acceleration |
| Why this profile | Mid-range Android dominates the South African market (see `device-matrix.md`) |

## 3. Cold start: `adb shell am start -W`, 10 runs per session
Method (`scripts/cold-start.mjs`): `am force-stop` → 2 s settle → `am start -W -n …/.MainActivity` → record
`TotalTime` (time to first frame, as reported by the activity manager). Every run reported `LaunchState: COLD`.

| Session (CI run) | n | Min | Median | Mean | p90 | Max | Std dev |
|---|---|---|---|---|---|---|---|
| CI run #3 · 22 Dec, 09:18 UTC | 10 | 997 ms | 1,077 ms | 1,080 ms | 1,161 ms | 1,173 ms | 54 ms |
| CI run #4 · 22 Dec, 09:28 UTC | 10 | 1,140 ms | 1,207 ms | 1,237 ms | 1,335 ms | 1,363 ms | 72 ms |
| CI run #5 · 22 Dec, 09:39 UTC | 10 | 931 ms | 991 ms | 994 ms | 1,042 ms | 1,064 ms | 39 ms |
| **All 30 starts** | 30 | **931 ms** | **1,080 ms** | **1,104 ms** | **1,244 ms** | **1,363 ms** | 116 ms |

Raw values (ms), run #3: 1070, 1173, 997, 1007, 1161, 1088, 1101, 1083, 1042, 1077
Raw values (ms), run #4: 1239, 1335, 1308, 1207, 1205, 1244, 1140, 1363, 1175, 1158
Raw values (ms), run #5: 975, 1002, 931, 991, 976, 1042, 1064, 997, 1018, 945

**Verdict vs benchmark:** p90 of all 30 starts is 1,244 ms (about 1.2 s), well under the 5 s "excessive" line. **Against NFR-08: open until its
number is known.**

**Read with care:**
- The three sessions differ by up to 22% (median 991 vs 1,207 ms) on identical settings and the same build. That
  is host noise on a shared CI machine. So, on CI emulators, a change of less than about 25% between builds is
  not evidence of a real change. Compare medians over several sessions, not single runs.
- An emulator on a server CPU is not a real phone. Before go-live, repeat on one real mid-range phone (tier T2).
- `TotalTime` ends at the first frame. React Native draws the catalogue a moment later, so a user sees the
  products slightly after this.

## 4. CPU and memory during the automated suite
Method (`scripts/resource-sample.mjs`): once a second, CPU from `/proc/<pid>/stat` and memory from
`dumpsys meminfo` (total PSS), while all 20 tests run (each test restarts the app).

| Session | PSS memory: start → max → end (median) | CPU, % of one core: median / p90 / max |
|---|---|---|
| CI run #3 | 39.7 → **145.9** → 138.8 MB (132.5) | 36.3 / 78.7 / 124.4 % |
| CI run #4 | 72.1 → **145.3** → 138.6 MB (131.2) | 40.5 / 75.7 / 133.6 % |
| CI run #5 | 17.8 → **148.2** → 137.4 MB (129.4) | 30.1 / 71.6 / 96.5 % |

Observations: memory settles at about 130–148 MB with no upward trend within a session (each test clears the
app, so this is not a soak test). CPU peaks above 100% of one core during start-up and screen changes, which
is normal for a React Native app (JS thread + UI thread).

## 5. Android Studio profiler (to be done by hand)
The brief asks for CPU and memory profiling in Android Studio. On your laptop:
1. Start the Pixel 3a API 31 emulator, install `apps/android.apk`, open the app.
2. Android Studio → *View > Tool Windows > Profiler* → **+** → select `com.saucelabs.mydemoapp.rn`.
3. **CPU:** *Record* (System Trace or Java/Kotlin Method Sample), do the purchase journey (MOB-16 steps), stop.
   Record the busiest thread and the longest frame.
4. **Memory:** watch the timeline during the same journey; click *Force GC* at the end; take a heap dump.
   Record peak and after-GC memory and whether it returns to the start level (a leak shows as a rising floor).
5. Paste screenshots of both timelines here and compare the numbers with section 4.

| Measure (Android Studio) | Value | Screenshot |
|---|---|---|
| Peak memory during journey | _to fill_ | |
| Memory after Force GC | _to fill_ | |
| Busiest thread / peak CPU | _to fill_ | |
| Janky frames seen? | _to fill_ | |

## AI use
The scripts and this report were drafted with an AI assistant. All numbers in sections 3 and 4 come from
CI runs on branch `ws4-mobile-automation` (job logs, artifact `mobile-results-*`); section 5 is for the
tester to complete.
