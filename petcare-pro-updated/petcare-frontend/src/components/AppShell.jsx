import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../assets/Logo.png';
import { clearSession, getStoredUser, isAdmin } from '../lib/auth';

const navigation = [
  { to: '/home', label: 'Home', icon: '🏠' },
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/adoption/dogs', label: 'Adoption', icon: '🐾' },
  { to: '/lost-pets', label: 'Lost & Found', icon: '📍' },
  { to: '/vaccines', label: 'Care Center', icon: '💉' },
  { to: '/chat/public', label: 'Community', icon: '💬' },
];

export default function AppShell({ title, subtitle, actions, children }) {
  const user = getStoredUser();
  const navigate = useNavigate();
  const location = useLocation();

  const signOut = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-card">
          <img src={Logo} alt="PetCare" className="brand-logo" />
          <div>
            <h1>PetCare Pro</h1>
            <p>Rescue, care, and analytics</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          {isAdmin() && (
            <NavLink to="/admin/moderation" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span>🛡️</span>
              <span>Moderation</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <strong>{user?.fullName || 'Guest'}</strong>
            <span>{user?.role || 'Visitor'}</span>
          </div>
          <button className="ghost-btn" onClick={signOut} type="button">Sign out</button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <div className="breadcrumb">PetCare Pro / {location.pathname.replace('/', '') || 'home'}</div>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <div className="topbar-actions">{actions}</div>
        </header>

        <section className="content-area">{children}</section>
      </main>
    </div>
  );
}
