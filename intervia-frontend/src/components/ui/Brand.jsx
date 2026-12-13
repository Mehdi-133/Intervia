import { Link } from 'react-router';
import logo from '../../assets/intervia-logo-warm.png';

export default function Brand({ footer = false, className = '', showPeriod = true, iconOnly = false, to = '/', label = 'Intervia home' }) {
  return (
    <Link className={`brand${footer ? ' brand--footer' : ''} ${className}`} to={to} aria-label={label}>
      <span className="brand__mark" aria-hidden="true"><img src={logo} alt="" /></span>
      {!iconOnly && <span>intervia{showPeriod && <span className="brand__period">.</span>}</span>}
    </Link>
  );
}
