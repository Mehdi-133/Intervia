import { useState } from 'react';
import Button from '../ui/Button.jsx';

export default function ObservationForm({ onSubmit, saving, disabled }) {
  const [text, setText] = useState('');
  const [invalid, setInvalid] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (saving || disabled) return;
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > 1000) {
      setInvalid(true);
      return;
    }

    try {
      await onSubmit(trimmed);
      setText('');
    } catch {
      // The detail page displays the server error and keeps the draft available.
    }
  }

  return (
    <form className="observation-form" onSubmit={submit} aria-busy={saving}>
      <div className="ui-field">
        <label htmlFor="observation-text">Add an observation</label>
        <textarea id="observation-text" className="ui-field__input observation-input"
          rows={4} maxLength={1000} required disabled={saving || disabled} value={text}
          aria-describedby={invalid ? 'observation-error' : 'observation-limit'} aria-invalid={invalid || undefined}
          onChange={(event) => {
            setText(event.target.value);
            setInvalid(false);
          }} />
        <p id="observation-limit" className="catalog-footer-note">{text.length} / 1,000</p>
        {invalid && <p id="observation-error" className="catalog-submit-error" role="alert">Enter 1 to 1,000 characters.</p>}
      </div>
      <Button type="submit" disabled={disabled} loading={saving}>Add observation</Button>
    </form>
  );
}
