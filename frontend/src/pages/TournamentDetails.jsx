import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import tournamentService from '../services/tournamentService';
import matchService from '../services/matchService';
import teamService from '../services/teamService';
import MatchCard from '../components/MatchCard';
import Leaderboard from '../components/Leaderboard';
import TournamentBracket from '../components/TournamentBracket';
import '../styles/Tournament.css';

export const TournamentDetails = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [tournament, setTournament] = useState(null);
  const [matches, setMatches] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [myTeam, setMyTeam] = useState(null);
  
  const [activeTab, setActiveTab] = useState('info'); // info, teams, matches, standings
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchTournamentData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // 1. Fetch tournament details
      const tRes = await tournamentService.getTournamentById(id);
      if (tRes.success) {
        setTournament(tRes.data);
      } else {
        setErrorMsg(tRes.message || 'Tournament not found');
        setLoading(false);
        return;
      }

      // 2. Fetch matches
      const mRes = await matchService.getMatches({ tournament: id });
      if (mRes.success) {
        setMatches(mRes.data);
      }

      // 3. Fetch leaderboard
      const lRes = await tournamentService.getLeaderboard(id);
      if (lRes.success) {
        setLeaderboard(lRes.data);
      }

      // 4. Fetch current user's team if logged in
      if (user) {
        const teamsRes = await teamService.getTeams();
        if (teamsRes.success) {
          const foundTeam = teamsRes.data.find(
            (t) =>
              (t.captain && (t.captain._id === user._id || t.captain === user._id)) ||
              (t.members && t.members.some((m) => m._id === user._id || m === user._id))
          );
          setMyTeam(foundTeam || null);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error loading tournament details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournamentData();
  }, [id, user]);

  const handleRegisterTeam = async () => {
    if (!myTeam) return;
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await tournamentService.registerTeam(tournament._id, myTeam._id);
      if (res.success) {
        setSuccessMsg('Your team has been registered successfully!');
        await fetchTournamentData();
      } else {
        setErrorMsg(res.message || 'Failed to register team');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error registering team');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!myTeam) return;
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await tournamentService.removeTeam(tournament._id, myTeam._id);
      if (res.success) {
        setSuccessMsg('Registration cancelled successfully');
        await fetchTournamentData();
      } else {
        setErrorMsg(res.message || 'Failed to cancel registration');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error cancelling registration');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartTournament = async () => {
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await tournamentService.startTournament(tournament._id);
      if (res.success) {
        setSuccessMsg('Tournament started successfully! Round 1 matches generated.');
        await fetchTournamentData();
      } else {
        setErrorMsg(res.message || 'Failed to start tournament');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error starting tournament');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteTournament = async () => {
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await tournamentService.completeTournament(tournament._id);
      if (res.success) {
        setSuccessMsg(`Tournament completed successfully! Champion crowned.`);
        await fetchTournamentData();
      } else {
        setErrorMsg(res.message || 'Failed to complete tournament');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error completing tournament');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTournament = async () => {
    if (window.confirm('Are you sure you want to delete this tournament? This will delete all matches as well.')) {
      setActionLoading(true);
      try {
        const res = await tournamentService.deleteTournament(tournament._id);
        if (res.success) {
          navigate('/tournaments');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Failed to delete tournament');
      } finally {
        setActionLoading(false);
      }
    }
  };

  if (loading) {
    return <div className="loading-spinner"></div>;
  }

  if (errorMsg && !tournament) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div className="alert-error">{errorMsg}</div>
        <Link to="/tournaments" className="btn btn-cyan">Back to Tournaments</Link>
      </div>
    );
  }

  const isTeamRegistered = myTeam && tournament?.participatingTeams?.some(
    (team) => team._id === myTeam._id || team === myTeam._id
  );

  const isCaptain = myTeam && (myTeam.captain?._id === user?._id || myTeam.captain === user?._id);

  // Conditions for registration
  const canRegister =
    user &&
    myTeam &&
    isCaptain &&
    !isTeamRegistered &&
    tournament?.status === 'Registration Open' &&
    myTeam.game.toLowerCase() === tournament.game.toLowerCase() &&
    tournament.participatingTeams.length < tournament.maxTeams;

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Registration Open': return 'badge-open';
      case 'Registration Closed': return 'badge-closed';
      case 'Ongoing': return 'badge-ongoing';
      case 'Completed': return 'badge-completed';
      case 'Upcoming':
      default: return 'badge-upcoming';
    }
  };

  return (
    <div style={{ padding: '3rem 0', minHeight: '80vh' }}>
      <div className="container">
        {/* Alerts */}
        {successMsg && <div className="alert-success">{successMsg}</div>}
        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        {/* Hero Title Module */}
        <section className="t-hero">
          <span className="gaming-font text-cyan" style={{ fontSize: '0.85rem' }}>{tournament.game} CHAMPIONSHIP</span>
          <h2 className="t-hero-title">{tournament.title}</h2>
          <span className={`badge ${getStatusBadgeClass(tournament.status)}`}>{tournament.status}</span>
        </section>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '2rem', paddingBottom: '0.5rem' }}>
          <button onClick={() => setActiveTab('info')} className={`btn ${activeTab === 'info' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'info' ? '' : 'none', color: activeTab === 'info' ? '' : 'var(--text-secondary)' }}>Info</button>
          <button onClick={() => setActiveTab('teams')} className={`btn ${activeTab === 'teams' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'teams' ? '' : 'none', color: activeTab === 'teams' ? '' : 'var(--text-secondary)' }}>Teams ({tournament.participatingTeams?.length})</button>
          <button onClick={() => setActiveTab('matches')} className={`btn ${activeTab === 'matches' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'matches' ? '' : 'none', color: activeTab === 'matches' ? '' : 'var(--text-secondary)' }}>Matches ({matches.length})</button>
          <button onClick={() => setActiveTab('standings')} className={`btn ${activeTab === 'standings' ? 'btn-cyan' : ''}`} style={{ padding: '0.5rem 1rem', border: activeTab === 'standings' ? '' : 'none', color: activeTab === 'standings' ? '' : 'var(--text-secondary)' }}>
            {tournament.tournamentType === 'Knockout' ? 'Bracket' : 'Standings'}
          </button>
        </div>

        {/* Content Tabs */}
        {activeTab === 'info' && (
          <div className="t-details-grid">
            {/* Info Summary */}
            <div>
              <h3 className="gaming-font text-pink" style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Description</h3>
              <p className="t-description">{tournament.description}</p>

              {/* Admin Actions Panel */}
              {isAdmin && (
                <div style={{ border: '1px solid var(--border-neon-pink)', padding: '1.5rem', borderRadius: '8px', background: 'rgba(255, 0, 127, 0.02)', marginTop: '2rem' }}>
                  <h4 className="gaming-font text-pink" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Admin Control Center</h4>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {/* Start Tournament */}
                    {(tournament.status === 'Upcoming' || tournament.status === 'Registration Open' || tournament.status === 'Registration Closed') && (
                      <button onClick={handleStartTournament} className="btn btn-green" disabled={actionLoading || tournament.participatingTeams.length < 2}>
                        Start Tournament
                      </button>
                    )}
                    {/* Complete Tournament */}
                    {tournament.status === 'Ongoing' && (
                      <button onClick={handleCompleteTournament} className="btn btn-green" disabled={actionLoading || matches.some(m => m.status !== 'Completed')}>
                        Complete Tournament
                      </button>
                    )}
                    {/* Delete Tournament */}
                    <button onClick={handleDeleteTournament} className="btn btn-pink" disabled={actionLoading}>
                      Delete Tournament
                    </button>
                  </div>
                  {tournament.participatingTeams.length < 2 && (
                    <p style={{ color: 'var(--accent-pink)', fontSize: '0.75rem', marginTop: '0.5rem' }}>* Need at least 2 teams to start the tournament.</p>
                  )}
                  {tournament.status === 'Ongoing' && matches.some(m => m.status !== 'Completed') && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.5rem' }}>* All matches must be Completed to end the tournament.</p>
                  )}
                </div>
              )}
            </div>

            {/* Sidebar Stats */}
            <div>
              <div className="card">
                <h3 className="gaming-font text-cyan" style={{ fontSize: '1rem', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Tournament Specs</h3>
                
                <ul className="t-info-list">
                  <li className="t-info-item">
                    <span>Prize Pool</span>
                    <span style={{ color: 'var(--accent-yellow)' }}>₹{tournament.prize.toLocaleString()}</span>
                  </li>
                  <li className="t-info-item">
                    <span>Format</span>
                    <span>{tournament.tournamentType}</span>
                  </li>
                  <li className="t-info-item">
                    <span>Mode</span>
                    <span>{tournament.mode}</span>
                  </li>
                  <li className="t-info-item">
                    <span>Entry Fee</span>
                    <span>{tournament.entryFee === 0 ? 'Free' : `₹${tournament.entryFee}`}</span>
                  </li>
                  <li className="t-info-item">
                    <span>Capacity</span>
                    <span>{tournament.participatingTeams.length} / {tournament.maxTeams} Teams</span>
                  </li>
                  <li className="t-info-item">
                    <span>Deadline</span>
                    <span>{new Date(tournament.registrationDeadline).toLocaleDateString()}</span>
                  </li>
                  <li className="t-info-item">
                    <span>Starts</span>
                    <span>{new Date(tournament.startDate).toLocaleDateString()}</span>
                  </li>
                  <li className="t-info-item">
                    <span>Ends</span>
                    <span>{new Date(tournament.endDate).toLocaleDateString()}</span>
                  </li>
                </ul>

                {/* Player Registration Section */}
                {user && (
                  <div style={{ marginTop: '1.5rem' }}>
                    {canRegister && (
                      <button onClick={handleRegisterTeam} className="btn btn-pink" style={{ width: '100%' }} disabled={actionLoading}>
                        {actionLoading ? 'Registering...' : `Register ${myTeam.teamName}`}
                      </button>
                    )}

                    {isTeamRegistered && tournament.status === 'Registration Open' && (
                      <button onClick={handleCancelRegistration} className="btn btn-pink" style={{ width: '100%' }} disabled={actionLoading}>
                        Leave Tournament
                      </button>
                    )}

                    {isTeamRegistered && tournament.status !== 'Registration Open' && (
                      <div className="alert-success" style={{ textAlign: 'center', fontSize: '0.8rem', padding: '0.5rem', marginBottom: 0 }}>
                        Your team is registered!
                      </div>
                    )}

                    {myTeam && myTeam.game.toLowerCase() !== tournament.game.toLowerCase() && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                        * Team game ({myTeam.game}) does not match tournament game ({tournament.game}).
                      </p>
                    )}

                    {!myTeam && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                        * You must <Link to="/create-team" className="text-cyan">create a team</Link> to join.
                      </p>
                    )}

                    {myTeam && !isCaptain && !isTeamRegistered && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                        * Only the captain of {myTeam.teamName} can register.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'teams' && (
          <div>
            <h3 className="gaming-font text-pink" style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Participating Teams</h3>
            {tournament.participatingTeams && tournament.participatingTeams.length > 0 ? (
              <div className="registered-teams-list">
                {tournament.participatingTeams.map((team) => (
                  <div key={team._id} className="registered-team-item">
                    <img
                      src={team.logo || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=100'}
                      alt={team.teamName}
                      className="registered-team-logo"
                    />
                    <div>
                      <div className="registered-team-name">{team.teamName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Captain: {team.captain?.username || 'Player'}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 0' }}>No teams registered for this tournament yet.</p>
            )}
          </div>
        )}

        {activeTab === 'matches' && (
          <div>
            <h3 className="gaming-font text-pink" style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Schedule & Match Results</h3>
            {matches.length > 0 ? (
              <div className="matches-grid">
                {matches.map((match) => (
                  <MatchCard key={match._id} match={match} onRefresh={fetchTournamentData} />
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 0' }}>No matches generated yet. Waiting for tournament start.</p>
            )}
          </div>
        )}

        {activeTab === 'standings' && (
          <div>
            <h3 className="gaming-font text-pink" style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Standings Board</h3>
            {tournament.tournamentType === 'Knockout' ? (
              <TournamentBracket matches={matches} />
            ) : (
              <Leaderboard leaderboardData={leaderboard} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentDetails;
