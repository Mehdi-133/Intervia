import { Link } from 'react-router';
import logo from '../../assets/intervia-logo-warm.png';

export default function Brand({ footer = false, className = '', showPeriod = true }) {
  return (
    <Link className={`brand${footer ? ' brand--footer' : ''} ${className}`} to="/" aria-label="Intervia home">
      <span className="brand__mark" aria-hidden="true"><img src={logo} alt="" /></span>
      <span>intervia{showPeriod && <span className="brand__period">.</span>}</span>
    </Link>
  );
}
