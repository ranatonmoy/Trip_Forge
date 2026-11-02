import { MapPinIcon } from './Icons';
import './EmbeddedGoogleMap.css';

export default function EmbeddedGoogleMap({
  query,
  title,
  height = 240,
  showExternalLink = true,
}) {
  const trimmed = String(query || '').trim();

  if (!trimmed) {
    return (
      <div className="tf-gmap__empty">
        <MapPinIcon size={16} />
        <span>No location specified for map preview.</span>
      </div>
    );
  }

  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(trimmed)}&output=embed`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;

  return (
    <div className="tf-gmap">
      <div className="tf-gmap__frame-wrap" style={{ height: `${height}px` }}>
        <iframe
          className="tf-gmap__iframe"
          src={embedUrl}
          title={title || `Google Map of ${trimmed}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {showExternalLink && (
        <div className="tf-gmap__footer">
          <span className="tf-gmap__query">
            <MapPinIcon size={13} />
            <span>{trimmed}</span>
          </span>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm tf-gmap__link"
          >
            Open in Google Maps
          </a>
        </div>
      )}
    </div>
  );
}
