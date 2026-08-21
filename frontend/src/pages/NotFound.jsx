import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Auth.css';

export const NotFound = () => {
  return (
    <div className="auth-container">
      <div className="auth-card" style={{ padding: '3.5rem 2rem' }}>
        <h1 className="gaming-font text-pink" style={{ fontSize: '5rem', marginBottom: '1rem', textShadow: '0 0 15px rgba(255, 0, 127, 0.4)' }}>404</h1>
        <h3 className="gaming-font text-cyan" style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>MAP NOT LOADED / OUT OF BOUNDS</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2.5rem', lineHeight: '1.6' }}>
          The coordinates you entered did not yield any sector. Return to safe zones before the zone closes.
        </p>
        <Link to="/" className="btn btn-cyan" style={{ width: '100%' }}>
          Return to Spawn Point
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
