import { useState } from 'react';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import PasswordInput from './PasswordInput.jsx';

export default function LoginForm({ onSubmit, isPending = false, errorMessage = '', onClearError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!isPending) onSubmit({ email, password });
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} aria-label="Sign in">
      <div className="login-form__fields">
        <Input
          id="login-email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@company.com"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => { setEmail(event.target.value); onClearError?.(); }}
          disabled={isPending}
          required
        />
        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => { setPassword(event.target.value); onClearError?.(); }}
          disabled={isPending}
          required
        />
      </div>
      {errorMessage && <p className="login-form__error" role="alert">{errorMessage}</p>}
      <Button className="login-form__submit" type="submit" loading={isPending}>
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
