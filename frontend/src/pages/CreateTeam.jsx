import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import teamService from '../services/teamService';
import '../styles/Auth.css';

export const CreateTeam = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    teamName: '',
    teamTag: '',
    game: 'BGMI',
    description: '',
    logo: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { teamName, teamTag, game, description, logo } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teamName || !teamTag || !game) {
      setErrorMsg('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await teamService.createTeam(formData);
      if (res.success) {
        navigate(`/teams/${res.data._id}`);
      } else {
        setErrorMsg(res.message || 'Failed to create team');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error creating team. Name might be already taken.');
    } finally {
      setLoading(false);
    }
  };

  const gameOptions = ['BGMI', 'Valorant', 'Free Fire', 'CS2', 'FIFA', 'Call of Duty'];

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '560px' }}>
        <header className="auth-header">
          <h2 className="auth-title" style={{ color: 'var(--accent-cyan)' }}>ESTABLISH SQUAD</h2>
          <p className="auth-subtitle">Assemble your roster and prepare for competitive campaigns.</p>
        </header>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="teamName">Team Name *</label>
              <input
                type="text"
                id="teamName"
                className="form-control"
                placeholder="e.g. Team Alpha"
                value={teamName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="teamTag">Team Tag *</label>
              <input
                type="text"
                id="teamTag"
                className="form-control"
                placeholder="e.g. ALPHA (Max 6 chars)"
                maxLength="6"
                value={teamTag}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="game">Game Division *</label>
            <select id="game" className="form-control" value={game} onChange={handleChange} required>
              {gameOptions.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="logo">Logo Image URL</label>
            <input
              type="url"
              id="logo"
              className="form-control"
              placeholder="e.g. https://domain.com/logo.png"
              value={logo}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Team Description</label>
            <textarea
              id="description"
              className="form-control"
              placeholder="Detail your team goals, roster policies, and focus..."
              rows="4"
              value={description}
              onChange={handleChange}
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-cyan auth-button" style={{ margin: 0 }} disabled={loading}>
              {loading ? 'COMMISSIONING SQUAD...' : 'ESTABLISH SQUAD'}
            </button>
            <Link to="/dashboard" className="btn btn-pink" style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTeam;
