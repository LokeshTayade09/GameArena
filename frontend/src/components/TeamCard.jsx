import React from 'react';
import { Link } from 'react-router-dom';

export const TeamCard = ({ team }) => {
  const {
    _id,
    teamName,
    teamTag,
    game,
    logo,
    description,
    wins = 0,
    losses = 0,
    points = 0,
    members = [],
  } = team;

  const defaultLogo = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200';

  return (
    <div className="card team-card">
      <div>
        <div className="team-card-header">
          <img
            src={logo || defaultLogo}
            alt={teamName}
            className="team-card-logo"
            onError={(e) => { e.target.src = defaultLogo; }}
          />
          <div className="team-card-info">
            <h3>{teamName}</h3>
            <span className="team-card-tag">[{teamTag}]</span>
          </div>
        </div>

        <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontFamily: 'Orbitron', marginBottom: '0.5rem' }}>
          GAME: {game}
        </div>

        <p className="team-card-desc">{description || 'No description provided.'}</p>

        <div className="team-card-stats">
          <span>Members: <strong>{members.length}</strong></span>
          <span>Wins: <strong>{wins}</strong></span>
          <span>Losses: <strong>{losses}</strong></span>
          <span>Points: <strong style={{ color: 'var(--accent-cyan)' }}>{points}</strong></span>
        </div>
      </div>

      <Link to={`/teams/${_id}`} className="btn btn-cyan" style={{ marginTop: '1.25rem', width: '100%' }}>
        View Team
      </Link>
    </div>
  );
};

export default TeamCard;
