import { useState } from 'react';
import Card from './Card';
import EmbeddedGoogleMap from './EmbeddedGoogleMap';
import './MapView.css';

export default function MapView({ destination, activities = [], compact = false }) {
  const [selectedStop, setSelectedStop] = useState('');

  const uniqueLocations = [];
  const seen = new Set();

  activities.forEach((item) => {
    const loc = item.location?.trim();
    if (loc && !seen.has(loc.toLowerCase())) {
      seen.add(loc.toLowerCase());
      uniqueLocations.push({
        label: loc,
        day: item.day,
        title: item.title,
      });
    }
  });

  const activeSelectedStop = uniqueLocations.some((s) => s.label === selectedStop)
    ? selectedStop
    : '';

  const activeQuery = activeSelectedStop
    ? destination && !activeSelectedStop.toLowerCase().includes(destination.toLowerCase())
      ? `${activeSelectedStop}, ${destination}`
      : activeSelectedStop
    : destination || '';

  return (
    <Card
      title="Destination map"
      subtitle={activeSelectedStop ? `${activeSelectedStop} · ${destination}` : destination || 'Trip destination'}
      action={
        activeSelectedStop ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSelectedStop('')}
          >
            Reset to destination
          </button>
        ) : (
          <span className="badge">Google Maps</span>
        )
      }
      padding={compact ? 'compact' : 'default'}
    >
      <div className="tf-map">
        <EmbeddedGoogleMap
          query={activeQuery}
          title={`Map of ${activeQuery || 'destination'}`}
          height={compact ? 200 : 250}
        />

        <div className="tf-map__stops">
          <p className="tf-map__stops-label">
            Planned stops ({uniqueLocations.length})
          </p>
          {uniqueLocations.length > 0 ? (
            <ol className="tf-map__stop-list">
              {uniqueLocations.slice(0, 6).map((stop, idx) => {
                const isActive = activeSelectedStop === stop.label;
                return (
                  <li key={`${stop.label}-${idx}`} className="tf-map__stop-item">
                    <button
                      type="button"
                      className={`tf-map__stop-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => setSelectedStop(isActive ? '' : stop.label)}
                    >
                      <span className="tf-map__stop-index">{idx + 1}</span>
                      <span className="tf-map__stop-text">
                        <span className="tf-map__stop-name">{stop.label}</span>
                        <span className="tf-map__stop-meta">
                          Day {stop.day} · {stop.title}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="tf-map__empty-stops">
              Add locations to itinerary activities to jump straight to them on the map.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
