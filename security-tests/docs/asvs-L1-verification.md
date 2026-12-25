# OWASP ASVS Level 1 verification: 5 controls

Five controls from the OWASP Application Security Verification Standard (ASVS) **v4.0.3, Level 1**, verified against OWASP Juice Shop **v20.5.0** on a local instance. Each is marked **Pass**, **Fail** or **N/A** with evidence that anyone can reproduce.

How the checks were run: `docker run -d --name juice-shop -p 3000:3000 bkimminich/juice-shop:v20.5.0`, then the commands below against `http://localhost:3000`. The exact commands are in `security-tests/scripts/verify-asvs.sh`.

| # | ASVS control | Requirement (L1) | Result |
|---|---|---|---|
| 1 | **V2.1.1** Password security | Passwords must be at least 12 characters | **FAIL** |
| 2 | **V4.2.1** Operation-level access control | Users cannot access other users' data by changing an identifier (no IDOR) | **FAIL** |
| 3 | **V4.1.3** Function-level access control | The principle of least privilege exists; a normal user cannot reach admin functions | **FAIL** |
| 4 | **V7.4.1** Error handling | A generic message is shown on error; no stack traces or internal detail reach the user | **FAIL** |
| 5 | **V14.4.3** HTTP security headers | A Content-Security-Policy header is set | **FAIL** |

---

### Control 1 — V2.1.1 Password length (FAIL)

**Requirement:** user-set passwords are at least 12 characters.

**Test:** register with a 1-character password.
```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST -H 'Content-Type: application/json' \
  -d '{"email":"pwtest@urg.test","password":"1","passwordRepeat":"1","securityQuestion":{"id":1},"securityAnswer":"x"}' \
  http://localhost:3000/api/Users
```
**Evidence:** returns `201 Created`. The account is created with a 1-character password. (An empty password returns `400`, so there is a presence check but no length policy.)

**Verdict: FAIL.** No minimum length is enforced. → finding **F-07**.

---

### Control 2 — V4.2.1 No IDOR between users (FAIL)

**Requirement:** a user cannot read another user's objects by changing an id.

**Test:** register users A and B, log in as A, request B's basket by its id.
```bash
# (full script in verify-asvs.sh) — log in as A, get A's token; create B, note B's basket id
curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $TOKEN_A" http://localhost:3000/rest/basket/$BID_B
```
**Evidence:** A reading A's own basket returns `200`; A reading **B's** basket also returns `200` and returns B's items. There is no ownership check on `/rest/basket/{id}`.

**Verdict: FAIL.** Horizontal access control is missing. → finding **F-06**.

---

### Control 3 — V4.1.3 Least privilege / function-level access (FAIL)

**Requirement:** a normal user cannot reach administrative functions.

**Test:** as an ordinary customer, call the user-list endpoint.
```bash
curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $CUSTOMER_TOKEN" http://localhost:3000/api/Users
```
**Evidence:** returns `200` and the full list of all users (id, email, role, `lastLoginIp`, profile image). A customer account can enumerate every account on the platform. Without a token the same call returns `401`, so the endpoint is authenticated but not authorized by role.

**Verdict: FAIL.** No role check on an administrative data endpoint. → finding **F-05**.

---

### Control 4 — V7.4.1 Generic error handling (FAIL)

**Requirement:** the application returns a generic message and does not leak internal detail on error.

**Test:** trigger a server error.
```bash
curl -s -X POST -H 'Content-Type: application/json' -d '{}' http://localhost:3000/rest/user/reset-password
```
**Evidence:** returns `500` with an HTML error page that contains a full stack trace and absolute server paths, e.g.:
```
/juice-shop/build/routes/resetPassword.js:57
/juice-shop/node_modules/express/lib/router/layer.js:95
```
The page title also reflects the caller's IP. This reveals the framework, file layout and version to an attacker.

**Verdict: FAIL.** Internal detail is disclosed on error. → finding **F-03** (and the private-IP leak **F-04**).

---

### Control 5 — V14.4.3 Content-Security-Policy header (FAIL)

**Requirement:** a Content-Security-Policy header is sent to limit where scripts and resources may load from.

**Test:**
```bash
curl -s -D - -o /dev/null http://localhost:3000/ | grep -i "content-security-policy"
```
**Evidence:** no `Content-Security-Policy` header is returned (the grep finds nothing). `X-Content-Type-Options` is also missing on several responses. This was also flagged by the ZAP baseline scan (alert 10038).

**Verdict: FAIL.** No CSP is set, so the app has no defence-in-depth against cross-site scripting. → finding **F-09**.

---

## Summary

All five Level 1 controls **failed**. This is expected for Juice Shop, which is deliberately insecure, but each failure is a real, reproducible gap mapped to a finding in the security test report. For a real client, these five alone would block a go-live under the project's rule "no open Critical or High findings at go-live".

## AI use

The control selection, test commands and this write-up were drafted with an AI assistant and then **run by the tester against a local instance**; every result above is copied from real command output. The reproduction script `verify-asvs.sh` lets anyone re-run them. No testing was done against any system other than the local target.
