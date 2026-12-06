import db from '../config/db.js';
import { ok } from '../utils/response.js';
import { fetchWeatherForDestination } from '../services/weatherService.js';

export async function getTripWeather(req, res) {
  const trip = await db('trips').where({ id: req.params.tripId }).first();
  if (!trip) {
    return ok(res, { available: false, reason: 'Trip destination not found.', outlook: [] });
  }

  const forceRefresh = req.query?.refresh === '1' || req.query?.refresh === 'true';
  const data = await fetchWeatherForDestination({
    destination: trip.destination,
    latitude: trip.latitude,
    longitude: trip.longitude,
    forceRefresh,
  });

  return ok(res, data);
}
