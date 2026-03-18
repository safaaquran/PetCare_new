import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { saveSession } from '../lib/auth';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    setError('');
    if (!form.email.includes('@')) return setError('Enter a valid email address.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (mode === 'register' && !form.fullName.trim()) return setError('Full name is required.');
    if (mode === 'register' && form.password !== form.confirmPassword) return setError('Passwords do not match.');

    try {
      setLoading(true);
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { fullName: form.fullName.trim(), email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      saveSession(data);
      navigate('/home');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to continue right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <section className="login-hero">
          <div className="pill" style={{ color: 'white', background: 'rgba(255,255,255,0.12)' }}>PetCare Pro platform</div>
          <div>
            <h2 style={{ margin: 0, fontSize: '2.2rem' }}>A stronger rescue experience, built for real pet care.</h2>
            <p>
              Track every animal with structured health data, vaccination history, nutrition plans, and moderation-safe public posts.
            </p>
          </div>
          <div className="hero-badges">
            <div className="badge-stat"><strong>Care Dashboard</strong><span>Real treatment and vaccine analytics</span></div>
            <div className="badge-stat"><strong>Image Review</strong><span>Admin approval before public publishing</span></div>
            <div className="badge-stat"><strong>Adoption Ready</strong><span>Each animal profile tells a true story</span></div>
          </div>
          <div className="muted">Demo accounts after seeding: admin@petcare.local / Admin123! and user@petcare.local / User123!</div>
        </section>

        <section className="login-form">
          <div>
            <div className="breadcrumb">PetCare Pro</div>
            <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p className="muted">{mode === 'login' ? 'Sign in to manage rescue data and lost-pet reports.' : 'Join the platform and start helping animals.'}</p>
          </div>

          {mode === 'register' && (
            <label className="label">
              Full name
              <input className="input" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} placeholder="Your full name" />
            </label>
          )}

          <label className="label">
            Email
            <input className="input" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="name@example.com" />
          </label>

          <label className="label">
            Password
            <input className="input" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="••••••••" />
          </label>

          {mode === 'register' && (
            <label className="label">
              Confirm password
              <input className="input" type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} placeholder="Repeat your password" />
            </label>
          )}

          {error ? <div className="alert">{error}</div> : null}

          <button className="primary-btn" onClick={submit} type="button" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <button className="ghost-btn" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
          </button>
        </section>
      </div>
    </div>
  );
}
