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

function describeMetSymbol(symbolCode = '') {
  const s = String(symbolCode).toLowerCase();
  if (s.includes('thunder')) return { condition: 'Thunderstorm', icon: 'storm', code: 95 };
  if (s.includes('rain') || s.includes('sleet')) return { condition: 'Rain showers', icon: 'rain', code: 61 };
  if (s.includes('snow')) return { condition: 'Snow', icon: 'cloud', code: 71 };
  if (s.includes('fog')) return { condition: 'Misty fog', icon: 'fog', code: 45 };
  if (s.includes('clearsky')) return { condition: 'Clear sky', icon: 'sun', code: 0 };
  if (s.includes('fair')) return { condition: 'Mainly clear', icon: 'sun', code: 1 };
  if (s.includes('partlycloudy')) return { condition: 'Partly cloudy', icon: 'partly-cloudy', code: 2 };
  if (s.includes('cloudy')) return { condition: 'Overcast', icon: 'cloud', code: 3 };
  return { condition: 'Mild conditions', icon: 'partly-cloudy', code: 2 };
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

async function fetchJsonWithRetry(url, options = {}, { retries = 1, timeoutMs = 8000 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        const err = new Error(`HTTP ${response.status} from ${url}`);
        err.status = response.status;
        throw err;
      }
      return await response.json();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    }
  }
  throw lastError;
}

async function resolveCoordinates(destination, latitude, longitude) {
  if (latitude != null && longitude != null) {
    return { lat: Number(latitude), lng: Number(longitude), name: destination };
  }

  const known = findKnownCoordinates(destination);
  if (known) {
    return known;
  }

  const primaryPlace = String(destination || '')
    .split(/[,&/]/)[0]
    .trim();

  if (primaryPlace) {
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(primaryPlace)}&count=1&language=en&format=json`;
      const geoJson = await fetchJsonWithRetry(geoUrl, {}, { retries: 1, timeoutMs: 6000 });
      const hit = geoJson?.results?.[0];
      if (hit) {
        const label = hit.country ? `${hit.name}, ${hit.country}` : hit.name;
        return { lat: Number(hit.latitude), lng: Number(hit.longitude), name: label };
      }
    } catch {
      // Geocoding failed
    }
  }

  return null;
}

async function fetchFromOpenMeteo(coords, destinationLabel) {
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(coords.lat)}` +
    `&longitude=${encodeURIComponent(coords.lng)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&forecast_days=5&timezone=auto`;

  const json = await fetchJsonWithRetry(forecastUrl, {}, { retries: 1, timeoutMs: 8000 });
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

  return {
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
}

async function fetchFromMetNo(coords, destinationLabel) {
  const lat = Number(coords.lat).toFixed(4);
  const lng = Number(coords.lng).toFixed(4);
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lng}`;
  const json = await fetchJsonWithRetry(
    url,
    { headers: { 'User-Agent': 'TripForge/1.0' } },
    { retries: 1, timeoutMs: 8000 }
  );

  const series = json?.properties?.timeseries;
  if (!Array.isArray(series) || series.length === 0) {
    throw new Error('MET Norway returned empty timeseries');
  }

  const nowDetails = series[0]?.data?.instant?.details || {};
  const nowSymbol =
    series[0]?.data?.next_1_hours?.summary?.symbol_code ||
    series[0]?.data?.next_6_hours?.summary?.symbol_code ||
    '';
  const currentDesc = describeMetSymbol(nowSymbol);

  const byDay = new Map();
  for (const entry of series) {
    const date = String(entry.time || '').slice(0, 10);
    if (!date) continue;
    const temp = Number(entry.data?.instant?.details?.air_temperature);
    const symbol =
      entry.data?.next_6_hours?.summary?.symbol_code ||
      entry.data?.next_1_hours?.summary?.symbol_code ||
      '';
    const precipMm = Number(
      entry.data?.next_6_hours?.details?.precipitation_amount ??
        entry.data?.next_1_hours?.details?.precipitation_amount ??
        0
    );

    if (!byDay.has(date)) {
      byDay.set(date, { temps: [], symbols: [], hasRain: false });
    }
    const bucket = byDay.get(date);
    if (Number.isFinite(temp)) bucket.temps.push(temp);
    if (symbol) bucket.symbols.push(symbol);
    if (precipMm > 0.1 || symbol.includes('rain') || symbol.includes('thunder')) {
      bucket.hasRain = true;
    }
  }

  const outlook = Array.from(byDay.entries())
    .slice(0, 5)
    .map(([date, bucket], idx) => {
      const midSymbol = bucket.symbols[Math.floor(bucket.symbols.length / 2)] || nowSymbol;
      const desc = describeMetSymbol(midSymbol);
      const tempMin = bucket.temps.length ? Math.round(Math.min(...bucket.temps)) : 0;
      const tempMax = bucket.temps.length ? Math.round(Math.max(...bucket.temps)) : 0;
      return {
        date,
        day: formatDayLabel(date, idx),
        condition: desc.condition,
        summary: desc.condition,
        weatherCode: desc.code,
        icon: desc.icon,
        tempMin,
        tempMax,
        lowC: tempMin,
        highC: tempMax,
        precipitationChance: bucket.hasRain ? 60 : 10,
      };
    });

  const tempC = Math.round(Number(nowDetails.air_temperature ?? 0));
  const windKmh = Math.round(Number(nowDetails.wind_speed ?? 0) * 3.6);

  return {
    available: true,
    source: 'met.no',
    location: coords.name || destinationLabel,
    temperatureC: tempC,
    feelsLikeC: tempC,
    condition: currentDesc.condition,
    weatherCode: currentDesc.code,
    icon: currentDesc.icon,
    rainChancePercent: outlook[0]?.precipitationChance ?? 0,
    humidityPercent: Math.round(Number(nowDetails.relative_humidity ?? 0)),
    windKmh,
    outlook,
    fetchedAt: new Date().toISOString(),
  };
}

async function readCache(cacheKey, { allowExpired = false } = {}) {
  try {
    let query = db('weather_cache').where({ destination: cacheKey });
    if (!allowExpired) {
      query = query.andWhere('expires_at', '>', new Date());
    }
    const cached = await query.first();
    if (!cached) return null;
    const parsed = JSON.parse(cached.payload);
    if (parsed && parsed.available) {
      return parsed;
    }
  } catch {
    // Ignore cache read/parse failures
  }
  return null;
}

async function writeCache(cacheKey, payload) {
  try {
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
  } catch {
    // Cache write errors should not fail a live weather response
  }
}

export async function fetchWeatherForDestination({
  destination,
  latitude,
  longitude,
  forceRefresh = false,
}) {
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
    latitude !== '' &&
    longitude !== '' &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude));
  const cacheKey = hasCoords
    ? `${destinationLabel.toLowerCase()}@${Number(latitude).toFixed(3)},${Number(longitude).toFixed(3)}`
    : destinationLabel.toLowerCase();

  if (!forceRefresh) {
    const freshCached = await readCache(cacheKey);
    if (freshCached) {
      return freshCached;
    }
  }

  const coords = await resolveCoordinates(
    destinationLabel,
    hasCoords ? latitude : null,
    hasCoords ? longitude : null
  );

  if (!coords) {
    return {
      available: false,
      location: destinationLabel,
      reason: `Could not resolve coordinates for "${destinationLabel}".`,
      outlook: [],
    };
  }

  let payload = null;
  try {
    payload = await fetchFromOpenMeteo(coords, destinationLabel);
  } catch {
    try {
      payload = await fetchFromMetNo(coords, destinationLabel);
    } catch {
      payload = null;
    }
  }

  if (payload) {
    await writeCache(cacheKey, payload);
    return payload;
  }

  const staleCached =
    (await readCache(cacheKey, { allowExpired: true })) ||
    (await readCache(destinationLabel.toLowerCase(), { allowExpired: true }));

  if (staleCached) {
    return {
      ...staleCached,
      stale: true,
    };
  }

  return {
    available: false,
    location: destinationLabel,
    reason: 'Weather service could not be reached right now. Please try again shortly.',
    outlook: [],
  };
}
