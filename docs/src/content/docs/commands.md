---
title: Commands
description: The commands used to run, build, test, and maintain the project.
head: []
---

# Commands

```bash
npm run dev      # Start the app server at http://weather-starter.localhost:1355
npm run docs     # Start the Starlight docs server
npm run build    # Build frontend + compile backend TypeScript
npm run start    # Run the compiled production server
npm run test     # Run backend API tests
npm run test:watch
npm run doctor   # Verify /health and /api/locations respond
npm run reset    # Remove backend/weather.db
npm run db:generate
npm run db:migrate
```

## Environment

- `WEATHER_API_KEY` is read by the backend weather client.
- Use `.env` for local secrets.
- The docs workspace runs independently from the app workspace.

## Docs server

The docs site is served from the `docs/` workspace and can be started with:

```bash
npm run docs
```
