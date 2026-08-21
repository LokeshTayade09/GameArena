import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import teamService from '../services/teamService';
import TeamCard from '../components/TeamCard';
import '../styles/Team.css';

export const Teams = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Search & Filters State
  const [search, setSearch] = useState('');
  const [game, setGame] = useState('');

  const fetchTeams = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const filters = {};
      if (search) filters.search = search;
      if (game) filters.game = game;

      const res = await teamService.getTeams(filters);
      if (res.success) {
        setTeams(res.data);
      } else {
        setErrorMsg(res.message || 'Failed to fetch teams');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error communicating with server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [game]); // Auto fetch when game dropdown changes

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTeams();
  };

  const gameOptions = ['BGMI', 'Valorant', 'Free Fire', 'CS2', 'FIFA', 'Call of Duty'];

  // Check if current user is already in a team (to conditionally hide/show "Create Team" button)
  const isUserInTeam = () => {
    if (!user) return false;
    return teams.some(
      (team) =>
        (team.captain && (team.captain._id === user._id || team.captain === user._id)) ||
        (team.members && team.members.some((member) => member._id === user._id || member === user._id))
    );
  };

  return (
    <div className="teams-container">
      <div className="container">
        {/* Header */}
        <header style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h2 className="gaming-font text-gradient" style={{ fontSize: '2rem' }}>TEAM ROSTERS</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Browse established squads, check stats, and join forces.</p>
          </div>
          {user && !isUserInTeam() && (
            <Link to="/create-team" className="btn btn-pink">
              + Establish Squad
            </Link>
          )}
        </header>

        {/* Filters Form */}
        <form onSubmit={handleSearchSubmit} className="filters-panel">
          <div className="filter-item" style={{ flex: '2' }}>
            <label htmlFor="search" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Search Name / Tag</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                id="search"
                className="form-control"
                placeholder="e.g. Team Alpha or ALPHA..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-cyan" style={{ padding: '0.5rem 1.25rem' }}>
                Search
              </button>
            </div>
          </div>

          <div className="filter-item">
            <label htmlFor="game" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Game Division</label>
            <select id="game" className="form-control" value={game} onChange={(e) => setGame(e.target.value)}>
              <option value="">All Divisions</option>
              {gameOptions.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </form>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        {/* Results */}
        {loading ? (
          <div className="loading-spinner"></div>
        ) : teams.length > 0 ? (
          <div className="grid-3">
            {teams.map((team) => (
              <TeamCard key={team._id} team={team} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '5rem 0', background: 'var(--bg-card)', borderRadius: '8px', border: '1px dashed var(--text-muted)' }}>
            <h4 style={{ fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>No Teams Found</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Establish your own gaming division first!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Teams;
