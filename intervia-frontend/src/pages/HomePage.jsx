import { ArrowRight, ChartNoAxesColumn, ClipboardList, MapPin, Navigation } from 'lucide-react';
import { Link } from 'react-router';
import fieldTeam from '../assets/intervia-field-team.webp';
import fieldService from '../assets/intervia-field-service.webp';
import Brand from '../components/ui/Brand.jsx';
import { getRoleHome } from '../config/auth.js';
import { useAuth } from '../hooks/useAuth.js';

const features = [
  { icon: MapPin, color: 'sage', title: 'Manage every site', description: 'Keep addresses, sectors, and map locations together so the technician knows where to go.' },
  { icon: Navigation, color: 'apricot', title: 'Find work nearby', description: 'Available technicians can see open requests within their chosen radius and take charge from the map.' },
  { icon: ChartNoAxesColumn, color: 'lavender', title: 'Track time to resolution', description: 'Follow each report’s status, review the shared history, and compare completion times by sector.' },
];

const steps = [
  ['Report a breakdown', 'Choose a site and describe what stopped working. Intervia records the site’s location with the report.'],
  ['Assign the work', 'An available technician finds the request nearby and takes charge.'],
  ['Keep both sides informed', 'The technician starts and completes the mission. Both participants can follow status updates and share observations before closure.'],
];

export default function HomePage() {
  const { user } = useAuth();
  const workspace = user ? getRoleHome(user.role) : '/login';
  const workspaceLabel = user ? 'Open my workspace' : 'Sign in to Intervia';

  return (
    <div className="site-shell landing">
      <header className="site-header page-width">
        <Brand />
        <nav aria-label="Main navigation" className="main-nav">
          <a href="#services">Services</a>
          <a href="#workflow">How it works</a>
        </nav>
        <Link className="button landing-secondary" to={workspace}>{user ? 'My workspace' : 'Sign in'} <ArrowRight size={15} aria-hidden="true" /></Link>
      </header>

      <main>
        <section className="hero page-width" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">FIELD MAINTENANCE MANAGEMENT</p>
            <h1 id="hero-title">Manage maintenance <span>in the field.</span></h1>
            <p className="hero__description">
              Report breakdowns across your sites, connect with available technicians nearby, and follow every intervention through to completion.
            </p>
            <div className="landing-actions">
              <Link className="button button--primary" to={workspace}>{workspaceLabel} <ArrowRight size={17} aria-hidden="true" /></Link>
              <a className="button landing-secondary" href="#services">Explore services</a>
            </div>
          </div>
          <div className="illustration-wrap">
            <img className="hero__illustration landing-hero-image" src={fieldTeam}
              alt="A field technician and facilities coordinator reviewing equipment in a workshop."
              width="1536" height="1024" fetchPriority="high" />
          </div>
        </section>

        <section className="platform-section page-width landing-section" id="services" aria-labelledby="services-title">
          <div className="section-heading">
            <h2 id="services-title">Maintenance services</h2>
            <p>For facilities teams and field technicians.</p>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, description, color }) => (
              <article className="feature-card" key={title}>
                <div className="feature-card__top">
                  <span className={`icon-tile icon-tile--${color}`}><Icon size={23} aria-hidden="true" /></span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="workflow-section page-width landing-workflow" id="workflow" aria-labelledby="workflow-title">
          <div className="illustration-wrap">
            <img src={fieldService} alt="A technician checking field equipment with a diagnostic tool."
              width="1536" height="1024" loading="lazy" />
          </div>
          <div>
            <h2 id="workflow-title">From breakdown to resolution</h2>
            <ol className="step-list">
              {steps.map(([title, description], index) => (
                <li className="step" key={title}>
                  <span className="step__number" aria-hidden="true">{index + 1}</span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="landing-cta page-width" aria-labelledby="workspace-title">
          <ClipboardList size={28} aria-hidden="true" />
          <div>
            <h2 id="workspace-title">Open your maintenance workspace</h2>
            <p>Use your client or technician account to get started.</p>
          </div>
          <Link className="button button--primary" to={workspace}>{workspaceLabel} <ArrowRight size={17} aria-hidden="true" /></Link>
        </section>
      </main>

      <footer className="site-footer page-width">
        <Brand footer />
        <span>© {new Date().getFullYear()} Intervia</span>
      </footer>
    </div>
  );
}
