import { MapPin } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import { reportStatusLabels } from '../../components/interventions/report-status.js';
import StatusTimeline from '../../components/interventions/StatusTimeline.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useInterventionQuery } from '../../hooks/useInterventionsQuery.js';

export default function InterventionDetailsPage() {
  const { id } = useParams();
  const { search } = useLocation();
  const { user, token, logout } = useAuth();
  const isTechnician = user.role === 'technician';
  const report = useInterventionQuery(user.id, token, id);
  const errorStatus = report.error?.response?.status;

  if (errorStatus === 401) return <SessionExpiredState onSignIn={logout} />;

  return (
    <>
      <div className="catalog-heading">
        <h1>{report.data?.title ?? 'Report details'}</h1>
        <Link className="ui-button ui-button--secondary" to={{ pathname: isTechnician ? '/technician/nearby' : '/client/interventions', search }}>{isTechnician ? 'Back to nearby reports' : 'Back to reports'}</Link>
      </div>
      {report.isPending && <EmptyState title="Loading report…" role="status" />}
      {report.isError && (
        <EmptyState title={errorStatus === 404 ? 'Report not found' : 'Could not load this report'} role="alert">
          {errorStatus !== 404 && errorStatus !== 400 && <Button variant="secondary" onClick={() => report.refetch()}>Try again</Button>}
        </EmptyState>
      )}
      {report.isSuccess && (
        <div className="catalog-grid">
          <section className="dashboard-card catalog-details" aria-labelledby="report-site-heading">
            <div className="site-card__body">
              <span className="icon-tile icon-tile--apricot"><MapPin size={20} aria-hidden="true" /></span>
              <div className="site-card__details">
                <h2 id="report-site-heading">{report.data.site?.name ?? 'Site unavailable'}</h2>
                {report.data.site?.address && <p>{report.data.site.address}</p>}
                <span className="site-badge">{reportStatusLabels[report.data.status]}</span>
              </div>
            </div>
            <p className="report-description">{report.data.description}</p>
          </section>
          <StatusTimeline history={report.data.history} />
        </div>
      )}
    </>
  );
}
