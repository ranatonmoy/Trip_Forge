import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublicSharedTrip } from '../api/shareApi';
import Card from '../components/Card';
import ErrorState from '../components/ErrorState';
import { CalendarIcon, ClockIcon, MapPinIcon } from '../components/Icons';
import Loader from '../components/Loader';
import MapView from '../components/MapView';
import { DestinationCover } from '../components/TropicalVisuals';
import WeatherCard from '../components/WeatherCard';
import { formatDateRange, getTripDays } from '../utils/dateUtils';
import { formatCurrency, pluralize } from '../utils/formatters';
import './SharedTripPage.css';

function SharedTripContent({ token }) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadSharedTrip() {
      try {
        const data = await getPublicSharedTrip(token);
        if (!active) return;
        setPayload(data);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.message || 'This shared trip link is invalid or no longer public.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSharedTrip();
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <main className="container page-section">
        <Loader label="Loading shared trip..." />
      </main>
    );
  }

  if (error || !payload) {
    return (
      <main className="container page-section">
        <div className="tf-shared-error">
          <ErrorState message={error || 'Shared trip not found.'} />
          <div style={{ marginTop: 'var(--space-4)', textAlign: 'center' }}>
            <Link to="/" className="btn btn-primary btn-sm">
              Explore TripForge
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { trip, itinerary = [], summary = {}, weather } = payload;
  const baseDays = getTripDays(trip.startDate, trip.endDate);
  const extraDayNumbers = [...new Set(itinerary.map((a) => a.day))]
    .filter((d) => d > baseDays.length)
    .sort((a, b) => a - b);
  const days = [
    ...baseDays,
    ...extraDayNumbers.map((dayNumber) => ({
      dayNumber,
      date: '',
      label: `Day ${dayNumber}`,
      formattedDate: 'Outside current trip dates',
    })),
  ];

  return (
    <main className="container page-section tf-shared-page">
      <div className="tf-mod-stack">
        <section className="tf-overview-hero">
          <DestinationCover destination={trip.destination} name={trip.name} height="hero">
            <div className="tf-overview-hero__top">
              <span className="tf-overview-hero__pill">Public read-only trip</span>
              <span className="tf-overview-hero__pill">
                {pluralize(trip.memberCount || 0, 'traveler')}
              </span>
            </div>
          </DestinationCover>

          <div className="tf-overview-hero__body">
            <div className="tf-overview-hero__head">
              <div>
                <h1 className="tf-mod-title">{trip.name}</h1>
                <p className="tf-mod-subtitle">
                  {trip.destination} · {formatDateRange(trip.startDate, trip.endDate)}
                </p>
              </div>
              <div className="inline-actions no-print">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => window.print()}
                >
                  Print / Save PDF
                </button>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Plan with TripForge
                </Link>
              </div>
            </div>

            <div className="tf-overview-facts">
              <div className="tf-fact-box">
                <p className="tf-fact-label">Destination</p>
                <p className="tf-fact-value">{trip.destination}</p>
              </div>
              <div className="tf-fact-box">
                <p className="tf-fact-label">Duration</p>
                <p className="tf-fact-value">{pluralize(baseDays.length, 'day')}</p>
              </div>
              <div className="tf-fact-box">
                <p className="tf-fact-label">Planned budget</p>
                <p className="tf-fact-value">
                  {Number(trip.budget) > 0 ? formatCurrency(trip.budget) : 'Not set'}
                </p>
              </div>
              <div className="tf-fact-box">
                <p className="tf-fact-label">Itinerary stops</p>
                <p className="tf-fact-value">
                  {pluralize(summary.activityCount ?? itinerary.length, 'activity', 'activities')}
                </p>
              </div>
            </div>

            {trip.description && <p className="tf-overview-desc">{trip.description}</p>}
          </div>
        </section>

        <div className="tf-two-col">
          <MapView destination={trip.destination} activities={itinerary} />
          <WeatherCard
            destination={trip.destination}
            initialWeather={weather}
            readOnly
          />
        </div>

        <Card
          title="Day-by-day itinerary"
          subtitle={`Total planned activity cost: ${formatCurrency(summary.totalPlannedCost || 0)}`}
        >
          {itinerary.length === 0 ? (
            <p className="muted-text" style={{ fontSize: 'var(--text-sm)' }}>
              No itinerary activities have been added yet.
            </p>
          ) : (
            <div className="tf-shared-days">
              {days.map((day) => {
                const dayItems = itinerary.filter((item) => item.day === day.dayNumber);
                return (
                  <div key={day.dayNumber} className="tf-shared-day">
                    <div className="tf-shared-day__header">
                      <span className="inline-actions" style={{ gap: '6px' }}>
                        <CalendarIcon size={14} />
                        <strong>{day.label}</strong>
                      </span>
                      <span className="muted-text">{day.formattedDate}</span>
                    </div>

                    {dayItems.length === 0 ? (
                      <p className="tf-shared-day__empty">Open day · no scheduled items.</p>
                    ) : (
                      <ul className="tf-shared-items">
                        {dayItems.map((act) => (
                          <li key={act.id} className="tf-shared-item">
                            <div className="tf-shared-item__time">
                              <ClockIcon size={13} />
                              <span>{act.time || 'TBD'}</span>
                            </div>
                            <div className="tf-shared-item__body">
                              <div className="tf-shared-item__title-row">
                                <strong>{act.title}</strong>
                                <span className="tf-shared-item__cost">
                                  {formatCurrency(act.cost)}
                                </span>
                              </div>
                              {act.location && (
                                <p className="tf-shared-item__loc">
                                  <MapPinIcon size={12} />
                                  <span>{act.location}</span>
                                </p>
                              )}
                              {act.notes && (
                                <p className="tf-shared-item__notes">{act.notes}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card
          title="Trip snapshot"
          subtitle="Read-only summary without private contact or settlement details"
        >
          <div className="tf-overview-facts">
            <div className="tf-fact-box">
              <p className="tf-fact-label">Tracked group expenses</p>
              <p className="tf-fact-value">
                {formatCurrency(summary.totalTrackedSpent || 0)}
              </p>
            </div>
            <div className="tf-fact-box">
              <p className="tf-fact-label">Packing progress</p>
              <p className="tf-fact-value">
                {summary.packingPacked || 0} / {summary.packingTotal || 0} packed
              </p>
            </div>
            <div className="tf-fact-box">
              <p className="tf-fact-label">Travelers</p>
              <p className="tf-fact-value">
                {(summary.members || []).map((m) => m.name).join(', ') || 'Trip group'}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}

export default function SharedTripPage() {
  const { token } = useParams();
  return <SharedTripContent key={token} token={token} />;
}
