#!/usr/bin/env bash
# WS6 — OWASP ZAP authenticated active scan against a LOCAL Juice Shop only.
# It creates a throwaway user, logs in, and injects that bearer token into every request
# so ZAP can reach logged-in endpoints. Output: HTML + JSON report under security-tests/zap/.
#
# Portable: works on Docker Desktop (Windows/macOS) and Linux. The ZAP container reaches the
# host through host.docker.internal; --add-host makes that name resolve on Linux too.
#
# Usage:  bash run-zap-auth.sh [host_base_url]     (default http://localhost:3000)
# Needs:  Docker, and Juice Shop already running (docker run -d --name juice-shop -p 3000:3000 ...).
set -u
HOST_BASE="${1:-http://localhost:3000}"             # how THIS script (on the host) reaches Juice Shop
SCAN_BASE="http://host.docker.internal:3000"        # how the ZAP CONTAINER reaches Juice Shop
DIR="$(cd "$(dirname "$0")/.." && pwd)/zap"
mkdir -p "$DIR"

echo "Checking target $HOST_BASE ..."
curl -sf "$HOST_BASE/rest/admin/application-version" >/dev/null || { echo "Juice Shop is not up at $HOST_BASE"; exit 1; }

echo "Creating a throwaway account and logging in ..."
E="zapauth$RANDOM$RANDOM@urg.test"; P="Passw0rd!x"
curl -s -o /dev/null -X POST -H 'Content-Type: application/json' \
  -d "{\"email\":\"$E\",\"password\":\"$P\",\"passwordRepeat\":\"$P\",\"securityQuestion\":{\"id\":1},\"securityAnswer\":\"x\"}" \
  "$HOST_BASE/api/Users"
TOKEN=$(curl -s -X POST -H 'Content-Type: application/json' -d "{\"email\":\"$E\",\"password\":\"$P\"}" \
  "$HOST_BASE/rest/user/login" | grep -o '"token":"[^"]*"' | head -1 | sed 's/"token":"//;s/"$//')
[ -n "$TOKEN" ] || { echo "Login failed"; exit 1; }
echo "Token obtained (${#TOKEN} chars). It is held in memory only; nothing is written to the committed tree."

# A time-capped ZAP Automation Framework plan that injects the token into every request.
# Written to the ignored zap/ folder at run time (contains the token), never committed.
PLAN="$DIR/.auth-plan.yaml"
cat > "$PLAN" <<YAML
env:
  contexts:
    - name: juice
      urls: ["$SCAN_BASE"]
      includePaths: ["$SCAN_BASE.*"]
  parameters:
    failOnError: false
    progressToStdout: true
jobs:
  - type: replacer
    rules:
      - description: auth
        matchType: REQ_HEADER
        matchString: Authorization
        matchRegex: false
        replacementString: "Bearer $TOKEN"
  - type: spider
    parameters: { context: juice, maxDuration: 3 }
  - type: passiveScan-wait
    parameters: { maxDuration: 3 }
  - type: activeScan
    parameters: { context: juice, maxScanDurationInMins: 10, maxRuleDurationInMins: 2 }
  - type: report
    parameters: { template: traditional-json, reportDir: /zap/wrk, reportFile: fullscan.json }
  - type: report
    parameters: { template: traditional-html, reportDir: /zap/wrk, reportFile: fullscan.html }
YAML

echo "Running ZAP authenticated active scan (this takes ~15 min) ..."
docker run --rm --add-host=host.docker.internal:host-gateway -v "$DIR:/zap/wrk:rw" \
  zaproxy/zap-stable zap.sh -cmd -autorun /zap/wrk/.auth-plan.yaml || true  # non-zero just means alerts/warnings

rm -f "$PLAN"   # remove the plan that held the token
echo "Done. Reports: $DIR/fullscan.html and fullscan.json"
