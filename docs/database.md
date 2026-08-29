# Database

SQLite at `backend/weather.db`, accessed through Drizzle ORM. Schema is in `backend/src/schema.ts`.

## Snapshot model

Each location row stores a full `WeatherSnapshot` inline (denormalized). `forecast_periods` and `daily_forecast` are JSON columns. There is no history table — every refresh overwrites the snapshot.

## Schema changes

```bash
npm run db:generate  # Generate migration SQL from schema changes
npm run db:migrate   # Apply migrations to backend/weather.db
```

During development, `npm run reset` followed by `npm run dev` is often faster than running migrations.

## Keeping types in sync

`WeatherSnapshot` is defined in two places that must stay in sync:

- `backend/src/schema.ts` — Drizzle column shape
- `backend/src/weather.ts` — client return type

`frontend/src/types.ts` mirrors the backend API response shape and also needs updating when fields are added.
