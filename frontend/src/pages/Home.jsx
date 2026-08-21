import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import tournamentService from '../services/tournamentService';
import teamService from '../services/teamService';
import TournamentCard from '../components/TournamentCard';
import '../styles/Home.css';

export const Home = () => {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch all tournaments
        const tRes = await tournamentService.getTournaments();
        if (tRes.success) {
          // Take first 3 tournaments
          setTournaments(tRes.data.slice(0, 3));
        }

        // Fetch all teams
        const teamRes = await teamService.getTeams();
        if (teamRes.success) {
          // Sort teams by points desc
          const sortedTeams = [...teamRes.data].sort((a, b) => (b.points || 0) - (a.points || 0));
          setTeams(sortedTeams.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const popularGames = [
    { title: 'BGMI', icon: '🎮' },
    { title: 'Valorant', icon: '🔫' },
    { title: 'Free Fire', icon: '🔥' },
    { title: 'CS2', icon: '⚔️' },
    { title: 'FIFA', icon: '⚽' },
    { title: 'Call of Duty', icon: '💣' },
  ];

  // Mock top players for display on homepage with high stats
  const topPlayers = [
    { rank: 1, name: 'Aditya Warrior', gamingId: 'WAR_CAP', score: '45 PTS', avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=100' },
    { rank: 2, name: 'Lokesh Alpha', gamingId: 'ALPHA_CAP', score: '30 PTS', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100' },
    { rank: 3, name: 'Rohan Titan', gamingId: 'TITAN_CAP', score: '24 PTS', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=100' },
    { rank: 4, name: 'Siddharth Phoenix', gamingId: 'PHX_CAP', score: '18 PTS', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100' },
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <header className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content container">
          <h1 className="hero-title">Compete. Conquer. <span className="text-pink">Become Champion.</span></h1>
          <p className="hero-subtitle">
            Join the ultimate hub for competitive gamers. Organize squads, register for tournaments, track real-time standings, and claim your glory.
          </p>
          <div className="hero-actions">
            <Link to="/tournaments" className="btn btn-cyan">
              Join Tournament
            </Link>
            {user ? (
              <Link to="/create-team" className="btn btn-pink">
                Create Team
              </Link>
            ) : (
              <Link to="/register" className="btn btn-pink">
                Get Started
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Popular Games Section */}
      <section className="home-section container">
        <div className="section-header">
          <h2 className="section-title">Popular Games</h2>
        </div>
        <div className="games-grid">
          {popularGames.map((game) => (
            <div key={game.title} className="game-card">
              <div className="game-icon">{game.icon}</div>
              <div className="game-title">{game.title}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Tournaments Section */}
      <section className="home-section" style={{ background: 'var(--bg-dark)' }}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Upcoming Tournaments</h2>
            <Link to="/tournaments" className="text-cyan" style={{ fontSize: '0.9rem', fontFamily: 'Orbitron' }}>
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="loading-spinner"></div>
          ) : tournaments.length > 0 ? (
            <div className="grid-3">
              {tournaments.map((t) => (
                <TournamentCard key={t._id} tournament={t} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No tournaments available. Check back later!
            </div>
          )}
        </div>
      </section>

      {/* Rankings Leaderboard Section */}
      <section className="home-section container">
        <div className="ranking-grid">
          {/* Top Teams */}
          <div>
            <div className="section-header">
              <h2 className="section-title">Top Teams</h2>
            </div>
            <div className="rankings-list">
              {loading ? (
                <div className="loading-spinner" style={{ minHeight: '100px' }}></div>
              ) : teams.length > 0 ? (
                teams.map((team, idx) => (
                  <div key={team._id} className="ranking-item">
                    <span className="rank-number">{idx + 1}</span>
                    <img
                      src={team.logo || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=100'}
                      alt={team.teamName}
                      className="rank-avatar"
                      style={{ borderRadius: '4px' }}
                    />
                    <div className="rank-details">
                      <div className="rank-name">{team.teamName}</div>
                      <div className="rank-meta">[{team.teamTag}] • {team.game}</div>
                    </div>
                    <div className="rank-score">{team.points || 0} PTS</div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '1rem', color: 'var(--text-muted)' }}>No teams registered yet.</div>
              )}
            </div>
          </div>

          {/* Top Players */}
          <div>
            <div className="section-header">
              <h2 className="section-title">Top Players</h2>
            </div>
            <div className="rankings-list">
              {topPlayers.map((player) => (
                <div key={player.rank} className="ranking-item">
                  <span className="rank-number">{player.rank}</span>
                  <img
                    src={player.avatar}
                    alt={player.name}
                    className="rank-avatar"
                  />
                  <div className="rank-details">
                    <div className="rank-name">{player.name}</div>
                    <div className="rank-meta">Gaming ID: {player.gamingId}</div>
                  </div>
                  <div className="rank-score">{player.score}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
