import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import tournamentService from '../services/tournamentService';
import Leaderboard from '../components/Leaderboard';
import '../styles/Leaderboard.css';

export const LeaderboardPage = () => {
  const { id } = useParams();
  const [tournaments, setTournaments] = useState([]);
  const [selectedTournament, setSelectedTournament] = useState(id || '');
  const [leaderboard, setLeaderboard] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [loadingTournaments, setLoadingTournaments] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch all tournaments to populate dropdown
  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const res = await tournamentService.getTournaments();
        if (res.success) {
          // Keep only League/Round robin or ongoing/completed ones to be neat,
          // but we can allow viewing any tournament's leaderboard.
          setTournaments(res.data);
          
          // If id param is present, select it
          if (id) {
            setSelectedTournament(id);
          } else if (res.data.length > 0) {
            // Default select the first tournament
            setSelectedTournament(res.data[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching tournaments list:', err);
      } finally {
        setLoadingTournaments(false);
      }
    };
    fetchTournaments();
  }, [id]);

  // Fetch leaderboard whenever selectedTournament changes
  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!selectedTournament) return;
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await tournamentService.getLeaderboard(selectedTournament);
        if (res.success) {
          setLeaderboard(res.data);
        } else {
          setErrorMsg(res.message || 'Failed to fetch leaderboard standings');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Server error fetching leaderboard');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [selectedTournament]);

  return (
    <div className="leaderboard-container">
      <div className="container">
        {/* Header */}
        <header className="leaderboard-title-section">
          <h2 className="gaming-font text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>LEADERBOARD</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Check standings, point counts, and score differences across tournament divisions.</p>
        </header>

        {/* Dropdown selector */}
        {loadingTournaments ? (
          <div className="loading-spinner"></div>
        ) : (
          <div style={{ maxWidth: '400px', margin: '0 auto 3rem auto', textAlign: 'center' }}>
            <label htmlFor="tournament-select" style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'Orbitron', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Select Tournament Division
            </label>
            <select
              id="tournament-select"
              className="form-control"
              style={{ textAlignLast: 'center' }}
              value={selectedTournament}
              onChange={(e) => setSelectedTournament(e.target.value)}
            >
              <option value="" disabled>-- Choose a Tournament --</option>
              {tournaments.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title} ({t.game})
                </option>
              ))}
            </select>
          </div>
        )}

        {errorMsg && <div className="alert-error" style={{ maxWidth: '800px', margin: '0 auto 1.5rem auto' }}>{errorMsg}</div>}

        {/* Standings list */}
        {loading ? (
          <div className="loading-spinner"></div>
        ) : selectedTournament ? (
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <Leaderboard leaderboardData={leaderboard} />
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Please select a tournament division to display standings.
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardPage;
