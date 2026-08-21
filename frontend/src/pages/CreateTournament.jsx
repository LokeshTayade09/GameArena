import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import tournamentService from '../services/tournamentService';
import '../styles/Auth.css';

export const CreateTournament = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    game: 'BGMI',
    tournamentType: 'Knockout',
    mode: 'Squad',
    maxTeams: 8,
    entryFee: 0,
    prize: 50000,
    startDate: '',
    endDate: '',
    registrationDeadline: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    title,
    description,
    game,
    tournamentType,
    mode,
    maxTeams,
    entryFee,
    prize,
    startDate,
    endDate,
    registrationDeadline,
  } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !game || !tournamentType || !maxTeams || !prize || !startDate || !endDate || !registrationDeadline) {
      setErrorMsg('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await tournamentService.createTournament(formData);
      if (res.success) {
        navigate(`/tournaments/${res.data._id}`);
      } else {
        setErrorMsg(res.message || 'Failed to create tournament');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error creating tournament. Ensure all date inputs are valid.');
    } finally {
      setLoading(false);
    }
  };

  const gameOptions = ['BGMI', 'Valorant', 'Free Fire', 'CS2', 'FIFA', 'Call of Duty'];
  const typeOptions = ['Knockout', 'League', 'Round Robin'];
  const modeOptions = ['Squad', 'Duo', 'Solo'];

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '650px' }}>
        <header className="auth-header">
          <h2 className="auth-title" style={{ color: 'var(--accent-pink)' }}>COMMISSION TOURNAMENT</h2>
          <p className="auth-subtitle">Configure rules, formats, schedules, and prize allocations.</p>
        </header>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="title">Tournament Title *</label>
            <input
              type="text"
              id="title"
              className="form-control"
              placeholder="e.g. BGMI Masters Showdown"
              value={title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid-3" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="game">Game *</label>
              <select id="game" className="form-control" value={game} onChange={handleChange} required>
                {gameOptions.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tournamentType">Format Type *</label>
              <select id="tournamentType" className="form-control" value={tournamentType} onChange={handleChange} required>
                {typeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="mode">Mode *</label>
              <select id="mode" className="form-control" value={mode} onChange={handleChange} required>
                {modeOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-3" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="maxTeams">Max Teams *</label>
              <input
                type="number"
                id="maxTeams"
                className="form-control"
                min="2"
                max="128"
                value={maxTeams}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prize">Prize Pool (INR) *</label>
              <input
                type="number"
                id="prize"
                className="form-control"
                min="0"
                value={prize}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="entryFee">Entry Fee (INR) *</label>
              <input
                type="number"
                id="entryFee"
                className="form-control"
                min="0"
                value={entryFee}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid-3" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="registrationDeadline">Deadline *</label>
              <input
                type="date"
                id="registrationDeadline"
                className="form-control"
                value={registrationDeadline}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="startDate">Start Date *</label>
              <input
                type="date"
                id="startDate"
                className="form-control"
                value={startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate">End Date *</label>
              <input
                type="date"
                id="endDate"
                className="form-control"
                value={endDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Rules & Info *</label>
            <textarea
              id="description"
              className="form-control"
              placeholder="Provide clear rules, match dates, server details, maps, and schedules..."
              rows="4"
              value={description}
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-pink auth-button" style={{ margin: 0 }} disabled={loading}>
              {loading ? 'COMMISSIONING...' : 'COMMISSION TOURNAMENT'}
            </button>
            <Link to="/tournaments" className="btn btn-cyan" style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTournament;
