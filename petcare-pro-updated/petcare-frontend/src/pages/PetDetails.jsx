import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { http } from '../services/http';

export default function PetDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [request, setRequest] = useState({ fullName: '', phone: '', reason: '' });
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    http(`/api/pets/${id}`).then(setPet).catch((err) => setError(err.message));
  }, [id]);

  const submit = () => {
    setFormError('');
    if (!request.fullName.trim() || !request.phone.trim() || !request.reason.trim()) return setFormError('Please fill out every field.');
    if (!/^07\d{8}$/.test(request.phone)) return setFormError('Phone number must match 07XXXXXXXX.');
    setSuccess('Adoption request drafted successfully for demo purposes.');
    setShowForm(false);
  };

  return (
    <AppShell
      title={pet ? `${pet.name} profile` : 'Pet profile'}
      subtitle="Every animal now has linked health, food, and vaccination data to support a real dashboard."
      actions={<button type="button" className="ghost-btn" onClick={() => navigate(-1)}>Back</button>}
    >
      {error ? <div className="alert">{error}</div> : null}
      {!pet ? <div className="empty-state">Loading pet profile…</div> : (
        <div className="detail-grid">
          <section className="section-card stack">
            <img className="detail-image" src={`http://localhost:5237${pet.imageUrl}`} alt={pet.name} />
            <div className="pet-meta">
              <span className="pill">{pet.category}</span>
              <span className={`pill ${pet.healthStatus === 'Healthy' ? 'success' : pet.healthStatus === 'Sick' ? 'danger' : 'warning'}`}>{pet.healthStatus}</span>
              <span className={`pill ${pet.isUnderTreatment ? 'warning' : 'success'}`}>{pet.isUnderTreatment ? 'Under treatment' : 'Not under treatment'}</span>
            </div>
            <div className="stack">
              <InfoRow label="Code" value={pet.code} />
              <InfoRow label="Breed" value={pet.breed} />
              <InfoRow label="Age" value={`${pet.ageMonths} months`} />
              <InfoRow label="Weight" value={`${pet.weightKg} kg`} />
              <InfoRow label="City" value={pet.city} />
              <InfoRow label="Status" value={pet.status} />
              <InfoRow label="Adoption readiness" value={pet.isReadyForAdoption ? 'Ready' : 'Not ready'} />
            </div>
          </section>

          <div className="stack">
            <section className="section-card">
              <h4>Medical overview</h4>
              <p className="muted">{pet.description}</p>
              <div className="stack">
                <InfoRow label="Health status" value={pet.healthStatus} />
                <InfoRow label="Current condition" value={pet.disease || 'No active disease recorded'} />
                <InfoRow label="Last checkup" value={formatDate(pet.lastCheckupAt)} />
                <InfoRow label="Next checkup" value={pet.nextCheckupAt ? formatDate(pet.nextCheckupAt) : 'Not scheduled'} />
              </div>
            </section>

            <section className="section-card">
              <h4>Nutrition plan</h4>
              <div className="stack">
                <InfoRow label="Food type" value={pet.foodType} />
                <InfoRow label="Meals per day" value={String(pet.mealsPerDay)} />
                <InfoRow label="Notes" value={pet.foodNotes || 'No special notes'} />
              </div>
            </section>

            <section className="section-card">
              <h4>Vaccination schedule</h4>
              <ul className="list-clean">
                {pet.vaccinations.map((vaccine) => (
                  <li key={vaccine.id} className="list-item">
                    <div>
                      <strong>{vaccine.vaccineName}</strong>
                      <div className="muted">{vaccine.isCompleted ? `Taken ${formatDate(vaccine.takenOn)}` : `Due ${formatDate(vaccine.nextDueOn)}`}</div>
                    </div>
                    <span className={`pill ${vaccine.isCompleted ? 'success' : 'warning'}`}>{vaccine.isCompleted ? 'Completed' : 'Pending'}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="section-card stack">
              <div className="filters-row" style={{ justifyContent: 'space-between' }}>
                <h4 style={{ margin: 0 }}>Adoption action</h4>
                <Link className="ghost-btn" to="/dashboard">View analytics</Link>
              </div>
              {success ? <div className="success-note">{success}</div> : null}
              {!showForm ? (
                <button className="primary-btn" type="button" onClick={() => setShowForm(true)}>Start adoption request</button>
              ) : (
                <div className="stack">
                  <label className="label">Full name<input className="input" value={request.fullName} onChange={(e) => setRequest((p) => ({ ...p, fullName: e.target.value }))} /></label>
                  <label className="label">Phone<input className="input" value={request.phone} onChange={(e) => setRequest((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))} /></label>
                  <label className="label">Why are you adopting this pet?<textarea className="textarea" value={request.reason} onChange={(e) => setRequest((p) => ({ ...p, reason: e.target.value }))} /></label>
                  {formError ? <div className="alert">{formError}</div> : null}
                  <div className="filters-row">
                    <button className="primary-btn" type="button" onClick={submit}>Submit request</button>
                    <button className="ghost-btn" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function InfoRow({ label, value }) {
  return <div className="list-item"><span>{label}</span><strong>{value}</strong></div>;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}
