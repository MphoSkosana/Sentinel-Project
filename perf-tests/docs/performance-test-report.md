# D7.2 Performance test report: URG Web Store launch day

| | |
|---|---|
| System under test | URG Web Store = OWASP Juice Shop **v20.5.0** (Docker image `bkimminich/juice-shop:v20.5.0`) |
| Tool | Apache JMeter 5.6.3 (non-GUI), plan `jmeter/urg-launch-day.jmx`; resource use from `docker stats` |
| Requirements | NFR-01, NFR-02, NFR-03, NFR-04 |
| Test dates | 23 Dec 2026 (reference runs, see §2); _add your own run dates_ |
| Author | _your name_ (WS5) |

> **Status of this report.** The figures below come from the **reference runs**, made when the scripts were built (environment in §2).
> - **To hand in:** run the same profiles on your own machine (`README.md`, Part 4 of `jmeter-step-by-step.md`) and replace the numbers in every table with yours. Then keep or adjust the conclusions.
> - **Expect different absolute numbers** on your machine. The method, the verdict rules and, most likely, the shape of the results will stay the same.

## 1. Summary

| NFR | Requirement | Result | Evidence |
|---|---|---|---|
| NFR-01 | Search and listing p95 < 800 ms at 200 users | **PASS**: p95 **26 ms** | §4 Load test |
| NFR-02 | Login, basket, checkout p95 < 1.5 s at 200 users, errors < 1% | **PASS**: p95 **42 ms**, **0.00%** errors | §4 Load test |
| NFR-03 | 2 h soak at 60% of peak, no memory growth, no error spike | **NOT YET PROVEN**: a 30-min check was flat (+9 MB/h, 0 errors); the 2 h run is still needed | §7 Soak test |
| NFR-04 | Spike 20 → 400 users in 60 s, back to NFR-01 within 5 min | **PASS**: p95 never above **121 ms**, 0 errors | §6 Spike test |

**Main findings**

1. **The launch-day load is easy for the shop.** At the modelled peak (200 concurrent users, 2,160 sessions per hour), every response met its target by a factor of 20 or more. The container used about 13% CPU.
2. **Capacity is about 11× the launch-day peak**, and then the system **falls over rather than slowing down**.
   - Up to 225 users in the stress profile (11× the peak arrival rate), NFR-01/02 hold.
   - Between 226 and 250 users, p95 goes over the targets.
   - Past 250 users, requests queue up, response times reach the 30 s timeout, and throughput *drops* from about 50 to about 28 requests/s.
3. **Under overload, Juice Shop crashes and stays down.** Queued work fills the Node.js heap. The process died with `FATAL ERROR: ... JavaScript heap out of memory` in the 1-CPU run, and the 2-CPU run ended the same way. Without a restart policy the shop stays down until someone restarts it. **This is the highest operational risk found.** It is High severity: a total outage with data loss, because the in-memory SQLite database resets on restart.
4. **The bottleneck is confirmed by experiment.** It is the single Node.js main thread, not the number of CPU cores (§8).
   - Going from 1 to 2 CPUs raised capacity by 50%: from 150 to 225 users, and from 31 to 51 requests/s.
   - Going from 2 to **3 CPUs added nothing**: the knee stayed at 225 users, at 47 requests/s.
   - With 3 cores available, the main JavaScript thread levelled off at about 77% of one core, while total container CPU stayed around 150%.

## 2. Test environment

| Item | Reference runs | Your runs (fill in) |
|---|---|---|
| Host | Linux VM, 4 vCPU, 16 GB RAM | _e.g. Windows 11 laptop, CPU model, cores, RAM_ |
| Container runtime | Docker Engine 29.9.3 | _Docker Desktop version_ |
| Juice Shop container | `--cpus 2 --memory 2g` (stress also 1 and 3 CPUs) | |
| Node.js in the image | v24.22.3, V8 heap limit 1,120 MB | (same image) |
| Load generator | JMeter 5.6.3 on OpenJDK 21, **on the same host** | |
| Network | localhost (no network latency) | |
| Data | 1,200 customers, each with a saved address and card (`create-users.mjs`); 16 search terms | |

**Limits of this environment**
- JMeter and Juice Shop share the host.
- Localhost has no network latency or bandwidth limit, so real users would see slower times.
- A laptop or VM is not production hardware. The results show **relative** capacity and behaviour, not production response times.

## 3. Workload model

See `docs/workload-model.md` for the full working.
- 12,000 visitors × 18% in the peak hour = **2,160 sessions per hour**.
- 2,160 × 5.5 min ÷ 60 = **198, so 200 concurrent users**. This matches the "200 users" in NFR-01 and NFR-02.

**Journey mix**

| Journey | Users |
|---|---:|
| Browse | 120 |
| Search | 40 |
| Add to basket | 24 |
| Checkout | 16 |

**Pacing.** Each user starts one session every 330 s, with 8–20 s of think time between pages.

**Script features (brief §WS5)**

| Feature | How it is done |
|---|---|
| Data pool | `users.csv`, 1,200 customers; `search_terms.csv` |
| Token correlation | JSON Extractor on login: `token` and `bid` (basket id) are sent on every later call. Product, basket item, address and card ids are taken from earlier responses |
| Think time | Flow Control Action, random 8–20 s |
| Pacing | JSR223 pre-processor, 330 s per session |
| Checks on every response | Response Assertion (status) and JSON or text assertion on every one of the 31 steps |

## 4. Load test: NFR-01, NFR-02

Profile `load`: 0 → 200 users in 5 min, hold to 35 min. Evidence folder `2026-12-23-15-40_load_cpus2`.

| NFR | Target | Measured (while ≥ 190 users active) | Result |
|---|---|---|---|
| NFR-01 search and listing | p95 < 800 ms at 200 users | **p95 26 ms** (3,743 requests) | **PASS** |
| NFR-02 login, basket, checkout | p95 < 1,500 ms at 200 users | **p95 42 ms** (1,052 requests) | **PASS** |
| NFR-02 error rate | < 1% | **0.00%** (0 of 9,023 requests in the whole run) | **PASS** |

**Selected requests (whole run)**

| Request | p95 |
|---|---:|
| Product listing (B03) | 27 ms |
| Search by term (S04) | 16 ms |
| Login (C04) | 20 ms |
| Add to basket (C06) | 19 ms |
| View basket (C07) | 33 ms |
| **Place order (C11)** | **67 ms**, the slowest API call |
| Home page and static files (B01) | 56 ms |

**Throughput check against the model**

| Journey | Sessions per hour (planned) | Sessions per hour (achieved) |
|---|---:|---:|
| Browse | 1,309 | about 1,380 |
| Search | 436 | about 460 |
| Basket | 262 | about 280 |
| Checkout | 175 | about 180 |

**Resources.** Container CPU averaged 13% (peak 55% of the 200% allowed). Memory stayed flat at 216–239 MB.

## 5. Stress test: breaking point

Profile `stress`: the same journeys and mix, but each user comes back 10× faster (pacing 33 s, think time 1–3 s). Users ramp 0 → 500 over 25 min, so **20 users here = 1× the launch-day peak rate**. Evidence folder `2026-12-23-16-17_stress_cpus2`.

| Active users | × peak | Requests/s | NFR-01 p95 | NFR-02 p95 | Errors | Within NFR? |
|---:|---:|---:|---:|---:|---:|---|
| 76–100 | 5.0 | 20.1 | 61 ms | 99 ms | 0.00% | yes |
| 151–175 | 8.8 | 36.1 | 135 ms | 239 ms | 0.00% | yes |
| 201–225 | 11.3 | 47.0 | 236 ms | 396 ms | 0.00% | yes |
| 226–250 | 12.5 | 50.6 | 863 ms | 1,624 ms | 0.00% | **no** |
| 251–275 | 13.8 | 42.6 | 10,888 ms | 14,745 ms | 0.18% | no |
| 301–325 | 16.3 | 27.9 | 23,515 ms | 30,030 ms | 1.07% | no |
| 401–425 | 21.3 | 27.4 | 30,029 ms | 30,031 ms | 11.70% | no |
| hold at 500 | 25.0 | – | timeouts | timeouts | 91.10% | no: **container crashed** |

**Reading the curve** (`img/stress-throughput.png`, `img/stress-p95.png`)
- Throughput grows in a straight line with users up to about 50 requests/s, while response times stay low.
- Past the knee, adding users adds only queueing. Response times jump from hundreds of milliseconds to 10–30 s, and throughput *falls*, because the server spends its time on requests that clients have already given up on, and on garbage collection.
- Container memory rose from about 250 MB to 1.4 GB (`img/stress-memory.png`). At about 25 minutes the container exited, and every later request got "connection refused".

![Throughput by CPU limit](img/stress-throughput.png)
![NFR-01 p95 by CPU limit](img/stress-p95.png)
![Container memory during stress](img/stress-memory.png)

### 5.1 Finding: Juice Shop crashes under sustained overload

| | |
|---|---|
| Observed | **1-CPU run:** memory climbed to the Node.js heap limit and the process exited with code 139, logging `FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`. Docker did *not* kill it (`OOMKilled: false`), so this is Node's own heap limit (1,120 MB), not the 2 GB container limit. Evidence: `container.log` and `container-state.json` in `..._stress_cpus1`.<br>**2-CPU run:** ended the same way. Memory reached 1.39 GB, `docker stats` then showed 0 B, and requests got "connection refused". Its log was not saved before the container was removed. |
| Impact | A load burst of about 12× the launch-day peak or more, held for a few minutes, takes the shop **down** instead of only making it slow. There is no automatic recovery. The SQLite data (orders, baskets, new accounts) is lost on restart. |
| Severity | **High** (operational risk for go-live) |
| Recommendation | (1) Restart policy and health check (`--restart unless-stopped`, or an orchestrator liveness probe). (2) **Load shedding**: limit concurrent requests and queue time at a reverse proxy (for example nginx `limit_conn` or `limit_req`) so overload returns fast 503 responses instead of filling the heap. (3) Run more than one instance behind a load balancer, with a shared database. |

## 6. Spike test: NFR-04

Profile `spike`: 20 users for 5 min, then +380 users ramped in over 60 s (400 in total), held for 4 min, then back to 20 and watched for 5 more min. Evidence folder `2026-12-23-18-18_spike_cpus2`.

| Minute | Phase | Active users | NFR-01 p95 | Errors |
|---:|---|---:|---:|---:|
| 1–2 | baseline | 20 | 46–72 ms | 0.00% |
| 6 | spike ramp | 396 | **121 ms** (highest of the run) | 0.00% |
| 7–8 | spike hold | 400 | 9–50 ms | 0.00% |
| 11–14 | recovery | 20 | 6–110 ms | 0.00% |

(Minutes not listed had no NFR-01 requests: users were in think time or pacing.)

| NFR | Target | Measured | Result |
|---|---|---|---|
| NFR-04 | Spike 20 → 400 users in 60 s, back to NFR-01 levels within 5 min | p95 never left NFR-01 (highest minute 121 ms); NFR-02 p95 during the spike 109 ms; 0 errors in 3,136 requests | **PASS** (no recovery needed) |

**What the spike really tested**
- With the model's pacing, each new user runs one session as soon as they arrive. In minute 6, **386 sessions started within a single minute**. That is about **10.7× the launch-day peak arrival rate** (2,160 per hour = 36 per minute).
- Container CPU briefly reached about 100% (of 200%). Memory stayed flat at about 240 MB. Both were back to idle within 2 minutes.
- **The burst was short.** The spike users then waited for their next session, which falls after the spike window. §5 shows that the same arrival rate *sustained* for several minutes sits right at the knee (about 11× peak). A spike that lasts longer, or users who refresh and retry, would push the system into the overload and crash behaviour in §5.1. NFR-04 as written passes, but the margin above it is limited.

## 7. Soak test: NFR-03

Profile `soak`: 120 users (60% of peak) after a 5-min ramp. **The reference environment ran only a 30-minute script check** (`-Jduration=1800`, folder `2026-12-23-18-35_soak_30min-script-check`). It shows that the profile, the memory sampling and the verdict rules work. **It does not meet NFR-03, which needs 2 hours.** Run `node scripts/run.mjs soak` (2 h 5 min) and replace this section with that result.

| Window | Requests | p95 (all requests) | Errors | Container memory (avg) |
|---|---:|---:|---:|---:|
| 0–10 min | 1,557 | 43 ms | 0.00% | 234 MB |
| 10–20 min | 1,551 | 41 ms | 0.00% | 237 MB |
| 20–30 min | 1,546 | 41 ms | 0.00% | 239 MB |

| NFR-03 check | Target | 30-min check | Result |
|---|---|---|---|
| Memory | no growth trend | +9.4 MB per hour after warm-up (about 4% of 237 MB): flat | pass in the check |
| Errors | no error spike | worst 10-min window 0.00% | pass in the check |
| Duration | 2 h at 120 users | 30 min | **not met: run the full soak** |

**What to look for in the 2-hour run**
- Memory should stay level after the first 10 minutes. A steady climb would point to a leak, and a climb toward the 1,120 MB heap limit would end in the crash seen in §5.1.
- The per-window p95 should not drift upwards.

## 8. Bottleneck confirmed by experiment (distinction)

**Hypothesis.** Juice Shop is a single Node.js process. Its JavaScript, meaning routing, Sequelize query building, JSON serialisation and token checks, runs on **one main thread**. Only compression, SQLite I/O and garbage collection can use other cores. So throughput should be capped by that one thread, and adding CPU cores beyond about 1.5 should not raise capacity.

**Experiment.** The same stress test three times, on a fresh container each time. **Only the CPU limit changes** (`--cpus 1`, `2`, `3`). Per-thread CPU time of the Node process was sampled every 30 s in the 3-CPU run (`node-threads-all.txt`).

| CPU limit | Last load level within NFR-01/02 | Peak successful throughput | Container CPU at saturation | Outcome |
|---:|---|---:|---|---|
| 1 | 150 users (7.5× peak) | 30.6 req/s | ~100% (the whole allowance) | crashed (heap out of memory) |
| 2 | 225 users (11.3× peak) | 50.6 req/s | ~115–150% (of 200%) | crashed |
| 3 | 225 users (11.3× peak) | 46.9 req/s | ~150–170% (of 300%) | survived, with memory 1.17 GB at the end |

![CPU per Node.js thread type](img/stress-threads-cpus3.png)

**Result**

1. **1 → 2 CPUs helped (+65% throughput).** With one CPU, the main thread had to share its core with compression, SQLite and garbage collection.
2. **2 → 3 CPUs did not help.** The knee stayed at 225 users, and peak throughput was the same within run-to-run variation (46.9 against 50.6 req/s). The container never used more than about half of the 3 CPUs.
3. **The per-thread data shows why.** From minute 14, when the knee was reached, the main JavaScript thread **levels off at 75–78% of one core** while users keep rising to 500. The background pool levels off at about 40%. Only garbage collection keeps growing, because the backlog fills the heap.
   - The main thread is the serial step, and every request must pass through it.
   - It does not reach 100% because it also stalls for garbage-collection pauses and for results from the pool. Even so, it is the stage that stops scaling.
4. **Conclusion: hypothesis confirmed.** The capacity limit is the single-threaded Node.js event loop, not CPU capacity, so more cores in one container will not raise it. Because the backlog grows without limit, this bottleneck leads to the heap exhaustion in §5.1.

**What would raise capacity** (for the recommendation, not tested here)
- Run several processes or instances behind a load balancer, with a shared database instead of in-process SQLite.
- Cache the product listing, which is the most frequent call in the mix.
- Shed load above the measured limit of about 45 requests/s per instance.

## 9. Risks, limits and assumptions

- **Same-host load generator.** JMeter and Juice Shop compete for the same CPUs. This was mitigated by limiting the container's CPUs (JMeter had at least 1 free core), but it could still lower the measured limits slightly.
- **No network latency** (localhost). Real users add tens to hundreds of milliseconds per request.
- **No images** are loaded, only the HTML, JavaScript and CSS. Compression is negotiated like a browser (`Accept-Encoding: gzip, deflate`).
- **Fresh database for each run.** Juice Shop resets its database on start. A shop that has run for weeks, with more orders and reviews, may be slower on listing and basket queries.
- **Plan versions in the reference runs.** The plan was improved while the reference runs were made, and two changes touch the results above.
  - **Login guard.** Before the 3-CPU stress run, a guard was added so the logged-in steps run only after a successful login. This changes behaviour only when logins fail, which is past the knee, so the three stress runs are comparable below the knee.
  - **Early leaving at the end.** In the load and stress runs, a user whose next session would not fit before the end of the test left early instead of idling. In the last ≤5.5 min of the load test (≤33 s in stress), active users therefore tailed off.
    - The load verdict counts only requests made while ≥190 users were active, and the stress table uses only the ramp, so neither is affected.
    - This was fixed before the spike and soak runs, where it mattered: the first spike run's users left after one session, and that run was discarded.
  - **Your own runs** use the final plan and have neither issue.
- **Juice Shop is deliberately vulnerable.** These results describe this build, not a hardened production shop.

## 10. Recommendations

| # | Recommendation | Addresses |
|---|---|---|
| 1 | Restart policy and health checks for the web store container | §5.1 crash, no recovery |
| 2 | Limit concurrency and queue time at a reverse proxy (fast 503 instead of heap growth) | §5.1, §8 |
| 3 | Horizontal scaling with a shared database. Do not just add cores (§8 shows they do not help) | §8 |
| 4 | Alert on container memory > 70% and on p95 > 800 ms | early warning |
| 5 | Run the full 2-hour soak and the spike test on the go-live hardware before launch | NFR-03, NFR-04 |
| 6 | Keep the JMeter smoke run in CI (`.github/workflows/perf-tests.yml`) so script breakage is caught on every change | test asset upkeep |

## 11. Evidence

The reference runs are in `docs/reference-runs/`, with one folder per run:
- `nfr-summary.md`: all tables.
- `run-info.json`: the settings used.
- `resources.csv`: docker stats.
- `container.log` and `container-state.json`, where captured.
- `node-threads*.txt`.

The HTML dashboards and raw `results.jtl` files are large and are kept out of Git. Re-create a dashboard from a `.jtl` with `jmeter -g results.jtl -o html-report`.

## 12. AI use

- **What was generated.** The JMeter plan, the scripts (`create-users.mjs`, `run.mjs`, `nfr-check.mjs`), the profiles, the workload-model calculations, the charts and a first draft of this report were produced with Claude (an AI assistant).
- **How it was checked.**
  - Every request body and JSON path was confirmed against the Juice Shop v20.5.0 source and real responses.
  - The smoke run passes 31 of 31 steps with 0 failed checks, locally and in CI.
  - Each number in this report was read from the run outputs listed in §11.
  - The Little's-law calculation was checked by hand.
- **Problems found during checking and fixed.**
  - JMeter's cache manager silently skipped repeated API calls.
  - Empty spike groups lengthened every run.
  - No compression header was sent.
  - Users were cut off at the very end of each test.
  - Logged-in steps ran after a failed login.
- _Add your own note on what you re-ran, changed and checked._
