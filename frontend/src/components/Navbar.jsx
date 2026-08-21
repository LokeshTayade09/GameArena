import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

export const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo-link" onClick={() => setIsOpen(false)}>
        <div className="nav-logo">
          GAME<span>ARENA</span>
        </div>
      </Link>

      <button className={`nav-hamburger ${isOpen ? 'open' : ''}`} onClick={toggleMenu} aria-label="Toggle Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <ul className={`nav-menu ${isOpen ? 'open' : ''}`}>
        <li className="nav-item">
          <Link to="/" className={`nav-link ${isActive('/')}`} onClick={() => setIsOpen(false)}>
            Home
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/tournaments" className={`nav-link ${isActive('/tournaments')}`} onClick={() => setIsOpen(false)}>
            Tournaments
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/teams" className={`nav-link ${isActive('/teams')}`} onClick={() => setIsOpen(false)}>
            Teams
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/matches" className={`nav-link ${isActive('/matches')}`} onClick={() => setIsOpen(false)}>
            Matches
          </Link>
        </li>

        {user ? (
          <>
            <li className="nav-item">
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`} onClick={() => setIsOpen(false)}>
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/profile" className={`nav-link ${isActive('/profile')}`} onClick={() => setIsOpen(false)}>
                Profile
              </Link>
            </li>
            
            {isAdmin && (
              <li className="nav-item">
                <Link to="/admin" className={`nav-link ${isActive('/admin')}`} onClick={() => setIsOpen(false)}>
                  Admin
                </Link>
              </li>
            )}

            <div className="nav-auth-section">
              <div className="nav-user-info">
                <img
                  src={user.profileImage || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=100'}
                  alt={user.username}
                  className="nav-user-avatar"
                />
                <span className="text-cyan">{user.username}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-pink" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <div className="nav-auth-section">
            <Link to="/login" className="btn btn-cyan" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }} onClick={() => setIsOpen(false)}>
              Login
            </Link>
            <Link to="/register" className="btn btn-pink" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }} onClick={() => setIsOpen(false)}>
              Register
            </Link>
          </div>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
