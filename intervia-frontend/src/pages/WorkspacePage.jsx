import { ArrowRight, ChartNoAxesColumn, ClipboardList, ClipboardPlus, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import SessionExpiredState from '../components/auth/SessionExpiredState.jsx';
import { reportStatusLabels } from '../components/interventions/report-status.js';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useInterventionsQuery } from '../hooks/useInterventionsQuery.js';
import { useSitesQuery } from '../hooks/useSitesQuery.js';

export default function WorkspacePage() {
  const { user, token, logout } = useAuth();
  const sites = useSitesQuery(user.id, token);
  const reports = useInterventionsQuery(user.id, token, {});

  if ([sites.error, reports.error].some((error) => error?.response?.status === 401)) {
    return <SessionExpiredState onSignIn={logout} />;
  }

  const shortcuts = [
    { label: 'My sites', path: '/client/sites', icon: MapPin, color: 'sage', count: sites.data?.length },
    { label: 'My reports', path: '/client/interventions', icon: ClipboardList, color: 'apricot', count: reports.data?.length },
    { label: 'Sector statistics', path: '/client/statistics', icon: ChartNoAxesColumn, color: 'lavender', detail: 'View completion times' },
  ];

  return (
    <>
      <div className="catalog-heading">
        <div>
          <h1>Client workspace</h1>
          <p>Manage your sites and follow your maintenance reports.</p>
        </div>
        <Link className="ui-button ui-button--primary" to="/client/interventions/new">
          <ClipboardPlus size={17} aria-hidden="true" /> Report a breakdown
        </Link>
      </div>
      <div className="workspace-shortcuts">
        {shortcuts.map(({ label, path, icon: Icon, color, count, detail }) => (
          <Link className="dashboard-card workspace-shortcut" key={path} to={path}>
            <span className={`icon-tile icon-tile--${color}`}><Icon size={20} aria-hidden="true" /></span>
            <span>
              <strong>{label}</strong>
              {count !== undefined && <span className="workspace-count">{count}</span>}
              {detail && <span className="catalog-footer-note">{detail}</span>}
            </span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        ))}
      </div>
      {(sites.isError || reports.isError) && (
        <div className="catalog-notice" role="alert">
          <span>Could not load all workspace activity.</span>
          <Button variant="secondary" onClick={() => {
            if (sites.isError) sites.refetch();
            if (reports.isError) reports.refetch();
          }}>Try again</Button>
        </div>
      )}
      <section className="dashboard-card catalog-details" aria-labelledby="recent-reports">
        <h2 id="recent-reports">Recent reports</h2>
        {reports.isPending && <p className="catalog-footer-note" role="status">Loading reports…</p>}
        {reports.isSuccess && (reports.data.length ? (
          <ul className="workspace-reports">
            {reports.data.slice(0, 4).map(({ _id, title, status }) => (
              <li key={_id}>
                <Link to={`/client/interventions/${_id}`}>{title}</Link>
                <span className="site-badge">{reportStatusLabels[status]}</span>
              </li>
            ))}
          </ul>
        ) : <p className="catalog-footer-note">No reports yet.</p>)}
      </section>
    </>
  );
}
