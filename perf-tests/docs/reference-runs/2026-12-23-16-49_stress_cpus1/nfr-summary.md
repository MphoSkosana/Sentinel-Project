# NFR summary - stress test

Results: `2026-12-23-16-49_stress_cpus1` - 87193 requests over 30.0 min, peak 500 active users.

## Response times per request

| Request | Count | Avg | p90 | p95 | Errors |
|---|---:|---:|---:|---:|---:|
| B01 Home page + static files | 7503 | 164 ms | 320 ms | 596 ms | 62.20% |
| B02 App configuration | 7503 | 15 ms | 41 ms | 70 ms | 62.27% |
| B03 Product listing [NFR-01] | 7503 | 4703 ms | 18028 ms | 25976 ms | 66.23% |
| B04 Stock levels [NFR-01] | 7501 | 7048 ms | 30023 ms | 30030 ms | 77.56% |
| B05 Product details (reviews) [NFR-01] | 7490 | 89 ms | 45 ms | 445 ms | 64.05% |
| B06 Product listing again [NFR-01] | 7482 | 4553 ms | 18030 ms | 26299 ms | 68.24% |
| B07 Product details (reviews) [NFR-01] | 7472 | 90 ms | 46 ms | 443 ms | 65.10% |
| C01 Home page + static files | 835 | 117 ms | 189 ms | 291 ms | 74.25% |
| C02 App configuration | 835 | 6 ms | 12 ms | 36 ms | 74.25% |
| C03 Product listing [NFR-01] | 835 | 2450 ms | 12028 ms | 18218 ms | 77.13% |
| C04 Login [NFR-02] | 835 | 2287 ms | 10801 ms | 17621 ms | 77.96% |
| C05 Open basket [NFR-02] | 833 | 2028 ms | 3628 ms | 18548 ms | 80.55% |
| C06 Add to basket [NFR-02] | 833 | 2736 ms | 5099 ms | 30017 ms | 84.15% |
| C07 View basket [NFR-02] | 832 | 2010 ms | 2942 ms | 18849 ms | 81.37% |
| C08 Saved addresses [NFR-02] | 829 | 2194 ms | 4521 ms | 21872 ms | 80.70% |
| C09 Delivery methods [NFR-02] | 829 | 2564 ms | 11905 ms | 24794 ms | 80.34% |
| C10 Saved cards [NFR-02] | 827 | 2169 ms | 4493 ms | 21480 ms | 82.10% |
| C11 Place order [NFR-02] | 819 | 3078 ms | 20430 ms | 30028 ms | 88.40% |
| K01 Home page + static files | 1397 | 178 ms | 202 ms | 387 ms | 66.57% |
| K02 App configuration | 1397 | 16 ms | 17 ms | 52 ms | 66.64% |
| K03 Product listing [NFR-01] | 1397 | 4047 ms | 17487 ms | 29451 ms | 71.80% |
| K04 Login [NFR-02] | 1397 | 3771 ms | 16714 ms | 26764 ms | 72.87% |
| K05 Open basket [NFR-02] | 1396 | 3265 ms | 15859 ms | 28193 ms | 77.01% |
| K06 Add to basket [NFR-02] | 1396 | 4463 ms | 30002 ms | 30028 ms | 83.09% |
| K07 View basket [NFR-02] | 1393 | 3358 ms | 16393 ms | 27770 ms | 78.18% |
| S01 Home page + static files | 2639 | 140 ms | 190 ms | 320 ms | 58.85% |
| S02 App configuration | 2639 | 10 ms | 19 ms | 48 ms | 58.85% |
| S03 Product listing [NFR-01] | 2639 | 5269 ms | 18328 ms | 25580 ms | 62.86% |
| S04 Search by term [NFR-01] | 2637 | 5209 ms | 18451 ms | 27100 ms | 63.82% |
| S05 Product details (reviews) [NFR-01] | 2636 | 104 ms | 55 ms | 623 ms | 60.77% |
| S06 Search juice [NFR-01] | 2634 | 5023 ms | 18015 ms | 25492 ms | 64.81% |

## Errors (top 10)

| Count | Request -> response / failed check |
|---:|---|
| 4837 | B07 Product details (reviews) [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 4789 | B06 Product listing again [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 4773 | B05 Product details (reviews) [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 4709 | B04 Stock levels [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 4651 | B03 Product listing [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 4648 | B02 App configuration -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 4627 | B01 Home page + static files -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 1600 | S06 Search juice [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 1589 | S05 Product details (reviews) [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |
| 1564 | S04 Search by term [NFR-01] -> Non HTTP response code: org.apache.http.conn.HttpHostConnectException Expected HTTP 200 |

## Response time and errors by load level

x peak = active users x 0.050 (pacing 33 s vs 330 s in the model, 200 users = 1x peak).

| Active users | x peak | Requests/s | NFR-01 p95 | NFR-02 p95 | Error rate | Within NFR-01/02? |
|---:|---:|---:|---:|---:|---:|---|
| 1-25 | 1.3 | 4.2 | 52 ms | 36 ms | 0.00% | yes |
| 26-50 | 2.5 | 9.5 | 76 ms | 84 ms | 0.00% | yes |
| 51-75 | 3.8 | 14.8 | 77 ms | 92 ms | 0.00% | yes |
| 76-100 | 5.0 | 20.1 | 87 ms | 92 ms | 0.00% | yes |
| 101-125 | 6.3 | 25.7 | 108 ms | 179 ms | 0.00% | yes |
| 126-150 | 7.5 | 30.6 | 498 ms | 900 ms | 0.00% | yes |
| 151-175 | 8.8 | 28.6 | 6986 ms | 11123 ms | 0.05% | no |
| 176-200 | 10.0 | 20.9 | 17370 ms | 30029 ms | 0.62% | no |
| 201-225 | 11.3 | 20.7 | 21567 ms | 30029 ms | 0.82% | no |
| 226-250 | 12.5 | 20.3 | 24987 ms | 30029 ms | 1.07% | no |
| 251-275 | 13.8 | 19.2 | 27448 ms | 30029 ms | 1.54% | no |
| 276-300 | 15.0 | 20.0 | 30000 ms | 30031 ms | 4.67% | no |
| 301-325 | 16.3 | 20.2 | 30030 ms | 30031 ms | 12.68% | no |
| 326-350 | 17.5 | 20.5 | 30030 ms | 30031 ms | 13.39% | no |
| 351-375 | 18.8 | 19.2 | 30029 ms | 30031 ms | 14.75% | no |
| 376-400 | 20.0 | 18.9 | 30031 ms | 30031 ms | 27.87% | no |
| 401-425 | 21.3 | 19.0 | 30031 ms | 30031 ms | 54.08% | no |
| 426-450 | 22.5 | 81.4 | 11730 ms | 224 ms | 99.73% | no |
| 451-475 | 23.8 | 112.0 | 1 ms | 1 ms | 100.00% | no |
| 476-500 | 25.0 | 104.8 | 1 ms | 1 ms | 100.00% | no |
| hold at 500 | 25.0 | 106.1 | 1 ms | 1 ms | 100.00% | no |

**Breaking point:** the system stayed inside NFR-01/02 up to **150 users (about 7.5 x the launch-day peak)**. Highest successful throughput in any row: **30.6 requests/s**.

## Container resources (docker stats)

CPU avg 82%, max 109% - memory min 216 MB, max 1392 MB (258 samples).

> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.

