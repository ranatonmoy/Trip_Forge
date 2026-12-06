import { beforeAll, afterAll, beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const TEST_DB_PATH = './data/weather-test.sqlite';
process.env.DB_FILENAME = TEST_DB_PATH;
process.env.NODE_ENV = 'test';

let db;
let fetchWeatherForDestination;

beforeAll(async () => {
  fs.mkdirSync(path.dirname(path.resolve(TEST_DB_PATH)), { recursive: true });
  ({ default: db } = await import('../src/config/db.js'));
  ({ fetchWeatherForDestination } = await import('../src/services/weatherService.js'));
  await db.migrate.latest({ directory: './migrations' });
});

beforeEach(async () => {
  await db('weather_cache').del();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(async () => {
  if (db) {
    await db.destroy();
  }
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
});

describe('weatherService', () => {
  it('fetches from Open-Meteo, caches result, and bypasses cache on forceRefresh', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 24.4,
          apparent_temperature: 25.1,
          relative_humidity_2m: 72,
          weather_code: 1,
          wind_speed_10m: 11.2,
        },
        daily: {
          time: ['2026-12-07', '2026-12-08'],
          weather_code: [1, 2],
          temperature_2m_max: [28.4, 29.1],
          temperature_2m_min: [18.6, 19.2],
          precipitation_probability_max: [5, 15],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const first = await fetchWeatherForDestination({
      destination: "Cox's Bazar & Saint Martin's",
      latitude: 21.4272,
      longitude: 92.0058,
    });
    expect(first.available).toBe(true);
    expect(first.source).toBe('open-meteo');
    expect(first.temperatureC).toBe(24);
    expect(first.outlook).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const cached = await fetchWeatherForDestination({
      destination: "Cox's Bazar & Saint Martin's",
      latitude: 21.4272,
      longitude: 92.0058,
    });
    expect(cached.available).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const refreshed = await fetchWeatherForDestination({
      destination: "Cox's Bazar & Saint Martin's",
      latitude: 21.4272,
      longitude: 92.0058,
      forceRefresh: true,
    });
    expect(refreshed.available).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('falls back to MET Norway when Open-Meteo fails', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url) => {
      if (String(url).includes('open-meteo.com')) {
        return { ok: false, status: 503 };
      }
      return {
        ok: true,
        json: async () => ({
          properties: {
            timeseries: [
              {
                time: '2026-12-07T06:00:00Z',
                data: {
                  instant: {
                    details: {
                      air_temperature: 23.6,
                      relative_humidity: 68,
                      wind_speed: 3.0,
                    },
                  },
                  next_1_hours: {
                    summary: { symbol_code: 'fair_day' },
                    details: { precipitation_amount: 0 },
                  },
                },
              },
            ],
          },
        }),
      };
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchWeatherForDestination({
      destination: "Cox's Bazar",
    });
    expect(result.available).toBe(true);
    expect(result.source).toBe('met.no');
    expect(result.temperatureC).toBe(24);
    expect(result.windKmh).toBe(11);
    expect(result.outlook).toHaveLength(1);
  });

  it('falls back to stale cache when all live providers fail', async () => {
    const stalePayload = {
      available: true,
      source: 'open-meteo',
      location: "Cox's Bazar, Bangladesh",
      temperatureC: 22,
      feelsLikeC: 22,
      condition: 'Clear sky',
      weatherCode: 0,
      icon: 'sun',
      rainChancePercent: 0,
      humidityPercent: 60,
      windKmh: 8,
      outlook: [],
      fetchedAt: '2026-12-06T00:00:00.000Z',
    };
    await db('weather_cache').insert({
      destination: "cox's bazar & saint martin's@21.427,92.006",
      payload: JSON.stringify(stalePayload),
      expires_at: new Date(Date.now() - 60 * 60 * 1000),
    });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network offline')));

    const result = await fetchWeatherForDestination({
      destination: "Cox's Bazar & Saint Martin's",
      latitude: 21.4272,
      longitude: 92.0058,
    });
    expect(result.available).toBe(true);
    expect(result.stale).toBe(true);
    expect(result.temperatureC).toBe(22);
  });

  it('returns unavailable when all providers fail and no cache exists', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network offline')));

    const result = await fetchWeatherForDestination({
      destination: "Cox's Bazar & Saint Martin's",
      latitude: 21.4272,
      longitude: 92.0058,
    });
    expect(result.available).toBe(false);
    expect(result.outlook).toEqual([]);
    expect(result.reason).toContain('Weather service could not be reached');
  });
});
