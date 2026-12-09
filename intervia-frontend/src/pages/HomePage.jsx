import {
  ArrowDown,
  ArrowRight,
  Check,
  ClipboardList,
  MapPin,
  Navigation,
  Radio,
  Wrench,
} from "lucide-react";
import illustration from "../assets/intervia-editorial.png";
import Brand from "../components/ui/Brand.jsx";
import { Link } from "react-router";

const features = [
  {
    number: "01",
    icon: MapPin,
    title: "Every site, in its place.",
    description:
      "Keep your sites on the map. Report a breakdown with the location and details a technician needs.",
    color: "sage",
  },
  {
    number: "02",
    icon: Navigation,
    title: "The next job, nearby.",
    description:
      "Available technicians find open requests around their saved position, ordered by distance.",
    color: "apricot",
  },
  {
    number: "03",
    icon: ClipboardList,
    title: "A clear path to resolved.",
    description:
      "Follow each intervention from assignment to completion, with shared observations and a dated history.",
    color: "lavender",
  },
];

const steps = [
  ["Report it.", "The client selects a site and describes the breakdown."],
  [
    "Find it.",
    "An available technician discovers the request nearby and takes charge.",
  ],
  [
    "Resolve it.",
    "The assigned technician starts the work, shares updates, and completes the mission.",
  ],
];

export default function HomePage() {
  return (
    <div className="site-shell" id="top">
      <header className="site-header page-width">
        <Brand />
        <nav aria-label="Main navigation" className="main-nav">
          <a href="#platform">The platform</a>
          <a href="#workflow">How it works</a>
        </nav>
        <Link className="preview-label" to="/login">Sign in <ArrowRight size={13} aria-hidden="true" /></Link>
      </header>

      <main>
        <section className="hero page-width" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__line" /> MAINTENANCE, CLOSER TOGETHER
            </p>
            <h1 id="hero-title">
              Good work.
              <br />
              In the <span>right place.</span>
            </h1>
            <p className="hero__description">
              A breakdown needs more than a pin on a map. Intervia connects
              client sites, nearby technicians, and every step toward getting
              things working again.
            </p>
            <a className="button button--primary" href="#platform">
              Meet your platform <ArrowRight size={17} aria-hidden="true" />
            </a>
            <div className="hero__footnote">
              <span className="hero__footnote-icon">
                <Wrench size={15} aria-hidden="true" />
              </span>
              One place for clients. One workspace for technicians.
            </div>
          </div>
          <div className="hero__visual">
            <div className="illustration-wrap">
              <img
                className="hero__illustration"
                src={illustration}
                alt="Two field technicians connected by a route around an orange location pin."
                width="1536"
                height="1024"
                fetchPriority="high"
              />
            </div>
            <div className="visual-caption">
              <span>
                <span className="status-dot" /> Local requests. Shared progress.
              </span>
              <span className="visual-caption__number">33.57° N · 7.59° W</span>
            </div>
          </div>
        </section>

        <div className="section-divider page-width">
          <span>LESS BACK-AND-FORTH. MORE MOVING FORWARD.</span>
          <a href="#platform" aria-label="Discover the platform">
            <ArrowDown size={17} aria-hidden="true" />
          </a>
        </div>

        <section
          className="platform-section page-width"
          id="platform"
          aria-labelledby="platform-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">BUILT AROUND THE WORK</p>
              <h2 id="platform-title">
                From a place on the map
                <br />
                to a job well done.
              </h2>
            </div>
            <p>
              Clear information for the client.
              <br />
              The right context for the technician.
            </p>
          </div>
          <div className="feature-grid">
            {features.map(
              ({ number, icon: Icon, title, description, color }) => (
                <article className="feature-card" key={number}>
                  <div className="feature-card__top">
                    <span className={`icon-tile icon-tile--${color}`}>
                      <Icon size={23} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="feature-card__number">/{number}</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ),
            )}
          </div>
        </section>

        <section
          className="workflow-section page-width"
          id="workflow"
          aria-labelledby="workflow-title"
        >
          <div className="workflow-intro">
            <p className="eyebrow">A SHARED WAY FORWARD</p>
            <h2 id="workflow-title">
              Different roles.
              <br />
              Same destination.
            </h2>
            <p>
              From the first report to the final update, everyone knows where
              things stand.
            </p>
            <div className="role-labels">
              <span>Client</span>
              <span className="role-labels__connector" />
              <span>Technician</span>
            </div>
          </div>
          <ol className="step-list">
            {steps.map(([title, description], index) => (
              <li className="step" key={title}>
                <span className="step__number">
                  {index === 2 ? (
                    <Check size={17} aria-hidden="true" />
                  ) : (
                    `0${index + 1}`
                  )}
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          className="coming-next page-width"
          aria-label="Platform availability"
        >
          <div className="coming-next__icon">
            <Radio size={22} aria-hidden="true" />
          </div>
          <div>
            <h2>A little closer to being connected.</h2>
            <p>
              This is a preview of Intervia. Client and technician workspaces
              are coming soon.
            </p>
          </div>
          <span className="coming-next__badge">
            <span className="status-dot" /> Taking shape
          </span>
        </section>
      </main>

      <footer className="site-footer page-width">
        <Brand footer />
        <p>Places. People. Progress.</p>
        <span>© {new Date().getFullYear()} Intervia</span>
      </footer>
    </div>
  );
}
