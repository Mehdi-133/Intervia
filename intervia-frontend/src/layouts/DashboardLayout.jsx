import { Suspense } from 'react';
import { Link, Outlet, useMatch } from 'react-router';
import Sidebar from '../components/layout/Sidebar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import '../styles/client-sites.css';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const clientHome = useMatch('/client');
  const newSite = useMatch('/client/sites/new');
  const editSite = useMatch('/client/sites/:siteId/edit');
  const newReport = useMatch('/client/interventions/new');
  const statisticsPage = useMatch('/client/statistics');
  const reportsPage = useMatch('/client/interventions');
  const reportDetail = useMatch('/client/interventions/:id');
  const missions = useMatch('/technician/missions');
  const missionDetail = useMatch('/technician/missions/:id');
  const nearbyReports = useMatch('/technician/nearby');
  const isTechnician = user.role === 'technician';
  const displayName = user.name?.trim() || (isTechnician ? 'Technician' : 'Client');
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const now = new Date();

  return (
    <div className="dashboard-shell">
      <Sidebar initials={initials} name={displayName} onLogout={logout} role={user.role} />
      <div className="dashboard-content">
        <header className="dashboard-header">
          <nav aria-label="Breadcrumb" className="dashboard-breadcrumb">
            {clientHome ? <span aria-current="page">Client workspace</span> : (
              <>
                {isTechnician ? <span>Technician workspace</span> : <Link to="/client">Client workspace</Link>}
                <span aria-hidden="true">/</span>
              </>
            )}
            {isTechnician ? (
              missionDetail ? <span aria-current="page">Mission details</span> :
              <span aria-current="page">{missions ? 'My missions' : nearbyReports ? 'Nearby reports' : 'My position'}</span>
            ) : newSite || editSite ? (
              <>
                <Link to="/client/sites">Sites</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{editSite ? 'Edit site' : 'New site'}</span>
              </>
            ) : newReport || reportDetail ? (
              <>
                <Link to="/client/interventions">My reports</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{newReport ? 'Report a breakdown' : 'Report details'}</span>
              </>
            ) : !clientHome && <span aria-current="page">{statisticsPage ? 'Sector statistics' : reportsPage ? 'My reports' : 'Sites'}</span>}
          </nav>
          <div className="dashboard-header__account">
            <time dateTime={now.toISOString()}>{now.toLocaleDateString('en-US', { dateStyle: 'medium' })}</time>
            <span className="dashboard-avatar" aria-label={displayName} title={displayName}>{initials}</span>
          </div>
        </header>
        <main className="dashboard-main">
          <Suspense fallback={<p role="status">Loading workspace…</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
