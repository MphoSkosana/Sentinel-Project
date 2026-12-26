#!/usr/bin/env bash
# WS6 — reproduce the ASVS Level 1 checks and the confirmed findings against a LOCAL Juice Shop.
# Runs entirely on the host with curl only (no Python, no Docker). Works in Git Bash (Windows),
# WSL, macOS and Linux.
#
# Usage:  bash verify-asvs.sh [base_url] [--junit <path>]
#   base_url     default http://localhost:3000
#   --junit      also write a JUnit XML of the results (import it into Xray like the other suites).
#                A security check that FAILS = the vulnerability is confirmed, so it shows as a
#                failed test case — which is the accurate record.
set -u

BASE="http://localhost:3000"
JUNIT=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --junit) JUNIT="${2:?--junit needs a path}"; shift 2 ;;
    *) BASE="$1"; shift ;;
  esac
done

CTRL=""
RESULTS=()   # each entry: "<control>|pass|<name>"  or  "<control>|fail|<name>"
pass() { printf '  [PASS] %s\n' "$1"; [ -n "$JUNIT" ] && RESULTS+=("$CTRL|pass|$1"); return 0; }
fail() { printf '  [FAIL] %s\n' "$1"; [ -n "$JUNIT" ] && RESULTS+=("$CTRL|fail|$1"); return 0; }
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
jstr() { grep -o "\"$1\":\"[^\"]*\"" | head -1 | sed "s/\"$1\":\"//;s/\"$//"; }   # string value of key $1
jnum() { grep -o "\"$1\":[0-9]*" | head -1 | sed "s/\"$1\"://"; }                   # number value of key $1
reg()  { curl -s -o /dev/null -X POST -H 'Content-Type: application/json' \
          -d "{\"email\":\"$1\",\"password\":\"$2\",\"passwordRepeat\":\"$2\",\"securityQuestion\":{\"id\":1},\"securityAnswer\":\"x\"}" \
          "$BASE/api/Users"; }
login_json() { curl -s -X POST -H 'Content-Type: application/json' \
          -d "{\"email\":\"$1\",\"password\":\"$2\"}" "$BASE/rest/user/login"; }

echo "Target: $BASE"
curl -sf "$BASE/rest/admin/application-version" >/dev/null || { echo "Juice Shop is not up at $BASE"; exit 1; }
R=$RANDOM$RANDOM

echo
echo "V2.1.1 Password length >= 12"; CTRL="ASVS.V2.1.1 Password policy"
c=$(code -X POST -H 'Content-Type: application/json' \
   -d "{\"email\":\"pw$R@urg.test\",\"password\":\"1\",\"passwordRepeat\":\"1\",\"securityQuestion\":{\"id\":1},\"securityAnswer\":\"x\"}" \
   "$BASE/api/Users")
[ "$c" = "201" ] && fail "1-char password accepted (HTTP $c) — F-05" || pass "short password rejected (HTTP $c)"

echo
echo "V4.2.1 No IDOR between users"; CTRL="ASVS.V4.2.1 Object-level access control"
EA="a$R@urg.test"; EB="b$R@urg.test"
reg "$EA" "Passw0rd!x"; reg "$EB" "Passw0rd!x"
LA=$(login_json "$EA" "Passw0rd!x"); TA=$(printf '%s' "$LA" | jstr token); BIDA=$(printf '%s' "$LA" | jnum bid)
BIDB=$(login_json "$EB" "Passw0rd!x" | jnum bid)
own=$(code -H "Authorization: Bearer $TA" "$BASE/rest/basket/$BIDA")
other=$(code -H "Authorization: Bearer $TA" "$BASE/rest/basket/$BIDB")
echo "  A->A basket HTTP $own ; A->B basket HTTP $other"
[ "$other" = "200" ] && fail "A can read B's basket — F-06" || pass "cross-user basket blocked"

echo
echo "V4.1.3 Function-level access control"; CTRL="ASVS.V4.1.3 Function-level access control"
uc=$(code -H "Authorization: Bearer $TA" "$BASE/api/Users")
n=$(curl -s -H "Authorization: Bearer $TA" "$BASE/api/Users" | grep -o '"email":"' | wc -l | tr -d ' ')
echo "  customer GET /api/Users HTTP $uc, user records returned: ~$n"
[ "$uc" = "200" ] && fail "customer can list all users — F-02" || pass "admin endpoint not reachable by customer"

echo
echo "V7.4.1 Generic error handling"; CTRL="ASVS.V7.4.1 Error handling"
body=$(curl -s -X POST -H 'Content-Type: application/json' -d '{}' "$BASE/rest/user/reset-password")
echo "$body" | grep -q "/juice-shop/" && fail "stack trace / server paths leaked — F-03" || pass "no stack trace in error"
echo "$body" | grep -qE "17[0-9]\.|192\.168\." && fail "internal IP leaked — F-04" || pass "no internal IP in error"

echo
echo "V14.4.3 Content-Security-Policy header"; CTRL="ASVS.V14.4.3 Security headers"
hdr=$(curl -s -D - -o /dev/null "$BASE/" | grep -i "content-security-policy")
[ -z "$hdr" ] && fail "no CSP header — F-09" || pass "CSP present"

echo
echo "Extra confirmed findings"; CTRL="Findings"
# F-01 client-controlled admin role
ar=$(curl -s -X POST -H 'Content-Type: application/json' \
   -d "{\"email\":\"adm$R@urg.test\",\"password\":\"Passw0rd!x\",\"passwordRepeat\":\"Passw0rd!x\",\"role\":\"admin\",\"securityQuestion\":{\"id\":1},\"securityAnswer\":\"x\"}" \
   "$BASE/api/Users" | jstr role)
echo "  registered role returned by API: ${ar:-<none>}"
[ "$ar" = "admin" ] && fail "client set role=admin — F-01" || pass "role not client-controlled"
# F-07 user enumeration
known=$(curl -s "$BASE/rest/user/security-question?email=admin@juice-sh.op")
unknown=$(curl -s "$BASE/rest/user/security-question?email=nope$R@nope.test")
echo "  known email   -> $(printf '%s' "$known" | cut -c1-45)"
echo "  unknown email -> $(printf '%s' "$unknown" | cut -c1-45)"
if printf '%s' "$known" | grep -q '"question"' && ! printf '%s' "$unknown" | grep -q '"question"'; then
  fail "security-question reveals which emails exist — F-07"
else
  pass "security-question does not distinguish known/unknown emails"
fi
# F-08 sensitive files in /ftp
ftp=$(code "$BASE/ftp/acquisitions.md")
echo "  GET /ftp/acquisitions.md HTTP $ftp"
[ "$ftp" = "200" ] && fail "confidential file downloadable — F-08" || pass "/ftp file not served"
echo
echo "Done."

# ---- optional JUnit output ----
if [ -n "$JUNIT" ]; then
  esc() { printf '%s' "$1" | sed 's/&/\&amp;/g; s/</\&lt;/g; s/>/\&gt;/g; s/"/\&quot;/g'; }
  total=${#RESULTS[@]}; fails=0
  for r in "${RESULTS[@]}"; do [ "${r#*|}" != "${r#*|fail|}" ] && fails=$((fails+1)); done
  mkdir -p "$(dirname "$JUNIT")"
  {
    printf '<?xml version="1.0" encoding="UTF-8"?>\n'
    printf '<testsuites>\n'
    printf '  <testsuite name="Security - ASVS L1 and confirmed findings" tests="%s" failures="%s">\n' "$total" "$fails"
    for r in "${RESULTS[@]}"; do
      ctrl="${r%%|*}"; rest="${r#*|}"; status="${rest%%|*}"; name="${rest#*|}"
      printf '    <testcase classname="%s" name="%s">' "$(esc "$ctrl")" "$(esc "$name")"
      if [ "$status" = "fail" ]; then
        printf '<failure message="%s">Confirmed on %s</failure>' "$(esc "$name")" "$(esc "$BASE")"
      fi
      printf '</testcase>\n'
    done
    printf '  </testsuite>\n'
    printf '</testsuites>\n'
  } > "$JUNIT"
  echo "JUnit written to $JUNIT ($total checks, $fails failed)"
fi
