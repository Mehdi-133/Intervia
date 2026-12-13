import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Input from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getSectorStatistics } from '../../services/statistics.service.js';

const minutes = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1, style: 'unit', unit: 'minute' });

function SectorIndicators({ sectors }) {
  return (
    <section className="dashboard-card sector-indicators" aria-labelledby="sector-indicators-title">
      <h2 id="sector-indicators-title">Reports by sector</h2>
      <div className="sector-indicators__table">
        <table aria-labelledby="sector-indicators-title">
          <thead>
            <tr>
              <th scope="col">Sector</th>
              <th scope="col">Total</th>
              <th scope="col">Completed</th>
              <th scope="col">Average time to close</th>
            </tr>
          </thead>
          <tbody>
            {sectors.map(({ sectorId, label, total, completed, averageMinutes }) => (
              <tr key={sectorId}>
                <th scope="row">{label ?? 'Unknown sector'}</th>
                <td>{total}</td>
                <td>{completed}</td>
                <td>{averageMinutes === null ? 'Not available' : minutes.format(averageMinutes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function SectorStatisticsPage() {
  const { user, token, logout } = useAuth();
  const [period, setPeriod] = useState({});
  const [periodError, setPeriodError] = useState('');
  const statistics = useQuery({
    queryKey: ['sector-statistics', user.id, period],
    queryFn: ({ signal }) => getSectorStatistics(token, period, signal),
    retry: false,
  });

  function applyPeriod(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const from = fields.get('from') || undefined;
    const to = fields.get('to') || undefined;
    if (from && to && from > to) {
      setPeriodError('The end date must be on or after the start date.');
      return;
    }

    setPeriodError('');
    setPeriod({ from, to });
  }

  if (statistics.error?.response?.status === 401) return <SessionExpiredState onSignIn={logout} />;

  return (
    <>
      <div className="catalog-heading">
        <div>
          <h1>Sector statistics</h1>
          <p>See how many reports you submitted and how long completed reports took to close.</p>
        </div>
      </div>
      <form className="dashboard-card reports-filters" onSubmit={applyPeriod} onReset={() => {
        setPeriod({});
        setPeriodError('');
      }} onChange={() => setPeriodError('')}>
        <Input id="statistics-from" name="from" label="From" type="date" />
        <Input id="statistics-to" name="to" label="To" type="date" />
        <Button type="submit">Apply dates</Button>
        <Button type="reset" variant="secondary">Clear dates</Button>
        {periodError && <p className="catalog-submit-error sector-period-error" role="alert">{periodError}</p>}
      </form>
      <p className="catalog-count">
        {period.from || period.to ? [
          period.from && `From ${period.from}`,
          period.to && `Through ${period.to}`,
          'UTC',
        ].filter(Boolean).join(' · ') : 'All report dates'}
      </p>
      {statistics.isPending && <EmptyState title="Loading sector statistics…" role="status" />}
      {statistics.isError && (
        <EmptyState title="Could not load sector statistics" role="alert">
          <Button variant="secondary" onClick={() => statistics.refetch()}>Try again</Button>
        </EmptyState>
      )}
      {statistics.isSuccess && (statistics.data.length ? (
        <SectorIndicators sectors={statistics.data} />
      ) : <EmptyState title="No reports in this period" />)}
    </>
  );
}
