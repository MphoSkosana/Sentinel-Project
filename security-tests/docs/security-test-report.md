# D8.1 Security test report: URG Web Store

| | |
|---|---|
| System under test | URG Web Store = OWASP Juice Shop **v20.5.0** (local Docker instance only) |
| Tools | OWASP ZAP 2.17.1 (baseline + authenticated active scan), browser DevTools, `curl`, hand-written checks |
| Scope | `http://localhost:3000` on the tester's own machine. No external or shared system was touched. |
| Standards | OWASP ASVS 4.0.3 Level 1; STRIDE threat model |
| Date | _fill in your run date_ |
| Author | _your name_ (WS6) |

## 1. Executive summary (for the CIO)

We security-tested the new web store on an isolated copy. **We confirmed 9 distinct vulnerabilities**, four of them **High**. In plain terms:

- **Any shopper can read other shoppers' baskets, and can download the list of every registered customer.** This is a privacy breach that, in South Africa, engages POPIA.
- **Anyone can create an administrator account through the public sign-up**, which would hand an attacker full control of the shop.
- **A confidential business document** ("Planned Acquisitions", marked *do not distribute*) **is downloadable without logging in.**
- **The site hands attackers a map of its own internals** through detailed error pages and missing security headers, which makes every other attack easier.

Under the project's own rule — *no open Critical or High findings at go-live* — **this build must not go live.** Section 4 chains three of the findings into a single realistic attack to show the combined impact. Section 7 lists what to fix first.

**Finding count:** 4 High, 2 Medium, 3 Low. Pass bar (≥3 distinct vulnerabilities): **met**. Distinction bar (chain ≥2 findings): **met** (§4).

## 2. How we tested

1. **Threat model first.** We built a STRIDE model with data-flow diagrams and trust boundaries (`threat-model-STRIDE.md`) to decide where to look.
2. **ASVS Level 1.** We picked 5 Level 1 controls and verified each with a reproducible command (`asvs-L1-verification.md`, script `verify-asvs.sh`). All five failed.
3. **OWASP ZAP baseline scan** (passive, in CI): spiders the site and inspects responses without attacking. See `.github/workflows/security-baseline.yml`.
4. **OWASP ZAP authenticated active scan** (local only): logs in with a real token injected into every request, then actively probes for injection and other flaws.
5. **Manual verification.** Every scanner alert was triaged true/false positive by hand, and the access-control and business-logic flaws (which scanners miss) were proven with `curl`.

All commands run against the local target are in `security-tests/scripts/` and the captured output in `security-tests/evidence/`.

## 3. Confirmed findings

Severity uses likelihood × impact. Each finding has a reproduction that a developer who has never seen it can follow.

| ID | Finding | OWASP Top 10 (2021) | Severity |
|---|---|---|---|
| F-01 | Privilege escalation: client sets `role: admin` at registration | A01 Broken Access Control | **High** |
| F-02 | Broken access control: any customer can list all users | A01 | **High** |
| F-06 | IDOR: a customer can read another customer's basket | A01 | **High** |
| F-08 | Sensitive file exposure: confidential docs served from `/ftp` | A01 / A05 | **High** |
| F-03 | Verbose errors leak stack traces and server file paths | A05 Security Misconfiguration | **Medium** |
| F-05 | Weak password policy: 1-character passwords accepted | A07 Identification & Auth Failures | **Medium** |
| F-04 | Information disclosure: internal IP addresses in responses | A05 | **Low** |
| F-07 | User enumeration via the security-question endpoint | A07 | **Low** |
| F-09 | Missing security headers (no CSP, no X-Content-Type-Options) | A05 | **Low** |

---

### F-01 — Anyone can register an administrator account (High)

**Impact:** full control of the shop — an attacker can see and change all orders, users and products.

**Precondition:** none. Public registration endpoint.

**Steps:**
```bash
curl -s -X POST -H 'Content-Type: application/json' \
  -d '{"email":"attacker@evil.test","password":"Passw0rd!x","passwordRepeat":"Passw0rd!x","role":"admin","securityQuestion":{"id":1},"securityAnswer":"x"}' \
  http://localhost:3000/api/Users
```
**Expected:** the server ignores any client-supplied role and creates a normal customer.
**Actual:** the response shows `"role":"admin"`. The role is taken from the request body.

---

### F-02 — Any customer can list every user (High)

**Impact:** an attacker with one ordinary account downloads every customer's email, role and last-login IP. Privacy breach (POPIA).

**Precondition:** any logged-in customer.

**Steps:**
```bash
curl -s -H "Authorization: Bearer <customer token>" http://localhost:3000/api/Users
```
**Expected:** `403 Forbidden` — listing users is an admin function.
**Actual:** `200 OK` with the full array of users. Without a token the endpoint returns `401`, so it is authenticated but not authorized by role.

---

### F-06 — A customer can read another customer's basket (High, IDOR)

**Impact:** customers can see each other's shopping data by changing a number in the URL.

**Precondition:** two customer accounts (A and B).

**Steps:** logged in as A, request B's basket id:
```bash
curl -s -H "Authorization: Bearer <A token>" http://localhost:3000/rest/basket/<B basket id>
```
**Expected:** `401/403` — A may only read A's own basket.
**Actual:** `200 OK` returning B's basket contents. No ownership check.

---

### F-08 — Confidential files downloadable from /ftp (High)

**Impact:** business-confidential documents leak to anyone, unauthenticated.

**Precondition:** none.

**Steps:**
```bash
curl http://localhost:3000/ftp/acquisitions.md
```
**Expected:** `/ftp` not browsable; confidential files not served.
**Actual:** the directory lists many files, and `acquisitions.md` downloads. It begins: *"# Planned Acquisitions > This document is confidential! Do not distribute!"*

> Note: we did **not** use the published Juice Shop challenge trick to fetch the `.bak`/binary files behind a filename filter; that would be a walkthrough solution. The exposure of the directory and the plainly served confidential document is enough to prove the finding.

---

### F-03 — Verbose error pages leak internal detail (Medium)

**Impact:** gives an attacker the framework, versions and server file layout, which speeds up other attacks.

**Steps:**
```bash
curl -s -X POST -H 'Content-Type: application/json' -d '{}' http://localhost:3000/rest/user/reset-password
```
**Expected:** a generic error with no internal detail.
**Actual:** `500` with an HTML stack trace including absolute paths such as `/juice-shop/build/routes/resetPassword.js:57`.

---

### F-05 — Weak password policy (Medium)

**Steps:** register with `"password":"1"` → `201 Created`. A 1-character password is accepted (empty is rejected). **Expected:** reject passwords under the policy length (ASVS L1 ≥ 12).

---

### F-04 — Internal IP disclosure (Low)

The reset-password error page and `/rest/admin/application-configuration` expose internal addresses (e.g. `172.17.0.1`, `192.168.99.100`). **Expected:** no internal network detail in responses.

---

### F-07 — User enumeration (Low)

```bash
curl "http://localhost:3000/rest/user/security-question?email=admin@juice-sh.op"   # returns the question
curl "http://localhost:3000/rest/user/security-question?email=notreal@nope.test"    # returns {}
```
A different response for real vs. unknown emails lets an attacker build a list of valid accounts. **Expected:** the same response for both.

---

### F-09 — Missing security headers (Low)

No `Content-Security-Policy` header; `X-Content-Type-Options` missing on several responses. **Expected:** CSP set and `nosniff` everywhere. Reduces defence-in-depth against XSS and MIME sniffing.

## 4. Exploit chain (distinction bar)

A single attacker can combine three findings into a serious, realistic attack — no admin credentials needed at the start:

```mermaid
flowchart LR
    S["Start:<br/>no account"] --> E["F-07<br/>enumerate valid<br/>customer emails"]
    E --> A["F-02<br/>with any free account,<br/>download all users<br/>(emails, roles, last-login IP)"]
    A --> I["F-06<br/>read targeted customers'<br/>baskets by id (IDOR)"]
    A --> P["F-01<br/>register a new<br/>admin account"]
    P --> T["Full compromise:<br/>all orders, users, products"]
```

**Narrative:**
1. **F-07** — the attacker confirms which emails are real customers.
2. **F-02** — the attacker signs up for a free account and pulls the entire user list, learning who the administrators are and each user's last-login IP.
3. **F-06** — using the ids learned, the attacker reads specific customers' baskets (what they are buying, quantities).
4. **F-01** — independently, the attacker registers a brand-new **admin** account through the same public sign-up and now controls the shop.

**Combined impact:** starting from zero access, an attacker reaches full administrative control **and** a complete dump of customer data. Individually these might be argued down; chained, they are a business-ending breach. This is why broken access control (A01) is the top risk for this build.

## 5. ZAP baseline scan (CI) — triage

The passive baseline scan raised 11 warning types (0 fails, 51 passing rules). Every alert was triaged:

| Alert | Risk (ZAP) | Triage | Note |
|---|---|---|---|
| CSP header not set (10038) | Medium | **True positive** | = F-09 |
| Cross-domain misconfiguration `ACAO: *` (10098) | Medium | **True positive** | API returns `Access-Control-Allow-Origin: *` |
| Off-site redirect (10028) | High | **False positive** | `/redirect?to=` only allows an allow-listed set; an unlisted URL returns `406`. Confirmed by hand. |
| Missing anti-clickjacking (10020) | Medium | **Partly TP** | main app sets `X-Frame-Options`; only the `socket.io` polling endpoints lack it |
| Session ID in URL (3) | Medium | **False positive** | the `sid` is a Socket.IO transport id, not an auth session; the JWT is a bearer token |
| Application error disclosure (90022) | Low | **True positive** | = F-03 |
| Private IP disclosure (2) | Low | **True positive** | = F-04 |
| Timestamp disclosure (10096) | Low | **False positive** | the "timestamps" are numeric values in product data, not secrets |
| X-Content-Type-Options missing (10021) | Low | **True positive** | = F-09 |
| Sensitive info in URL (10024) | Info | **True positive** | email passed in the query string = F-07 |
| Modern web application (10109) | Info | **Not a vuln** | informational only |

The HTML and JSON scan outputs are in `security-tests/zap/`.

## 6. ZAP authenticated active scan (local)

Run locally with a logged-in customer token injected into every request (replacer rule), then an active scan capped at 10 minutes. The spider found 133 URLs. Raw output: `security-tests/zap/fullscan.html` and `fullscan.json`.

| Alert | Risk | Triage |
|---|---|---|
| Content Security Policy header not set (10038) | Medium | **True positive** = F-09 |
| Cross-domain misconfiguration `ACAO: *` (10098) | Medium | **True positive** (CORS wide open) |
| Modern web application (10109) | Info | not a vulnerability |
| User-agent fuzzer (10104) | Info | no differing responses — nothing found |

**The important result is what the active scanner did *not* find.** The authenticated active scan surfaced only the two header/CORS issues already known from the baseline. It did **not** find the four High-severity flaws (F-01, F-02, F-06, F-08), because those are **access-control and business-logic** vulnerabilities: the request is perfectly well-formed, so an automated scanner that looks for injection and malformed input walks straight past them.

This is the headline lesson for the client: **an automated scan alone would have reported this build as nearly clean.** The serious, business-ending vulnerabilities were found only by manual testing that understood the application's logic (who should be allowed to do what). A security sign-off based on a scanner's "no high findings" would have been dangerously wrong here.

## 7. Recommendations (what to fix, in order)

| Priority | Fix | Clears |
|---|---|---|
| 1 | Enforce server-side authorization on every object and function: check ownership on `/rest/basket/{id}`, restrict `/api/Users` to admins, and **never** accept a client-supplied `role` | F-01, F-02, F-06 |
| 2 | Remove confidential files from the web-served `/ftp` path; serve only what must be public | F-08 |
| 3 | Return generic error pages; log detail server-side only | F-03, F-04 |
| 4 | Enforce a password policy (length ≥ 12) and return identical responses for known/unknown emails | F-05, F-07 |
| 5 | Add security headers: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`; tighten CORS | F-09 |

Re-test after fixes before go-live. None of the four High findings may remain open.

## 8. AI use

The threat model, ASVS checks, scan configuration and this report were drafted with an AI assistant. **Every finding was then proven by the tester by running the commands shown against a local Juice Shop v20.5.0**, and the output is saved under `security-tests/evidence/` and `security-tests/zap/`. Scanner alerts were triaged by hand, not taken at face value (§5). No published Juice Shop walkthrough was used, and nothing but the local target was tested. Severity ratings and the business-impact wording were reviewed by the tester.
