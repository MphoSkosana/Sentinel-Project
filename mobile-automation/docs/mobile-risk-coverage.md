# Mobile risk coverage map (WS4)

| Risk ID | Risk | Priority | Tests |
|---|---|---|---|
| MR-01 | Customer cannot log in / logged-in state is lost (deep-dive area A) | High | MOB-01, MOB-02, MOB-03, MOB-07, MOB-09 |
| MR-02 | Login leaks which accounts exist, or a locked account gets in | High | MOB-04, MOB-05, MOB-06 |
| MR-03 | Mobile keyboard behaviour (autocomplete adds a trailing space) blocks login | Medium | MOB-08 |
| MR-04 | Wrong quantity, price or total in the cart | High | MOB-10, MOB-11, MOB-12, MOB-13, MOB-14 |
| MR-05 | Catalogue sorting misleads customers | Low | MOB-15 |
| MR-06 | Customer cannot complete a purchase | High | MOB-16, MOB-17 |
| MR-07 | Interruptions (call, notification, app switch) lose the cart | Medium | MOB-18 |
| MR-08 | Old or malformed deep links (marketing SMS, shared links) crash the app | Medium | MOB-19, MOB-20 |
| MR-09 | App is slow to start or uses too much memory on mid-range phones (NFR-08) | Medium | `scripts/cold-start.mjs`, `scripts/resource-sample.mjs`, Android Studio profiler |
