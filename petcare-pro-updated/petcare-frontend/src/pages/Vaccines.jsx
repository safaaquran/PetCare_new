import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';

export default function Vaccines() {
  return (
    <AppShell title="Care center" subtitle="Use pet profiles and the dashboard to review treatment status, food plans, and pending vaccinations.">
      <section className="three-grid">
        <div className="section-card">
          <h4>Vaccination records</h4>
          <p className="muted">Every animal profile now includes completed vaccines, pending doses, and due dates for better follow-up.</p>
          <Link className="primary-btn" to="/dashboard">Open analytics</Link>
        </div>
        <div className="section-card">
          <h4>Treatment tracking</h4>
          <p className="muted">The dashboard highlights animals under treatment and not yet adoption-ready.</p>
          <Link className="secondary-btn" to="/adoption/dogs">Browse animals</Link>
        </div>
        <div className="section-card">
          <h4>Nutrition plans</h4>
          <p className="muted">Pet profiles now store food type, meals per day, and feeding notes to support realistic care workflows.</p>
        </div>
      </section>
    </AppShell>
  );
}
