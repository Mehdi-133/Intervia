import { Link } from 'react-router';
import Brand from '../components/ui/Brand.jsx';

export default function NotFoundPage() {
  return (
    <main className="session-page">
      <section className="session-card">
        <Brand />
        <h1>This page isn’t on the map.</h1>
        <p>Check the address or head back to Intervia.</p>
        <Link className="ui-button ui-button--primary" to="/">Back home</Link>
      </section>
    </main>
  );
}
