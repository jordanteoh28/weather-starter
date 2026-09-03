import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WeatherSnapshot } from '../weather.js';

const weather: WeatherSnapshot = {
  condition: 'Cloudy',
  observed_at: '2026-05-04T00:00:00Z',
  source: 'test',
  area: 'Bishan',
  valid_period_text: 'Now',
  temperature_c: 29,
  humidity_percent: 80,
  rainfall_mm: 0,
  wind_speed_knots: 4,
  wind_direction_degrees: 180,
  forecast_low_c: 25,
  forecast_high_c: 32,
  uv_index: 7,
  psi_twenty_four_hourly: 42,
  pm25_one_hourly: 9,
  air_quality_region: 'central',
  forecast_periods: [{ label: 'Now', forecast: 'Cloudy' }],
  daily_forecast: [
    { date: '2026-05-04', forecast: 'Cloudy', temperature_low_c: 25, temperature_high_c: 32 },
  ],
};

describe('locations API', () => {
  let tempDir: string;
  let app: Awaited<ReturnType<typeof import('../server.js').createApp>>;
  let closeDatabase: typeof import('../db.js').closeDatabase;
  let resetStore: typeof import('../db.js').resetStore;
  const weatherClient = {
    getCurrentWeather: vi.fn(async () => weather),
  };

  beforeAll(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'weather-starter-test-'));
    process.env.DATABASE_PATH = join(tempDir, 'weather.db');
    process.env.LOG_LEVEL = 'silent';

    const { createApp } = await import('../server.js');
    ({ closeDatabase, resetStore } = await import('../db.js'));
    app = await createApp({
      serveFrontend: false,
      enableRequestLogging: false,
      weatherClient,
    });
  });

  afterEach(async () => {
    weatherClient.getCurrentWeather.mockClear();
    await resetStore();
  });

  afterAll(async () => {
    closeDatabase();
    await rm(tempDir, { recursive: true, force: true });
  });

  it('refreshes weather when a location is created', async () => {
    const response = await request(app)
      .post('/api/locations')
      .send({ latitude: 1.35, longitude: 103.85 })
      .expect(201);

    expect(response.body).toMatchObject({
      id: 1,
      latitude: 1.35,
      longitude: 103.85,
      weather: {
        condition: 'Cloudy',
        area: 'Bishan',
        temperature_c: 29,
      },
    });

    const listResponse = await request(app).get('/api/locations').expect(200);
    expect(listResponse.body.locations).toHaveLength(1);
    expect(listResponse.body.locations[0].weather.condition).toBe('Cloudy');
  });

  it('validates location coordinates', async () => {
    await request(app)
      .post('/api/locations')
      .send({})
      .expect(422, { detail: 'latitude and longitude are required' });

    await request(app)
      .post('/api/locations')
      .send({ latitude: 1.0, longitude: 103.85 })
      .expect(422, {
        detail: 'Coordinates must be within Singapore (lat 1.1-1.5, lon 103.6-104.1)',
      });
  });

  it('rejects duplicate locations', async () => {
    await request(app).post('/api/locations').send({ latitude: 1.35, longitude: 103.85 }).expect(201);

    await request(app)
      .post('/api/locations')
      .send({ latitude: 1.35, longitude: 103.85 })
      .expect(409, { detail: 'Location already exists' });
  });

  it('returns, refreshes, and deletes a stored location', async () => {
    const createResponse = await request(app)
      .post('/api/locations')
      .send({ latitude: 1.35, longitude: 103.85 })
      .expect(201);

    const locationId = createResponse.body.id as number;

    await request(app).get(`/api/locations/${locationId}`).expect(200).expect(({ body }) => {
      expect(body.id).toBe(locationId);
      expect(body.weather.condition).toBe('Cloudy');
    });

    await request(app)
      .post(`/api/locations/${locationId}/refresh`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.id).toBe(locationId);
        expect(body.weather.condition).toBe('Cloudy');
      });

    await request(app).delete(`/api/locations/${locationId}`).expect(204);

    await request(app).get(`/api/locations/${locationId}`).expect(404, {
      detail: 'Location not found',
    });
    await request(app).post(`/api/locations/${locationId}/refresh`).expect(404, {
      detail: 'Location not found',
    });
    await request(app).delete(`/api/locations/${locationId}`).expect(404, {
      detail: 'Location not found',
    });
  });

  it('accepts frontend logs events', async () => {
    await request(app)
      .post('/api/logs')
      .send({ event: 'weather.map.opened', metadata: { id: 1 }, page: '/dashboard' })
      .expect(204);
  });
});
