# Importing CI results into Jira (Xray Cloud)

Every test workstream that produces test-case results pushes them to Jira (Xray Cloud) automatically on each CI run, so the traceability in Jira stays in step with the repo.

| Workstream | CI workflow | Results imported | Xray Test Execution label |
|---|---|---|---|
| WS2 UI (Playwright + BDD) | `ui-tests.yml` | `ui-automation/reports/junit.xml` | `ui, playwright, ci, ws2` |
| WS3 API (Newman + code-based) | `api-tests.yml` | `api-tests/reports/newman-junit.xml`, `api-junit.xml` | `api, ci, ws3` |
| WS4 Mobile (WebdriverIO) | `mobile-tests.yml` | `mobile-automation/reports/junit/*.xml` | `mobile, android, ci, ws4` |
| WS6 Security (ASVS + findings) | `security-baseline.yml` | `security-tests/reports/asvs-junit.xml` | `security, asvs, ci, ws6` |

WS5 (performance) and WS6 (security) are not naturally JUnit, so a small generator turns their pass/fail results into JUnit for Xray (see "Performance and security" below). The security JUnit is produced and imported in CI; performance verdicts come from local load/stress/etc. runs, so you generate and import those yourself.

Each workflow calls one shared composite action, `.github/actions/xray-import`, which:
1. merges that workstream's JUnit file(s) into a single document (preserving the `test_key` property, so results link to existing Test issues),
2. authenticates to Xray Cloud, and
3. creates **one labelled Test Execution** for that run (summary includes the CI run number).

It is a **no-op when credentials are not set**, so the suites still run on a clean clone or a fork.

## One-time setup

### 1. Create an Xray API key (in Jira)
In Jira: **Apps → Xray → (settings) → API Keys** → create a key for your user. You get a **Client ID** and **Client Secret**. Copy both now — the secret is shown once.

### 2. Add them to GitHub
In the repo: **Settings → Secrets and variables → Actions**.

- **Secrets** tab → *New repository secret*, add two:
  - `XRAY_CLIENT_ID`
  - `XRAY_CLIENT_SECRET`
- **Variables** tab → *New repository variable*, add one:
  - `XRAY_PROJECT_KEY` = your Jira project key (e.g. `SEN`)

> These are secrets, never committed to the repo — in line with the project's "keep secrets out of Git" rule.

### 3. (Optional) nicer summary links
The CI step prints a link to each Test Execution. For the link host to be right, add a repository **variable** `XRAY_JIRA_HOST` = `your-domain.atlassian.net`. The import works without it.

That's all. The next push or nightly run of each workflow imports its results, and you'll see a Test Execution per workstream per run in Jira.

## Linking results to specific Test issues

The suites tag tests with their Xray key so results land on the right Test issue rather than creating new ones:
- **Playwright (UI + API):** `playwright.config.ts` sets `embedAnnotationsAsProperties: true`; a test annotated `{ type: 'test_key', description: 'SEN-123' }` writes a `test_key` property that Xray matches.
- Untagged tests are created as new Test issues by Xray on first import.

## Performance and security as JUnit

These two workstreams report measurements and findings, not pass/fail test cases, so each has a flag that emits JUnit where every NFR / ASVS control / finding is one test case (a failed case = the NFR was missed, or the vulnerability is confirmed).

**Security (WS6)** — run the ASVS + findings checks and write JUnit:
```bash
bash security-tests/scripts/verify-asvs.sh --junit security-tests/reports/asvs-junit.xml
```
CI does this automatically in `security-baseline.yml` and imports it.

**Performance (WS5)** — add `--junit` when you check a run's NFRs:
```bash
node perf-tests/scripts/nfr-check.mjs <results folder> load --junit perf-tests/reports/nfr-junit.xml
```
Then import it (CI only runs the smoke script, which has no NFR verdicts, so performance is imported by hand):
```bash
bash scripts/import-to-xray.sh "Performance NFRs (load)" "performance,ws5" perf-tests/reports/nfr-junit.xml
```

## Import results by hand (no CI)

To push results you already have (e.g. a local run) without waiting for CI:

```bash
export XRAY_CLIENT_ID=...        # from Jira > Xray > API Keys
export XRAY_CLIENT_SECRET=...
export XRAY_PROJECT_KEY=SEN
bash scripts/import-to-xray.sh "API tests (manual)" "api,manual" api-tests/reports/*.xml
```

On Windows, run it in **Git Bash**. It needs Python 3 for the merge step (standard library only).

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| CI step says "skipping Xray import" | `XRAY_CLIENT_ID` or `XRAY_PROJECT_KEY` not set. Add them (step 2). |
| "Xray authentication failed" | Wrong Client ID/Secret, or the key was revoked. Recreate it in Jira. |
| "No JUnit results matched" | The suite produced no `reports/*.xml` (it may have failed before writing results). Check the test step's logs. |
| Import returns no key | The project key is wrong, or your Xray user can't create issues in that project. |

## AI use

The shared action, the import script and this guide were drafted with an AI assistant and checked by the tester: the workflows pass `actionlint`, and the merge + request-building logic was run locally against sample JUnit files. The Xray Cloud REST v2 endpoints (`/authenticate`, `/import/execution/junit/multipart`) could not be exercised from the build sandbox (its network blocks that host); verify the first real CI run lands a Test Execution in Jira.
