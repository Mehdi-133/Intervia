import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import InterventionCard from '../../components/interventions/InterventionCard.jsx';
import { reportStatusLabels } from '../../components/interventions/report-status.js';
import SitesMap from '../../components/sites/SitesMap.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Select from '../../components/ui/Select.jsx';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useInterventionsQuery } from '../../hooks/useInterventionsQuery.js';

function ReportsCatalog({ reports, sectorLabels, search }) {
  const [focusedId, setFocusedId] = useState(null);
  const points = useMemo(() => reports.map((report) => ({
    _id: report._id,
    name: report.title,
    location: report.location,
    address: reportStatusLabels[report.status],
    sector: report.sector,
  })), [reports]);
  const selected = points.find(({ _id }) => _id === focusedId) ?? points[0];

  return (
    <div className="catalog-grid">
      <div className="site-list">
        {reports.map((report) => (
          <InterventionCard
            key={report._id}
            report={report}
            sectorLabel={sectorLabels.get(report.sector) ?? 'Sector unavailable'}
            selected={selected._id === report._id}
            onSelect={() => setFocusedId(report._id)}
            search={search}
          />
        ))}
      </div>
      <SitesMap
        sites={points}
        selectedSite={selected}
        focusedId={focusedId}
        sectorLabel={sectorLabels.get(selected.sector)}
        onSelect={setFocusedId}
        itemName="report"
        title="Your reports on the map"
      />
    </div>
  );
}

export default function InterventionsPage() {
  const { user, token, logout } = useAuth();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const sector = params.get('sector') || '';
  const filters = { status: status || undefined, sector: sector || undefined };
  const reports = useInterventionsQuery(user.id, token, filters);
  const allReports = useInterventionsQuery(user.id, token, {});
  const sectors = useActiveSectorsQuery(token);
  const sectorLabels = new Map(sectors.data?.map(({ _id, label }) => [_id, label]));
  for (const report of allReports.data ?? []) {
    if (!sectorLabels.has(report.sector)) {
      sectorLabels.set(report.sector, `Unavailable sector (…${report.sector.slice(-6)})`);
    }
  }
  if (sector && !sectorLabels.has(sector)) sectorLabels.set(sector, 'Selected sector');

  function updateFilter(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next);
  }

  if ([reports.error, sectors.error].some((error) => error?.response?.status === 401)) {
    return <SessionExpiredState onSignIn={logout} />;
  }

  return (
    <>
      <div className="catalog-heading">
        <div><h1>My reports</h1><p>Track your breakdown reports and see where they were reported.</p></div>
        <Link className="ui-button ui-button--primary" to="/client/interventions/new">Report a breakdown</Link>
      </div>
      <div className="dashboard-card reports-filters">
        <Select id="report-status-filter" label="Status" value={status} onChange={(event) => updateFilter('status', event.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(reportStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Select id="report-sector-filter" label="Sector" disabled={sectors.isPending && !sector} value={sector} onChange={(event) => updateFilter('sector', event.target.value)}>
          <option value="">All sectors</option>
          {[...sectorLabels].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        {(status || sector) && <Button variant="secondary" onClick={() => setParams({})}>Clear filters</Button>}
      </div>
      {sectors.isError && (
        <div className="catalog-notice" role="alert">
          <span>Could not load sector names.</span>
          <Button variant="secondary" onClick={() => sectors.refetch()}>Retry sectors</Button>
        </div>
      )}
      {reports.isPending && <EmptyState title="Loading your reports…" role="status" />}
      {reports.isError && (
        <EmptyState title="Could not load your reports" role="alert">
          <Button variant="secondary" onClick={() => reports.refetch()}>Try again</Button>
        </EmptyState>
      )}
      {reports.isSuccess && (reports.data.length ? (
        <ReportsCatalog reports={reports.data} sectorLabels={sectorLabels} search={params.toString()} />
      ) : (
        <EmptyState title={status || sector ? 'No reports match these filters' : 'No breakdown reports yet'} />
      ))}
    </>
  );
}
