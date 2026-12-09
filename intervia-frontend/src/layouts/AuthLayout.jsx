import illustration from '../assets/intervia-editorial.png';
import '../styles/auth.css';

export default function AuthLayout({ children }) {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-layout__art" aria-label="Intervia field technicians">
          <img
            src={illustration}
            alt="Two technicians connected by a route and an orange location pin."
            width="1536"
            height="1024"
            fetchPriority="high"
          />
        </aside>
        <section className="auth-layout__panel" aria-labelledby="auth-title">
          <div className="auth-content">{children}</div>
        </section>
      </div>
    </main>
  );
}
