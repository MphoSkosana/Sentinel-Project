# Running the Android suite on an emulator in CI: what it took (WS4)

The brief says this is hard on purpose and asks us to document it. Workflow: `.github/workflows/mobile-tests.yml`.
"Seen" means the problem actually broke a run on this branch; "Prevented" means a known emulator-in-CI problem
that was designed out before the first run.

| # | Problem | Seen / Prevented | Symptom | Fix |
|---|---|---|---|---|
| 1 | No hardware acceleration | Prevented | The x86_64 emulator will not boot, or is unusably slow, without KVM | `ubuntu-latest` runner (Linux runners expose `/dev/kvm`) + a udev rule giving the runner user access to it. macOS runners would also work but cost ~10x the minutes |
| 2 | Slow, variable emulator boot | Prevented | Timeouts at session start | `reactivecircus/android-emulator-runner` waits for `sys.boot_completed`; AVD + boot snapshot cached; `emulator-boot-timeout: 900` |
| 3 | `npm ci` failed on a clean clone | **Seen** (run #1) | *"package.json and package-lock.json are not in sync … Missing: @img/sharp-darwin-arm64"*, although `npm install` worked | Appium drivers ship their own `npm-shrinkwrap.json`, which pins a nested `sharp` whose platform packages npm does not record in the lock file; `overrides` do not reach inside a shrinkwrap (tried, failed). Fix: keep only `appium` in `package.json` and install the **pinned** driver version with Appium's own installer into a project-local `APPIUM_HOME` (`scripts/install-drivers.mjs`, run by `postinstall`) |
| 4 | UiAutomator2 server install is slow on a busy emulator | Prevented | `Failed to create session … timed out` | Raised `uiautomator2ServerInstallTimeout`, `uiautomator2ServerLaunchTimeout`, `adbExecTimeout`, `androidInstallTimeout` |
| 5 | Animations make taps land mid-transition | Prevented | Flaky clicks | `disable-animations: true` + `window_animation_scale 0` |
| 6 | Each line of the runner's `script` runs in a separate shell | Prevented | A background job (CPU/memory sampler) would die between lines | One script, `scripts/ci-android.sh`, keeps the suite's exit code but always runs the measurements |
| 7 | Failures could not be diagnosed: artifact downloads were blocked on the reviewer's network and the log only said "element not displayed" | **Seen** (run #2) | No way to tell a wrong locator from a crash | The failure hook now prints the on-screen element list and, when the app died, the Android **crash log** (`logcat -b crash`) into the job log, and also saves screenshot, page source and crash log as artifacts |
| 8 | Resource sampler crashed | **Seen** (run #2) | `Command failed: adb shell pidof …` | `pidof` exits 1 while the app is not running (between tests); treated as a gap in the samples |
| 9 | Locators that work on paper failed on the device | **Seen** (run #2) | Quantity read as 0; sort modal "not displayed" while visible | React Native wraps text in an accessible `View`, so the text is in a child `TextView`; the sort modal's container is not exposed, so we wait on the option instead. Found from the element dump in #7 |
| 10 | Emulator snapshot never cached | **Seen** (runs #2–#4) | "Create emulator snapshot" ran every time (+2–3 min) | `actions/cache` only saves when the whole job passes, and the job is red while product defects are open. Split into `actions/cache/restore` + explicit `actions/cache/save` |

## Cost and timing
- Runner: GitHub-hosted `ubuntu-latest`, no paid services.
- Measured (run #4): the whole job, including install, emulator boot, 20 tests and 10 cold starts, took
  **about 9 minutes**; the 20 tests took **5 min 37 s**.

## AI use
Drafted with an AI assistant. The "Seen" rows come from real failed CI runs on branch `ws4-mobile-automation`.
