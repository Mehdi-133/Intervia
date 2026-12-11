import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import { interventionsQueryKey } from '../../hooks/useInterventionsQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';
import { sitesQueryKey, useSitesQuery } from '../../hooks/useSitesQuery.js';
import { createIntervention } from '../../services/intervention.service.js';

export default function CreateInterventionPage() {
  const { user, token, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedSite = searchParams.get('site');
  const [siteChoice, setSiteChoice] = useState(null);
  const queryClient = useQueryClient();
  const sites = useSitesQuery(user.id, token);
  const sectors = useActiveSectorsQuery(token);
  const report = useMutation({
    mutationFn: (payload) => createIntervention(token, payload),
    onSuccess: (_, { site }) => Promise.all([
      queryClient.invalidateQueries({ queryKey: interventionsQueryKey(user.id) }),
      queryClient.invalidateQueries({ queryKey: sitesQueryKey(user.id), exact: true }),
      queryClient.invalidateQueries({ queryKey: ['site', user.id, site], exact: true }),
    ]),
  });

  const sectorLabels = new Map(sectors.data?.map(({ _id, label }) => [_id, label]));
  const eligibleSites = sites.data?.filter(({ sector }) => sectorLabels.has(sector)) ?? [];
  const selectedSiteId = siteChoice?.requestedSite === requestedSite ? siteChoice.siteId : requestedSite;
  const selectedSite = eligibleSites.find(({ _id }) => _id === selectedSiteId);
  const sessionExpired = [sites.error, sectors.error, report.error]
    .some((error) => error?.response?.status === 401);

  function handleSubmit(event) {
    event.preventDefault();
    if (report.isPending) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = fields.get('title').trim();
    const description = fields.get('description').trim();
    const site = fields.get('site');

    if (!title || !description) {
      const field = form.elements.namedItem(title ? 'description' : 'title');
      field.setCustomValidity('Enter text before submitting.');
      field.reportValidity();
      return;
    }

    report.mutate({ title, description, site });
  }

  function renderContent() {
    if (sessionExpired) return <SessionExpiredState onSignIn={logout} />;
    if (report.isSuccess) {
      return (
        <EmptyState title="Breakdown reported" description={report.data.title} role="status">
          <Link className="ui-button ui-button--primary" to={`/client/interventions/${report.data._id}`}>View report</Link>
        </EmptyState>
      );
    }
    if (sites.isError || sectors.isError) {
      return (
        <EmptyState title="Could not load eligible sites" role="alert">
          <Button variant="secondary" onClick={() => {
            if (sites.isError) sites.refetch();
            if (sectors.isError) sectors.refetch();
          }}>Try again</Button>
        </EmptyState>
      );
    }
    if (sites.isPending || sectors.isPending) return <p role="status">Loading your sites…</p>;
    if (!eligibleSites.length) {
      return (
        <EmptyState title="No eligible sites" description="Add a site in an active sector to report a breakdown.">
          <Link className="ui-button ui-button--primary" to="/client/sites/new">Add a site</Link>
        </EmptyState>
      );
    }

    return (
      <form onSubmit={handleSubmit} aria-busy={report.isPending}>
        <div className="catalog-grid">
          <section className="dashboard-card catalog-details report-details" aria-label="Breakdown details">
            <Select id="report-site" name="site" label="Site"
              value={selectedSite?._id ?? ''}
              onChange={(event) => setSiteChoice({ requestedSite, siteId: event.target.value })}
              required>
              <option value="" disabled>Choose a site</option>
              {eligibleSites.map(({ _id, name }) => <option key={_id} value={_id}>{name}</option>)}
            </Select>
            <Input id="report-title" name="title" label="Title" onInput={clearValidation} required />
            <div className="ui-field">
              <label htmlFor="report-description">Description</label>
              <textarea id="report-description" className="ui-field__input" name="description" rows={5} onInput={clearValidation} required />
            </div>
            <p className="catalog-footer-note">The first report locks the site’s location and sector.</p>
          </section>
          <div aria-live="polite">
            {selectedSite && (
              <aside className="dashboard-card site-card site-card--selected" aria-labelledby="report-site-preview">
                <div className="site-card__body">
                  <span className="icon-tile icon-tile--apricot">
                    <MapPin size={20} aria-hidden="true" />
                  </span>
                  <div className="site-card__details">
                    <h2 id="report-site-preview">{selectedSite.name}</h2>
                    <p>{selectedSite.address}</p>
                    <span className="site-badge">{sectorLabels.get(selectedSite.sector)}</span>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
        <footer className="catalog-form-footer">
          <Link className="ui-button ui-button--secondary" to="/client/sites">Cancel</Link>
          <Button type="submit" loading={report.isPending}>
            {report.isPending ? 'Submitting…' : 'Submit report'}
          </Button>
        </footer>
        {report.isError && (
          <p className="catalog-submit-error" role="alert">
            {report.error.response?.data?.message || 'Could not submit the report. Try again.'}
          </p>
        )}
      </form>
    );
  }

  return (
    <>
      <div className="catalog-heading"><h1>Report a breakdown</h1></div>
      {renderContent()}
    </>
  );
}

function clearValidation(event) {
  event.currentTarget.setCustomValidity('');
}
