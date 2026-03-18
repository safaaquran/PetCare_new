import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { isAdmin } from '../lib/auth';
import { http } from '../services/http';

export default function AdminModeration() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = () => http('/api/admin/pending-images').then(setItems).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);

  if (!isAdmin()) return <Navigate to="/home" replace />;

  const approve = async (id) => {
    await http(`/api/admin/images/${id}/approve`, { method: 'POST' });
    setMessage('Image approved successfully.');
    load();
  };

  const reject = async (id) => {
    await http(`/api/admin/images/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Rejected during moderation review.' }),
    });
    setMessage('Image rejected successfully.');
    load();
  };

  return (
    <AppShell title="Moderation queue" subtitle="Review image uploads before they appear publicly on the lost-pets feed.">
      {error ? <div className="alert">{error}</div> : null}
      {message ? <div className="success-note">{message}</div> : null}
      <section className="card-grid">
        {items.map((item) => (
          <article key={item.id} className="post-card">
            <img src={`http://localhost:5237${item.url}`} alt={item.post.petName || 'Pending upload'} />
            <div className="pet-meta">
              <span className="pill warning">Pending review</span>
              <span className="pill">#{item.post.tagId}</span>
            </div>
            <h4>{item.post.petName || 'Unnamed pet'} • {item.post.petType}</h4>
            <p className="muted">Owner: {item.post.ownerName}</p>
            <p>{item.post.description}</p>
            <div className="filters-row">
              <button className="primary-btn" type="button" onClick={() => approve(item.id)}>Approve</button>
              <button className="danger-btn" type="button" onClick={() => reject(item.id)}>Reject</button>
            </div>
          </article>
        ))}
      </section>
      {items.length === 0 ? <div className="empty-state">No pending images right now.</div> : null}
    </AppShell>
  );
}
