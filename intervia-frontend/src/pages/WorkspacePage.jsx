import { Link, useNavigate } from 'react-router';
import { LogOut, MapPin } from 'lucide-react';
import Brand from '../components/ui/Brand.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function WorkspacePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const roleName = user.role === 'client' ? 'Client' : 'Technician';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="session-page">
      <section className="session-card">
        <Brand />
        <p className="eyebrow">YOUR INTERVIA WORKSPACE</p>
        <h1>{roleName} workspace</h1>
        {user.role === 'client' ? (
          <p>View your saved sites and find them on the map.</p>
        ) : <p>You’re signed in. Your technician tools will be available here soon.</p>}
        <div className="session-actions">
          {user.role === 'client' && (
            <Link className="ui-button ui-button--primary" to="/client/sites">
              <MapPin size={17} aria-hidden="true" /> View sites
            </Link>
          )}
          <Button variant="secondary" onClick={handleLogout}><LogOut size={17} aria-hidden="true" /> Sign out</Button>
        </div>
      </section>
    </main>
  );
}
