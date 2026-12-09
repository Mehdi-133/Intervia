import { Link } from 'react-router';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Brand from '../../components/ui/Brand.jsx';

export default function RegisterPage() {
  return (
    <AuthLayout>
      <Brand className="brand--auth" showPeriod={false} />
      <header className="auth-heading">
        <h1 id="auth-title">Your next step.</h1>
        <p>Access to your Intervia workspace.</p>
      </header>
      <div className="auth-access-info">
        <p>Intervia accounts are provided by your organization. Contact your team to request a Client or Technician account.</p>
        <Link className="ui-button ui-button--primary" to="/login">Back to sign in</Link>
      </div>
    </AuthLayout>
  );
}
