import { Link, Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { getRoleHome } from '../config/auth.js';
import Button from '../components/ui/Button.jsx';
import Brand from '../components/ui/Brand.jsx';

export default function ProtectedRoute({ roles }) {
  const { user, isCheckingSession, sessionError, retrySession, logout } = useAuth();

  if (isCheckingSession) {
    return <main className="session-page"><p role="status">Checking your session…</p></main>;
  }

  if (sessionError) {
    return (
      <main className="session-page">
        <div className="session-card" role="alert">
          <Brand />
          <h1>Let’s try that again.</h1>
          <p>We could not reach your workspace. Your session has been kept.</p>
          <div className="session-actions">
            <Button onClick={() => retrySession()}>Try again</Button>
            <Button variant="secondary" onClick={logout}>Sign out</Button>
          </div>
        </div>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="session-page">
        <div className="session-card">
          <Brand />
          <p className="eyebrow">ACCESS RESTRICTED</p>
          <h1>This space belongs to another role.</h1>
          <p>Continue to the workspace connected to your account.</p>
          <Link className="ui-button ui-button--primary" to={getRoleHome(user.role)}>My workspace</Link>
        </div>
      </main>
    );
  }

  return <Outlet />;
}
