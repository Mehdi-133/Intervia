import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Input from '../ui/Input.jsx';

export default function PasswordInput({ disabled, ...props }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      disabled={disabled}
      endAdornment={
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          disabled={disabled}
        >
          <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
        </button>
      }
    />
  );
}
