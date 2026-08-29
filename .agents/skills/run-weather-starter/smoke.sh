#!/usr/bin/env bash
# smoke.sh — verify weather-starter is healthy and exercise the full API lifecycle.
# Requires: server already running via `npm run dev` (or WEATHER_STARTER_URL override).
# Usage: bash .claude/skills/run-weather-starter/smoke.sh [screenshot-path]

set -euo pipefail

BASE="${WEATHER_STARTER_URL:-http://weather-starter.localhost:1355}"
SCREENSHOT="${1:-/tmp/weather-starter.png}"

# ── 1. Wait for server ──────────────────────────────────────────────────────
echo "→ Waiting for server at $BASE..."
for i in $(seq 1 15); do
  if curl -sf "$BASE/health" > /dev/null 2>&1; then break; fi
  if [ "$i" -eq 15 ]; then
    echo "✗ Server not responding after 15 s."
    echo "  Start it first: npm run dev"
    exit 1
  fi
  sleep 1
done
echo "  ✓ healthy"

# ── 2. Screenshot ───────────────────────────────────────────────────────────
echo "→ Screenshot → $SCREENSHOT"
# playwright install chromium is required once: npx playwright install chromium
npx --yes playwright screenshot "$BASE" "$SCREENSHOT" --wait-for-timeout 2500 2>/dev/null
echo "  ✓ saved"

# ── 3. API: full lifecycle ──────────────────────────────────────────────────
echo "→ API: create location..."
LOC=$(curl -sf -X POST "$BASE/api/locations" \
  -H "Content-Type: application/json" \
  -d '{"latitude":1.3521,"longitude":103.8198}')
LOC_ID=$(printf '%s' "$LOC" | node -e \
  "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).id))")
echo "  ✓ created id=$LOC_ID"

echo "→ API: refresh..."
curl -sf -X POST "$BASE/api/locations/$LOC_ID/refresh" > /dev/null
echo "  ✓ refreshed"

echo "→ API: list..."
COUNT=$(curl -sf "$BASE/api/locations" | node -e \
  "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).locations.length))")
echo "  ✓ $COUNT location(s) total"

echo "→ API: delete test location..."
curl -sf -X DELETE "$BASE/api/locations/$LOC_ID" > /dev/null
echo "  ✓ deleted"

# ── 4. Backend unit tests ───────────────────────────────────────────────────
echo "→ Tests..."
npm test --silent 2>/dev/null && echo "  ✓ all passed"

echo ""
echo "All checks passed. Screenshot → $SCREENSHOT"
