import React, { useState } from 'react';
import matchService from '../services/matchService';
import { useAuth } from '../context/AuthContext';
import '../styles/Match.css';

export const MatchCard = ({ match, onRefresh }) => {
  const { user, isAdmin } = useAuth();
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [scoreA, setScoreA] = useState(match.scoreA || 0);
  const [scoreB, setScoreB] = useState(match.scoreB || 0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    _id,
    tournament,
    round,
    matchNumber,
    teamA,
    teamB,
    scheduledDate,
    scheduledTime,
    status,
    resultVerified,
    winner,
  } = match;

  const defaultLogo = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=100';

  // Format date
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Check if logged-in user is captain of Team A or Team B
  const isCaptain = () => {
    if (!user) return false;
    const isCapA = teamA && teamA.captain === user._id;
    const isCapB = teamB && teamB.captain === user._id;
    // Fallback if captain is populated object or string ID
    const isCapAObj = teamA?.captain?._id === user._id || teamA?.captain === user._id;
    const isCapBObj = teamB?.captain?._id === user._id || teamB?.captain === user._id;
    return isCapAObj || isCapBObj;
  };

  const handleVerify = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await matchService.verifyResult(_id);
      if (res.success) {
        if (onRefresh) onRefresh();
      } else {
        setErrorMsg(res.message || 'Verification failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error verifying result');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitResult = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await matchService.submitResult(_id, scoreA, scoreB);
      if (res.success) {
        setShowSubmitForm(false);
        if (onRefresh) onRefresh();
      } else {
        setErrorMsg(res.message || 'Submission failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Server error submitting result');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Live':
        return 'badge-ongoing';
      case 'Completed':
        return 'badge-completed';
      case 'Cancelled':
        return 'badge-closed';
      case 'Scheduled':
      default:
        return 'badge-upcoming';
    }
  };

  const isWinner = (teamId) => {
    if (status !== 'Completed' || !winner) return false;
    // Check either populated object or string ID
    const winnerId = winner._id ? winner._id.toString() : winner.toString();
    const targetId = teamId._id ? teamId._id.toString() : teamId.toString();
    return winnerId === targetId;
  };

  return (
    <div className="card match-card">
      <div className="match-card-meta">
        <span className="match-card-tournament">{tournament?.title || 'GameArena Tournament'}</span>
        <span className="match-card-round">Round {round} - Match #{matchNumber}</span>
      </div>

      <div className="matchup-container">
        {/* Team A */}
        <div className="matchup-team team-a">
          <div className="matchup-name-tag">
            <span className="matchup-name">{teamA?.teamName || 'TBD'}</span>
            <span className="matchup-tag">{teamA?.teamTag ? `[${teamA.teamTag}]` : ''}</span>
          </div>
          <img
            src={teamA?.logo || defaultLogo}
            alt={teamA?.teamName || 'TBD'}
            className="matchup-logo"
            onError={(e) => { e.target.src = defaultLogo; }}
          />
        </div>

        {/* VS Node */}
        <div className="matchup-vs-container">
          {status === 'Live' && (
            <div className="live-indicator">
              <span className="live-dot"></span>
              Live
            </div>
          )}
          {status === 'Scheduled' && <div className="matchup-vs">VS</div>}
          
          {(status === 'Completed' || status === 'Live') && (
            <div className="matchup-scores">
              <span className={isWinner(teamA?._id) ? 'winner' : ''}>{match.scoreA}</span>
              <span>-</span>
              <span className={teamB ? (isWinner(teamB?._id) ? 'winner' : '') : ''}>
                {teamB ? match.scoreB : '0'}
              </span>
            </div>
          )}

          {status === 'Scheduled' && (
            <div className="matchup-schedule">
              {formatDate(scheduledDate)} @ {scheduledTime}
            </div>
          )}
        </div>

        {/* Team B */}
        <div className="matchup-team team-b">
          {teamB ? (
            <>
              <img
                src={teamB?.logo || defaultLogo}
                alt={teamB?.teamName || 'TBD'}
                className="matchup-logo"
                onError={(e) => { e.target.src = defaultLogo; }}
              />
              <div className="matchup-name-tag">
                <span className="matchup-name">{teamB?.teamName}</span>
                <span className="matchup-tag">[{teamB?.teamTag}]</span>
              </div>
            </>
          ) : (
            <>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '6px',
                border: '1px dashed var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                color: 'var(--text-muted)'
              }}>BYE</div>
              <div className="matchup-name-tag">
                <span className="matchup-name" style={{ color: 'var(--text-muted)' }}>BYE</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Match Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.03)', paddingTop: '1rem' }}>
        <div>
          <span className={`badge ${getStatusClass(status)}`}>{status}</span>
          {status === 'Completed' && !resultVerified && (
            <span className="text-pink" style={{ fontSize: '0.75rem', marginLeft: '1rem', fontWeight: 600 }}>
              (Pending Admin Verification)
            </span>
          )}
          {status === 'Completed' && resultVerified && (
            <span className="text-green" style={{ fontSize: '0.75rem', marginLeft: '1rem', fontWeight: 600 }}>
              (Verified)
            </span>
          )}
        </div>

        <div className="match-card-actions" style={{ border: 'none', padding: '0', marginTop: '0' }}>
          {/* Submit Result Button */}
          {teamB && (status === 'Scheduled' || status === 'Live' || (status === 'Completed' && !resultVerified)) && (isCaptain() || isAdmin) && !showSubmitForm && (
            <button className="btn btn-cyan" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }} onClick={() => setShowSubmitForm(true)}>
              Submit Result
            </button>
          )}

          {/* Admin Verify Button */}
          {status === 'Completed' && !resultVerified && isAdmin && (
            <button className="btn btn-green" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }} onClick={handleVerify} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify Result'}
            </button>
          )}
        </div>
      </div>

      {errorMsg && <div className="alert-error" style={{ marginTop: '1rem', padding: '0.5rem', fontSize: '0.8rem' }}>{errorMsg}</div>}

      {/* Inline Submit Result Form */}
      {showSubmitForm && (
        <form onSubmit={handleSubmitResult} style={{ marginTop: '1.5rem', background: 'var(--bg-oled)', padding: '1.5rem', borderRadius: '6px', border: '1px solid var(--border-neon-pink)' }}>
          <h4 className="gaming-font text-pink" style={{ fontSize: '0.9rem', marginBottom: '1rem', textAlign: 'center' }}>Submit Scores</h4>
          
          <div className="score-submit-grid">
            <div className="team-score-input">
              <label>{teamA?.teamName}</label>
              <input
                type="number"
                min="0"
                value={scoreA}
                onChange={(e) => setScoreA(Math.max(0, parseInt(e.target.value) || 0))}
                required
              />
            </div>
            <div className="team-score-input">
              <label>{teamB?.teamName}</label>
              <input
                type="number"
                min="0"
                value={scoreB}
                onChange={(e) => setScoreB(Math.max(0, parseInt(e.target.value) || 0))}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button type="submit" className="btn btn-pink" style={{ padding: '0.5rem 1.5rem', fontSize: '0.8rem' }} disabled={loading}>
              {loading ? 'Submitting...' : isAdmin ? 'Submit & Verify' : 'Submit for Verification'}
            </button>
            <button type="button" className="btn btn-cyan" style={{ padding: '0.5rem 1.5rem', fontSize: '0.8rem' }} onClick={() => setShowSubmitForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default MatchCard;
