import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    gamingId: '',
    game: 'BGMI',
    profileImage: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { name, username, email, password, gamingId, game, profileImage } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !username || !email || !password || !gamingId || !game) {
      setErrorMsg('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await register(formData);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setErrorMsg(res.message || 'Registration failed');
      }
    } catch (err) {
      setErrorMsg('Something went wrong. Please check your network.');
    } finally {
      setSubmitting(false);
    }
  };

  const gameOptions = ['BGMI', 'Valorant', 'Free Fire', 'CS2', 'FIFA', 'Call of Duty'];

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <header className="auth-header">
          <h2 className="auth-title">CREATE ACCOUNT</h2>
          <p className="auth-subtitle">Join the ranking pools and fight for the top spots.</p>
        </header>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="grid-2" style={{ gap: '1rem', textIndent: 0 }}>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                className="form-control"
                placeholder="e.g. Lokesh Tayade"
                value={name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="username">Username *</label>
              <input
                type="text"
                id="username"
                className="form-control"
                placeholder="e.g. lokesh123"
                value={username}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="e.g. lokesh@gmail.com"
              value={email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="Min 6 characters"
              value={password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="gamingId">Gaming ID *</label>
              <input
                type="text"
                id="gamingId"
                className="form-control"
                placeholder="e.g. BGMI_54321"
                value={gamingId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="game">Primary Game *</label>
              <select id="game" className="form-control" value={game} onChange={handleChange} required>
                {gameOptions.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="profileImage">Profile Image URL (Optional)</label>
            <input
              type="url"
              id="profileImage"
              className="form-control"
              placeholder="e.g. https://domain.com/photo.jpg"
              value={profileImage}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-pink auth-button" disabled={submitting}>
            {submitting ? 'CREATING ROSTER...' : 'REGISTER & PLAY'}
          </button>
        </form>

        <footer className="auth-footer">
          Already have an account?
          <Link to="/login" className="auth-link">
            Log in here
          </Link>
        </footer>
      </div>
    </div>
  );
};

export default Register;
