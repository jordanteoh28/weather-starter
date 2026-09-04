---
title: Database
description: SQLite and Drizzle schema notes for Weather Starter.
head: []
---

# Database

Weather Starter stores data in SQLite at `backend/weather.db` and uses Drizzle ORM for access.

## Snapshot model

- Each location row stores a full weather snapshot inline.
- Forecast arrays are stored as JSON columns.
- There is no historical weather table; each refresh overwrites the current snapshot.

```mermaid
erDiagram
  locations {
    int id PK
    real latitude
    real longitude
    text created_at
    text condition
    text observed_at
    text source
    text area
    text valid_period_text
    real temperature_c
    real humidity_percent
    real rainfall_mm
    real wind_speed_knots
    real wind_direction_degrees
    real forecast_low_c
    real forecast_high_c
    real uv_index
    real psi_twenty_four_hourly
    real pm25_one_hourly
    text air_quality_region
    json forecast_periods
    json daily_forecast
  }
```

## Schema files

- `backend/src/schema.ts` defines the Drizzle table.
- `backend/src/db.ts` opens SQLite, applies migrations, and maps rows to records.
- `backend/drizzle/` contains generated migrations and snapshots.

## Keeping types in sync

These three representations should move together:

1. `backend/src/schema.ts`
2. `backend/src/weather.ts`
3. `frontend/src/types.ts`

If the weather payload changes, update all three.

## Schema changes

```bash
npm run db:generate
npm run db:migrate
```

For iterative development, `npm run reset` is often faster than applying a migration.
