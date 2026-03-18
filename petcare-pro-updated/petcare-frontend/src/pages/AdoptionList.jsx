import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { http } from '../services/http';

const labels = { dogs: 'Dogs', cats: 'Cats', birds: 'Birds', other: 'Other pets' };

export default function AdoptionList() {
  const { type } = useParams();
  const [pets, setPets] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    http(`/api/pets?category=${encodeURIComponent(type || '')}`).then(setPets).catch((err) => setError(err.message));
  }, [type]);

  const title = useMemo(() => `${labels[type] || 'Pets'} ready for review`, [type]);

  return (
    <AppShell title={title} subtitle="Each card now reflects real health and vaccine progress from backend pet records.">
      {error ? <div className="alert">{error}</div> : null}
      <div className="filters-row">
        {Object.entries(labels).map(([key, label]) => <Link key={key} className="ghost-btn" to={`/adoption/${key}`}>{label}</Link>)}
      </div>

      <section className="card-grid">
        {pets.map((pet) => (
          <article className="pet-card" key={pet.id}>
            <img src={`http://localhost:5237${pet.imageUrl}`} alt={pet.name} />
            <div className="pet-meta">
              <span className="pill">{pet.category}</span>
              <span className={`pill ${pet.healthStatus === 'Healthy' ? 'success' : pet.healthStatus === 'Sick' ? 'danger' : 'warning'}`}>{pet.healthStatus}</span>
            </div>
            <h4>{pet.name}</h4>
            <p className="muted">{pet.breed} • {pet.city}</p>
            <p className="muted">{pet.ageMonths} months • {pet.gender} • {pet.color}</p>
            <ProgressLine completed={pet.vaccineProgress.completed} total={pet.vaccineProgress.total} />
            <div className="filters-row">
              <Link className="primary-btn" to={`/pet/${pet.id}`}>Open profile</Link>
              <span className={`pill ${pet.isReadyForAdoption ? 'success' : 'warning'}`}>{pet.isReadyForAdoption ? 'Ready for adoption' : 'Needs more care'}</span>
            </div>
          </article>
        ))}
      </section>

      {!pets.length && !error ? <div className="empty-state">No pets in this category yet.</div> : null}
    </AppShell>
  );
}

function ProgressLine({ completed, total }) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div className="stack">
      <div className="filters-row" style={{ justifyContent: 'space-between' }}><span>Vaccination completion</span><strong>{completed}/{total}</strong></div>
      <div className="progress"><span style={{ width: `${percent}%` }} /></div>
    </div>
  );
}
