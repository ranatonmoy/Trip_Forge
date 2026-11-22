import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cloneTripTemplate, getTripTemplates } from '../api/templatesApi';
import { CalendarIcon, CompassIcon, MapPinIcon, PlusIcon } from './Icons';
import { DestinationCover } from './TropicalVisuals';
import { formatCurrency } from '../utils/formatters';
import './TemplatePickerSection.css';

export default function TemplatePickerSection() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cloningId, setCloningId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadTemplates() {
      try {
        const list = await getTripTemplates();
        if (active) {
          setTemplates(Array.isArray(list) ? list : []);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load starter templates.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTemplates();
    return () => {
      active = false;
    };
  }, []);

  async function handleClone(templateId) {
    setCloningId(templateId);
    setError('');
    try {
      const createdTrip = await cloneTripTemplate(templateId);
      navigate(`/trips/${createdTrip.id}/overview`);
    } catch (err) {
      setError(err.message || 'Could not clone trip template.');
      setCloningId(null);
    }
  }

  if (loading || (!templates.length && !error)) {
    return null;
  }

  return (
    <section
      id="starter-templates"
      className="tf-templates-section"
      aria-labelledby="starter-templates-title"
    >
      <div className="tf-templates-section__header">
        <div>
          <span className="badge badge-warm">
            <CompassIcon size={12} />
            STARTER TEMPLATES · BANGLADESH
          </span>
          <h2 id="starter-templates-title" className="tf-templates-section__title">
            Start from a ready-made Bangladesh trip
          </h2>
          <p className="tf-templates-section__subtitle">
            Clone a curated itinerary with pre-filled activities, packing checklist, and budget estimate in one click.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-error" role="alert" style={{ marginBottom: 'var(--space-4)' }}>
          {error}
        </div>
      )}

      <div className="tf-templates-grid">
        {templates.map((tpl) => (
          <article key={tpl.id} className="tf-template-card">
            <DestinationCover destination={tpl.destination} name={tpl.name} height="mini">
              <div className="tf-template-card__cover-top">
                <span className="tf-overview-hero__pill">{tpl.durationDays} days</span>
                <span className="tf-overview-hero__pill">{formatCurrency(tpl.budget)}</span>
              </div>
            </DestinationCover>

            <div className="tf-template-card__body">
              <h3 className="tf-template-card__name">{tpl.name}</h3>
              <p className="tf-template-card__dest">
                <MapPinIcon size={13} />
                <span>{tpl.destination}</span>
              </p>
              <p className="tf-template-card__tagline">{tpl.tagline}</p>

              {tpl.highlights?.length > 0 && (
                <ul className="tf-template-card__highlights">
                  {tpl.highlights.map((item) => (
                    <li key={item} className="badge">
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              <div className="tf-template-card__footer">
                <span className="tf-template-card__stats">
                  <CalendarIcon size={12} />
                  {tpl.activityCount} stops · {tpl.packingCount} packing items
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={cloningId !== null}
                  onClick={() => handleClone(tpl.id)}
                >
                  <PlusIcon size={14} />
                  {cloningId === tpl.id ? 'Creating...' : 'Use template'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
