# Running the Android suite on an emulator in CI: what it took (WS4)

The brief says this is hard on purpose and asks us to document it. These are the problems hit, in the order
they were hit, and what fixed each one. Workflow: `.github/workflows/mobile-tests.yml`.

| # | Problem | Symptom | Fix |
|---|---|---|---|
| 1 | No hardware acceleration by default | The x86_64 emulator refuses to start or is unusably slow | Use `ubuntu-latest` (Linux runners expose `/dev/kvm`) and add a udev rule giving the runner user access to KVM. macOS runners would also work but cost ~10x the minutes |
| 2 | Emulator boot is slow (2–5 min) and boots differ | Flaky timeouts at session start | `reactivecircus/android-emulator-runner` waits for `sys.boot_completed`; the AVD and a boot **snapshot are cached** (`actions/cache`), so later runs restore instead of cold-booting. `emulator-boot-timeout: 900` |
| 3 | `npm ci` failed: *"package.json and package-lock.json are not in sync … Missing: @img/sharp-…"* | Install step red on a clean clone, although `npm install` worked locally | Appium drivers are published with their own `npm-shrinkwrap.json`, which pins a nested `sharp` whose platform packages npm does not record in the lock file. `overrides` do not apply inside a shrinkwrap. Fix: keep only `appium` in `package.json` and install the **pinned driver version** with Appium's own installer into a project-local `APPIUM_HOME` (`scripts/install-drivers.mjs`, run by `postinstall`) |
| 4 | UiAutomator2 server install times out on a busy emulator | `Failed to create session … timed out` | Raised `uiautomator2ServerInstallTimeout`, `uiautomator2ServerLaunchTimeout`, `adbExecTimeout`, `androidInstallTimeout` in `wdio.android.conf.ts` |
| 5 | Animations make waits flaky | Taps land mid-transition | `disable-animations: true` in the runner plus `window_animation_scale 0` in `scripts/ci-android.sh` |
| 6 | Each line of the runner's `script` runs in its own shell | Background jobs (the CPU/memory sampler) were killed between lines | Moved everything into one script, `scripts/ci-android.sh`, which keeps the suite's exit code but always runs the measurements |
| 7 | Failure evidence was not readable without downloading artifacts | Only "element not displayed" in the log | `afterTest` saves a screenshot and page source **and** prints a one-line list of what was on screen |
| 8 | `pidof` exits with code 1 while the app is not running | Resource sampler crashed between tests | Treat "no pid" as a gap in the samples, not an error |

## Cost and timing
- Runner: GitHub-hosted `ubuntu-latest` (free minutes on public repos / included minutes on private).
- Typical run: ~15–20 min with a warm AVD cache (first run longer: system image download + snapshot).

## AI use
Drafted with an AI assistant; every row comes from an actual failed CI run on this branch.
