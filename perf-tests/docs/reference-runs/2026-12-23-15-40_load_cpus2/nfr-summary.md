# NFR summary - load test

Results: `2026-12-23-15-40_load_cpus2` - 9023 requests over 35.0 min, peak 200 active users.

## Response times per request

| Request | Count | Avg | p90 | p95 | Errors |
|---|---:|---:|---:|---:|---:|
| B01 Home page + static files | 768 | 41 ms | 49 ms | 56 ms | 0.00% |
| B02 App configuration | 768 | 8 ms | 11 ms | 12 ms | 0.00% |
| B03 Product listing [NFR-01] | 768 | 15 ms | 19 ms | 27 ms | 0.00% |
| B04 Stock levels [NFR-01] | 762 | 22 ms | 29 ms | 36 ms | 0.00% |
| B05 Product details (reviews) [NFR-01] | 759 | 7 ms | 9 ms | 10 ms | 0.00% |
| B06 Product listing again [NFR-01] | 751 | 11 ms | 14 ms | 18 ms | 0.00% |
| B07 Product details (reviews) [NFR-01] | 747 | 7 ms | 9 ms | 11 ms | 0.00% |
| C01 Home page + static files | 102 | 54 ms | 87 ms | 117 ms | 0.00% |
| C02 App configuration | 102 | 9 ms | 11 ms | 14 ms | 0.00% |
| C03 Product listing [NFR-01] | 102 | 21 ms | 47 ms | 65 ms | 0.00% |
| C04 Login [NFR-02] | 102 | 12 ms | 14 ms | 20 ms | 0.00% |
| C05 Open basket [NFR-02] | 101 | 23 ms | 27 ms | 41 ms | 0.00% |
| C06 Add to basket [NFR-02] | 101 | 8 ms | 8 ms | 19 ms | 0.00% |
| C07 View basket [NFR-02] | 100 | 22 ms | 27 ms | 33 ms | 0.00% |
| C08 Saved addresses [NFR-02] | 100 | 7 ms | 12 ms | 21 ms | 0.00% |
| C09 Delivery methods [NFR-02] | 100 | 5 ms | 4 ms | 6 ms | 0.00% |
| C10 Saved cards [NFR-02] | 99 | 6 ms | 7 ms | 11 ms | 0.00% |
| C11 Place order [NFR-02] | 98 | 45 ms | 54 ms | 67 ms | 0.00% |
| K01 Home page + static files | 154 | 46 ms | 59 ms | 83 ms | 0.00% |
| K02 App configuration | 154 | 8 ms | 11 ms | 12 ms | 0.00% |
| K03 Product listing [NFR-01] | 154 | 19 ms | 44 ms | 65 ms | 0.00% |
| K04 Login [NFR-02] | 152 | 12 ms | 16 ms | 23 ms | 0.00% |
| K05 Open basket [NFR-02] | 152 | 21 ms | 25 ms | 27 ms | 0.00% |
| K06 Add to basket [NFR-02] | 152 | 7 ms | 7 ms | 12 ms | 0.00% |
| K07 View basket [NFR-02] | 150 | 22 ms | 25 ms | 26 ms | 0.00% |
| S01 Home page + static files | 256 | 44 ms | 56 ms | 65 ms | 0.00% |
| S02 App configuration | 256 | 8 ms | 11 ms | 14 ms | 0.00% |
| S03 Product listing [NFR-01] | 256 | 19 ms | 31 ms | 56 ms | 0.00% |
| S04 Search by term [NFR-01] | 254 | 9 ms | 11 ms | 16 ms | 0.00% |
| S05 Product details (reviews) [NFR-01] | 253 | 7 ms | 9 ms | 10 ms | 0.00% |
| S06 Search juice [NFR-01] | 250 | 10 ms | 13 ms | 17 ms | 0.00% |

## Verdict (steady state: 6667 requests while >= 190 users were active)

| NFR | Target | Measured | Result |
|---|---|---|---|
| NFR-01 search and listing | p95 < 800 ms at 200 users | p95 26 ms (3743 requests) | **PASS** |
| NFR-02 login, basket, checkout | p95 < 1,500 ms at 200 users | p95 42 ms (1052 requests) | **PASS** |
| NFR-02 error rate | < 1% | 0.00% | **PASS** |

## Container resources (docker stats)

CPU avg 13%, max 55% - memory min 216 MB, max 239 MB (421 samples).

> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.

