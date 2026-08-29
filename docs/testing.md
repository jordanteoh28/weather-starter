# Testing

Tests are in `backend/src/routes/locations.test.ts` and use `supertest` against a real SQLite DB. `vitest.config.ts` sets `fileParallelism: false` so tests run sequentially.

## Mocking the weather client

`WeatherClient` is injected into the Express app via `createLocationsRouter({ weatherClient })`. In tests, pass a mock to avoid real HTTP calls:

```ts
const weatherClient = { getCurrentWeather: vi.fn().mockResolvedValue(mockSnapshot) };
const app = await createApp({ weatherClient, serveFrontend: false });
```

## Run a single test file

```bash
npx vitest run backend/src/routes/locations.test.ts
```
