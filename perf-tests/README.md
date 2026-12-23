# WS5: Performance tests (Apache JMeter)

D7.1: performance scripts for the URG Web Store (OWASP Juice Shop **v20.5.0**). There is one JMeter test plan with the four launch-day journeys, a data pool, token correlation, think time, pacing and a check on every response. It runs as five test types: smoke, load, stress, spike and soak.

> **Scope.** Run these tests **only against your own local Juice Shop** (Docker on your machine). Never run them against a shared or public instance.

## Folder layout

```
perf-tests/
├── jmeter/urg-launch-day.jmx   The test plan: 4 journeys and spike groups (open it in the JMeter GUI)
├── profiles/                   Test types as JMeter property files
│   ├── common.properties       Results format, report percentiles, pacing and think time defaults
│   ├── smoke.properties        10 users, 2.5 min  (script check, also runs in CI)
│   ├── load.properties         200 users, 35 min  (NFR-01, NFR-02)
│   ├── stress.properties       0 → 500 users at 10× pacing = up to 25× peak (breaking point)
│   ├── spike.properties        20 → 400 → 20      (NFR-04)
│   └── soak.properties         120 users, 2 h     (NFR-03)
├── data/
│   ├── search_terms.csv        Search data pool (16 terms that return products)
│   └── users.csv               Customer data pool. Generated, git-ignored, never committed
├── scripts/
│   ├── create-users.mjs        Registers the test customers (with address and card) and writes data/users.csv
│   ├── run.mjs                 One command per test: health check → docker stats → JMeter → HTML report → NFR table
│   └── nfr-check.mjs           Turns results.jtl and resources.csv into the NFR pass/fail tables (nfr-summary.md)
├── docs/
│   ├── workload-model.md       Where every number comes from (12,000 visitors → 200 users)
│   ├── jmeter-step-by-step.md  How to install, build, run and analyse everything yourself
│   ├── performance-test-report.md   D7.2 report (reference results; replace with your own runs)
│   ├── img/                    Charts used in the report
│   └── reference-runs/         Evidence from the reference runs (NFR tables, docker stats, crash logs)
└── results/                    One folder per run (git-ignored): results.jtl, html-report/, resources.csv, nfr-summary.md
```

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| Java (JDK or JRE) | 17 or newer | `java -version` |
| Apache JMeter | 5.6.3 | `jmeter --version` (or set `JMETER_HOME`) |
| Node.js | 18 or newer (20 used) | `node -v` |
| Docker Desktop | any recent | `docker version` |

No JMeter plugins are needed: the plan uses core elements only.

## Quick start (Windows PowerShell)

```powershell
# 1. Start Juice Shop with fixed resources (2 CPUs, 2 GB), so every run is comparable
docker run -d --name juice-shop --cpus 2 --memory 2g -p 3000:3000 bkimminich/juice-shop:v20.5.0

# 2. Tell the scripts where JMeter is (this terminal only)
$env:JMETER_HOME = "C:\tools\apache-jmeter-5.6.3"

# 3. Create the customer data pool (again after every Juice Shop restart: its database resets)
cd perf-tests
node scripts/create-users.mjs --count 1200

# 4. Run a test
node scripts/run.mjs smoke      # 2.5 min: check the script first
node scripts/run.mjs load       # 35 min
node scripts/run.mjs stress     # 30 min
node scripts/run.mjs spike      # 15 min
node scripts/run.mjs soak       # 2 h 5 min
```

Each run makes `results/<date>_<test>/`, which holds:
- `html-report/index.html`: the JMeter dashboard.
- `nfr-summary.md`: the pass/fail tables to copy into the report.
- `resources.csv`: CPU and memory from `docker stats` every 5 s.
- `results.jtl`: the raw results.
- `run-info.json`: the settings used.

**Useful options**
- `-Jname=value` overrides any property, for example `node scripts/run.mjs load -Jduration=600` for a 10-minute trial run.
- `--label text` names the results folder, for example `--label cpus1` for the bottleneck experiment.
- `--container name` sets the Docker container to sample (default `juice-shop`).

## Rules for trustworthy results

1. **Restart Juice Shop before each run.** Run `docker rm -f juice-shop`, then the `docker run` above, then `create-users.mjs`. Every run then starts from the same clean database.
2. **Never run load from the GUI.** Use the GUI only to build and debug with a few users. `run.mjs` runs JMeter in non-GUI mode (`-n`).
3. **Keep "View Results Tree" disabled** during load runs. It is in the plan but disabled.
4. **Watch the load generator.** If `java.exe` uses close to 100% CPU in Task Manager, JMeter is the bottleneck and the run is not valid.
5. **Close other heavy apps**, and keep the laptop plugged in with a fixed power mode.

## AI use

The test plan, scripts, profiles and documents in this folder were drafted with Claude (an AI assistant). They were checked by:
- Reading the Juice Shop v20.5.0 API (route definitions and real responses) to confirm every request body and JSON path.
- Running the smoke profile against a local Juice Shop v20.5.0: all 31 steps ran and all checks passed.
- Running the load and stress profiles against a local Docker container, which gave the reference results in the report.

During those runs four problems were found and fixed:
- Repeated API calls were silently not sent because of JMeter's cache manager.
- Empty spike groups kept the test running for 5 minutes after it should have ended.
- No `Accept-Encoding` header was sent, so 4× more data was downloaded than a browser would download.
- All users started a new session at the very end of the test and were cut off mid-request. This caused "Socket closed" errors and 3.5 s outliers in the last minute.

The workload model calculations were checked by hand.
