# Commands

```bash
npm run build        # Build frontend + compile backend TypeScript (both in one step)
npm run start        # Run compiled production server
npm run test:watch   # Run tests in watch mode
npm run doctor       # Verify /health and /api/locations respond
npm run reset        # Remove backend/weather.db
npm run db:generate  # Generate Drizzle migration SQL from schema changes
npm run db:migrate   # Apply migrations to backend/weather.db
```

Set `WEATHER_API_KEY` in `.env` (see `.env.example`) to avoid rate limits on `api-open.data.gov.sg`.
