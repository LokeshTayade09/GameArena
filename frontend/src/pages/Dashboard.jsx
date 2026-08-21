import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import teamService from '../services/teamService';
import tournamentService from '../services/tournamentService';
import matchService from '../services/matchService';
import MatchCard from '../components/MatchCard';
import '../styles/Dashboard.css';

export const Dashboard = () => {
  const { user } = useAuth();
  const [userTeam, setUserTeam] = useState(null);
  const [upcomingTournaments, setUpcomingTournaments] = useState([]);
  const [teamMatches, setTeamMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      // 1. Fetch tournaments for the feed
      const tRes = await tournamentService.getTournaments({ status: 'Registration Open' });
      if (tRes.success) {
        setUpcomingTournaments(tRes.data.slice(0, 3));
      }

      // 2. Fetch all teams to check if the user belongs to any
      const teamsRes = await teamService.getTeams();
      if (teamsRes.success) {
        const foundTeam = teamsRes.data.find(
          (team) =>
            (team.captain && (team.captain._id === user._id || team.captain === user._id)) ||
            (team.members && team.members.some((member) => member._id === user._id || member === user._id))
        );

        if (foundTeam) {
          // Fetch full team details to get captain/members
          const detailRes = await teamService.getTeamById(foundTeam._id);
          if (detailRes.success) {
            setUserTeam(detailRes.data);
            
            // 3. Fetch matches for this team
            const mRes = await matchService.getMatches({ team: foundTeam._id });
            if (mRes.success) {
              setTeamMatches(mRes.data);
            }
          }
        } else {
          setUserTeam(null);
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return <div className="loading-spinner"></div>;
  }

  // Filter matches
  const upcomingMatches = teamMatches.filter(
    (m) => m.status === 'Scheduled' || m.status === 'Live'
  );
  const recentResults = teamMatches.filter((m) => m.status === 'Completed').slice(0, 3);

  return (
    <div className="dashboard-container">
      <div className="container">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h2 className="dashboard-title text-gradient">COMMAND CENTER</h2>
            <p className="dashboard-subtitle">Welcome back, {user?.name || 'Player'}. Analyze your performance.</p>
          </div>
          <div>
            <Link to="/profile" className="btn btn-cyan" style={{ marginRight: '1rem' }}>
              Edit Profile
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn-pink">
                Admin Settings
              </Link>
            )}
          </div>
        </header>

        {/* Stats Grid */}
        <section className="stats-panel-grid">
          <div className="stat-box">
            <div className="stat-label">Matches Played</div>
            <div className="stat-value">{user?.matchesPlayed || 0}</div>
          </div>
          <div className="stat-box" style={{ borderColor: 'var(--border-neon-green)' }}>
            <div className="stat-label" style={{ color: 'var(--accent-green)' }}>Matches Won</div>
            <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{user?.matchesWon || 0}</div>
          </div>
          <div className="stat-box" style={{ borderColor: 'var(--border-neon-pink)' }}>
            <div className="stat-label" style={{ color: 'var(--accent-pink)' }}>Matches Lost</div>
            <div className="stat-value" style={{ color: 'var(--accent-pink)' }}>{user?.matchesLost || 0}</div>
          </div>
          <div className="stat-box" style={{ borderColor: 'var(--border-neon-pink)' }}>
            <div className="stat-label" style={{ color: 'var(--accent-pink)' }}>Win Percentage</div>
            <div className="stat-value" style={{ color: 'var(--accent-pink)' }}>
              {user?.matchesPlayed > 0
                ? `${Math.round((user.matchesWon / user.matchesPlayed) * 100)}%`
                : '0%'}
            </div>
          </div>
          <div className="stat-box" style={{ borderColor: 'var(--accent-yellow)' }}>
            <div className="stat-label" style={{ color: 'var(--accent-yellow)' }}>Tournament Wins</div>
            <div className="stat-value" style={{ color: 'var(--accent-yellow)' }}>{user?.tournamentWins || 0}</div>
          </div>
        </section>

        {/* Main Dashboard Layout */}
        <div className="dashboard-grid">
          {/* Left Column (Matches and Results) */}
          <div>
            {/* User's Team Segment */}
            <div className="dashboard-section">
              <h3 className="dashboard-section-title">
                <span>My Team Status</span>
                {userTeam && (
                  <Link to={`/teams/${userTeam._id}`} className="text-cyan" style={{ fontSize: '0.8rem', fontFamily: 'Orbitron' }}>
                    Manage Team →
                  </Link>
                )}
              </h3>

              {userTeam ? (
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <img
                    src={userTeam.logo || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=150'}
                    alt={userTeam.teamName}
                    style={{ width: '80px', height: '80px', borderRadius: '8px', border: '1.5px solid var(--accent-cyan)', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ fontSize: '1.25rem', fontFamily: 'Orbitron' }}>{userTeam.teamName} [{userTeam.teamTag}]</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Game: {userTeam.game}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                      Roster count: {userTeam.members?.length || 0} members • Captain: {userTeam.captain?.username || 'You'}
                    </p>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    You are not currently representing a team. Establish a squad or join one.
                  </p>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/create-team" className="btn btn-pink">
                      Create Team
                    </Link>
                    <Link to="/teams" className="btn btn-cyan">
                      Find Teams
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Match Feed */}
            {userTeam && (
              <div className="dashboard-section">
                <h3 className="dashboard-section-title">My Upcoming Matches</h3>
                {upcomingMatches.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {upcomingMatches.map((match) => (
                      <MatchCard key={match._id} match={match} onRefresh={fetchDashboardData} />
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>
                    No matches scheduled for your team. Join a tournament!
                  </p>
                )}
              </div>
            )}

            {userTeam && recentResults.length > 0 && (
              <div className="dashboard-section">
                <h3 className="dashboard-section-title">Recent Results</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {recentResults.map((match) => (
                    <MatchCard key={match._id} match={match} onRefresh={fetchDashboardData} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (Registrations / Actions) */}
          <div>
            <div className="dashboard-section" style={{ borderColor: 'var(--border-neon-pink)' }}>
              <h3 className="dashboard-section-title" style={{ color: 'var(--accent-pink)' }}>Open Registrations</h3>
              {upcomingTournaments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {upcomingTournaments.map((t) => (
                    <div key={t._id} className="dash-list-item">
                      <div className="dash-list-info">
                        <span className="dash-list-title">{t.title}</span>
                        <span className="dash-list-subtitle">Game: {t.game} • Prize: ₹{t.prize.toLocaleString()}</span>
                      </div>
                      <Link to={`/tournaments/${t._id}`} className="btn btn-cyan" style={{ padding: '0.35rem 0.75rem', fontSize: '0.7rem' }}>
                        Register
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>No active registrations open right now.</p>
              )}
            </div>

            <div className="dashboard-section">
              <h3 className="dashboard-section-title">Platform Quicklinks</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Link to="/tournaments" className="btn btn-cyan" style={{ width: '100%' }}>
                  Browse Tournaments
                </Link>
                <Link to="/teams" className="btn btn-cyan" style={{ width: '100%' }}>
                  Roster Board
                </Link>
                <Link to="/matches" className="btn btn-cyan" style={{ width: '100%' }}>
                  All Matches
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
