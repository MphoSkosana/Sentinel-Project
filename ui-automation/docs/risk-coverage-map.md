# Automation coverage map (D4.4)

Product risks for the URG Web Store, and the automated UI tests that cover them. Each test name carries its risk tag (for example `@PR-03`), so `npx playwright test --grep @PR-03` runs one risk.

| Risk | Description | Level | UI tests (`tests/`) | BDD scenarios (`features/`) |
|---|---|---|---|---|
| PR-01 | Genuine customers cannot create an account | High | TC-REG-001, TC-REG-031 (5 chars), TC-REG-034 (40 chars) | Register with a valid email and password; Password length boundaries (5, 40) |
| PR-02 | Duplicate or malformed accounts are created | High | TC-REG-003, 004, 006, 007, 008, 009, 010, 012, 039, 040 | An email that is already registered is refused; An email address in the wrong format is rejected |
| PR-03 | Weak or out-of-range passwords are accepted | High | TC-REG-030, 035, 037, 038 | Password length boundaries (4, 41); Passwords that do not match are rejected |
| PR-04 | Registered customers cannot log in | High | TC-REG-002 | Log in with valid credentials |
| PR-05 | Login reveals whether an email is registered, or exposes the password | Medium | TC-REG-017, TC-REG-018, password field is masked | Wrong password and unknown email give the same message |
| PR-06 | Logging out does not end the session | High | logout ends the session in the browser | - |
| PR-07 | Product search returns wrong or no results | High | search returns only matching products; search with no match tells the customer | - |
| PR-08 | Basket loses items or miscalculates totals | High | items added via API appear with their quantity; increasing quantity updates the total; removing an item | - |
| PR-09 | Account pages are reachable without logging in | High | saved addresses page is refused to a logged-out visitor | - |
| PR-10 | Saved delivery addresses are missing or shown to the wrong customer | Medium | address created via API is listed for its owner; a new customer has no saved addresses | - |

**Totals per browser:** 30 UI tests and 10 BDD scenarios (4 registration scenarios, a 4-row Scenario Outline for password length, and 2 login scenarios), so 40 tests per browser and 120 across Chromium, Firefox and WebKit.

## Known failing tests

| Test | What happens | Defect |
|---|---|---|
| TC-REG-004 registered email in different letter case is refused | Registration succeeds: the upper-case version of an existing email creates a second account | _log in Xray and add the key here_ |
