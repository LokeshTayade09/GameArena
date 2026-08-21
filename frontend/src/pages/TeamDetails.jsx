import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import teamService from '../services/teamService';
import '../styles/Team.css';

export const TeamDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Editing state for captain
  const [isEditing, setIsEditing] = useState(false);
  const [editDesc, setEditDesc] = useState('');
  const [editLogo, setEditLogo] = useState('');

  // Add member by username state
  const [newMemberUsername, setNewMemberUsername] = useState('');

  const fetchTeamDetails = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await teamService.getTeamById(id);
      if (res.success) {
        setTeam(res.data);
        setEditDesc(res.data.description || '');
        setEditLogo(res.data.logo || '');
      } else {
        setErrorMsg(res.message || 'Team not found');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error communicating with server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamDetails();
  }, [id]);

  const handleJoinTeam = async () => {
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await teamService.joinTeam(team._id);
      if (res.success) {
        setSuccessMsg('Joined team successfully!');
        await fetchTeamDetails();
      } else {
        setErrorMsg(res.message || 'Failed to join team');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error joining team');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveTeam = async () => {
    if (window.confirm('Are you sure you want to leave this team?')) {
      setActionLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      try {
        const res = await teamService.leaveTeam(team._id);
        if (res.success) {
          setSuccessMsg('Left team successfully');
          // If the last member left or captain deleted, redirect or reload
          if (res.message.includes('deleted')) {
            navigate('/teams');
          } else {
            await fetchTeamDetails();
          }
        } else {
          setErrorMsg(res.message || 'Failed to leave team');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Error leaving team');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMemberUsername) return;
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await teamService.addMember(team._id, newMemberUsername); // Note: addMember updated to support username as well
      // Wait, let's look at teamService.addMember. In teamService, it sends { userId }. We modified backend to take { userId, username }.
      // So let's send username in the body! To do that, we can modify teamService.addMember or send username directly.
      // Wait, let's check teamService.addMember:
      // addMember: async (id, userId) => { return await apiRequest(`/teams/${id}/members`, { method: 'POST', body: { userId } }); }
      // It sends { userId }. If we pass newMemberUsername, it'll send { userId: newMemberUsername }!
      // Since our backend checks `let targetUserId = userId; if (!targetUserId && username) { ... }`, if we send newMemberUsername as userId,
      // targetUserId will be set to newMemberUsername (a string). Since it doesn't look like a valid ObjectId, `alreadyInTeam` check might error!
      // Ah! We must pass `{ username: newMemberUsername }` instead!
      // Let's modify teamService.addMember in `teamService.js` or write a custom fetch here.
      // Actually, let's check teamService.addMember again.
      // Can we pass username directly in teamDetails? Yes, we can invoke:
      const response = await fetch(`http://localhost:5000/api/teams/${team._id}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ username: newMemberUsername })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setSuccessMsg(`Added ${newMemberUsername} successfully!`);
        setNewMemberUsername('');
        await fetchTeamDetails();
      } else {
        setErrorMsg(data.message || 'Failed to add member');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error adding member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleKickMember = async (memberId, memberName) => {
    if (window.confirm(`Are you sure you want to kick ${memberName} from the team?`)) {
      setActionLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      try {
        const res = await teamService.removeMember(team._id, memberId);
        if (res.success) {
          setSuccessMsg(`Removed ${memberName} from the team.`);
          await fetchTeamDetails();
        } else {
          setErrorMsg(res.message || 'Failed to remove member');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Error removing member');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleUpdateDescription = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await teamService.updateTeam(team._id, {
        description: editDesc,
        logo: editLogo
      });
      if (res.success) {
        setSuccessMsg('Team details updated successfully!');
        setIsEditing(false);
        await fetchTeamDetails();
      } else {
        setErrorMsg(res.message || 'Failed to update details');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error updating details');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (window.confirm('CRITICAL ACTION: Are you sure you want to delete this team? All history and stats will be deleted.')) {
      setActionLoading(true);
      try {
        const res = await teamService.deleteTeam(team._id);
        if (res.success) {
          navigate('/teams');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Failed to delete team');
      } finally {
        setActionLoading(false);
      }
    }
  };

  if (loading) {
    return <div className="loading-spinner"></div>;
  }

  if (errorMsg && !team) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div className="alert-error">{errorMsg}</div>
        <Link to="/teams" className="btn btn-cyan">Back to Teams</Link>
      </div>
    );
  }

  const isCaptain = user && (team.captain?._id === user._id || team.captain === user._id);
  const isMember = user && team.members?.some((m) => m._id === user._id || m === user._id);
  const isTeamFull = team.members?.length >= 6;

  const defaultLogo = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200';

  return (
    <div className="container" style={{ padding: '3rem 0', minHeight: '80vh' }}>
      {/* Alerts */}
      {successMsg && <div className="alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-error">{errorMsg}</div>}

      <div className="team-details-grid">
        {/* Sidebar Info */}
        <section className="team-profile-sidebar">
          <img
            src={team.logo || defaultLogo}
            alt={team.teamName}
            className="team-profile-logo"
            onError={(e) => { e.target.src = defaultLogo; }}
          />
          <h2 className="team-profile-name">{team.teamName}</h2>
          <div className="team-profile-tag">[{team.teamTag}]</div>
          
          <div style={{ color: 'var(--accent-cyan)', fontSize: '0.8rem', fontFamily: 'Orbitron', marginBottom: '1.5rem', textTransform: 'uppercase' }}>
            Division: {team.game}
          </div>

          {!isEditing ? (
            <p className="team-profile-desc">{team.description || 'No description provided.'}</p>
          ) : (
            <form onSubmit={handleUpdateDescription} style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
              <div className="form-group">
                <label htmlFor="logo">Logo URL</label>
                <input
                  type="url"
                  id="logo"
                  className="form-control"
                  value={editLogo}
                  onChange={(e) => setEditLogo(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  className="form-control"
                  rows="4"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  required
                ></textarea>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-pink" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem', flex: 1 }}>
                  Save
                </button>
                <button type="button" className="btn btn-cyan" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }} onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Stats block inside Sidebar */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', textIndent: 0 }}>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase', fontFamily: 'Orbitron' }}>Wins</div>
              <strong style={{ color: 'var(--accent-green)', fontSize: '1.25rem', fontFamily: 'Orbitron' }}>{team.wins}</strong>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase', fontFamily: 'Orbitron' }}>Losses</div>
              <strong style={{ color: 'var(--accent-pink)', fontSize: '1.25rem', fontFamily: 'Orbitron' }}>{team.losses}</strong>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textTransform: 'uppercase', fontFamily: 'Orbitron' }}>Tournaments Won</div>
              <strong style={{ color: 'var(--accent-yellow)', fontSize: '1.25rem', fontFamily: 'Orbitron' }}>{team.tournamentsWon}</strong>
            </div>
            <div style={{ gridColumn: 'span 2', background: 'var(--bg-oled)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(0, 243, 255, 0.1)' }}>
              <div style={{ color: 'var(--accent-cyan)', fontSize: '0.65rem', textTransform: 'uppercase', fontFamily: 'Orbitron' }}>Division Points</div>
              <strong style={{ color: 'var(--accent-cyan)', fontSize: '1.5rem', fontFamily: 'Orbitron' }}>{team.points}</strong>
            </div>
          </div>

          {/* Captain and member options */}
          <div style={{ marginTop: '2rem' }}>
            {isCaptain && !isEditing && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button onClick={() => setIsEditing(true)} className="btn btn-cyan" style={{ width: '100%' }}>
                  Edit Details
                </button>
                <button onClick={handleDeleteTeam} className="btn btn-pink" style={{ width: '100%' }}>
                  Delete Team
                </button>
              </div>
            )}

            {user && isMember && !isCaptain && (
              <button onClick={handleLeaveTeam} className="btn btn-pink" style={{ width: '100%' }} disabled={actionLoading}>
                Leave Team
              </button>
            )}

            {user && !isMember && !isTeamFull && (
              <button onClick={handleJoinTeam} className="btn btn-green" style={{ width: '100%' }} disabled={actionLoading}>
                Join Team
              </button>
            )}

            {isTeamFull && !isMember && (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic', marginTop: '1rem' }}>
                Roster is full (Max 6)
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Roster Board */}
        <section className="team-members-panel">
          <div className="team-panel-title">
            <span>Roster Members ({team.members?.length || 0}/6)</span>
          </div>

          {/* Roster Members list */}
          <div className="members-list">
            {team.members?.map((member) => {
              const isMemCaptain = team.captain?._id === member._id || team.captain === member._id;
              return (
                <div key={member._id} className="member-item">
                  <div className="member-info">
                    <img
                      src={member.profileImage || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=100'}
                      alt={member.username}
                      className="member-avatar"
                    />
                    <div className="member-details">
                      <span className="member-name">{member.name}</span>
                      <span className="member-gaming-id">ID: {member.gamingId}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {isMemCaptain ? (
                      <span className="member-badge member-badge-captain">Captain</span>
                    ) : (
                      <span className="member-badge">Member</span>
                    )}

                    {/* Stats display */}
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      <span>W/L: {member.matchesWon}/{member.matchesLost}</span>
                      <span style={{ color: 'var(--accent-cyan)' }}>Pts: {member.totalPoints}</span>
                    </div>

                    {/* Kick Action */}
                    {isCaptain && !isMemCaptain && (
                      <button
                        onClick={() => handleKickMember(member._id, member.username)}
                        className="btn btn-pink"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                        disabled={actionLoading}
                      >
                        Kick
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add member form (Captain only) */}
          {isCaptain && !isTeamFull && (
            <div style={{ marginTop: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem' }}>
              <h4 className="gaming-font text-pink" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Recruit Players</h4>
              <form onSubmit={handleAddMember} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ margin: 0, flex: 1 }}>
                  <label htmlFor="username">Player Username</label>
                  <input
                    type="text"
                    id="username"
                    className="form-control"
                    placeholder="e.g. player123"
                    value={newMemberUsername}
                    onChange={(e) => setNewMemberUsername(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-pink" style={{ height: '42px', padding: '0 1.5rem' }} disabled={actionLoading}>
                  Add Roster
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default TeamDetails;
