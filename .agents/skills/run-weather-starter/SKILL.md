---
name: run-weather-starter
description: Run, start, build, screenshot, or smoke-test the weather-starter web app. Use when asked to run the app, verify a change in the browser, take a screenshot, confirm the server is healthy, or test the API.
---

weather-starter is a Node/Express + React/Vite app that runs as **one process** in dev mode. The browser interface lives at `http://weather-starter.localhost:1355` (Portless proxy). Drive it with `npx playwright screenshot` for UI snapshots and `curl` for API calls. The smoke script at `.Codex/skills/run-weather-starter/smoke.sh` covers both.

All paths below are relative to the repo root.

## Prerequisites

```bash
# Node 20+ required; check with:
node --version

# Install browser for screenshots (one-time, ~95 MB):
npx playwright install chromium
```

No other OS packages needed on macOS. The app uses SQLite at `backend/weather.db`; it is created automatically on first run.

## Build

```bash
npm install          # install all workspace deps
npm run build        # vite frontend build + tsc backend compile
```

## Run — agent path (smoke script)

Requires the dev server to be running first (see human path below). The smoke script health-checks, screenshots, and exercises the full API lifecycle:

```bash
# start dev server in one terminal (or background it):
npm run dev &
sleep 4   # wait for portless + vite to be ready

# run the smoke script:
bash .Codex/skills/run-weather-starter/smoke.sh /tmp/ws.png

# view the screenshot:
open /tmp/ws.png
```

The script exits non-zero if the server is unreachable. Output:

```
→ Waiting for server at http://weather-starter.localhost:1355...
  ✓ healthy
→ Screenshot → /tmp/ws.png
  ✓ saved
→ API: create location...
  ✓ created id=6
→ API: refresh...
  ✓ refreshed
→ API: list...
  ✓ 2 location(s) total
→ API: delete test location...
  ✓ deleted
→ Tests...
  ✓ all passed
All checks passed. Screenshot → /tmp/ws.png
```

### Screenshot only

```bash
npx playwright screenshot "http://weather-starter.localhost:1355" /tmp/ws.png --wait-for-timeout 2500
```

### API only (no browser needed)

```bash
BASE=http://weather-starter.localhost:1355

curl -s $BASE/health
curl -s $BASE/api/locations

# Create
curl -s -X POST $BASE/api/locations \
  -H "Content-Type: application/json" \
  -d '{"latitude":1.3521,"longitude":103.8198}'

# Refresh (replace :id)
curl -s -X POST $BASE/api/locations/1/refresh

# Delete (returns empty body on success)
curl -s -X DELETE $BASE/api/locations/1
```

### Doctor (built-in smoke check)

```bash
WEATHER_STARTER_URL=http://weather-starter.localhost:1355 npm run doctor
```

## Run — human path

```bash
npm run dev
# → opens http://weather-starter.localhost:1355 via Portless
# Ctrl-C to stop
```

## Tests

```bash
npm test          # vitest backend API tests (1 test file, ~300 ms)
npm run test:watch
```

## Gotchas

- **`chromium-cli` is not installed** on this machine. Use `npx playwright screenshot` instead. Requires `npx playwright install chromium` once (~95 MB download).
- **`npm run doctor` defaults to port 3000**, not the portless URL. Always pass `WEATHER_STARTER_URL=http://weather-starter.localhost:1355`.
- **`DELETE` returns an empty body** (no JSON), so `curl -s` produces no output on success — that is correct.
- **Portless takes ~3–4 s to bind** after `npm run dev`. The smoke script retries for 15 s; wait at least 4 s before running it manually.
- **`npm run start`** runs the compiled production server, not the dev server. It requires `npm run build` first and does not serve the frontend in dev/HMR mode.
- **`WEATHER_API_KEY`** is optional. Without it the app hits `api-open.data.gov.sg` anonymously, which works but may rate-limit under heavy development.
