# NFR summary - soak test

Results: `2026-12-23-18-35_soak_30min-script-check` - 4654 requests over 30.0 min, peak 120 active users.

## Response times per request

| Request | Count | Avg | p90 | p95 | Errors |
|---|---:|---:|---:|---:|---:|
| B01 Home page + static files | 396 | 40 ms | 44 ms | 47 ms | 0.00% |
| B02 App configuration | 396 | 8 ms | 10 ms | 12 ms | 0.00% |
| B03 Product listing [NFR-01] | 396 | 16 ms | 26 ms | 39 ms | 0.00% |
| B04 Stock levels [NFR-01] | 394 | 20 ms | 24 ms | 28 ms | 0.00% |
| B05 Product details (reviews) [NFR-01] | 391 | 7 ms | 9 ms | 10 ms | 0.00% |
| B06 Product listing again [NFR-01] | 385 | 10 ms | 12 ms | 14 ms | 0.00% |
| B07 Product details (reviews) [NFR-01] | 380 | 7 ms | 9 ms | 9 ms | 0.00% |
| C01 Home page + static files | 55 | 52 ms | 98 ms | 114 ms | 0.00% |
| C02 App configuration | 55 | 9 ms | 10 ms | 13 ms | 0.00% |
| C03 Product listing [NFR-01] | 55 | 21 ms | 54 ms | 64 ms | 0.00% |
| C04 Login [NFR-02] | 55 | 12 ms | 17 ms | 22 ms | 0.00% |
| C05 Open basket [NFR-02] | 54 | 20 ms | 24 ms | 26 ms | 0.00% |
| C06 Add to basket [NFR-02] | 54 | 7 ms | 8 ms | 16 ms | 0.00% |
| C07 View basket [NFR-02] | 54 | 19 ms | 24 ms | 29 ms | 0.00% |
| C08 Saved addresses [NFR-02] | 53 | 5 ms | 6 ms | 8 ms | 0.00% |
| C09 Delivery methods [NFR-02] | 53 | 3 ms | 4 ms | 4 ms | 0.00% |
| C10 Saved cards [NFR-02] | 53 | 5 ms | 7 ms | 8 ms | 0.00% |
| C11 Place order [NFR-02] | 53 | 42 ms | 47 ms | 66 ms | 0.00% |
| K01 Home page + static files | 77 | 49 ms | 86 ms | 114 ms | 0.00% |
| K02 App configuration | 77 | 8 ms | 12 ms | 13 ms | 0.00% |
| K03 Product listing [NFR-01] | 77 | 20 ms | 54 ms | 64 ms | 0.00% |
| K04 Login [NFR-02] | 77 | 11 ms | 14 ms | 17 ms | 0.00% |
| K05 Open basket [NFR-02] | 76 | 20 ms | 23 ms | 25 ms | 0.00% |
| K06 Add to basket [NFR-02] | 76 | 6 ms | 7 ms | 8 ms | 0.00% |
| K07 View basket [NFR-02] | 76 | 20 ms | 25 ms | 26 ms | 0.00% |
| S01 Home page + static files | 132 | 43 ms | 57 ms | 73 ms | 0.00% |
| S02 App configuration | 132 | 9 ms | 13 ms | 16 ms | 0.00% |
| S03 Product listing [NFR-01] | 132 | 18 ms | 38 ms | 50 ms | 0.00% |
| S04 Search by term [NFR-01] | 131 | 8 ms | 10 ms | 11 ms | 0.00% |
| S05 Product details (reviews) [NFR-01] | 130 | 7 ms | 9 ms | 10 ms | 0.00% |
| S06 Search juice [NFR-01] | 129 | 10 ms | 12 ms | 14 ms | 0.00% |

## Errors and response time per 10 minutes

| Window | Requests | p95 (all) | Error rate | Container memory (avg) |
|---|---:|---:|---:|---:|
| 0-10 min | 1557 | 43 ms | 0.00% | 234 MB |
| 10-20 min | 1551 | 41 ms | 0.00% | 237 MB |
| 20-30 min | 1546 | 41 ms | 0.00% | 239 MB |

| NFR | Target | Measured | Result |
|---|---|---|---|
| NFR-03 memory | no growth trend over 2 h | 9.4 MB per hour after warm-up | **PASS** |
| NFR-03 errors | no error spike | worst 10-min window 0.00% | **PASS** |
| NFR-03 duration | 2 h at 120 users | 30 min, peak 120 users | **FAIL** |

> Rule used for "no growth trend": memory slope after warm-up below 5% of average memory per hour. Check the chart too.

## Container resources (docker stats)

CPU avg 8%, max 29% - memory min 218 MB, max 243 MB (361 samples).

> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.

