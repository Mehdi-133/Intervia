import { LoaderCircle } from 'lucide-react';
import './form-controls.css';

export default function Button({ children, type = 'button', variant = 'primary', loading = false, disabled = false, className = '', ...props }) {
  return (
    <button
      {...props}
      type={type}
      className={`ui-button ui-button--${variant} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <LoaderCircle className="ui-button__spinner" size={17} aria-hidden="true" />}
      {children}
    </button>
  );
}
