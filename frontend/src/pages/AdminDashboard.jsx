import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/authService';
import teamService from '../services/teamService';
import tournamentService from '../services/tournamentService';
import matchService from '../services/matchService';
import '../styles/Dashboard.css';

export const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [matches, setMatches] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // users, teams, tournaments

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [uRes, teamRes, tRes, mRes] = await Promise.all([
        authService.getUsers(),
        teamService.getTeams(),
        tournamentService.getTournaments(),
        matchService.getMatches(),
      ]);

      if (uRes.success) setUsers(uRes.data);
      if (teamRes.success) setTeams(teamRes.data);
      if (tRes.success) setTournaments(tRes.data);
      if (mRes.success) setMatches(mRes.data);
    } catch (err) {
      setErrorMsg(err.message || 'Error fetching system records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'player' : 'admin';
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await authService.updateUser(userId, { role: newRole });
      if (res.success) {
        setSuccessMsg(`User role successfully changed to ${newRole}`);
        await fetchAdminData();
      } else {
        setErrorMsg(res.message || 'Failed to update user role');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error updating role');
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (window.confirm(`Are you sure you want to permanently delete user "${username}"?`)) {
      setErrorMsg('');
      setSuccessMsg('');
      try {
        const res = await authService.deleteUser(userId);
        if (res.success) {
          setSuccessMsg(`User "${username}" deleted successfully.`);
          await fetchAdminData();
        } else {
          setErrorMsg(res.message || 'Failed to delete user');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Error deleting user');
      }
    }
  };

  const handleDeleteTeam = async (teamId, teamName) => {
    if (window.confirm(`Are you sure you want to delete team "${teamName}"?`)) {
      setErrorMsg('');
      setSuccessMsg('');
      try {
        const res = await teamService.deleteTeam(teamId);
        if (res.success) {
          setSuccessMsg(`Team "${teamName}" deleted successfully.`);
          await fetchAdminData();
        } else {
          setErrorMsg(res.message || 'Failed to delete team');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Error deleting team');
      }
    }
  };

  const handleDeleteTournament = async (tournamentId, title) => {
    if (window.confirm(`Are you sure you want to delete tournament "${title}"?`)) {
      setErrorMsg('');
      setSuccessMsg('');
      try {
        const res = await tournamentService.deleteTournament(tournamentId);
        if (res.success) {
          setSuccessMsg(`Tournament "${title}" deleted successfully.`);
          await fetchAdminData();
        } else {
          setErrorMsg(res.message || 'Failed to delete tournament');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Error deleting tournament');
      }
    }
  };

  if (loading) {
    return <div className="loading-spinner"></div>;
  }

  // Calculate platform statistics
  const totalUsers = users.length;
  const totalTeams = teams.length;
  const totalTournaments = tournaments.length;
  const activeTournaments = tournaments.filter((t) => t.status === 'Ongoing').length;
  const completedTournaments = tournaments.filter((t) => t.status === 'Completed').length;
  const totalMatches = matches.length;

  return (
    <div className="dashboard-container">
      <div className="container">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h2 className="gaming-font text-gradient" style={{ fontSize: '2rem' }}>ADMIN CONTROL PANEL</h2>
            <p className="dashboard-subtitle">Monitor platform activity, users, teams, and active tournaments.</p>
          </div>
          <div>
            <Link to="/create-tournament" className="btn btn-pink">
              + New Tournament
            </Link>
          </div>
        </header>

        {/* Alerts */}
        {successMsg && <div className="alert-success">{successMsg}</div>}
        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        {/* Stats Grid */}
        <section className="admin-stats-grid">
          <div className="admin-stat-card">
            <div className="stat-label">Total Users</div>
            <div className="admin-stat-value">{totalUsers}</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-label">Total Teams</div>
            <div className="admin-stat-value">{totalTeams}</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-label">Tournaments</div>
            <div className="admin-stat-value">{totalTournaments}</div>
          </div>
          <div className="admin-stat-card" style={{ borderColor: 'var(--border-neon-green)' }}>
            <div className="stat-label" style={{ color: 'var(--accent-green)' }}>Ongoing</div>
            <div className="admin-stat-value" style={{ color: 'var(--accent-green)' }}>{activeTournaments}</div>
          </div>
          <div className="admin-stat-card" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="stat-label">Completed</div>
            <div className="admin-stat-value" style={{ color: 'var(--text-secondary)' }}>{completedTournaments}</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-label">Total Matches</div>
            <div className="admin-stat-value">{totalMatches}</div>
          </div>
        </section>

        {/* Admin Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '2rem', paddingBottom: '0.5rem' }}>
          <button onClick={() => setActiveTab('users')} className={`btn ${activeTab === 'users' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'users' ? '' : 'none', color: activeTab === 'users' ? '' : 'var(--text-secondary)' }}>
            Users ({users.length})
          </button>
          <button onClick={() => setActiveTab('teams')} className={`btn ${activeTab === 'teams' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'teams' ? '' : 'none', color: activeTab === 'teams' ? '' : 'var(--text-secondary)' }}>
            Teams ({teams.length})
          </button>
          <button onClick={() => setActiveTab('tournaments')} className={`btn ${activeTab === 'tournaments' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'tournaments' ? '' : 'none', color: activeTab === 'tournaments' ? '' : 'var(--text-secondary)' }}>
            Tournaments ({tournaments.length})
          </button>
        </div>

        {/* Tab content */}
        <div className="dashboard-section">
          {activeTab === 'users' && (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Gaming ID</th>
                    <th>Favorite Game</th>
                    <th>Role</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td className="text-cyan">{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.gamingId}</td>
                      <td>{u.game}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-open' : 'badge-completed'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => handleToggleRole(u._id, u.role)}
                          className="btn btn-cyan"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', marginRight: '0.5rem' }}
                        >
                          Toggle Role
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u._id, u.username)}
                          className="btn btn-pink"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'teams' && (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Team Name</th>
                    <th>Tag</th>
                    <th>Game Division</th>
                    <th>Members</th>
                    <th>Wins</th>
                    <th>Losses</th>
                    <th>Points</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team) => (
                    <tr key={team._id}>
                      <td style={{ fontWeight: 600 }}>
                        <Link to={`/teams/${team._id}`} className="text-cyan">{team.teamName}</Link>
                      </td>
                      <td style={{ fontFamily: 'Orbitron' }}>[{team.teamTag}]</td>
                      <td>{team.game}</td>
                      <td>{team.members?.length || 0}</td>
                      <td>{team.wins}</td>
                      <td>{team.losses}</td>
                      <td style={{ color: 'var(--accent-cyan)' }}>{team.points}</td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          to={`/teams/${team._id}`}
                          className="btn btn-cyan"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', marginRight: '0.5rem' }}
                        >
                          Manage
                        </Link>
                        <button
                          onClick={() => handleDeleteTeam(team._id, team.teamName)}
                          className="btn btn-pink"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'tournaments' && (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Tournament Title</th>
                    <th>Game</th>
                    <th>Format</th>
                    <th>Registered</th>
                    <th>Prize Pool</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tournaments.map((t) => (
                    <tr key={t._id}>
                      <td style={{ fontWeight: 600 }}>
                        <Link to={`/tournaments/${t._id}`} className="text-cyan">{t.title}</Link>
                      </td>
                      <td>{t.game}</td>
                      <td>{t.tournamentType}</td>
                      <td>{t.participatingTeams?.length} / {t.maxTeams}</td>
                      <td style={{ color: 'var(--accent-yellow)' }}>₹{t.prize.toLocaleString()}</td>
                      <td>
                        <span className={`badge ${t.status === 'Ongoing' ? 'badge-ongoing' : t.status === 'Completed' ? 'badge-completed' : 'badge-open'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          to={`/tournaments/${t._id}`}
                          className="btn btn-cyan"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', marginRight: '0.5rem' }}
                        >
                          Manage
                        </Link>
                        <button
                          onClick={() => handleDeleteTournament(t._id, t.title)}
                          className="btn btn-pink"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
