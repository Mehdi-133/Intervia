import { MapPin } from 'lucide-react';
import { Link } from 'react-router';
import Button from '../ui/Button.jsx';

export default function SiteCard({ site, selected, sectorLabel, onSelect }) {
  return (
    <article className={`dashboard-card site-card${selected ? ' site-card--selected' : ''}`}>
      <div className="site-card__body">
        <span className={`icon-tile ${selected ? 'icon-tile--apricot' : 'icon-tile--sage'}`}>
          <MapPin size={20} aria-hidden="true" />
        </span>
        <div className="site-card__details">
          <h2>
            <button type="button" className="site-card__title" onClick={onSelect} aria-pressed={selected}>
              {site.name}
            </button>
          </h2>
          <p>{site.address}</p>
          <span className={`site-badge${sectorLabel ? '' : ' site-badge--muted'}`}>
            {sectorLabel || 'Sector unavailable'}
          </span>
        </div>
      </div>
      <div className="site-card__actions">
        <Link className="ui-button ui-button--secondary" to={`/client/sites/${site._id}/edit`}>Edit details</Link>
        <Button disabled title={sectorLabel ? 'Breakdown reporting is coming soon' : 'An active sector is required'}>
          Report breakdown
        </Button>
      </div>
    </article>
  );
}
