# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Singapore weather tracker: Express + SQLite backend and React/Vite frontend served as a single Node process.

## Commands

```bash
npm run dev   # Start dev server → http://weather-starter.localhost:1355
npm test      # Run backend API tests
```

Single test file: `npx vitest run backend/src/routes/locations.test.ts`

For schema changes, utility scripts, and production builds: [docs/commands.md](docs/commands.md)

## Guides

- [Architecture](docs/architecture.md) — server, weather client, frontend state, new endpoint pattern
- [Database](docs/database.md) — Drizzle schema, migrations, snapshot model, type sync
- [Testing](docs/testing.md) — vitest, supertest, mocking the weather client
