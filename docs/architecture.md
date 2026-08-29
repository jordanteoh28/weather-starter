# Architecture

## Server

Express handles `/api/*` and `/health`; Vite runs as Express middleware for the React SPA — both in the same Node process (`backend/src/server.ts`). The frontend uses relative `/api` fetch calls, so no CORS config is needed or should be added.

## Weather client

`SingaporeWeatherClient` (`backend/src/weather.ts`) fans out ~10 concurrent requests to `api-open.data.gov.sg` on each refresh: 2-hour forecast, station readings (temperature, humidity, rainfall, wind), UV, air quality, 24-hour forecast, and 4-day forecast. Nearest-station matching uses squared Euclidean distance. The client is injected into the locations router via a `WeatherClient` interface, making it swappable in tests.

## Frontend state

`StoreProvider` (`frontend/src/state/store.tsx`) is the single source of truth — a React Context wrapping all API calls (`listLocations`, `createLocation`, `refreshLocation`, `deleteLocation`). It also calls `logInteraction` on user actions, which POSTs to `/api/logs` for structured server-side event logging. `ThemeProvider` (`frontend/src/state/theme.tsx`) manages theme separately.

## Adding a new endpoint

1. Add route in `backend/src/routes/locations.ts`
2. Add fetch helper in `frontend/src/api.ts`
3. Wire state into `frontend/src/state/store.tsx`
4. Update `frontend/src/types.ts` to match the new API response shape
