import { Link, Navigate } from 'react-router';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Brand from '../../components/ui/Brand.jsx';
import LoginForm from '../../components/auth/LoginForm.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLoginMutation } from '../../services/auth/mutations.js';
import { getRoleHome } from '../../config/auth.js';

export default function LoginPage() {
  const { user, onLogin, isCheckingSession, sessionError, retrySession, logout } = useAuth();
  const loginMutation = useLoginMutation(onLogin);

  if (user && !sessionError) return <Navigate to={getRoleHome(user.role)} replace />;

  let errorMessage = '';
  if (loginMutation.isError) {
    errorMessage = loginMutation.error.response?.status === 401
      ? 'The email or password is incorrect. Please try again.'
      : loginMutation.error.response?.status === 400
        ? 'Please check your email address and password.'
        : 'We could not sign you in. Please try again in a moment.';
  }

  return (
    <AuthLayout>
      <Brand className="brand--auth" showPeriod={false} />
      <header className="auth-heading">
        <h1 id="auth-title">Welcome back.</h1>
        <p>Sign in to your workspace.</p>
      </header>
      {isCheckingSession ? (
        <p className="auth-session-status" role="status">Checking your session…</p>
      ) : sessionError ? (
        <div className="auth-session-error" role="alert">
          <p>We could not check your session. Please try again.</p>
          <Button onClick={() => retrySession()}>Try again</Button>
          <Button variant="secondary" onClick={logout}>Use another account</Button>
        </div>
      ) : (
        <>
          <LoginForm
            onSubmit={(credentials) => loginMutation.mutate(credentials)}
            isPending={loginMutation.isPending}
            errorMessage={errorMessage}
            onClearError={loginMutation.reset}
          />
          <p className="auth-footer">Don’t have an account? <Link to="/register">Register</Link></p>
        </>
      )}
    </AuthLayout>
  );
}
