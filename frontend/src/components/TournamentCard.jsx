import React from 'react';
import { Link } from 'react-router-dom';

export const TournamentCard = ({ tournament }) => {
  const {
    _id,
    title,
    game,
    prize,
    startDate,
    participatingTeams = [],
    maxTeams,
    status,
  } = tournament;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Assign class based on status
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Registration Open':
        return 'badge-open';
      case 'Registration Closed':
        return 'badge-closed';
      case 'Ongoing':
        return 'badge-ongoing';
      case 'Completed':
        return 'badge-completed';
      case 'Upcoming':
      default:
        return 'badge-upcoming';
    }
  };

  return (
    <div className="card tournament-card">
      <div>
        <div className="t-card-header">
          <span className="t-card-game">{game}</span>
          <span className={`badge ${getStatusBadgeClass(status)}`}>{status}</span>
        </div>

        <h3 className="t-card-title">{title}</h3>

        <div className="t-card-details">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Prize Pool</div>
            <strong style={{ color: 'var(--accent-yellow)' }}>₹{prize.toLocaleString()}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Date</div>
            <strong>{formatDate(startDate)}</strong>
          </div>
          <div style={{ gridColumn: 'span 2', marginTop: '0.5rem' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Teams Registered</div>
            <strong>{participatingTeams.length} / {maxTeams}</strong>
            <div style={{
              width: '100%',
              background: 'rgba(255,255,255,0.05)',
              height: '4px',
              borderRadius: '2px',
              marginTop: '0.25rem',
              overflow: 'hidden'
            }}>
              <div style={{
                background: 'var(--accent-cyan)',
                height: '100%',
                width: `${Math.min((participatingTeams.length / maxTeams) * 100, 100)}%`
              }}></div>
            </div>
          </div>
        </div>
      </div>

      <Link to={`/tournaments/${_id}`} className="btn btn-cyan t-card-action">
        View Details
      </Link>
    </div>
  );
};

export default TournamentCard;
