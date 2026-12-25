# STRIDE threat model: URG Web Store and JuiceBot

System under test: OWASP Juice Shop **v20.5.0** (URG Web Store), with the JuiceBot support chatbot. This model maps the data flows, marks the trust boundaries, and lists the threats per element using STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege). Threats marked **[confirmed]** were proven in testing (see `security-test-report.md`).

## 1. System overview

| Element | Description | Trust level |
|---|---|---|
| Customer browser (Angular SPA) | Runs on the shopper's device; holds the JWT in browser storage | Untrusted |
| Attacker | Any unauthenticated or authenticated party acting in bad faith | Untrusted |
| REST API (Node.js/Express) | All business logic: auth, products, basket, orders, admin | Trusted (the asset to protect) |
| JuiceBot (LLM chatbot) | Answers questions; may call tools and read product data (RAG) | Partially trusted |
| SQLite database | Users, products, baskets, orders, feedback | Trusted |
| File store (`/ftp`, uploads) | Static and uploaded files | Trusted |
| Third-party / LLM provider | External model API behind JuiceBot | External |

## 2. Data flow diagram with trust boundaries

```mermaid
flowchart TB
    subgraph internet["Internet (untrusted zone)"]
        U["Customer browser<br/>(Angular SPA)"]
        A["Attacker"]
    end

    subgraph dmz["Application host — trust boundary"]
        API["REST API<br/>(Node.js / Express)"]
        BOT["JuiceBot<br/>(LLM orchestration)"]
    end

    subgraph data["Data zone — trust boundary"]
        DB[("SQLite DB<br/>users, orders, baskets")]
        FS[("File store<br/>/ftp, uploads")]
    end

    subgraph ext["External zone"]
        LLM["LLM provider API"]
    end

    U -->|"1 HTTPS: login, browse, basket, checkout<br/>(JWT bearer)"| API
    A -.->|"2 malicious requests,<br/>injection, IDOR"| API
    API -->|3 SQL queries| DB
    API -->|4 read/write files| FS
    U -->|5 chat messages| BOT
    BOT -->|6 retrieves product data RAG| DB
    BOT -->|7 prompt + context| LLM
    LLM -->|8 completion| BOT
    BOT -->|9 answer| U

    classDef boundary fill:#f6f8fa,stroke:#999;
```

**Trust boundaries** (where data crosses from a less trusted zone to a more trusted one; each is a place to validate and authorize):
- **B1 — Internet → Application host** (flows 1, 2, 5): every request from a browser or attacker. All input validation, authentication and authorization live here.
- **B2 — Application host → Data zone** (flows 3, 4, 6): queries and file access. Parameterisation and path checks live here.
- **B3 — Application host → External LLM** (flows 7, 8): untrusted content (e.g. product reviews pulled by RAG) reaches the model, and the model's output returns. Prompt-injection defence lives here.

## 3. STRIDE analysis per element

### 3.1 REST API (boundary B1) — the core asset

| STRIDE | Threat | Status |
|---|---|---|
| **S**poofing | Weak password policy lets anyone create accounts with a 1-character password; user enumeration via the security-question endpoint reveals which emails exist | **[confirmed]** F-02, F-07 |
| **T**ampering | JWT is signed with RS256 and tampering is rejected (good), but the basket, address and quantity accept invalid values (quantity 0 / −1) | partly confirmed (WS3 defects) |
| **R**epudiation | Limited server-side audit logging; actions like order placement are hard to attribute after the fact | design risk |
| **I**nformation disclosure | Stack traces with absolute server paths returned on error; internal IPs leaked; all users listable by any customer | **[confirmed]** F-03, F-04, F-05 |
| **D**enial of service | Single Node.js process with no rate limiting; overload exhausts the heap and crashes (see WS5 performance report §5.1) | **[confirmed]** (WS5) |
| **E**levation of privilege | Client-controlled role at registration; horizontal access to other customers' baskets (IDOR) | **[confirmed]** F-01, F-06 |

### 3.2 JuiceBot (boundary B3)

| STRIDE | Threat | Status |
|---|---|---|
| **S**poofing | A user could impersonate the system by injecting instructions the model obeys | to be tested in WS7 |
| **T**ampering | Indirect prompt injection: instructions hidden in a product review that RAG retrieves alter the bot's behaviour | WS7 |
| **I**nformation disclosure | System-prompt extraction; the bot revealing other customers' data via tool calls | WS7 |
| **E**levation of privilege | Discount or policy manipulation through conversation | WS7 |

> JuiceBot's threats are enumerated here so the model is complete; they are **tested and evidenced in WS7 (D9.1 AI test report)**, not in this workstream.

### 3.3 Data zone (boundary B2)

| STRIDE | Threat | Status |
|---|---|---|
| **I**nformation disclosure | Confidential files served from `/ftp` (e.g. a document marked "confidential, do not distribute") | **[confirmed]** F-08 |
| **T**ampering | SQL injection in search / login would allow data tampering | candidate (active scan + manual) |

## 4. Priority of threats

Ranked by business impact to a non-technical CIO:
1. **Customers can read each other's data** (IDOR on baskets; any customer can list every user). → loss of customer trust, privacy-law exposure.
2. **Anyone can register as an administrator** (client-controlled role). → full compromise of the shop.
3. **The shop can be taken down by a traffic burst** (no rate limiting; crash). → lost sales during the launch it is being built for.
4. **Confidential business documents are downloadable** from `/ftp`. → leak of acquisition plans.
5. **Error pages and headers leak internal details** that help an attacker. → makes every other attack easier.

## 5. AI use

Drafted with an AI assistant from the Juice Shop v20.5.0 architecture and the findings proven in `security-test-report.md`. Every threat marked **[confirmed]** was verified by hand against a local instance; diagrams and the untested JuiceBot rows were reviewed by the tester. No scanning or attacks were run against anything other than the local target.
