import { ChartNoAxesColumn, ClipboardList, ClipboardPlus, LayoutDashboard, LogOut, MapPin, Radar } from 'lucide-react';
import { NavLink } from 'react-router';
import { getRoleHome } from '../../config/auth.js';
import Brand from '../ui/Brand.jsx';

export default function Sidebar({ initials, name, onLogout, role }) {
  return (
    <aside className="dashboard-rail">
      <Brand iconOnly to={getRoleHome(role)} label="Intervia workspace" />
      <nav aria-label={role === "technician" ? "Technician navigation" : "Client navigation"} className="dashboard-rail__nav">
        {role === 'technician' ? (
          <>
            <NavLink className="dashboard-rail__action" to="/technician" end aria-label="My position" title="My position">
              <MapPin size={22} aria-hidden="true" />
            </NavLink>
            <NavLink className="dashboard-rail__action" to="/technician/nearby" aria-label="Nearby reports" title="Nearby reports">
              <Radar size={22} aria-hidden="true" />
            </NavLink>
            <NavLink className="dashboard-rail__action" to="/technician/missions" aria-label="My missions" title="My missions">
              <ClipboardList size={22} aria-hidden="true" />
            </NavLink>
          </>
        ) : (
          <>
            <NavLink className="dashboard-rail__action" to="/client" end aria-label="Workspace" title="Workspace">
              <LayoutDashboard size={22} aria-hidden="true" />
            </NavLink>
            <NavLink className="dashboard-rail__action" to="/client/sites" aria-label="My sites" title="My sites">
              <MapPin size={22} aria-hidden="true" />
            </NavLink>
            <NavLink className="dashboard-rail__action" to="/client/interventions" end aria-label="My reports" title="My reports">
              <ClipboardList size={22} aria-hidden="true" />
            </NavLink>
            <NavLink className="dashboard-rail__action" to="/client/statistics" aria-label="Sector statistics" title="Sector statistics">
              <ChartNoAxesColumn size={22} aria-hidden="true" />
            </NavLink>
            <NavLink className="dashboard-rail__action" to="/client/interventions/new" aria-label="Report a breakdown" title="Report a breakdown">
              <ClipboardPlus size={22} aria-hidden="true" />
            </NavLink>
          </>
        )}
      </nav>
      <div className="dashboard-rail__account">
        <span className="dashboard-avatar" title={name} aria-hidden="true">{initials}</span>
        <button className="dashboard-rail__action" type="button" onClick={onLogout} aria-label="Sign out" title="Sign out">
          <LogOut size={21} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
