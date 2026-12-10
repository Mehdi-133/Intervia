import { Lock } from 'lucide-react';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';

export default function SessionExpiredState({ onSignIn }) {
  return (
    <EmptyState title="Sign in to continue." description="Your session has expired." icon={Lock} role="alert">
      <Button onClick={onSignIn}>Sign in</Button>
    </EmptyState>
  );
}
