import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Lock, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import LocationPicker from '../../components/map/LocationPicker.jsx';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import { sitesQueryKey } from '../../hooks/useSitesQuery.js';
import { createSite } from '../../services/site.service.js';

export default function CreateSitePage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [position, setPosition] = useState(null);
  const [formError, setFormError] = useState('');
  const sectors = useActiveSectorsQuery(token);
  const saveSite = useMutation({
    mutationFn: (payload) => createSite(token, payload),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: sitesQueryKey(user.id),
      exact: true,
    }),
  });

  const emptySectors = sectors.isSuccess && !sectors.data.length;
  const canChooseSector = sectors.isSuccess && !emptySectors;
  const sessionExpired = sectors.error?.response?.status === 401 || saveSite.error?.response?.status === 401;
  const saveError = saveSite.isError
    ? saveSite.error?.response?.data?.message || 'Could not save the site. Try again.'
    : '';
  const submitError = formError || saveError;
  let sectorPlaceholder = 'Choose a sector';
  if (sectors.isPending) sectorPlaceholder = 'Loading sectors…';
  if (emptySectors) sectorPlaceholder = 'No active sectors';

  function handleSubmit(event) {
    event.preventDefault();
    if (saveSite.isPending || !canChooseSector) return;

    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name') ?? '').trim();
    const address = String(fields.get('address') ?? '').trim();
    const sector = fields.get('sector');

    if (!name || !address || !sector) {
      setFormError('Enter a name and address and choose a sector.');
      return;
    }
    if (!position) {
      setFormError('Drop a pin on the map before saving.');
      return;
    }

    setFormError('');
    saveSite.mutate({
      name,
      address,
      sector,
      location: { type: 'Point', coordinates: [position.lng, position.lat] },
    }, {
      onSuccess: (site) => navigate('/client/sites', {
        replace: true,
        state: { clientId: user.id, createdSiteName: site.name },
      }),
    });
  }

  return (
    <>
      <div className="catalog-heading">
        <div>
          <h1>A new place. A clearer picture.</h1>
          <p>Give your site a name, an address and a position.</p>
        </div>
      </div>
      {sessionExpired ? (
        <SessionExpiredState onSignIn={logout} />
      ) : (
        <form onSubmit={handleSubmit} aria-busy={saveSite.isPending || undefined}>
          <div className="catalog-grid catalog-grid--form">
            <section className="dashboard-card catalog-details" aria-labelledby="site-details-title">
              <div className="catalog-details__heading">
                <span className="icon-tile icon-tile--apricot"><MapPin size={20} aria-hidden="true" /></span>
                <h2 id="site-details-title">The basics</h2>
              </div>
              <Input id="site-name" name="name" label="Site name" placeholder="e.g. South Workshop" required />
              <Input id="site-address" name="address" label="Address" placeholder="Street address and city" required />
              <Select
                id="site-sector"
                name="sector"
                label="Sector"
                defaultValue=""
                disabled={!canChooseSector}
                aria-describedby="site-sector-hint"
                required
              >
                <option value="" disabled>{sectorPlaceholder}</option>
                {sectors.data?.map((sector) => <option key={sector._id} value={sector._id}>{sector.label}</option>)}
              </Select>
              <p id="site-sector-hint" className="catalog-footer-note" role={sectors.isPending ? 'status' : undefined}>
                {sectors.isPending ? 'Loading active sectors…' : 'Only active sectors accept new sites.'}
              </p>
              {sectors.isError && (
                <div className="catalog-notice" role="alert">
                  <span>Could not load active sectors.</span>
                  <Button variant="secondary" onClick={() => sectors.refetch()}>Try again</Button>
                </div>
              )}
            </section>
            <section className="dashboard-card sites-map-card" aria-labelledby="site-position-title">
              <h2 id="site-position-title">Find its place.</h2>
              <LocationPicker label="Choose the new site position" position={position} onSelect={setPosition} />
            </section>
          </div>
          <footer className="catalog-form-footer">
            <p><Lock size={16} aria-hidden="true" /> This site will be saved to your account.</p>
            <Link className="ui-button ui-button--secondary" to="/client/sites">Cancel</Link>
            <Button type="submit" loading={saveSite.isPending} disabled={!canChooseSector}>
              {saveSite.isPending ? 'Saving site…' : 'Save site'} <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </footer>
          {submitError && <p className="catalog-submit-error" role="alert">{submitError}</p>}
        </form>
      )}
    </>
  );
}
