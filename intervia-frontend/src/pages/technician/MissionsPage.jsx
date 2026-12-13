import { ClipboardList } from 'lucide-react';
import { Link } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import { reportStatusLabels } from '../../components/interventions/report-status.js';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useInterventionsQuery } from '../../hooks/useInterventionsQuery.js';

export default function MissionsPage() {
  const { user, token, logout } = useAuth();
  const missions = useInterventionsQuery(user.id, token, {});

  if (missions.error?.response?.status === 401) return <SessionExpiredState onSignIn={logout} />;

  return (
    <>
      <div className="catalog-heading">
        <h1>My missions</h1>
        <Link className="ui-button ui-button--secondary" to="/technician/nearby">Search nearby</Link>
      </div>
      {missions.isPending && <EmptyState title="Loading your missions…" role="status" />}
      {missions.isError && (
        <EmptyState title="Could not load your missions" role="alert">
          <Button variant="secondary" onClick={() => missions.refetch()}>Try again</Button>
        </EmptyState>
      )}
      {missions.isSuccess && (missions.data.length ? (
        <div className="site-list">
          {missions.data.map((mission) => (
            <article key={mission._id} className="dashboard-card site-card">
              <div className="site-card__body">
                <span className="icon-tile icon-tile--sage"><ClipboardList size={20} aria-hidden="true" /></span>
                <div className="site-card__details">
                  <h2>{mission.title}</h2>
                  <span className="site-badge">{reportStatusLabels[mission.status]}</span>
                </div>
              </div>
              <div className="site-card__actions">
                <Link className="ui-button ui-button--secondary" to={mission._id}>View mission</Link>
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title="No assigned missions yet" />)}
    </>
  );
}
