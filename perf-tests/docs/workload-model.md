# WS5 workload model: URG launch day

This page explains where every number in `profiles/*.properties` and the test plan comes from. It is the "Workload model" section of the D7.2 report.

## 1. Inputs (from the brief)

| Input | Value |
|---|---|
| Visitors on launch day | 12,000 |
| Share of visitors in the peak hour (18:00-19:00) | 18% |
| Average session length | 5.5 minutes |
| Journey mix | browse 60%, search 20%, add to basket 12%, checkout 8% |

## 2. From visitors to concurrent users

| Step | Calculation | Result |
|---|---|---|
| Sessions in the peak hour | 12,000 × 0.18 | **2,160 sessions per hour** |
| Arrival rate | 2,160 ÷ 3,600 s | 0.6 new sessions per second |
| Concurrent users (Little's law: N = arrival rate × time in system) | 2,160 per hour × (5.5 ÷ 60) hours | **198, rounded to 200** |

The result matches NFR-01 and NFR-02, which are both defined "at 200 concurrent users". The model and the requirements agree.

## 3. Users and sessions per journey

Each JMeter thread is one concurrent user. A user starts a new session every **330 s** (5.5 min). This is the **pacing**. So each thread delivers 3,600 ÷ 330 ≈ 10.9 sessions per hour.

| Journey | Share | Threads at peak (200) | Sessions per hour | Soak, 60% (120) | Spike top (400) |
|---|---:|---:|---:|---:|---:|
| Browse | 60% | 120 | 1,309 | 72 | 240 |
| Search | 20% | 40 | 436 | 24 | 80 |
| Add to basket | 12% | 24 | 262 | 14 | 48 |
| Checkout | 8% | 16 | 175 | 10 | 32 |
| **Total** | 100% | **200** | **2,182** (target 2,160) | 120 | 400 |

The thread counts are not typed into the plan. The plan multiplies the `users` property by each journey's share: `round(users × 0.60)` and so on. Changing `users` therefore scales all four journeys and keeps the mix.

## 4. What each journey does

Every step is a real API call that the Juice Shop front end makes. Every response is checked: the status code, plus the JSON field or page text that proves it worked. Tags in `[...]` say which NFR a step counts towards.

| Journey | Steps (think time between steps) | Data and correlation |
|---|---|---|
| Browse | home page and static files → app configuration → product listing [NFR-01] → stock levels [NFR-01] → product details and reviews [NFR-01] → listing again [NFR-01] → second product [NFR-01] | Product id picked at random from the listing response |
| Search | home → configuration → listing → search for a term [NFR-01] → details of the first result [NFR-01] → search "juice" [NFR-01] | Search terms from `data/search_terms.csv`; product id from the search result |
| Add to basket | home → configuration → listing → **login** [NFR-02] → open basket [NFR-02] → add the product, or raise its quantity if it is already in the basket [NFR-02] → view basket [NFR-02] | Customer from `data/users.csv`; the **token** and **basket id (bid)** come from the login response and are sent on every later call |
| Checkout | the add-to-basket steps → saved addresses [NFR-02] → delivery methods [NFR-02] → saved cards [NFR-02] → **place order** [NFR-02] | Address id and card id are taken from the responses, and the order must return `orderConfirmation` |

Login, basket and checkout are all NFR-02 ("login, basket and checkout p95 < 1.5 s").

## 5. Think time and pacing

- **Think time** is a random pause of 8 to 20 s (`thinkMin`, `thinkMax`) between pages. It is a person reading the page.
- **Pacing** works like this. The last step of each session waits until 330 s have passed since the session started, so each user starts one session every 5.5 min, whatever the response times are. This keeps the arrival rate at the model's 0.6 sessions per second. Without pacing, a faster system would get more load and a slower one less, and the test would no longer match the model.
- Every session is a new visitor: cookies and the static-file cache are cleared each iteration. Customers are taken in turn from a pool of 600 to 1,200 accounts, so logins are spread across many users.

## 6. Test types and profiles

| Test | NFR | Profile | Shape |
|---|---|---|---|
| Smoke | (script check) | `smoke.properties` | 10 users, short think time, 2.5 min. Proves every step and check works. Runs in CI. |
| Load | NFR-01, NFR-02 | `load.properties` | Ramp 0 → 200 users over 5 min, then hold. 35 min in total. |
| Stress | (find the limit) | `stress.properties` | Same journeys and mix, but each user returns 10× faster (pacing 33 s, think time 1–3 s), so 500 users ≈ **25× the peak arrival rate**. Ramp 0 → 500 over 25 min, then hold 5 min, to show where p95 and errors break. |
| Spike | NFR-04 | `spike.properties` | 20 users for 5 min, then +380 within 60 s (400 in total). Hold 4 min, drop back to 20, watch 5 min of recovery. |
| Soak | NFR-03 | `soak.properties` | 120 users (60% of peak) for 2 h after a 5-min ramp, with memory from `docker stats`. |

**Verdict rules (scripts/nfr-check.mjs)**
- **NFR-01 and NFR-02:** only requests made while at least 95% of the target users were active count. This removes the ramp-up.
- **NFR-04:** the per-minute p95 of NFR-01 requests after the spike must be back under 800 ms (with errors under 1%) within 5 minutes.
- **NFR-03:** the memory trend after a 10-minute warm-up must be below 5% of average memory per hour, and no 10-minute window may have 1% errors or more.

## 7. Assumptions and limits

- Visitors are spread evenly across the peak hour. Real traffic can be burstier, which the spike test covers.
- Static files are fetched once per session, as a browser with an empty cache would do. Product images are not loaded: the HTML references the JavaScript and CSS, while images are requested later by the app. This makes the test slightly lighter than a real browser.
- Checkout uses saved addresses and cards created by `create-users.mjs`. These are returning customers. Creating an address or card during the journey is not part of the model.
- Juice Shop resets its database every time it starts. Run `create-users.mjs` again after every restart.
- The load generator (JMeter) and Juice Shop run on the same machine. Limiting the container to 2 CPUs (`--cpus 2`) leaves cores for JMeter. Watch JMeter's own CPU in Task Manager: if it is near 100%, the results measure JMeter, not Juice Shop.
