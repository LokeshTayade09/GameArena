import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import '../styles/Dashboard.css';

export const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    gamingId: user?.gamingId || '',
    game: user?.game || 'BGMI',
    profileImage: user?.profileImage || '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setErrorMsg('');

    try {
      // Create copy of form data
      const updateData = { ...formData };
      // Don't send password if empty
      if (!updateData.password) {
        delete updateData.password;
      }

      const res = await authService.updateUser(user._id, updateData);
      if (res.success) {
        await refreshUser();
        setMessage('Profile updated successfully!');
        setIsEditing(false);
      } else {
        setErrorMsg(res.message || 'Update failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const gameOptions = ['BGMI', 'Valorant', 'Free Fire', 'CS2', 'FIFA', 'Call of Duty'];
  const defaultAvatar = 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=150';

  return (
    <div className="dashboard-container" style={{ padding: '4rem 0' }}>
      <div className="container" style={{ maxWidth: '700px' }}>
        <div className="dashboard-section" style={{ borderColor: 'var(--border-neon-pink)' }}>
          <h3 className="dashboard-section-title" style={{ color: 'var(--accent-pink)' }}>
            <span>PLAYER DOSSIER</span>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn btn-cyan"
              style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem' }}
            >
              {isEditing ? 'Cancel Edit' : 'Edit Profile'}
            </button>
          </h3>

          {message && <div className="alert-success">{message}</div>}
          {errorMsg && <div className="alert-error">{errorMsg}</div>}

          {!isEditing ? (
            <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <img
                  src={user?.profileImage || defaultAvatar}
                  alt={user?.username}
                  style={{ width: '130px', height: '130px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent-pink)', boxShadow: '0 0 15px rgba(255, 0, 127, 0.3)' }}
                  onError={(e) => { e.target.src = defaultAvatar; }}
                />
                <h4 style={{ fontSize: '1.25rem', marginTop: '1rem', fontFamily: 'Orbitron' }}>{user?.username}</h4>
                <span className="badge badge-open" style={{ marginTop: '0.25rem' }}>{user?.role}</span>
              </div>

              <div style={{ flex: '1', minWidth: '280px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', fontFamily: 'Orbitron' }}>Full Name</span>
                    <strong style={{ fontSize: '1rem' }}>{user?.name}</strong>
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', fontFamily: 'Orbitron' }}>Email Address</span>
                    <strong style={{ fontSize: '1rem' }}>{user?.email}</strong>
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', fontFamily: 'Orbitron' }}>Gaming ID</span>
                    <strong style={{ fontSize: '1rem', color: 'var(--accent-cyan)' }}>{user?.gamingId}</strong>
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', fontFamily: 'Orbitron' }}>Primary Game</span>
                    <strong style={{ fontSize: '1rem' }}>{user?.game}</strong>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    className="form-control"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label htmlFor="gamingId">Gaming ID</label>
                  <input
                    type="text"
                    id="gamingId"
                    className="form-control"
                    value={formData.gamingId}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="game">Primary Game</label>
                  <select id="game" className="form-control" value={formData.game} onChange={handleChange} required>
                    {gameOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="profileImage">Profile Image URL</label>
                <input
                  type="url"
                  id="profileImage"
                  className="form-control"
                  placeholder="https://domain.com/photo.jpg"
                  value={formData.profileImage}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  id="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn btn-pink" style={{ flex: '1' }} disabled={loading}>
                  {loading ? 'SAVING...' : 'SAVE DOSSIER'}
                </button>
                <button type="button" className="btn btn-cyan" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
