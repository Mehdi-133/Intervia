import { ClipboardList } from 'lucide-react';
import { Link } from 'react-router';
import { reportStatusLabels } from './report-status.js';

export default function InterventionCard({ report, sectorLabel, selected, onSelect, search }) {
  return (
    <article className={`dashboard-card site-card${selected ? ' site-card--selected' : ''}`}>
      <div className="site-card__body">
        <span className={`icon-tile ${selected ? 'icon-tile--apricot' : 'icon-tile--sage'}`}>
          <ClipboardList size={20} aria-hidden="true" />
        </span>
        <div className="site-card__details">
          <h2>
            <button type="button" className="site-card__title" onClick={onSelect} aria-pressed={selected}>
              {report.title}
            </button>
          </h2>
          <p>{sectorLabel}</p>
          <span className="site-badge">{reportStatusLabels[report.status]}</span>
        </div>
      </div>
      <div className="site-card__actions">
        <Link className="ui-button ui-button--secondary" to={{ pathname: report._id, search }}>
          View report
        </Link>
      </div>
    </article>
  );
}
