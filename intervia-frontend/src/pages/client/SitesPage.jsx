import { useState } from 'react';
import { Check, ClipboardPlus, List, LoaderCircle, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import SiteCard from '../../components/sites/SiteCard.jsx';
import SitesMap from '../../components/sites/SitesMap.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useActiveSectorsQuery } from '../../hooks/useActiveSectorsQuery.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSitesQuery } from '../../hooks/useSitesQuery.js';

function AddSiteLink({ className = '' }) {
  return (
    <Link className={`ui-button ui-button--primary ${className}`} to="/client/sites/new">
      <Plus size={16} aria-hidden="true" /> Add a site
    </Link>
  );
}

function SitesCatalog({ sites, sectorsQuery }) {
  const [focusedId, setFocusedId] = useState(null);
  const sectorLabels = new Map(sectorsQuery.data?.map((sector) => [sector._id, sector.label]));
  const selectedSite = sites.find((site) => site._id === focusedId) ?? sites[0];

  return (
    <>
      <p className="catalog-count">{sites.length} saved {sites.length === 1 ? 'site' : 'sites'}</p>
      {sectorsQuery.isError && (
        <div className="catalog-notice" role="alert">
          <span>Could not load sector details.</span>
          <Button variant="secondary" onClick={() => sectorsQuery.refetch()}>Retry sectors</Button>
        </div>
      )}
      <div className="catalog-grid">
        <div className="site-list">
          {sites.map((site) => (
            <SiteCard
              key={site._id}
              site={site}
              selected={selectedSite._id === site._id}
              sectorLabel={sectorLabels.get(site.sector)}
              onSelect={() => setFocusedId(site._id)}
            />
          ))}
        </div>
        <SitesMap
          sites={sites}
          selectedSite={selectedSite}
          focusedId={focusedId}
          sectorLabel={sectorLabels.get(selectedSite.sector)}
          onSelect={setFocusedId}
        />
      </div>
      <p className="catalog-footer-note">Sites in inactive sectors remain visible. New breakdowns require an active sector.</p>
    </>
  );
}

function SitesContent({ sitesQuery, sectorsQuery }) {
  if (sitesQuery.isPending) {
    return <EmptyState title="Loading your sites…" icon={LoaderCircle} role="status" />;
  }

  if (sitesQuery.isError) {
    return (
      <EmptyState title="Could not load this view." description="Check your connection and try again." icon={List} role="alert">
        <Button variant="secondary" onClick={() => sitesQuery.refetch()}>Try again</Button>
      </EmptyState>
    );
  }

  if (!sitesQuery.data.length) {
    return (
      <EmptyState title="Add your first site." description="Give your site a name, an address and a position.">
        <AddSiteLink />
      </EmptyState>
    );
  }

  return <SitesCatalog sites={sitesQuery.data} sectorsQuery={sectorsQuery} />;
}

export default function SitesPage() {
  const { user, token, logout } = useAuth();
  const { state } = useLocation();
  const createdSiteName = state?.clientId === user.id ? state.createdSiteName : null;
  const sitesQuery = useSitesQuery(user.id, token);
  const sectorsQuery = useActiveSectorsQuery(token);
  const sessionExpired = sitesQuery.error?.response?.status === 401 || sectorsQuery.error?.response?.status === 401;

  return (
    <>
      <div className="catalog-heading">
        <div>
          <h1>Your places of work.</h1>
          <p>Manage your sites and find them on the map.</p>
        </div>
        {!sessionExpired && (
          <div className="catalog-heading__actions">
            <Link className="ui-button ui-button--secondary catalog-heading__action" to="/client/interventions/new">
              <ClipboardPlus size={16} aria-hidden="true" /> Report a breakdown
            </Link>
            <AddSiteLink className="catalog-heading__action" />
          </div>
        )}
      </div>
      {!sessionExpired && createdSiteName && (
        <p className="catalog-notice catalog-notice--success" role="status">
          <Check size={16} aria-hidden="true" /> {createdSiteName} was saved.
        </p>
      )}
      {sessionExpired
        ? <SessionExpiredState onSignIn={logout} />
        : <SitesContent sitesQuery={sitesQuery} sectorsQuery={sectorsQuery} />}
    </>
  );
}
