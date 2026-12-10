import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import LocationPicker from '../../components/map/LocationPicker.jsx';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import { sitesQueryKey } from '../../hooks/useSitesQuery.js';
import { getSite, updateSite } from '../../services/site.service.js';

const sitesPath = '/client/sites';

function EditSiteForm({ site, siteQueryKey }) {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const sectors = useActiveSectorsQuery(token);
  const [lng, lat] = site.location.coordinates;
  const [position, setPosition] = useState({ lat, lng });
  const [formError, setFormError] = useState('');
  const locked = site.geographyLocked;

  const save = useMutation({
    mutationFn: (changes) => updateSite(token, site._id, changes),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: sitesQueryKey(user.id), exact: true }),
      queryClient.invalidateQueries({ queryKey: siteQueryKey, exact: true, refetchType: 'none' }),
    ]),
    onError: (error) => {
      if (error.response?.status === 409) {
        return queryClient.invalidateQueries({ queryKey: siteQueryKey, exact: true });
      }
    },
  });

  if (save.error?.response?.status === 401) return <SessionExpiredState onSignIn={logout} />;

  function handleSubmit(event) {
    event.preventDefault();
    if (save.isPending) return;

    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name') ?? '').trim();
    const address = String(fields.get('address') ?? '').trim();
    const sector = fields.get('sector');
    if (!name || !address) {
      setFormError('Enter a site name and address.');
      return;
    }

    const changes = {};
    if (name !== site.name) changes.name = name;
    if (address !== site.address) changes.address = address;
    if (!locked && sector && sector !== site.sector) changes.sector = sector;
    if (!locked && (position.lng !== lng || position.lat !== lat)) {
      changes.location = { type: 'Point', coordinates: [position.lng, position.lat] };
    }
    if (!Object.keys(changes).length) {
      setFormError('Change a field before saving.');
      return;
    }

    setFormError('');
    save.mutate(changes, {
      onSuccess: (updatedSite) => navigate(sitesPath, {
        replace: true,
        state: { clientId: user.id, createdSiteName: updatedSite.name },
      }),
    });
  }

  const sectorOptions = sectors.data ?? [];
  const includesCurrentSector = sectorOptions.some(({ _id }) => _id === site.sector);
  const error = formError || (save.isError
    ? save.error.response?.data?.message || 'Could not save changes. Try again.'
    : '');

  return (
    <form onSubmit={handleSubmit} aria-busy={save.isPending || undefined}>
      <div className="catalog-grid catalog-grid--form">
        <section className="dashboard-card catalog-details" aria-labelledby="edit-site-details">
          <h2 id="edit-site-details">Site details</h2>
          <Input id="edit-site-name" label="Site name" name="name" defaultValue={site.name} required />
          <Input id="edit-site-address" label="Address" name="address" defaultValue={site.address} required />
          <Select id="edit-site-sector" label="Sector" name="sector" defaultValue={site.sector}
            disabled={locked || !sectors.isSuccess} aria-describedby="edit-sector-hint">
            {!includesCurrentSector && <option value={site.sector}>Current sector</option>}
            {sectorOptions.map((sector) => <option key={sector._id} value={sector._id}>{sector.label}</option>)}
          </Select>
          <p id="edit-sector-hint" className="catalog-footer-note">
            {locked ? 'Sector and location are locked after the first report.' : 'Only active sectors can be selected.'}
          </p>
          {!locked && sectors.isError && (
            <div className="catalog-notice" role="alert">
              Could not load sectors.
              <Button variant="secondary" onClick={() => sectors.refetch()}>Retry sectors</Button>
            </div>
          )}
        </section>
        <section className="dashboard-card sites-map-card" aria-labelledby="edit-site-position">
          <h2 id="edit-site-position">Site location</h2>
          <LocationPicker label="Site location map" center={[lat, lng]} position={locked ? { lat, lng } : position}
            locked={locked} onSelect={setPosition} />
        </section>
      </div>
      <footer className="catalog-form-footer">
        <Link className="ui-button ui-button--secondary" to={sitesPath}>Cancel</Link>
        <Button type="submit" loading={save.isPending}>{save.isPending ? 'Saving changes…' : 'Save changes'}</Button>
      </footer>
      {error && <p className="catalog-submit-error" role="alert">{error}</p>}
    </form>
  );
}

export default function EditSitePage() {
  const { siteId } = useParams();
  const { user, token, logout } = useAuth();
  const siteQueryKey = ['site', user.id, siteId];
  const site = useQuery({
    queryKey: siteQueryKey,
    queryFn: ({ signal }) => getSite(token, siteId, signal),
    retry: false,
  });
  const status = site.error?.response?.status;

  return (
    <>
      <div className="catalog-heading"><h1>Edit site</h1></div>
      {site.isPending && <p role="status">Loading site…</p>}
      {status === 401 && <SessionExpiredState onSignIn={logout} />}
      {site.isError && status !== 401 && (
        <EmptyState title={status === 404 ? 'Site not found.' : 'Could not load the site.'} role="alert">
          {status !== 404 && <Button variant="secondary" onClick={() => site.refetch()}>Try again</Button>}
          <Link className="ui-button ui-button--secondary" to={sitesPath}>Back to My Sites</Link>
        </EmptyState>
      )}
      {site.isSuccess && <EditSiteForm key={siteId} site={site.data} siteQueryKey={siteQueryKey} />}
    </>
  );
}
