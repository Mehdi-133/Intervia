import './form-controls.css';

export default function Input({ id, label, error, endAdornment, className = '', ...props }) {
  const errorId = `${id}-error`;

  return (
    <div className={`ui-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="ui-field__control">
        <input
          {...props}
          id={id}
          className={endAdornment ? 'ui-field__input ui-field__input--adorned' : 'ui-field__input'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : props['aria-describedby']}
        />
        {endAdornment && <span className="ui-field__adornment">{endAdornment}</span>}
      </div>
      {error && <p className="ui-field__error" id={errorId}>{error}</p>}
    </div>
  );
}
