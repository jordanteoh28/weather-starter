---
title: Testing
description: How the backend tests are structured and what to mock.
head: []
---

# Testing

The primary automated tests live in `backend/src/routes/locations.test.ts` and use Vitest plus Supertest.

## Test shape

- Tests run against a real SQLite database.
- `vitest.config.ts` disables parallel file execution.
- The weather client is injected into the Express app so tests can mock external calls.

## Mock the weather client

```ts
const weatherClient = {
  getCurrentWeather: vi.fn().mockResolvedValue(mockSnapshot),
};

const app = await createApp({ weatherClient, serveFrontend: false });
```

## Single test file

```bash
npx vitest run backend/src/routes/locations.test.ts
```

## What to verify

- Location creation, refresh, and deletion
- Duplicate location rejection
- Validation for Singapore coordinate bounds
- Weather-provider failures during refresh
