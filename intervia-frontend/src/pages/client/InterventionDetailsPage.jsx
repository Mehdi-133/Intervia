import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import ObservationForm from '../../components/interventions/ObservationForm.jsx';
import ObservationList from '../../components/interventions/ObservationList.jsx';
import { reportStatusLabels } from '../../components/interventions/report-status.js';
import StatusTimeline from '../../components/interventions/StatusTimeline.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { interventionQueryKey, interventionsQueryKey, useInterventionQuery } from '../../hooks/useInterventionsQuery.js';

import { addInterventionNote } from '../../services/intervention.service.js';
import { updateMissionStatus } from '../../services/technician.service.js';

const missionActions = {
  assigned: { status: 'en_cours', label: 'Start mission' },
  in_progress: { status: 'terminee', label: 'Complete mission' },
};

export default function InterventionDetailsPage() {
  const { id } = useParams();
  const { search } = useLocation();
  const { user, token, logout } = useAuth();
  const isTechnician = user.role === 'technician';
  const report = useInterventionQuery(user.id, token, id);
  const queryClient = useQueryClient();
  const action = isTechnician ? missionActions[report.data?.status] : undefined;
  const transition = useMutation({
    mutationFn: (status) => updateMissionStatus(token, id, status),
    onSuccess: async (mission) => {
      const detailKey = interventionQueryKey(user.id, id);
      await queryClient.cancelQueries({ queryKey: detailKey });
      queryClient.setQueryData(detailKey, mission);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: interventionsQueryKey(user.id) }),
        queryClient.invalidateQueries({ queryKey: ['nearby-reports', user.id] }),
      ]);
    },
    onError: (error) => {
      if ([404, 409].includes(error.response?.status)) return report.refetch();
    },
  });
  const note = useMutation({
    mutationFn: (text) => addInterventionNote(token, id, text),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: interventionQueryKey(user.id, id) }),
    onError: (error) => {
      if ([404, 409].includes(error.response?.status)) return report.refetch();
    },
  });
  const errorStatus = report.error?.response?.status;

  if (errorStatus === 401 || transition.error?.response?.status === 401 || note.error?.response?.status === 401) return <SessionExpiredState onSignIn={logout} />;

  return (
    <>
      <div className="catalog-heading">
        <h1>{report.data?.title ?? 'Report details'}</h1>
        <Link className="ui-button ui-button--secondary" to={{ pathname: isTechnician ? '/technician/missions' : '/client/interventions', search }}>{isTechnician ? 'Back to missions' : 'Back to reports'}</Link>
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
            {action && (
              <div>
                <Button disabled={note.isPending} loading={transition.isPending} onClick={() => transition.mutate(action.status)}>
                  {action.label}
                </Button>
              </div>
            )}
            {transition.isError && (
              <p className="catalog-submit-error" role="alert">
                {transition.error.response?.data?.message || 'Could not update the mission.'}
              </p>
            )}
            {transition.isSuccess && (
              <p className="catalog-notice catalog-notice--success" role="status">
                {transition.data.status === 'completed' ? 'Mission completed' : 'Mission started'}
              </p>
            )}
          </section>
          <div className="site-list">
            <StatusTimeline history={report.data.history} />
            <section className="dashboard-card catalog-details" aria-labelledby="observations-title">
              <h2 id="observations-title">Observations</h2>
              <ObservationList notes={report.data.notes ?? []} />
              {report.data.status !== 'completed' && (
                <ObservationForm key={id} onSubmit={note.mutateAsync} saving={note.isPending} disabled={transition.isPending} />
              )}
              {note.isSuccess && <p className="catalog-notice catalog-notice--success" role="status">Observation added</p>}
              {note.isError && (
                <p className="catalog-submit-error" role="alert">
                  {note.error.response?.data?.message || 'Could not add the observation. Try again.'}
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
