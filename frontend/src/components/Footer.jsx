import React from 'react';

export const Footer = () => {
  return (
    <footer style={{
      background: 'var(--bg-dark)',
      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      padding: '2rem 1.5rem',
      textAlign: 'center',
      marginTop: 'auto',
      fontSize: '0.85rem',
      color: 'var(--text-secondary)',
      boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.5)'
    }}>
      <div className="container">
        <p style={{ fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.05em', marginBottom: '0.5rem', fontWeight: 700 }}>
          GAME<span style={{ color: 'var(--accent-pink)' }}>ARENA</span> &copy; {new Date().getFullYear()}
        </p>
        <p style={{ color: 'var(--text-muted)' }}>Compete. Conquer. Become Champion. The ultimate tournament platform for esports athletes.</p>
      </div>
    </footer>
  );
};

export default Footer;
