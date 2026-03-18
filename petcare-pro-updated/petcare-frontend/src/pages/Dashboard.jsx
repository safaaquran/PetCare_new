import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import { http } from '../services/http';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    http('/api/dashboard').then(setData).catch((err) => setError(err.message));
  }, []);

  return (
    <AppShell title="Care analytics dashboard" subtitle="Treatment, vaccination, moderation, and adoption-readiness insights from structured pet records.">
      {error ? <div className="alert">{error}</div> : null}
      {!data ? <div className="empty-state">Loading dashboard…</div> : (
        <>
          <section className="metric-grid">
            <MetricCard label="Animals in system" value={data.summary.totalPets} note="Structured pet records" />
            <MetricCard label="Ready for adoption" value={data.summary.availableForAdoption} note="Safe to publish for adoption" />
            <MetricCard label="Pending lost-pet images" value={data.summary.pendingImages} note="Waiting for admin approval" />
            <MetricCard label="Lost-pet posts" value={data.summary.totalLostPosts} note="Community reports" />
          </section>

          <section className="three-grid">
            <ProgressCard title="Health distribution" items={[
              ['Healthy', data.health.healthy],
              ['Sick', data.health.sick],
              ['Under treatment', data.health.underTreatment],
              ['Not under treatment', data.health.notUnderTreatment],
            ]} />
            <ProgressCard title="Vaccination completion" items={[
              ['Completed', data.vaccinations.completed],
              ['Pending', data.vaccinations.pending],
            ]} />
            <section className="section-card">
              <h4>Animals by category</h4>
              <ul className="list-clean">
                {data.byCategory.map((item) => (
                  <li key={item.category} className="list-item">
                    <span>{item.category}</span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </section>

          <section className="section-card">
            <h4>Animal health snapshot</h4>
            <div className="card-grid">
              {data.petCards.map((pet) => (
                <div className="pet-card" key={pet.id}>
                  <img src={`http://localhost:5237${pet.imageUrl}`} alt={pet.name} />
                  <h4>{pet.name}</h4>
                  <div className="pet-meta">
                    <span className="pill">{pet.category}</span>
                    <span className={`pill ${pet.isUnderTreatment ? 'warning' : 'success'}`}>{pet.isUnderTreatment ? 'Under treatment' : 'Stable'}</span>
                    <span className={`pill ${pet.isReadyForAdoption ? 'success' : 'danger'}`}>{pet.isReadyForAdoption ? 'Adoption ready' : 'Not ready'}</span>
                  </div>
                  <p className="muted">{pet.city} • {pet.status}</p>
                  <div className="stack">
                    <ProgressLine label="Completed vaccines" value={pet.completedVaccines} total={pet.completedVaccines + pet.pendingVaccines} />
                    <ProgressLine label="Pending vaccines" value={pet.pendingVaccines} total={pet.completedVaccines + pet.pendingVaccines} inverse />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}

function MetricCard({ label, value, note }) {
  return <section className="stats-card"><div className="muted">{label}</div><div className="big-number">{value}</div><div className="muted">{note}</div></section>;
}

function ProgressCard({ title, items }) {
  return (
    <section className="section-card">
      <h4>{title}</h4>
      <div className="stack">
        {items.map(([label, value]) => (
          <div key={label}>
            <div className="filters-row" style={{ justifyContent: 'space-between' }}><span>{label}</span><strong>{value}%</strong></div>
            <div className="progress"><span style={{ width: `${value}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProgressLine({ label, value, total, inverse = false }) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div>
      <div className="filters-row" style={{ justifyContent: 'space-between' }}><span>{label}</span><strong>{value}/{total}</strong></div>
      <div className="progress"><span style={{ width: `${percent}%`, background: inverse ? 'linear-gradient(90deg, #f59e0b, #f97316)' : undefined }} /></div>
    </div>
  );
}
