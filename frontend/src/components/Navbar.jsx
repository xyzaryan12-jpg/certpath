import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/certifications', label: 'Certifications' },
    { to: '/topics', label: 'Topics' },
    { to: '/milestones', label: 'Milestones' },
    { to: '/progress', label: 'Progress' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">◈</span>
          <span className="brand-name">CertPath</span>
        </div>
        <div className="nav-links">
          {links.map(l => (
            <Link key={l.to} to={l.to} className={`nav-link ${isActive(l.to) ? 'active' : ''}`}>
              {l.label}
            </Link>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text2)' }}>{user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
        </div>
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </nav>
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`mob-link ${isActive(l.to) ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
            {l.label}
          </Link>
        ))}
        <div className="mob-link" onClick={() => { logout(); setMenuOpen(false); }}>Logout</div>
      </div>
    </>
  );
}
