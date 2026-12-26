#!/usr/bin/env bash
# Import JUnit results to Xray Cloud from your own machine (no CI needed).
# Use it to push results you already have in reports/ into Jira.
#
# Usage:
#   export XRAY_CLIENT_ID=...      # from Jira: Xray > API Keys
#   export XRAY_CLIENT_SECRET=...
#   export XRAY_PROJECT_KEY=SEN    # your Jira project key
#   bash scripts/import-to-xray.sh "<summary>" "<labels>" <junit-file-or-glob> [more globs...]
#
# Example:
#   bash scripts/import-to-xray.sh "API tests" "api,ci" api-tests/reports/*.xml
set -euo pipefail

: "${XRAY_CLIENT_ID:?set XRAY_CLIENT_ID}"
: "${XRAY_CLIENT_SECRET:?set XRAY_CLIENT_SECRET}"
: "${XRAY_PROJECT_KEY:?set XRAY_PROJECT_KEY}"

SUMMARY="${1:?usage: import-to-xray.sh <summary> <labels> <junit globs...>}"; shift
LABELS="${1:-ci}"; shift || true
[ "$#" -gt 0 ] || { echo "No JUnit files given."; exit 1; }

HERE="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
merged="$TMP/merged.xml"

python3 "$HERE/.github/actions/xray-import/merge-junit.py" "$@" > "$merged"

labels_json=$(printf '%s' "$LABELS" | tr ',' '\n' | sed '/^$/d' | sed 's/.*/"&"/' | paste -sd, -)
cat > "$TMP/info.json" <<JSON
{ "fields": {
    "project": { "key": "$XRAY_PROJECT_KEY" },
    "summary": "$SUMMARY",
    "issuetype": { "name": "Test Execution" },
    "labels": [ $labels_json ]
} }
JSON

echo "Authenticating to Xray Cloud ..."
token=$(curl -sf -H 'Content-Type: application/json' -X POST \
  --data "{\"client_id\":\"$XRAY_CLIENT_ID\",\"client_secret\":\"$XRAY_CLIENT_SECRET\"}" \
  https://xray.cloud.getxray.app/api/v2/authenticate | tr -d '"')
[ -n "$token" ] || { echo "Authentication failed."; exit 1; }

echo "Importing to project $XRAY_PROJECT_KEY ..."
resp=$(curl -sf -H "Authorization: Bearer $token" \
  -F "results=@$merged;type=application/xml" \
  -F "info=@$TMP/info.json;type=application/json" \
  https://xray.cloud.getxray.app/api/v2/import/execution/junit/multipart)
echo "$resp"
echo "$resp" | grep -q '"key"' && echo "Imported OK." || { echo "Import failed."; exit 1; }
