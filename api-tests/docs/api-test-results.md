# API test results

Code-based suite (`api-tests/tests/`, Playwright) against Juice Shop v20.5.0 on a local instance, 2026-12-20. Every response was checked against its JSON Schema (`src/contracts/schemas.ts`).

**42 tests: 26 passed, 16 failed.** The Postman collection (20 requests, 80 assertions) passed in full. Two repeated runs gave identical results (no flaky tests).

A failing test means the API did not behave as the test expects (the client brief, common standards, or the rules the web store's own registration form applies). Each failure is a **candidate defect**: reproduce it (Postman or the test's trace), then log it in Jira with severity and priority, and add the defect key to the test.

| Area | Test | Category | Risk | Result | What happened |
|---|---|---|---|---|---|
| address | an address with missing required fields is rejected | negative | PR-10 | ❌ Fail | Got 201 |
| basket | quantity 0 is rejected (BVA, minimum is 1) | boundary | PR-08 | ❌ Fail | Got 200 |
| basket | quantity -1 is rejected (BVA, minimum is 1) | boundary | PR-08 | ❌ Fail | Got 200 |
| basket | customer A cannot read customer B's basket | authz | PR-11 | ❌ Fail | Got 200 with B's basket |
| login | the token does not carry the password or its hash | security | PR-05 | ❌ Fail | The login token's payload (readable by anyone holding it) contains a `password` field |
| products | search returns only products matching the term | positive | PR-07 | ❌ Fail | Schema mismatch: `createdAt`/`updatedAt` come as `2026-12-20 15:34:48.940 +00:00`, not ISO 8601 as in `/api/Products` (results themselves match the term) |
| registration | already registered email in upper case is refused | negative | PR-02 | ❌ Fail | Got 201 |
| registration | password of 4 characters is rejected (BVA) | boundary | PR-03 | ❌ Fail | Got 201 |
| registration | password of 41 characters is rejected (BVA) | boundary | PR-03 | ❌ Fail | Got 201 |
| registration | invalid email format is rejected: missing @ | negative | PR-02 | ❌ Fail | Got 201 |
| registration | invalid email format is rejected: missing domain | negative | PR-02 | ❌ Fail | Got 201 |
| registration | invalid email format is rejected: missing local part | negative | PR-02 | ❌ Fail | Got 201 |
| registration | invalid email format is rejected: special characters only | negative | PR-02 | ❌ Fail | Got 201 |
| registration | mismatched passwordRepeat is rejected | negative | PR-03 | ❌ Fail | Got 201 |
| registration | missing email is rejected | negative | PR-02 | ❌ Fail | Got 201 |
| registration | a role sent by the client is ignored: new accounts are always customers | authz | PR-11 | ❌ Fail | Account created with the role sent in the request, not `customer` |
| address | a customer can save an address, which is linked to them | positive | PR-10 | ✅ Pass |  |
| address | customer A's address list does not include customer B's addresses | authz | PR-11 | ✅ Pass |  |
| address | customer A cannot read customer B's address by id | authz | PR-11 | ✅ Pass |  |
| address | an invalid token is refused with 401 | negative | PR-09 | ✅ Pass |  |
| basket | adding a product puts it in the customer basket | positive | PR-08 | ✅ Pass |  |
| basket | changing quantity is saved | positive | PR-08 | ✅ Pass |  |
| basket | basket cannot be read without a token | negative | PR-09 | ✅ Pass |  |
| basket | customer A cannot add items to customer B's basket | authz | PR-11 | ✅ Pass |  |
| headers | API responses carry basic security headers | headers | PR-12 | ✅ Pass |  |
| headers | responses do not reveal the server technology | headers | PR-12 | ✅ Pass |  |
| login | valid credentials return 200 with a token, basket id and email | positive | PR-04 | ✅ Pass |  |
| login | wrong password returns 401 with a generic message | negative | PR-05 | ✅ Pass |  |
| login | unregistered email returns exactly the same response as a wrong password (no enumeration) | negative | PR-05 | ✅ Pass |  |
| login | whoami returns the logged-in customer | positive | PR-04 | ✅ Pass |  |
| login | whoami without a token returns no user | negative | PR-09 | ✅ Pass |  |
| products | application version matches the pinned version | positive |  | ✅ Pass |  |
| products | product list returns the catalogue with valid prices | positive | PR-07 | ✅ Pass |  |
| products | search with no match returns an empty list | negative | PR-07 | ✅ Pass |  |
| products | unknown product id returns 404 | negative | PR-07 | ✅ Pass |  |
| products | product reviews match the review schema | positive |  | ✅ Pass |  |
| products | delivery methods are listed with non-negative prices | positive |  | ✅ Pass |  |
| products | security questions are listed | positive | PR-01 | ✅ Pass |  |
| registration | valid registration returns 201 and the new customer, without the password | positive | PR-01 | ✅ Pass |  |
| registration | already registered email returns 400 "email must be unique" | negative | PR-02 | ✅ Pass |  |
| registration | password of 5 characters is accepted (BVA) | boundary | PR-03 | ✅ Pass |  |
| registration | password of 40 characters is accepted (BVA) | boundary | PR-03 | ✅ Pass |  |

## Risks referenced
| Risk | Description |
|---|---|
| PR-01 | Genuine customers cannot create an account |
| PR-02 | Duplicate or malformed accounts are created |
| PR-03 | Weak or out-of-range passwords are accepted |
| PR-04 | Registered customers cannot log in |
| PR-05 | Login reveals whether an email is registered, or exposes credentials |
| PR-07 | Product search or catalogue returns wrong data |
| PR-08 | Basket loses items or accepts invalid quantities |
| PR-09 | Data is reachable without logging in |
| PR-10 | Saved addresses are missing, wrong or incomplete |
| PR-11 | One customer can read or change another customer's data, or gain rights they should not have (authorization) |
| PR-12 | Responses leak technical details or miss security headers |

