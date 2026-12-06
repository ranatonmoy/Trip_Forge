import { useEffect, useState } from 'react';
import { getTripWeather } from '../api/weatherApi';
import Card from './Card';
import { AlertCircleIcon, CloudIcon, RefreshIcon, SunIcon } from './Icons';
import Loader from './Loader';
import './WeatherCard.css';

function WeatherGlyph({ icon, size = 16 }) {
  if (icon === 'sun') {
    return <SunIcon size={size} />;
  }
  return <CloudIcon size={size} />;
}

export default function WeatherCard({
  tripId,
  destination,
  initialWeather = null,
  readOnly = false,
}) {
  const [fetchedWeather, setFetchedWeather] = useState(null);
  const [loading, setLoading] = useState(!initialWeather && Boolean(tripId));
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (initialWeather || !tripId) {
      return undefined;
    }

    let active = true;

    async function fetchWeather() {
      try {
        const data = await getTripWeather(tripId, { refresh: reloadKey > 0 });
        if (!active) return;
        setFetchedWeather(data);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load weather forecast.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchWeather();
    return () => {
      active = false;
    };
  }, [tripId, destination, initialWeather, reloadKey]);

  const weather = initialWeather
    ? initialWeather
    : !tripId
    ? {
        available: false,
        reason: `Live forecast data for "${destination || 'this destination'}" is unavailable.`,
        outlook: [],
      }
    : fetchedWeather;
  const effectiveLoading = initialWeather || !tripId ? false : loading;
  const effectiveError = initialWeather || !tripId ? '' : error;

  function handleRefresh() {
    if (!tripId) return;
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }

  return (
    <Card
      title="Weather forecast"
      subtitle={destination || 'Destination forecast'}
      action={
        !readOnly && tripId && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleRefresh}
            aria-label="Refresh weather"
          >
            <RefreshIcon size={14} />
            Refresh
          </button>
        )
      }
    >
      {effectiveLoading ? (
        <Loader inline label="Checking weather forecast..." />
      ) : effectiveError ? (
        <div className="tf-weather__fallback" role="alert">
          <div className="tf-weather__fallback-head">
            <AlertCircleIcon size={18} />
            <div>
              <p className="tf-weather__fallback-title">Weather unavailable</p>
              <p className="tf-weather__fallback-text">{effectiveError}</p>
            </div>
          </div>
          {!readOnly && tripId && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRefresh}
            >
              Try again
            </button>
          )}
        </div>
      ) : !weather || !weather.available ? (
        <div className="tf-weather__fallback">
          <div className="tf-weather__fallback-head">
            <CloudIcon size={18} />
            <div>
              <p className="tf-weather__fallback-title">Forecast currently unavailable</p>
              <p className="tf-weather__fallback-text">
                {weather?.reason ||
                  'Weather details could not be retrieved right now. Pack layers and check again closer to departure.'}
              </p>
            </div>
          </div>
          {!readOnly && tripId && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRefresh}
            >
              Retry weather
            </button>
          )}
        </div>
      ) : (
        <div className="tf-weather">
          <div className="tf-weather__current">
            <div className="tf-weather__temp-group">
              <span className="tf-weather__sun-pill" aria-hidden="true">
                <WeatherGlyph icon={weather.icon} size={18} />
              </span>
              <span className="tf-weather__temp">{weather.temperatureC}°C</span>
              <div>
                <p className="tf-weather__condition">{weather.condition}</p>
                <p className="tf-weather__location">{weather.location}</p>
              </div>
            </div>
            <div className="tf-weather__metrics">
              <span>Feels like {weather.feelsLikeC}°C</span>
              <span>Rain {weather.rainChancePercent}%</span>
              <span>Wind {weather.windKmh} km/h</span>
              <span>Humidity {weather.humidityPercent}%</span>
            </div>
          </div>

          {weather.outlook?.length > 0 && (
            <div className="tf-weather__outlook" aria-label="5-day weather outlook">
              {weather.outlook.map((day) => {
                const maxTemp = day.tempMax ?? day.highC;
                const minTemp = day.tempMin ?? day.lowC;
                const rain = day.precipitationChance;
                return (
                  <div key={day.date || day.day} className="tf-weather__day">
                    <div className="tf-weather__day-head">
                      <span className="tf-weather__day-name">{day.day}</span>
                      <span className="tf-weather__day-icon" aria-hidden="true">
                        <WeatherGlyph icon={day.icon} size={14} />
                      </span>
                    </div>
                    <span className="tf-weather__day-range">
                      {maxTemp}° / {minTemp}°
                    </span>
                    <span className="tf-weather__day-summary">
                      {day.condition || day.summary}
                    </span>
                    {rain !== undefined && (
                      <span className="tf-weather__day-rain">Rain {rain}%</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="tf-weather__footer">
            <span className="tf-weather__footer-note">
              {weather.stale
                ? '5-day outlook · Cached forecast (live service temporarily unavailable)'
                : `5-day outlook · Powered by ${weather.source === 'met.no' ? 'MET Norway' : 'Open-Meteo'}`}
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
