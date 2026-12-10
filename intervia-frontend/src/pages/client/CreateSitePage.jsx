import { useState } from 'react';
import { ArrowRight, Lock, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import LocationPicker from '../../components/map/LocationPicker.jsx';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';

export default function CreateSitePage() {
  const { token, logout } = useAuth();
  const [position, setPosition] = useState(null);
  const sectors = useActiveSectorsQuery(token);
  const emptySectors = sectors.isSuccess && !sectors.data.length;
  let sectorPlaceholder = 'Choose a sector';
  if (sectors.isPending) sectorPlaceholder = 'Loading sectors…';
  if (emptySectors) sectorPlaceholder = 'No active sectors';

  return (
    <>
      <div className="catalog-heading">
        <div>
          <h1>A new place. A clearer picture.</h1>
          <p>Give your site a name, an address and a position.</p>
        </div>
      </div>
      {sectors.error?.response?.status === 401 ? (
        <SessionExpiredState onSignIn={logout} />
      ) : (
        <form onSubmit={(event) => event.preventDefault()}>
          <div className="catalog-grid catalog-grid--form">
            <section className="dashboard-card catalog-details" aria-labelledby="site-details-title">
              <div className="catalog-details__heading">
                <span className="icon-tile icon-tile--apricot"><MapPin size={20} aria-hidden="true" /></span>
                <h2 id="site-details-title">The basics</h2>
              </div>
              <Input id="site-name" name="name" label="Site name" placeholder="e.g. South Workshop" />
              <Input id="site-address" name="address" label="Address" placeholder="Street address and city" />
              <Select id="site-sector" name="sector" label="Sector" defaultValue="" disabled={!sectors.isSuccess || emptySectors}
                aria-describedby="site-sector-hint">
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
            <p><Lock size={16} aria-hidden="true" /> Site saving is coming soon.</p>
            <Link className="ui-button ui-button--secondary" to="/client/sites">Cancel</Link>
            <Button type="submit" disabled>Save site <ArrowRight size={16} aria-hidden="true" /></Button>
          </footer>
        </form>
      )}
    </>
  );
}
