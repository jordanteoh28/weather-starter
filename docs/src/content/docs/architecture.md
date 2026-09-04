---
title: Architecture
description: How the Express backend, SQLite store, weather client, and React frontend fit together.
head: []
---

# Architecture

Weather Starter is a single Node process that serves both the API and the React app.

## Request flow

```mermaid
flowchart LR
  Browser[Browser] -->|GET /| Express
  Browser -->|/api/*| Express
  Express --> Vite[Vite middleware]
  Express --> API[API routes]
  API --> DB[(SQLite + Drizzle)]
  API --> Weather[SingaporeWeatherClient]
  Vite --> Frontend[React/Vite app]
  Frontend -->|/api fetches| API
```

## Backend

- `backend/src/server.ts` creates the Express app.
- `/health` returns a simple health payload.
- `/api/logs` records structured frontend events.
- `/api/locations` is mounted through the locations router.
- In development, Vite runs as Express middleware so the SPA and API share the same process.
- In production, Express serves `frontend/dist` statics and falls back to `index.html`.

## Weather client

- `backend/src/weather.ts` implements `SingaporeWeatherClient`.
- Refreshes fan out across multiple concurrent public data.gov.sg endpoints.
- The client collects forecast, station readings, UV, air quality, 24-hour forecast, and 4-day forecast data.
- The router depends on a `WeatherClient` interface, so tests can inject a mock client.

## Frontend state

- `frontend/src/state/store.tsx` is the single source of truth for locations.
- It owns loading, selection, creation, refresh, and delete flows.
- `frontend/src/api.ts` centralizes `/api` fetch calls.
- `frontend/src/state/theme.tsx` manages theme separately from weather state.

## New endpoint pattern

When adding an endpoint, update the stack in this order:

1. Add the route in `backend/src/routes/locations.ts`.
2. Add the API helper in `frontend/src/api.ts`.
3. Wire the state action or query in `frontend/src/state/store.tsx`.
4. Update shared types in `frontend/src/types.ts`.
