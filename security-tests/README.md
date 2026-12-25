# WS6: Security testing

Security assessment of the URG Web Store (OWASP Juice Shop **v20.5.0**), tested only on a local Docker instance.

> **Scope and rules.** Every scan and attack here targets `http://localhost:3000` on your own machine. Never point these at a shared or public system. No published Juice Shop walkthrough was used.

## Deliverable: D8.1 Security test report

| Document | What it is |
|---|---|
| `docs/security-test-report.md` | **The main report.** Executive summary, 9 confirmed findings, the exploit chain, ZAP triage, recommendations. |
| `docs/threat-model-STRIDE.md` | STRIDE threat model with data-flow diagrams and trust boundaries (web store + JuiceBot). |
| `docs/asvs-L1-verification.md` | 5 OWASP ASVS Level 1 controls, each verified pass/fail/N-A with evidence. |

## Results at a glance

- **9 distinct vulnerabilities confirmed** (4 High, 2 Medium, 3 Low). Pass bar (≥3) met.
- **An exploit chain** of three findings from zero access to full admin control + customer-data dump. Distinction bar met.
- **All 5 ASVS L1 controls failed**, each reproducible.
- **ZAP baseline scan in CI** (passive) and an **authenticated active scan locally**.

## Folders

```
security-tests/
├── docs/        the three report documents (D8.1)
├── scripts/     verify-asvs.sh, run-zap-auth.sh — reproduce every finding
├── zap/         ZAP reports: baseline.* (CI) and fullscan.* (local active scan)
└── evidence/    captured command output
```

## Reproduce it (about 15 minutes)

1. Start the target:
   ```bash
   docker run -d --name juice-shop -p 3000:3000 bkimminich/juice-shop:v20.5.0
   ```
2. Reproduce the findings and ASVS checks:
   ```bash
   bash scripts/verify-asvs.sh
   ```
3. Baseline scan (passive). The ZAP container reaches the host via `host.docker.internal`; `--add-host` makes that resolve on Linux too, so the same command works on Windows, macOS and Linux:
   ```bash
   docker run --rm --add-host=host.docker.internal:host-gateway -v "$PWD/zap:/zap/wrk:rw" \
     zaproxy/zap-stable zap-baseline.py -t http://host.docker.internal:3000 -r baseline.html -J baseline.json
   ```
4. Authenticated active scan (local, ~15 min):
   ```bash
   bash scripts/run-zap-auth.sh
   ```

CI runs the baseline scan on every change: `.github/workflows/security-baseline.yml`.

### On Windows

The two `.sh` scripts run in **Git Bash** (installed with Git for Windows) — right-click the `security-tests` folder → *Git Bash Here*, then `bash scripts/verify-asvs.sh`. They use only `curl` (bundled with Git), so no Python is needed. The `docker` commands run in **PowerShell or Git Bash**; use `${PWD}` for the volume mount in PowerShell.

## Secrets

No credentials or tokens are committed. The scan scripts create a throwaway local account at run time and hold its token only in memory; `zap/token.txt` is git-ignored.

## AI use

The threat model, ASVS checks, scan setup and reports were drafted with an AI assistant and then **run by the tester against a local instance**; every finding is backed by real command or scan output saved in this folder. Scanner alerts were triaged by hand. See each document's "AI use" note.
