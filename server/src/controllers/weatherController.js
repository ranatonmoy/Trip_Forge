import db from '../config/db.js';
import { env } from '../config/env.js';
import { ok } from '../utils/response.js';

export async function getTripWeather(req, res) {
  const trip = await db('trips').where({ id: req.params.tripId }).first();
  if (!trip) {
    return ok(res, { available: false, reason: 'Trip destination not found.' });
  }

  const cached = await db('weather_cache')
    .where({ destination: trip.destination })
    .andWhere('expires_at', '>', new Date())
    .first();
  if (cached) return ok(res, JSON.parse(cached.payload));

  if (!env.weatherApiKey) {
    return ok(res, {
      available: false,
      reason: `Live forecast data for "${trip.destination}" will appear once the weather provider is connected.`,
    });
  }

  try {
    const url = `${env.weatherBaseUrl}/weather?q=${encodeURIComponent(trip.destination)}&appid=${encodeURIComponent(env.weatherApiKey)}&units=metric`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('weather provider failed');
    const j = await response.json();
    const data = {
      available: true,
      location: j.name || trip.destination,
      temperatureC: Math.round(j.main.temp),
      feelsLikeC: Math.round(j.main.feels_like),
      condition: j.weather?.[0]?.description || 'Weather available',
      rainChancePercent: Math.round((j.pop || 0) * 100),
      humidityPercent: j.main.humidity,
      windKmh: Math.round((j.wind?.speed || 0) * 3.6),
      outlook: [],
    };
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await db('weather_cache')
      .insert({ destination: trip.destination, payload: JSON.stringify(data), expires_at: expiresAt })
      .onConflict('destination')
      .merge({ payload: JSON.stringify(data), expires_at: expiresAt });
    return ok(res, data);
  } catch {
    return ok(res, {
      available: false,
      reason: 'Weather service could not be reached. Showing fallback guidance.',
    });
  }
}
