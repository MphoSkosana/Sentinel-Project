#!/usr/bin/env bash
# WS6 — OWASP ZAP authenticated full (active) scan against a LOCAL Juice Shop only.
# It creates a throwaway user, logs in, and injects that bearer token into every request
# so ZAP can reach logged-in endpoints. Output: HTML + JSON report under security-tests/zap/.
#
# Usage:  ./run-zap-auth.sh [base_url]      (default http://localhost:3000)
# Needs:  Docker, and Juice Shop already running at base_url.
set -euo pipefail
BASE="${1:-http://localhost:3000}"
HOSTPORT="${BASE#http://}"
DIR="$(cd "$(dirname "$0")/.." && pwd)/zap"
mkdir -p "$DIR"

echo "Checking target $BASE ..."
curl -sf "$BASE/rest/admin/application-version" >/dev/null || { echo "Juice Shop is not up at $BASE"; exit 1; }

echo "Creating a throwaway account and logging in ..."
E="zapauth$RANDOM@urg.test"; P="Passw0rd!x"
curl -s -o /dev/null -X POST -H 'Content-Type: application/json' \
  -d "{\"email\":\"$E\",\"password\":\"$P\",\"passwordRepeat\":\"$P\",\"securityQuestion\":{\"id\":1},\"securityAnswer\":\"x\"}" \
  "$BASE/api/Users"
TOKEN=$(curl -s -X POST -H 'Content-Type: application/json' -d "{\"email\":\"$E\",\"password\":\"$P\"}" \
  "$BASE/rest/user/login" | python3 -c "import json,sys;print(json.load(sys.stdin)['authentication']['token'])")
[ -n "$TOKEN" ] || { echo "Login failed"; exit 1; }
echo "Token obtained (${#TOKEN} chars). It is NOT written to disk in the committed tree."

# Replacer rule: add 'Authorization: Bearer <token>' to every request ZAP sends.
ZCONF="-config replacer.full_list(0).description=auth \
-config replacer.full_list(0).enabled=true \
-config replacer.full_list(0).matchtype=REQ_HEADER \
-config replacer.full_list(0).matchstr=Authorization \
-config replacer.full_list(0).regex=false \
-config replacer.full_list(0).replacement=Bearer ${TOKEN} \
-config scanner.maxScanDurationInMins=15"

echo "Running ZAP authenticated full scan (this takes 15-30 min) ..."
docker run --rm --network host -v "$DIR:/zap/wrk:rw" zaproxy/zap-stable \
  zap-full-scan.py -t "$BASE" -m 2 -z "$ZCONF" \
  -j -r fullscan.html -J fullscan.json -w fullscan.md || true   # non-zero exit just means alerts were found

echo "Done. Reports in $DIR/fullscan.html and fullscan.json"
