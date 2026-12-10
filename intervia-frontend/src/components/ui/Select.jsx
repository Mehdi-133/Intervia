import './form-controls.css';

export default function Select({ id, label, children, ...props }) {
  return (
    <div className="ui-field">
      <label htmlFor={id}>{label}</label>
      <select {...props} id={id} className="ui-field__input">{children}</select>
    </div>
  );
}
