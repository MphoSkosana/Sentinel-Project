# NFR summary - stress test

Results: `2026-12-23-16-17_stress_cpus2` - 78560 requests over 30.0 min, peak 500 active users.

## Response times per request

| Request | Count | Avg | p90 | p95 | Errors |
|---|---:|---:|---:|---:|---:|
| B01 Home page + static files | 6913 | 129 ms | 239 ms | 391 ms | 29.60% |
| B02 App configuration | 6913 | 13 ms | 28 ms | 46 ms | 29.60% |
| B03 Product listing [NFR-01] | 6913 | 6809 ms | 20153 ms | 24990 ms | 33.26% |
| B04 Stock levels [NFR-01] | 6873 | 10914 ms | 30028 ms | 30030 ms | 50.49% |
| B05 Product details (reviews) [NFR-01] | 6818 | 62 ms | 40 ms | 392 ms | 31.50% |
| B06 Product listing again [NFR-01] | 6766 | 6746 ms | 20982 ms | 25227 ms | 34.97% |
| B07 Product details (reviews) [NFR-01] | 6710 | 66 ms | 44 ms | 450 ms | 31.80% |
| C01 Home page + static files | 668 | 93 ms | 137 ms | 199 ms | 41.32% |
| C02 App configuration | 668 | 9 ms | 15 ms | 23 ms | 41.32% |
| C03 Product listing [NFR-01] | 668 | 3250 ms | 14350 ms | 19775 ms | 42.66% |
| C04 Login [NFR-02] | 666 | 3328 ms | 14402 ms | 21987 ms | 43.24% |
| C05 Open basket [NFR-02] | 661 | 3971 ms | 18444 ms | 30003 ms | 47.96% |
| C06 Add to basket [NFR-02] | 661 | 5427 ms | 30021 ms | 30030 ms | 55.67% |
| C07 View basket [NFR-02] | 647 | 3940 ms | 17068 ms | 28745 ms | 47.45% |
| C08 Saved addresses [NFR-02] | 639 | 4172 ms | 22260 ms | 30011 ms | 47.89% |
| C09 Delivery methods [NFR-02] | 639 | 4120 ms | 19829 ms | 29868 ms | 46.95% |
| C10 Saved cards [NFR-02] | 634 | 3787 ms | 17591 ms | 25930 ms | 47.48% |
| C11 Place order [NFR-02] | 634 | 5819 ms | 30028 ms | 30030 ms | 62.30% |
| K01 Home page + static files | 1201 | 133 ms | 164 ms | 333 ms | 34.30% |
| K02 App configuration | 1201 | 11 ms | 17 ms | 30 ms | 34.30% |
| K03 Product listing [NFR-01] | 1201 | 5462 ms | 18445 ms | 24556 ms | 38.38% |
| K04 Login [NFR-02] | 1197 | 5118 ms | 17043 ms | 24116 ms | 39.10% |
| K05 Open basket [NFR-02] | 1188 | 5973 ms | 25551 ms | 30027 ms | 46.97% |
| K06 Add to basket [NFR-02] | 1188 | 8121 ms | 30028 ms | 30030 ms | 56.65% |
| K07 View basket [NFR-02] | 1175 | 5812 ms | 23787 ms | 30027 ms | 46.72% |
| S01 Home page + static files | 2526 | 119 ms | 133 ms | 184 ms | 26.96% |
| S02 App configuration | 2526 | 12 ms | 18 ms | 32 ms | 26.96% |
| S03 Product listing [NFR-01] | 2526 | 7450 ms | 20030 ms | 24766 ms | 30.52% |
| S04 Search by term [NFR-01] | 2524 | 7390 ms | 20158 ms | 25130 ms | 31.89% |
| S05 Product details (reviews) [NFR-01] | 2519 | 69 ms | 76 ms | 468 ms | 29.22% |
| S06 Search juice [NFR-01] | 2497 | 7295 ms | 19968 ms | 24554 ms | 32.32% |

## Errors (top 10)

| Count | Request -> response / failed check |
|---:|---|
| 2126 | B05 Product details (reviews) [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 2111 | B07 Product details (reviews) [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 2096 | B06 Product listing again [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 2068 | B04 Stock levels [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 2041 | B03 Product listing [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 2039 | B02 App configuration -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 2032 | B01 Home page + static files -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 1290 | B04 Stock levels [NFR-01] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 730 | S05 Product details (reviews) [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 714 | S06 Search juice [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |

## Response time and errors by load level

x peak = active users x 0.050 (pacing 33 s vs 330 s in the model, 200 users = 1x peak).

| Active users | x peak | Requests/s | NFR-01 p95 | NFR-02 p95 | Error rate | Within NFR-01/02? |
|---:|---:|---:|---:|---:|---:|---|
| 1-25 | 1.3 | 4.2 | 50 ms | 69 ms | 0.00% | yes |
| 26-50 | 2.5 | 9.6 | 40 ms | 41 ms | 0.00% | yes |
| 51-75 | 3.8 | 14.8 | 48 ms | 76 ms | 0.00% | yes |
| 76-100 | 5.0 | 20.1 | 61 ms | 99 ms | 0.00% | yes |
| 101-125 | 6.3 | 25.8 | 70 ms | 101 ms | 0.00% | yes |
| 126-150 | 7.5 | 30.9 | 99 ms | 124 ms | 0.00% | yes |
| 151-175 | 8.8 | 36.1 | 135 ms | 239 ms | 0.00% | yes |
| 176-200 | 10.0 | 41.8 | 235 ms | 415 ms | 0.00% | yes |
| 201-225 | 11.3 | 47.0 | 236 ms | 396 ms | 0.00% | yes |
| 226-250 | 12.5 | 50.6 | 863 ms | 1624 ms | 0.00% | no |
| 251-275 | 13.8 | 42.6 | 10888 ms | 14745 ms | 0.18% | no |
| 276-300 | 15.0 | 29.9 | 19975 ms | 30027 ms | 0.56% | no |
| 301-325 | 16.3 | 27.9 | 23515 ms | 30030 ms | 1.07% | no |
| 326-350 | 17.5 | 28.5 | 24851 ms | 30029 ms | 1.03% | no |
| 351-375 | 18.8 | 29.7 | 26401 ms | 30028 ms | 0.85% | no |
| 376-400 | 20.0 | 29.6 | 28033 ms | 30030 ms | 1.36% | no |
| 401-425 | 21.3 | 27.4 | 30029 ms | 30031 ms | 11.70% | no |
| 426-450 | 22.5 | 27.9 | 30029 ms | 30031 ms | 13.52% | no |
| 451-475 | 23.8 | 26.2 | 30030 ms | 30031 ms | 13.81% | no |
| 476-500 | 25.0 | 18.8 | 30030 ms | 30031 ms | 17.73% | no |
| hold at 500 | 25.0 | 85.6 | 30022 ms | 30008 ms | 91.10% | no |

**Breaking point:** the system stayed inside NFR-01/02 up to **225 users (about 11.3 x the launch-day peak)**. Highest successful throughput in any row: **50.6 requests/s**.

## Container resources (docker stats)

CPU avg 116%, max 203% - memory min 216 MB, max 1392 MB (319 samples).

> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.

