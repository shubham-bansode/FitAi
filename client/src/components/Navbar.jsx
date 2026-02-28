import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  if (!user) return null;

  const links = [
    { to: '/', label: '🏠 Dashboard', id: 'nav-dashboard' },
    { to: '/workout', label: '💪 Workout', id: 'nav-workout' },
    { to: '/diet', label: '🥗 Diet', id: 'nav-diet' },
    { to: '/plans', label: '📋 My Plans', id: 'nav-plans' },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-text">FitAI</span>
        </Link>

        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          id="hamburger-btn"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-links ${menuOpen ? 'show' : ''}`}>
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              id={link.id}
              className={`nav-link ${location.pathname === link.to ? 'active' : ''}`}
              onClick={closeMenu}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className={`navbar-right ${menuOpen ? 'show' : ''}`}>
          <Link to="/profile" className="nav-profile" id="nav-profile" onClick={closeMenu}>
            <div className="avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
            <span className="profile-name">{user.name?.split(' ')[0]}</span>
          </Link>
          <button onClick={handleLogout} className="btn btn-sm btn-secondary" id="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {menuOpen && <div className="navbar-overlay" onClick={closeMenu}></div>}
    </nav>
  );
}
