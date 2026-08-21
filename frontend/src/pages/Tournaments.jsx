import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import tournamentService from '../services/tournamentService';
import TournamentCard from '../components/TournamentCard';
import '../styles/Tournament.css';

export const Tournaments = () => {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Search & Filters State
  const [search, setSearch] = useState('');
  const [game, setGame] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');

  const fetchTournaments = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const filters = {};
      if (search) filters.search = search;
      if (game) filters.game = game;
      if (status) filters.status = status;
      if (type) filters.type = type;

      const res = await tournamentService.getTournaments(filters);
      if (res.success) {
        setTournaments(res.data);
      } else {
        setErrorMsg(res.message || 'Failed to fetch tournaments');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error communicating with server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, [game, status, type]); // Auto fetch when filter dropdowns change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTournaments();
  };

  const gameOptions = ['BGMI', 'Valorant', 'Free Fire', 'CS2', 'FIFA', 'Call of Duty'];
  const statusOptions = ['Upcoming', 'Registration Open', 'Registration Closed', 'Ongoing', 'Completed'];
  const typeOptions = ['Knockout', 'League', 'Round Robin'];

  return (
    <div className="tournaments-container">
      <div className="container">
        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h2 className="gaming-font text-gradient" style={{ fontSize: '2rem' }}>TOURNAMENTS</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Browse through esports leagues, registers, and ongoing clashes.</p>
          </div>
          {user?.role === 'admin' && (
            <Link to="/create-tournament" className="btn btn-pink">
              + New Tournament
            </Link>
          )}
        </header>

        {/* Filters Form */}
        <form onSubmit={handleSearchSubmit} className="filters-panel">
          <div className="filter-item" style={{ flex: '1.5' }}>
            <label htmlFor="search" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Search Title</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                id="search"
                className="form-control"
                placeholder="e.g. Champions Cup..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-cyan" style={{ padding: '0.5rem 1.25rem' }}>
                Search
              </button>
            </div>
          </div>

          <div className="filter-item">
            <label htmlFor="game" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Game</label>
            <select id="game" className="form-control" value={game} onChange={(e) => setGame(e.target.value)}>
              <option value="">All Games</option>
              {gameOptions.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="status" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Status</label>
            <select id="status" className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="type" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Format</label>
            <select id="type" className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All Formats</option>
              {typeOptions.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </form>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        {/* Results */}
        {loading ? (
          <div className="loading-spinner"></div>
        ) : tournaments.length > 0 ? (
          <div className="grid-3">
            {tournaments.map((t) => (
              <TournamentCard key={t._id} tournament={t} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '5rem 0', background: 'var(--bg-card)', borderRadius: '8px', border: '1px dashed var(--text-muted)' }}>
            <h4 style={{ fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>No Tournaments Found</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Try clearing your filters or check back later!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tournaments;
