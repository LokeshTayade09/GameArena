import React, { useState, useEffect } from 'react';
import matchService from '../services/matchService';
import tournamentService from '../services/tournamentService';
import teamService from '../services/teamService';
import MatchCard from '../components/MatchCard';
import '../styles/Match.css';

export const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filters State
  const [selectedTournament, setSelectedTournament] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const fetchMatchesData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const filters = {};
      if (selectedTournament) filters.tournament = selectedTournament;
      if (selectedTeam) filters.team = selectedTeam;
      if (selectedStatus) filters.status = selectedStatus;

      const mRes = await matchService.getMatches(filters);
      if (mRes.success) {
        setMatches(mRes.data);
      } else {
        setErrorMsg(mRes.message || 'Failed to fetch matches');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error communicating with server');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const [tRes, teamRes] = await Promise.all([
        tournamentService.getTournaments(),
        teamService.getTeams(),
      ]);

      if (tRes.success) setTournaments(tRes.data);
      if (teamRes.success) setTeams(teamRes.data);
    } catch (err) {
      console.error('Error fetching filter data:', err);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchMatchesData();
  }, [selectedTournament, selectedTeam, selectedStatus]);

  const statusOptions = ['Scheduled', 'Live', 'Completed', 'Cancelled'];

  return (
    <div className="matches-container">
      <div className="container">
        {/* Header */}
        <header style={{ marginBottom: '2rem' }}>
          <h2 className="gaming-font text-gradient" style={{ fontSize: '2rem' }}>MATCH SCHEDULE</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Check schedules, live scores, and submit your verified standings.</p>
        </header>

        {/* Filters Panel */}
        <div className="filters-panel">
          <div className="filter-item">
            <label htmlFor="tournament" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Tournament</label>
            <select
              id="tournament"
              className="form-control"
              value={selectedTournament}
              onChange={(e) => setSelectedTournament(e.target.value)}
            >
              <option value="">All Tournaments</option>
              {tournaments.map((t) => (
                <option key={t._id} value={t._id}>{t.title}</option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="team" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Team</label>
            <select
              id="team"
              className="form-control"
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
            >
              <option value="">All Teams</option>
              {teams.map((team) => (
                <option key={team._id} value={team._id}>{team.teamName}</option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="status" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Match Status</label>
            <select
              id="status"
              className="form-control"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        {/* Matches feed */}
        {loading ? (
          <div className="loading-spinner"></div>
        ) : matches.length > 0 ? (
          <div className="matches-grid">
            {matches.map((match) => (
              <MatchCard key={match._id} match={match} onRefresh={fetchMatchesData} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '5rem 0', background: 'var(--bg-card)', borderRadius: '8px', border: '1px dashed var(--text-muted)' }}>
            <h4 style={{ fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>No Matches Scheduled</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Check other tournament brackets or divisions!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Matches;
