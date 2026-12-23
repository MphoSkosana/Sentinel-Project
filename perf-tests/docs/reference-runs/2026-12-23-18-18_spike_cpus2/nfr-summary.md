# NFR summary - spike test

Results: `2026-12-23-18-18_spike_cpus2` - 3136 requests over 13.2 min, peak 400 active users.

## Response times per request

| Request | Count | Avg | p90 | p95 | Errors |
|---|---:|---:|---:|---:|---:|
| B01 Home page + static files | 264 | 58 ms | 90 ms | 106 ms | 0.00% |
| B02 App configuration | 264 | 9 ms | 12 ms | 15 ms | 0.00% |
| B03 Product listing [NFR-01] | 264 | 29 ms | 65 ms | 80 ms | 0.00% |
| B04 Stock levels [NFR-01] | 264 | 61 ms | 135 ms | 183 ms | 0.00% |
| B05 Product details (reviews) [NFR-01] | 264 | 10 ms | 19 ms | 27 ms | 0.00% |
| B06 Product listing again [NFR-01] | 264 | 24 ms | 57 ms | 83 ms | 0.00% |
| B07 Product details (reviews) [NFR-01] | 264 | 8 ms | 12 ms | 18 ms | 0.00% |
| C01 Home page + static files | 36 | 75 ms | 103 ms | 127 ms | 0.00% |
| C02 App configuration | 36 | 12 ms | 26 ms | 30 ms | 0.00% |
| C03 Product listing [NFR-01] | 36 | 39 ms | 90 ms | 106 ms | 0.00% |
| C04 Login [NFR-02] | 36 | 23 ms | 70 ms | 76 ms | 0.00% |
| C05 Open basket [NFR-02] | 36 | 51 ms | 110 ms | 208 ms | 0.00% |
| C06 Add to basket [NFR-02] | 36 | 52 ms | 185 ms | 235 ms | 0.00% |
| C07 View basket [NFR-02] | 36 | 41 ms | 82 ms | 106 ms | 0.00% |
| C08 Saved addresses [NFR-02] | 36 | 15 ms | 37 ms | 74 ms | 0.00% |
| C09 Delivery methods [NFR-02] | 36 | 11 ms | 17 ms | 87 ms | 0.00% |
| C10 Saved cards [NFR-02] | 36 | 6 ms | 9 ms | 24 ms | 0.00% |
| C11 Place order [NFR-02] | 36 | 44 ms | 56 ms | 113 ms | 0.00% |
| K01 Home page + static files | 52 | 74 ms | 109 ms | 116 ms | 0.00% |
| K02 App configuration | 52 | 11 ms | 19 ms | 26 ms | 0.00% |
| K03 Product listing [NFR-01] | 52 | 43 ms | 95 ms | 106 ms | 0.00% |
| K04 Login [NFR-02] | 52 | 31 ms | 74 ms | 85 ms | 0.00% |
| K05 Open basket [NFR-02] | 52 | 36 ms | 77 ms | 103 ms | 0.00% |
| K06 Add to basket [NFR-02] | 52 | 34 ms | 93 ms | 135 ms | 0.00% |
| K07 View basket [NFR-02] | 52 | 34 ms | 64 ms | 83 ms | 0.00% |
| S01 Home page + static files | 88 | 63 ms | 90 ms | 106 ms | 0.00% |
| S02 App configuration | 88 | 10 ms | 17 ms | 21 ms | 0.00% |
| S03 Product listing [NFR-01] | 88 | 37 ms | 81 ms | 95 ms | 0.00% |
| S04 Search by term [NFR-01] | 88 | 29 ms | 71 ms | 89 ms | 0.00% |
| S05 Product details (reviews) [NFR-01] | 88 | 9 ms | 17 ms | 22 ms | 0.00% |
| S06 Search juice [NFR-01] | 88 | 19 ms | 45 ms | 51 ms | 0.00% |

## NFR-01 p95 per minute

| Minute | Phase | Active users (max) | NFR-01 p95 | Errors |
|---:|---|---:|---:|---:|
| 1 | baseline | 20 | 46 ms | 0.00% |
| 2 | baseline | 20 | 72 ms | 0.00% |
| 3 | baseline | 20 | n/a | 0.00% |
| 6 | SPIKE | 396 | 121 ms | 0.00% |
| 7 | SPIKE | 400 | 50 ms | 0.00% |
| 8 | SPIKE | 400 | 9 ms | 0.00% |
| 11 | recovery | 20 | 110 ms | 0.00% |
| 12 | recovery | 20 | 90 ms | 0.00% |
| 13 | recovery | 20 | 16 ms | 0.00% |
| 14 | recovery | 20 | 6 ms | 0.00% |

| NFR | Target | Measured | Result |
|---|---|---|---|
| NFR-04 spike 20 -> 400 users in 60 s | back to NFR-01 (p95 < 800 ms) within 5 min of the spike | recovered within 1 min (baseline p95 72 ms) | **PASS** |

## Container resources (docker stats)

CPU avg 10%, max 127% - memory min 116 MB, max 240 MB (181 samples).

> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.

