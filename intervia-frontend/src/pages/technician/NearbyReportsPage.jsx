import { divIcon } from 'leaflet';
import { Marker, Tooltip } from 'react-leaflet';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import MapView from '../../components/map/MapView.jsx';
import SearchRadius from '../../components/map/SearchRadius.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Input from '../../components/ui/Input.jsx';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import {
  claimNearbyReport,
  getNearbyReports,
  getTechnicianAvailability,
  getTechnicianPosition,
  saveTechnicianAvailability,
} from '../../services/technician.service.js';

const distance = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2, style: 'unit', unit: 'kilometer' });

export default function NearbyReportsPage() {
  const { user, token, logout } = useAuth();
  const queryClient = useQueryClient();
  const [radius, setRadius] = useState('5');
  const [searchedRadius, setSearchedRadius] = useState(null);
  const availabilityKey = ['technician-availability', user.id];

  const availability = useQuery({
    queryKey: availabilityKey,
    queryFn: ({ signal }) => getTechnicianAvailability(token, signal),
    retry: false,
  });
  const saved = useQuery({
    queryKey: ['technician-position', user.id],
    queryFn: ({ signal }) => getTechnicianPosition(token, signal),
    retry: false,
  });
  const sectors = useActiveSectorsQuery(token);
  const sectorLabels = new Map(sectors.data?.map(({ _id, label }) => [_id, label]));
  const [lng, lat] = saved.data?.location?.coordinates ?? [];
  const center = useMemo(() => Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null, [lat, lng]);
  const radiusKm = Number(radius);
  const validRadius = radiusKm >= 0.1 && radiusKm <= 50;

  const availabilityChange = useMutation({
    mutationFn: (value) => saveTechnicianAvailability(token, value),
    onSuccess: async (value) => {
      await queryClient.cancelQueries({ queryKey: availabilityKey });
      queryClient.setQueryData(availabilityKey, value);
      if (!value) setSearchedRadius(null);
    },
  });

  const claim = useMutation({
    mutationFn: ({ id, radiusKm }) => claimNearbyReport(token, id, radiusKm),
    onSuccess: () => {
      setSearchedRadius(null);
      return queryClient.invalidateQueries({ queryKey: ['nearby-reports', user.id], refetchType: 'none' });
    },
    onError: (error) => {
      if (error.response?.status === 409) return results.refetch();
    },
  });

  const canSearch = !claim.isSuccess && availability.data === true && Boolean(center) && !availabilityChange.isPending;
  const results = useQuery({
    queryKey: ['nearby-reports', user.id, lat, lng, searchedRadius],
    queryFn: ({ signal }) => getNearbyReports(token, searchedRadius, signal),
    enabled: canSearch && searchedRadius !== null,
    retry: false,
  });

  function search(event) {
    event.preventDefault();
    if (claim.isPending || !canSearch || !validRadius) return;
    if (searchedRadius === radiusKm) results.refetch();
    else setSearchedRadius(radiusKm);
  }

  const visibleReports = canSearch && searchedRadius !== null ? results.data ?? [] : [];

  if ([availability.error, saved.error, availabilityChange.error, results.error, claim.error]
    .some((error) => error?.response?.status === 401)) {
    return <SessionExpiredState onSignIn={logout} />;
  }

  return (
    <>
      <div className="catalog-heading"><h1>Nearby reports</h1></div>
      <div className="catalog-grid">
        <div className="site-list">
          <section className="dashboard-card catalog-details" aria-labelledby="nearby-search-title">
            <h2 id="nearby-search-title">Search nearby</h2>
            <label className="nearby-availability">
              <input type="checkbox" role="switch" checked={availability.data === true}
                disabled={!availability.isSuccess || availabilityChange.isPending || claim.isPending}
                onChange={(event) => availabilityChange.mutate(event.target.checked)} />
              Available for missions
            </label>
            {(availability.isPending || saved.isPending) && <p role="status">Loading search settings…</p>}
            {(availability.isError || saved.isError) && (
              <div className="catalog-notice" role="alert">
                <span>Could not load your search settings.</span>
                <Button variant="secondary" onClick={() => {
                  if (availability.isError) availability.refetch();
                  if (saved.isError) saved.refetch();
                }}>Try again</Button>
              </div>
            )}
            {availabilityChange.isError && <p className="catalog-submit-error" role="alert">Could not update availability.</p>}
            {availability.isSuccess && !availability.data && <p className="catalog-footer-note">Go available to search.</p>}
            {saved.isSuccess && !center && <p className="catalog-footer-note"><Link to="/technician">Save your position</Link> to search nearby.</p>}
            <form className="nearby-search-form" onSubmit={search}>
              <Input id="nearby-radius" label="Search radius (km)" type="number" min="0.1" max="50" step="any"
                value={radius} disabled={claim.isPending} required onChange={(event) => {
                  setRadius(event.target.value);
                  setSearchedRadius(null);
                }} />
              <Button type="submit" disabled={!canSearch || !validRadius || claim.isPending} loading={searchedRadius !== null && results.isFetching}>Search</Button>
            </form>
          </section>
          {claim.isSuccess && (
            <section className="dashboard-card catalog-details" aria-labelledby="claimed-report-title">
              <h2 id="claimed-report-title">Mission assigned</h2>
              <p role="status">{claim.data.title}</p>
              <Link className="ui-button ui-button--secondary" to={`/technician/missions/${claim.data._id}`}>View mission</Link>
            </section>
          )}
          {claim.isError && (
            <p className="catalog-submit-error" role="alert">
              {claim.error.response?.data?.message || 'Could not claim this report. Try again.'}
            </p>
          )}
          {canSearch && searchedRadius !== null && (
            <section className="dashboard-card catalog-details" aria-labelledby="nearby-results-title">
              <h2 id="nearby-results-title">Results</h2>
              {results.isPending && <p role="status">Searching nearby…</p>}
              {results.isError && (
                <div className="catalog-notice" role="alert">
                  <span>{results.error.response?.data?.message || 'Could not load nearby reports.'}</span>
                  <Button variant="secondary" onClick={() => results.refetch()}>Try again</Button>
                </div>
              )}
              {results.isSuccess && (results.data.length ? (
                <ol className="nearby-results">
                  {visibleReports.map((report, index) => (
                    <li key={report._id}>
                      <div>
                        <strong>{index + 1}. {report.title}</strong>
                        <p>{[report.siteName, sectorLabels.get(report.sector)].filter(Boolean).join(' · ')}</p>
                      </div>
                      <div className="nearby-result-actions">
                        <span className="site-badge">{distance.format(report.distanceKm)}</span>
                        <Button variant="secondary" disabled={claim.isPending}
                          loading={claim.isPending && claim.variables.id === report._id}
                          onClick={() => claim.mutate({ id: report._id, radiusKm: searchedRadius })}>
                          Take report
                        </Button>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : <EmptyState title="No open reports within this radius" />)}
            </section>
          )}
        </div>
        <aside className="dashboard-card sites-map-card" aria-labelledby="nearby-map-title">
          <h2 id="nearby-map-title">Search area</h2>
          {center ? (
            <MapView center={center} label="Technician position and search radius">
              <SearchRadius center={center} radiusKm={validRadius ? radiusKm : null} />
              {visibleReports.map((report, index) => {
                const [longitude, latitude] = report.coordinates ?? [];
                if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

                return (
                  <Marker key={report._id} position={[latitude, longitude]} alt={report.title}
                    icon={divIcon({ className: 'catalog-marker', html: String(index + 1), iconSize: [30, 30] })}>
                    <Tooltip>{report.title} · {distance.format(report.distanceKm)}</Tooltip>
                  </Marker>
                );
              })}
            </MapView>
          ) : <p className="catalog-footer-note">Your search area appears once your saved position is available.</p>}
        </aside>
      </div>
    </>
  );
}
