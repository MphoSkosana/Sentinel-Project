# JMeter step by step: building and running the WS5 tests yourself

This guide takes you from an empty machine to a finished D7.2 report. You can use it in two ways:
- **Path A**, the quickest: use the ready plan `jmeter/urg-launch-day.jmx` and read each element in the GUI so you can explain it on Demo Day.
- **Path B**, to learn it properly: build the same plan yourself in the GUI by following Part 3, then compare it with the ready one.

Element names below are as they appear in the JMeter 5.6.3 menus (right-click → **Add** → ...).

---

## Part 1: Install (about 15 min)

1. **Java 17 or newer.** Install the Eclipse Temurin 17 JDK (MSI) and tick "Set JAVA_HOME". Open a new PowerShell and run `java -version`.
2. **JMeter 5.6.3.**
   1. Download `apache-jmeter-5.6.3.zip` from https://jmeter.apache.org/download_jmeter.cgi (the *Binaries* section).
   2. Unzip it to a path **without spaces**, for example `C:\tools\apache-jmeter-5.6.3`.
   3. On the same page, check the SHA512 checksum: `Get-FileHash .\apache-jmeter-5.6.3.zip -Algorithm SHA512`.
3. **Start the GUI** with `C:\tools\apache-jmeter-5.6.3\bin\jmeter.bat`. The console window must stay open.
4. **Plugins Manager** (optional). You do **not** need it for this plan. Install it only if you want extra graphs:
   1. Download `jmeter-plugins-manager-x.y.jar` from https://jmeter-plugins.org/install/Install/.
   2. Put it in `lib\ext` and restart JMeter.
5. **Make results readable.** In `bin\user.properties` you do not need to change anything, because `profiles/common.properties` sets the CSV results format and the 90/95/99 percentiles for every run.
6. **Docker Desktop and Juice Shop.**
   ```powershell
   docker run -d --name juice-shop --cpus 2 --memory 2g -p 3000:3000 bkimminich/juice-shop:v20.5.0
   ```
   Open http://localhost:3000 to check it is up.

## Part 2: Learn the API you will script (about 30 min)

JMeter does not run a browser. It sends the same HTTP requests a browser sends, so first look at them:

1. Open Chrome DevTools → **Network** → filter **Fetch/XHR**, and tick **Preserve log**.
2. Do each journey by hand: browse, search, log in, add to basket, check out. Note for each one the **method, URL, request body and the response fields you need later**.
   - The login response has `authentication.token` and `authentication.bid` (basket id).
   - The checkout request is `POST /rest/basket/{bid}/checkout`.
3. Save a HAR file (the export icon in the Network panel) for your evidence folder.

Compare what you see with the table in `docs/workload-model.md` §4: it lists every call the plan makes.

## Part 3: Build the test plan in the GUI

Save often (**Ctrl+S**) as `urg-launch-day.jmx`.

### 3.1 Plan-level settings (apply to every journey)

Right-click **Test Plan** → Add → **Config Element**:

| Add | Settings | Why |
|---|---|---|
| **User Defined Variables** | `HOST` = `${__P(host,localhost)}`, `PORT` = `${__P(port,3000)}`, `PROTOCOL` = `${__P(protocol,http)}` | `__P(name,default)` reads a property, so you can point the plan at another host with `-Jhost=...` without editing it |
| **HTTP Request Defaults** | Protocol `${PROTOCOL}`, Server `${HOST}`, Port `${PORT}`. Advanced tab: Implementation HttpClient4, connect timeout 10000, response timeout 30000 | Samplers then only need the path |
| **HTTP Header Manager** | `Content-Type: application/json`, `Accept: application/json, text/plain, */*`, `Accept-Encoding: gzip, deflate` | The Juice Shop API speaks JSON. Browsers always ask for compressed responses: without this header, every visitor downloads `main.js` at 1.27 MB instead of 0.32 MB |
| **HTTP Cookie Manager** | Tick *Clear cookies each iteration* | Every session is a new visitor |

> **Watch out for the HTTP Cache Manager.** Put it **only under the home page request**, not at plan level. Juice Shop API responses carry only an ETag. JMeter then treats them as fresh and, for a repeated call in the same session, **sends nothing and records no sample** (the default `cache_manager.cached_resource_mode=RETURN_NO_SAMPLE`). Your second "view basket" call would quietly vanish from the results. We hit this bug and fixed it.

### 3.2 One Thread Group per journey

Right-click Test Plan → Add → **Threads (Users) → Thread Group**. Make four groups: Browse, Search, Add to basket, Checkout.

| Field | Value |
|---|---|
| Action after a sampler error | Continue |
| Number of threads | Browse `${__groovy(Math.round(Double.parseDouble(props.getProperty('users'\,'0')) * 0.6) as int,)}`. Use 0.2, 0.12 and 0.08 for the other three groups. Simple alternative: `${__P(browseUsers,120)}` and so on |
| Ramp-up period | `${__P(rampup,300)}` |
| Loop count | Infinite |
| Same user on each iteration | **untick** |
| Specify thread lifetime | Duration `${__P(duration,1800)}` |

The `users` property then sets the size of the whole test, and the 60/20/12/8 mix always holds.

### 3.3 Data pools: CSV Data Set Config

Add these to the Add-to-basket and Checkout groups (Add → Config Element → **CSV Data Set Config**):

| Field | Value |
|---|---|
| Filename | `${__P(dataDir,../data)}/users.csv` |
| Variable names | `email,password` |
| Ignore first line | True |
| Recycle on EOF | True |
| Stop thread on EOF | False |
| Sharing mode | All threads |

Search gets its own data set with `search_terms.csv` and variable `term`.

Create the users first with `node scripts/create-users.mjs`. The passwords in `users.csv` are random, and the file is git-ignored. **Never commit it.**

### 3.4 Requests (samplers), with a check on every response

Inside a Thread Group, add **Sampler → HTTP Request** for each step. Give each one a numbered name with the NFR tag, for example `S04 Search by term [NFR-01]`. The numbers keep the report in order, and the `[NFR-xx]` tag is how `nfr-check.mjs` groups the results.

**Example: login**
- Method `POST`.
- Path `/rest/user/login`.
- Body Data `{"email":"${email}","password":"${password}"}`.

**Checks.** Right-click the sampler → Add → **Assertions**:
- **Response Assertion**: Field to test *Response Code*, pattern matching *Equals*, pattern `200`.
- **JSON Assertion**: Path `$.authentication.token`. Leave *Additionally assert value* unticked, which means "must exist".

  For list calls, assert `$.status` equals `success`. For checkout, assert `$.orderConfirmation` exists.

For the home page request (`GET /`), use the Advanced tab:
- Tick **Retrieve All Embedded Resources** and **Parallel downloads (6)**.
- Set URLs must match to `^https?://${HOST}(:${PORT})?/.*`.
- Add a Response Assertion that the text contains `<title>OWASP Juice Shop`.

### 3.5 Correlation: carry the token and ids forward

Right-click the login sampler → Add → **Post Processors → JSON Extractor**:

| Field | Value |
|---|---|
| Names of created variables | `token;bid` |
| JSON Path expressions | `$.authentication.token;$.authentication.bid` |
| Match No. | `1;1` |
| Default values | `NOT_FOUND;NOT_FOUND` |

Then add a **Simple Controller** (Logic Controller) called "Logged-in steps". Put all the steps after login inside it, and give the controller its own **HTTP Header Manager** with `Authorization: Bearer ${token}`. Use `${bid}` in the paths, for example `/rest/basket/${bid}`.

More extractors in the same way:
- From the product listing: `productId` with `$.data[*].id` and Match No. `0` (0 = random). This varies which product each user opens.
- From `/api/Addresss`: `addressId` with `$.data[0].id`.
- From `/api/Cards`: `cardId` with `$.data[0].id`.

They are used in the checkout body:
```json
{"couponData":"bnVsbA==","orderDetails":{"paymentId":"${cardId}","addressId":"${addressId}","deliveryMethodId":"2"}}
```

**Add to basket: one realistic problem to handle.** Juice Shop refuses the same product twice in one basket (HTTP 500 "unique violation"), and a returning customer may already have it. The front end then *raises the quantity* instead. The plan does the same:
1. After `GET /rest/basket/${bid}`, a **JSR223 PostProcessor** (Groovy) picks a product and checks whether it is already in the basket (`itemId`, `itemQty`).
2. An **If Controller** with `${__groovy(vars.get('itemId') == 'NONE',)}` → `POST /api/BasketItems` `{"ProductId":${chosenProduct},"BasketId":"${bid}","quantity":1}`.
3. A second If Controller with `!= 'NONE'` → `PUT /api/BasketItems/${itemId}` `{"quantity":${__intSum(${itemQty},1)}}`.

### 3.6 Think time and pacing

**Think time.** Between steps, add **Sampler → Flow Control Action**: Logical action *Pause*, Target *Current thread*, Duration `${__Random(${__P(thinkMin,8000)},${__P(thinkMax,20000)})}`.

> Why not a **Uniform Random Timer**? A timer applies to **every sampler in its scope**, so one timer at group level adds a pause before every request. That includes the 8 static files of the home page. A Flow Control Action pauses exactly once, where you place it.

**Pacing** (one session per user every 330 s):
- **First step:** a Flow Control Action (pause 0) with a **JSR223 PreProcessor**: `vars.put('iterStart', String.valueOf(System.currentTimeMillis()))`.
- **Last step:** a Flow Control Action with duration `${pacingWait}` and a JSR223 PreProcessor that computes `max(0, 330000 - elapsed time)`.

> **End of the test.** If the next session would not fit before the end, the ready plan waits out the remaining time, and then an If Controller runs a **Flow Control Action → Stop (current thread)**. Do not call `ctx.getThread().stop()` inside the pre-processor: JMeter then skips the wait itself and the user leaves at once. In our first spike run this emptied the spike after one session. Without this, every user starts a new session at the same moment as the test ends and JMeter cuts them off mid-request. We saw this as a burst of "Socket closed" errors and 3.5 s home page times in the last minute, which are not real problems in the system.

### 3.7 Spike groups (NFR-04)

Copy the four groups and rename them "SPIKE ...":
- Thread count: the same formula with `spikeUsers`.
- Ramp-up `${__P(spikeRamp,60)}`.
- Startup delay `${__P(spikeDelay,300)}`.
- Duration = spikeRamp + spikeHold.

Make delay and duration `0` and `1` when `spikeUsers` is 0. Otherwise an empty spike group still keeps every test running until its delay is over. (We hit this bug too.)

### 3.8 Debug with 1-2 users in the GUI

1. Add **Listener → View Results Tree**.
2. Set a group to 1 thread and press the green ▶.
3. Click each sample:
   - **Request** tab: is the token in the header, and is the body right?
   - **Response data**: are the values you extract there?
   - Red entries: open the **Assertion result**.
4. Press **Ctrl+E** to clear between runs.
5. **Disable View Results Tree** (Ctrl+T) before any real run. It uses a lot of memory.

## Part 4: Run each test (non-GUI)

Use the runner, which does the whole sequence for you:

```powershell
cd perf-tests
$env:JMETER_HOME = "C:\tools\apache-jmeter-5.6.3"
docker rm -f juice-shop; docker run -d --name juice-shop --cpus 2 --memory 2g -p 3000:3000 bkimminich/juice-shop:v20.5.0
node scripts/create-users.mjs --count 1200
node scripts/run.mjs smoke        # always first: must say "Steps run: 31/31 ... Failed requests/checks: 0"
node scripts/run.mjs load
```

Restart the container and run `create-users.mjs` again before **each** of `stress`, `spike` and `soak`.

What `run.mjs` runs under the hood, if you want to type it yourself:

```powershell
cd jmeter
jmeter -n -t urg-launch-day.jmx -q ..\profiles\common.properties -q ..\profiles\load.properties `
  -l ..\results\load\results.jtl -e -o ..\results\load\html-report
# separately, every 5 s:
docker stats --no-stream --format "{{.CPUPerc}},{{.MemUsage}}" juice-shop
```

`-n` = no GUI, `-t` = plan, `-q` = extra property file, `-l` = results file, `-e -o` = build the HTML dashboard. To rebuild a dashboard later from a results file, run `jmeter -g results.jtl -o new-folder`.

| Order | Test | Time | NFR |
|---|---|---|---|
| 1 | smoke | 3 min | script works |
| 2 | load | 35 min | NFR-01, NFR-02 |
| 3 | stress | 30 min | breaking point |
| 4 | spike | 15 min | NFR-04 |
| 5 | soak | 2 h 5 min | NFR-03 (run it overnight or while doing other work) |
| 6 | bottleneck experiment | 2 × 30 min | distinction |

## Part 5: Read the results

1. **`nfr-summary.md`**: PASS/FAIL per NFR, p95 per request, top errors. Copy it into the report.
2. **HTML dashboard** (`html-report/index.html`):
   - *Statistics* table: p95 per request.
   - *Response Times Over Time*: was it stable?
   - *Active Threads Over Time*: did the ramp look like the profile?
   - *Response Time vs Threads*: where the stress test bends.
   - *Errors* table.
   - Take screenshots for the report.
3. **`resources.csv`**: open it in Excel and chart CPU % and memory over time. In the soak test the memory line must be flat after warm-up (NFR-03).
4. **Check the run is valid.** The planned user count was reached (Active Threads chart), the error rate is explained, and JMeter itself did not hit 100% CPU.

## Part 6: Confirm a bottleneck by experiment (distinction)

**Hypothesis.** Juice Shop runs as **one Node.js process**, so request handling uses one main thread. The database is SQLite in the same process. Giving the container more CPU cores should therefore **not** raise the breaking point much.

**Experiment.** Change one thing only, the container's CPU limit, and repeat the same stress test:

```powershell
docker rm -f juice-shop; docker run -d --name juice-shop --cpus 1 --memory 2g -p 3000:3000 bkimminich/juice-shop:v20.5.0
node scripts/create-users.mjs --count 1200
node scripts/run.mjs stress --label cpus1
# repeat with --cpus 2 (label cpus2) and, if your laptop has the cores, --cpus 4 (label cpus4)
```

Compare in the report:
- The breaking point (users and × peak).
- The maximum requests per second.
- The p95 at the same load level.
- The container CPU at the break.

**Reading the result.**
- If CPU sits near 100% (one core) at the break whatever the limit, and more cores barely move the breaking point, the single-threaded process is the bottleneck. **Confirmed.**
- If the breaking point grows in step with the cores, CPU capacity itself is the limit.
- Then name the slowest request in the dashboard's Statistics table and say what would fix it, for example running several Node processes behind a load balancer, or caching the product listing.

## Part 7: Write D7.2

Fill in `docs/performance-test-report.md`:
- Workload model.
- Environment.
- One section per test, with its NFR verdict table, a chart and the evidence folder name.
- The bottleneck experiment.
- Risks and limits.
- Recommendations.
- The AI-use note.
