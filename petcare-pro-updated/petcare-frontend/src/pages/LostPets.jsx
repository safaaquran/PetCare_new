import { useEffect, useMemo, useState } from 'react';
import AppShell from '../components/AppShell';
import { deleteLostPet, getLostPets, createLostPet } from '../services/LostPetsApi';
import { getStoredUser } from '../lib/auth';

const initialForm = {
  postType: 'Lost',
  tagId: '',
  petType: 'Dog',
  petName: '',
  gender: 'Male',
  color: '',
  city: '',
  area: '',
  description: '',
  contactPhone: '',
  reward: '',
  lostDate: '',
  ageMonths: 0,
  lastSeenAt: '',
  images: [],
};

export default function LostPets() {
  const [form, setForm] = useState(initialForm);
  const [posts, setPosts] = useState([]);
  const [view, setView] = useState('feed');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const user = getStoredUser();

  const load = () => getLostPets().then(setPosts).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);

  const myPosts = useMemo(() => posts.filter((post) => post.userId === user?.id), [posts, user]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    setError('');
    setMessage('');
    if (!form.tagId.trim() || !form.description.trim() || !form.lastSeenAt.trim()) {
      setError('Tag ID, description, and last seen are required.');
      return;
    }
    try {
      const result = await createLostPet(form);
      setMessage(result.message || 'Post submitted successfully.');
      setForm(initialForm);
      setView('feed');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const removePost = async (id) => {
    try {
      const result = await deleteLostPet(id);
      setMessage(result.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AppShell title="Lost & found command center" subtitle="Owners can delete their own lost-pet reports, while uploaded images stay hidden until an admin approves them.">
      <div className="filters-row">
        <button className={view === 'feed' ? 'primary-btn' : 'ghost-btn'} onClick={() => setView('feed')} type="button">Community feed</button>
        <button className={view === 'create' ? 'primary-btn' : 'ghost-btn'} onClick={() => setView('create')} type="button">Create report</button>
        <button className={view === 'mine' ? 'primary-btn' : 'ghost-btn'} onClick={() => setView('mine')} type="button">My reports</button>
      </div>
      {message ? <div className="success-note">{message}</div> : null}
      {error ? <div className="alert">{error}</div> : null}

      {view === 'create' ? (
        <section className="section-card stack">
          <h4>Submit a lost or found pet report</h4>
          <div className="field-grid">
            <label className="label">Post type<select className="select" value={form.postType} onChange={(e) => update('postType', e.target.value)}><option>Lost</option><option>Found</option></select></label>
            <label className="label">Tag ID<input className="input" value={form.tagId} onChange={(e) => update('tagId', e.target.value)} /></label>
            <label className="label">Pet type<select className="select" value={form.petType} onChange={(e) => update('petType', e.target.value)}><option>Dog</option><option>Cat</option><option>Bird</option><option>Rabbit</option></select></label>
            <label className="label">Pet name<input className="input" value={form.petName} onChange={(e) => update('petName', e.target.value)} /></label>
            <label className="label">Gender<select className="select" value={form.gender} onChange={(e) => update('gender', e.target.value)}><option>Male</option><option>Female</option><option>Unknown</option></select></label>
            <label className="label">Age in months<input className="input" type="number" value={form.ageMonths} onChange={(e) => update('ageMonths', Number(e.target.value))} /></label>
            <label className="label">Color<input className="input" value={form.color} onChange={(e) => update('color', e.target.value)} /></label>
            <label className="label">City<input className="input" value={form.city} onChange={(e) => update('city', e.target.value)} /></label>
            <label className="label">Area<input className="input" value={form.area} onChange={(e) => update('area', e.target.value)} /></label>
            <label className="label">Last seen<input className="input" value={form.lastSeenAt} onChange={(e) => update('lastSeenAt', e.target.value)} placeholder="Street, clinic, shelter…" /></label>
            <label className="label">Date<input className="input" type="date" value={form.lostDate} onChange={(e) => update('lostDate', e.target.value)} /></label>
            <label className="label">Contact phone<input className="input" value={form.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} /></label>
            <label className="label">Reward<input className="input" value={form.reward} onChange={(e) => update('reward', e.target.value)} /></label>
          </div>
          <label className="label">Description<textarea className="textarea" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Distinctive marks, condition, collar, behavior…" /></label>
          <label className="label">Images (admin approval required before public display)<input className="input" type="file" multiple accept="image/*" onChange={(e) => update('images', Array.from(e.target.files || []))} /></label>
          <button className="primary-btn" type="button" onClick={submit}>Submit report</button>
        </section>
      ) : null}

      {view !== 'create' ? (
        <section className="card-grid">
          {(view === 'mine' ? myPosts : posts).map((post) => (
            <article className="post-card" key={post.id}>
              <img src={post.imageUrls?.[0] ? `http://localhost:5237${post.imageUrls[0]}` : 'http://localhost:5237/images/cutedog.jpg'} alt={post.petName || 'Lost pet'} />
              <div className="pet-meta">
                <span className="pill">#{post.tagId}</span>
                <span className="pill">{post.postType}</span>
                <span className="pill">{post.petType}</span>
                <span className="pill warning">Pending images: {post.moderationSummary?.pending ?? 0}</span>
              </div>
              <h4>{post.petName || 'Unnamed pet'}</h4>
              <p className="muted">{post.city || 'Unknown city'} • {post.lastSeen}</p>
              <p>{post.description}</p>
              <div className="stack">
                <div className="list-item"><span>Owner</span><strong>{post.ownerName || 'Community user'}</strong></div>
                <div className="list-item"><span>Approved images</span><strong>{post.moderationSummary?.approved ?? 0}</strong></div>
              </div>
              {(user?.role === 'Admin' || post.userId === user?.id) ? (
                <button className="danger-btn" type="button" onClick={() => removePost(post.id)}>Delete post</button>
              ) : null}
            </article>
          ))}
        </section>
      ) : null}

      {(view === 'mine' ? myPosts : posts).length === 0 && view !== 'create' ? <div className="empty-state">No reports available in this section.</div> : null}
    </AppShell>
  );
}
