# NFR summary - stress test

Results: `2026-12-23-17-21_stress_cpus3` - 61635 requests over 30.0 min, peak 500 active users.

## Response times per request

| Request | Count | Avg | p90 | p95 | Errors |
|---|---:|---:|---:|---:|---:|
| B01 Home page + static files | 5630 | 130 ms | 237 ms | 315 ms | 0.00% |
| B02 App configuration | 5630 | 16 ms | 31 ms | 41 ms | 0.00% |
| B03 Product listing [NFR-01] | 5630 | 11650 ms | 24841 ms | 25733 ms | 0.00% |
| B04 Stock levels [NFR-01] | 5552 | 18373 ms | 30030 ms | 30030 ms | 35.82% |
| B05 Product details (reviews) [NFR-01] | 5428 | 44 ms | 43 ms | 294 ms | 0.00% |
| B06 Product listing again [NFR-01] | 5422 | 11753 ms | 24873 ms | 25952 ms | 0.00% |
| B07 Product details (reviews) [NFR-01] | 5330 | 45 ms | 51 ms | 308 ms | 0.00% |
| C01 Home page + static files | 408 | 114 ms | 194 ms | 351 ms | 0.00% |
| C02 App configuration | 408 | 14 ms | 25 ms | 34 ms | 0.00% |
| C03 Product listing [NFR-01] | 408 | 7322 ms | 23829 ms | 24900 ms | 0.00% |
| C04 Login [NFR-02] | 408 | 7493 ms | 23815 ms | 25191 ms | 0.00% |
| C05 Open basket [NFR-02] | 404 | 9419 ms | 30015 ms | 30028 ms | 11.63% |
| C06 Add to basket [NFR-02] | 400 | 12153 ms | 30029 ms | 30031 ms | 29.25% |
| C07 View basket [NFR-02] | 396 | 8920 ms | 26401 ms | 30013 ms | 11.36% |
| C08 Saved addresses [NFR-02] | 388 | 9076 ms | 30008 ms | 30029 ms | 10.31% |
| C09 Delivery methods [NFR-02] | 384 | 8676 ms | 26354 ms | 30012 ms | 6.25% |
| C10 Saved cards [NFR-02] | 380 | 8830 ms | 27841 ms | 30028 ms | 9.47% |
| C11 Place order [NFR-02] | 376 | 13447 ms | 30030 ms | 30031 ms | 42.55% |
| K01 Home page + static files | 855 | 109 ms | 189 ms | 233 ms | 0.00% |
| K02 App configuration | 855 | 12 ms | 20 ms | 30 ms | 0.00% |
| K03 Product listing [NFR-01] | 855 | 9796 ms | 24416 ms | 25439 ms | 0.00% |
| K04 Login [NFR-02] | 844 | 9866 ms | 24732 ms | 26104 ms | 0.00% |
| K05 Open basket [NFR-02] | 832 | 12243 ms | 30028 ms | 30030 ms | 14.30% |
| K06 Add to basket [NFR-02] | 823 | 16208 ms | 30030 ms | 30031 ms | 38.64% |
| K07 View basket [NFR-02] | 809 | 11863 ms | 30019 ms | 30029 ms | 17.06% |
| S01 Home page + static files | 2157 | 93 ms | 149 ms | 185 ms | 0.00% |
| S02 App configuration | 2157 | 12 ms | 20 ms | 32 ms | 0.00% |
| S03 Product listing [NFR-01] | 2157 | 12061 ms | 24770 ms | 25684 ms | 0.00% |
| S04 Search by term [NFR-01] | 2121 | 12090 ms | 24924 ms | 25888 ms | 0.00% |
| S05 Product details (reviews) [NFR-01] | 2098 | 45 ms | 56 ms | 310 ms | 0.00% |
| S06 Search juice [NFR-01] | 2090 | 12122 ms | 24758 ms | 25817 ms | 0.00% |

## Errors (top 10)

| Count | Request -> response / failed check |
|---:|---|
| 1989 | B04 Stock levels [NFR-01] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 318 | K06 Add to basket [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 160 | C11 Place order [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 119 | K05 Open basket [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 117 | C06 Add to basket [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 92 | K07 View basket [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 47 | C05 Open basket [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 46 | K07 View basket [NFR-02] -> 200 No results for path: $['data']['Products'][0]['id'] |
| 40 | C08 Saved addresses [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |
| 36 | C10 Saved cards [NFR-02] -> Non HTTP response code: java.net.SocketTimeoutException Expected HTTP 200 |

## Response time and errors by load level

x peak = active users x 0.050 (pacing 33 s vs 330 s in the model, 200 users = 1x peak).

| Active users | x peak | Requests/s | NFR-01 p95 | NFR-02 p95 | Error rate | Within NFR-01/02? |
|---:|---:|---:|---:|---:|---:|---|
| 1-25 | 1.3 | 4.2 | 53 ms | 41 ms | 0.00% | yes |
| 26-50 | 2.5 | 9.5 | 49 ms | 59 ms | 0.00% | yes |
| 51-75 | 3.8 | 14.8 | 43 ms | 62 ms | 0.00% | yes |
| 76-100 | 5.0 | 20.2 | 53 ms | 71 ms | 0.00% | yes |
| 101-125 | 6.3 | 25.8 | 58 ms | 89 ms | 0.00% | yes |
| 126-150 | 7.5 | 31.0 | 86 ms | 105 ms | 0.00% | yes |
| 151-175 | 8.8 | 36.1 | 105 ms | 158 ms | 0.00% | yes |
| 176-200 | 10.0 | 41.8 | 205 ms | 397 ms | 0.00% | yes |
| 201-225 | 11.3 | 46.9 | 237 ms | 413 ms | 0.00% | yes |
| 226-250 | 12.5 | 46.1 | 4113 ms | 7193 ms | 0.00% | no |
| 251-275 | 13.8 | 32.0 | 15922 ms | 30005 ms | 0.48% | no |
| 276-300 | 15.0 | 29.0 | 19482 ms | 28297 ms | 0.20% | no |
| 301-325 | 16.3 | 29.2 | 21247 ms | 30029 ms | 1.11% | no |
| 326-350 | 17.5 | 27.9 | 24782 ms | 30029 ms | 0.89% | no |
| 351-375 | 18.8 | 29.7 | 25347 ms | 30028 ms | 0.85% | no |
| 376-400 | 20.0 | 28.7 | 29283 ms | 30030 ms | 1.70% | no |
| 401-425 | 21.3 | 29.4 | 30007 ms | 30030 ms | 5.22% | no |
| 426-450 | 22.5 | 28.7 | 30029 ms | 30031 ms | 12.58% | no |
| 451-475 | 23.8 | 27.7 | 30030 ms | 30031 ms | 13.11% | no |
| 476-500 | 25.0 | 19.0 | 30030 ms | 30031 ms | 18.20% | no |
| hold at 500 | 25.0 | 33.2 | 30030 ms | 30031 ms | 13.66% | no |

**Breaking point:** the system stayed inside NFR-01/02 up to **225 users (about 11.3 x the launch-day peak)**. Highest successful throughput in any row: **46.9 requests/s**.

## Container resources (docker stats)

CPU avg 126%, max 281% - memory min 217 MB, max 1168 MB (367 samples).

> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.

