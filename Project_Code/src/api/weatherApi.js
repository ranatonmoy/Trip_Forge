import apiClient, { unwrap } from './client';

export async function getTripWeather(tripId, { refresh = false } = {}) {
  const response = await apiClient.get(`/trips/${tripId}/weather`, {
    params: refresh ? { refresh: '1' } : undefined,
  });
  return unwrap(response);
}

export async function getWeatherForDestination(destination, { tripId } = {}) {
  if (tripId) {
    return getTripWeather(tripId);
  }
  return {
    available: false,
    reason: `Live forecast data for "${destination || 'this destination'}" is loading from the trip workspace.`,
  };
}
