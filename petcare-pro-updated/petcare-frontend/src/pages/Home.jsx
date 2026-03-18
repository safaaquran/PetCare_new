import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';

const modules = [
  { title: 'Adoption center', desc: 'Browse detailed animal profiles with health and readiness information.', to: '/adoption/dogs', icon: '🐾' },
  { title: 'Care dashboard', desc: 'Explore treatment rates, pending vaccines, and care outcomes.', to: '/dashboard', icon: '📊' },
  { title: 'Lost & found', desc: 'Create lost-pet posts and monitor moderation-safe image publishing.', to: '/lost-pets', icon: '📍' },
  { title: 'Care center', desc: 'Quick access to medical follow-up and nutrition summaries.', to: '/vaccines', icon: '💉' },
];

export default function Home() {
  return (
    <AppShell
      title="Operational overview"
      subtitle="A stronger landing experience with clear modules, rescue metrics, and a polished dashboard-first design."
      actions={<Link className="primary-btn" to="/dashboard">Open dashboard</Link>}
    >
      <section className="hero-card">
        <div>
          <div className="pill success" style={{ display: 'inline-flex' }}>Professional rescue workspace</div>
          <h3>Track every animal with health, vaccination, nutrition, and moderation workflows in one place.</h3>
          <p>
            This version turns the project into a more realistic rescue platform: every animal has structured care data, lost-pet images stay pending until admin approval, and the dashboard reflects actual treatment and vaccination insights.
          </p>
          <div className="hero-badges">
            <div className="badge-stat"><strong>Individual pet profiles</strong><span>Health status, food plans, and vaccine schedules</span></div>
            <div className="badge-stat"><strong>Moderated publishing</strong><span>Unsafe uploads never go live before review</span></div>
            <div className="badge-stat"><strong>Actionable analytics</strong><span>See treatment and adoption readiness at a glance</span></div>
          </div>
        </div>
        <div className="section-card">
          <h4>Quick actions</h4>
          <div className="stack">
            <Link to="/lost-pets" className="secondary-btn">Create a lost-pet report</Link>
            <Link to="/adoption/dogs" className="secondary-btn">Review adoptable pets</Link>
            <Link to="/dashboard" className="secondary-btn">Check live dashboard</Link>
          </div>
        </div>
      </section>

      <section className="card-grid">
        {modules.map((module) => (
          <Link to={module.to} key={module.title} className="section-card">
            <div className="pill">{module.icon} Module</div>
            <h4 style={{ marginTop: 14 }}>{module.title}</h4>
            <p className="muted">{module.desc}</p>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
