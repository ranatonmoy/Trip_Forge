import db from '../config/db.js';

const CACHE_TTL_MS = 45 * 60 * 1000;

const BANGLADESH_COORDS = {
  "cox's bazar": { lat: 21.4272, lng: 92.0058, name: "Cox's Bazar, Bangladesh" },
  'coxs bazar': { lat: 21.4272, lng: 92.0058, name: "Cox's Bazar, Bangladesh" },
  'saint martin': { lat: 20.6277, lng: 92.3234, name: "Saint Martin's Island, Bangladesh" },
  sylhet: { lat: 24.8949, lng: 91.8687, name: 'Sylhet, Bangladesh' },
  jaflong: { lat: 25.1634, lng: 92.0175, name: 'Jaflong, Sylhet' },
  sreemangal: { lat: 24.3065, lng: 91.7296, name: 'Sreemangal, Bangladesh' },
  sajek: { lat: 23.3821, lng: 92.2938, name: 'Sajek Valley, Rangamati' },
  rangamati: { lat: 22.7324, lng: 92.2985, name: 'Rangamati, Bangladesh' },
  bandarban: { lat: 22.1953, lng: 92.2184, name: 'Bandarban, Bangladesh' },
  sundarbans: { lat: 22.4292, lng: 89.5914, name: 'Sundarbans, Khulna' },
  khulna: { lat: 22.8456, lng: 89.5403, name: 'Khulna, Bangladesh' },
  kuakata: { lat: 21.817, lng: 90.1195, name: 'Kuakata, Bangladesh' },
  dhaka: { lat: 23.8103, lng: 90.4125, name: 'Dhaka, Bangladesh' },
  chattogram: { lat: 22.3569, lng: 91.7832, name: 'Chattogram, Bangladesh' },
  chittagong: { lat: 22.3569, lng: 91.7832, name: 'Chattogram, Bangladesh' },
};

export function describeWeatherCode(code) {
  const num = Number(code);
  if (num === 0) return { condition: 'Clear sky', icon: 'sun' };
  if (num === 1) return { condition: 'Mainly clear', icon: 'sun' };
  if (num === 2) return { condition: 'Partly cloudy', icon: 'partly-cloudy' };
  if (num === 3) return { condition: 'Overcast', icon: 'cloud' };
  if (num === 45 || num === 48) return { condition: 'Misty fog', icon: 'fog' };
  if ([51, 53, 55, 56, 57].includes(num)) return { condition: 'Light drizzle', icon: 'rain' };
  if ([61, 63, 65, 66, 67].includes(num)) return { condition: 'Rain showers', icon: 'rain' };
  if ([71, 73, 75, 77].includes(num)) return { condition: 'Snow', icon: 'cloud' };
  if ([80, 81, 82].includes(num)) return { condition: 'Passing showers', icon: 'rain' };
  if ([95, 96, 99].includes(num)) return { condition: 'Thunderstorm', icon: 'storm' };
  return { condition: 'Mild conditions', icon: 'partly-cloudy' };
}

function formatDayLabel(isoDate, idx) {
  if (idx === 0) return 'Today';
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

function findKnownCoordinates(destination) {
  const normalized = String(destination || '').toLowerCase();
  for (const [key, value] of Object.entries(BANGLADESH_COORDS)) {
    if (normalized.includes(key)) {
      return value;
    }
  }
  return null;
}

async function resolveCoordinates(destination, latitude, longitude) {
  if (latitude != null && longitude != null) {
    return { lat: Number(latitude), lng: Number(longitude), name: destination };
  }

  const primaryPlace = String(destination || '')
    .split(/[,&/]/)[0]
    .trim();

  if (primaryPlace) {
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(primaryPlace)}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(6000) });
      if (geoRes.ok) {
        const geoJson = await geoRes.json();
        const hit = geoJson?.results?.[0];
        if (hit) {
          const label = hit.country ? `${hit.name}, ${hit.country}` : hit.name;
          return { lat: Number(hit.latitude), lng: Number(hit.longitude), name: label };
        }
      }
    } catch {
      // Fall through to local lookup
    }
  }

  return findKnownCoordinates(destination);
}

export async function fetchWeatherForDestination({ destination, latitude, longitude }) {
  const destinationLabel = String(destination || '').trim();
  if (!destinationLabel) {
    return {
      available: false,
      reason: 'No destination set for this trip.',
      outlook: [],
    };
  }

  const hasCoords =
    latitude != null &&
    longitude != null &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude));
  const cacheKey = hasCoords
    ? `${destinationLabel.toLowerCase()}@${Number(latitude).toFixed(3)},${Number(longitude).toFixed(3)}`
    : destinationLabel.toLowerCase();

  const cached = await db('weather_cache')
    .where({ destination: cacheKey })
    .andWhere('expires_at', '>', new Date())
    .first();

  if (cached) {
    try {
      return JSON.parse(cached.payload);
    } catch {
      // Ignore corrupt cache row and refresh
    }
  }

  try {
    const coords = await resolveCoordinates(destinationLabel, hasCoords ? latitude : null, hasCoords ? longitude : null);
    if (!coords) {
      return {
        available: false,
        location: destinationLabel,
        reason: `Could not resolve coordinates for "${destinationLabel}".`,
        outlook: [],
      };
    }

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(coords.lat)}` +
      `&longitude=${encodeURIComponent(coords.lng)}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&forecast_days=5&timezone=auto`;

    const response = await fetch(forecastUrl, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}`);
    }

    const json = await response.json();
    const current = json.current || {};
    const daily = json.daily || {};
    const currentDesc = describeWeatherCode(current.weather_code);

    const times = Array.isArray(daily.time) ? daily.time : [];
    const outlook = times.slice(0, 5).map((date, idx) => {
      const code = daily.weather_code?.[idx] ?? 0;
      const desc = describeWeatherCode(code);
      const tempMin = Math.round(Number(daily.temperature_2m_min?.[idx] ?? 0));
      const tempMax = Math.round(Number(daily.temperature_2m_max?.[idx] ?? 0));
      const precipitationChance = Math.round(
        Number(daily.precipitation_probability_max?.[idx] ?? 0)
      );

      return {
        date,
        day: formatDayLabel(date, idx),
        condition: desc.condition,
        summary: desc.condition,
        weatherCode: Number(code),
        icon: desc.icon,
        tempMin,
        tempMax,
        lowC: tempMin,
        highC: tempMax,
        precipitationChance,
      };
    });

    const payload = {
      available: true,
      source: 'open-meteo',
      location: coords.name || destinationLabel,
      temperatureC: Math.round(Number(current.temperature_2m ?? 0)),
      feelsLikeC: Math.round(Number(current.apparent_temperature ?? current.temperature_2m ?? 0)),
      condition: currentDesc.condition,
      weatherCode: Number(current.weather_code ?? 0),
      icon: currentDesc.icon,
      rainChancePercent: outlook[0]?.precipitationChance ?? 0,
      humidityPercent: Math.round(Number(current.relative_humidity_2m ?? 0)),
      windKmh: Math.round(Number(current.wind_speed_10m ?? 0)),
      outlook,
      fetchedAt: new Date().toISOString(),
    };

    const expiresAt = new Date(Date.now() + CACHE_TTL_MS);
    await db('weather_cache')
      .insert({
        destination: cacheKey,
        payload: JSON.stringify(payload),
        expires_at: expiresAt,
      })
      .onConflict('destination')
      .merge({
        payload: JSON.stringify(payload),
        expires_at: expiresAt,
      });

    return payload;
  } catch {
    return {
      available: false,
      location: destinationLabel,
      reason: 'Weather service could not be reached right now. Showing fallback guidance.',
      outlook: [],
    };
  }
}
