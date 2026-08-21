import React from 'react';
import '../styles/Leaderboard.css';

export const Leaderboard = ({ leaderboardData = [] }) => {
  if (!leaderboardData || leaderboardData.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        No matches have been played or verified yet. Leaderboard is empty.
      </div>
    );
  }

  // Get top 3 for podium
  const firstPlace = leaderboardData[0];
  const secondPlace = leaderboardData[1];
  const thirdPlace = leaderboardData[2];

  const defaultLogo = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=100';

  return (
    <div>
      {/* Visual Podium for top 3 teams */}
      {leaderboardData.length >= 2 && (
        <div className="podium-container">
          {/* Second Place */}
          {secondPlace && (
            <div className="podium-spot second">
              <img
                src={secondPlace.logo || defaultLogo}
                alt={secondPlace.teamName}
                className="podium-logo"
                onError={(e) => { e.target.src = defaultLogo; }}
              />
              <div className="podium-name">{secondPlace.teamName}</div>
              <div className="podium-points">{secondPlace.points} PTS</div>
              <div className="podium-pedestal">2</div>
            </div>
          )}

          {/* First Place */}
          {firstPlace && (
            <div className="podium-spot first">
              <img
                src={firstPlace.logo || defaultLogo}
                alt={firstPlace.teamName}
                className="podium-logo"
                onError={(e) => { e.target.src = defaultLogo; }}
              />
              <div className="podium-name">{firstPlace.teamName}</div>
              <div className="podium-points">{firstPlace.points} PTS</div>
              <div className="podium-pedestal">1</div>
            </div>
          )}

          {/* Third Place */}
          {thirdPlace && (
            <div className="podium-spot third">
              <img
                src={thirdPlace.logo || defaultLogo}
                alt={thirdPlace.teamName}
                className="podium-logo"
                onError={(e) => { e.target.src = defaultLogo; }}
              />
              <div className="podium-name">{thirdPlace.teamName}</div>
              <div className="podium-points">{thirdPlace.points} PTS</div>
              <div className="podium-pedestal">3</div>
            </div>
          )}
        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="leaderboard-table-card">
        <div className="leaderboard-table-wrapper">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'center' }}>Rank</th>
                <th>Team</th>
                <th style={{ textAlign: 'center' }}>Played</th>
                <th style={{ textAlign: 'center' }}>Wins</th>
                <th style={{ textAlign: 'center' }}>Losses</th>
                <th style={{ textAlign: 'center' }}>Draws</th>
                <th style={{ textAlign: 'center' }}>GD (Score Diff)</th>
                <th style={{ textAlign: 'center' }}>Points</th>
              </tr>
            </thead>
            <tbody>
              {leaderboardData.map((row) => (
                <tr key={row.teamId} className="leaderboard-row">
                  <td className="leaderboard-rank">{row.rank}</td>
                  <td>
                    <div className="leaderboard-team-cell">
                      <img
                        src={row.logo || defaultLogo}
                        alt={row.teamName}
                        className="leaderboard-team-logo"
                        onError={(e) => { e.target.src = defaultLogo; }}
                      />
                      <div>
                        <span className="leaderboard-team-name">{row.teamName}</span>
                        {row.teamTag && <span className="leaderboard-team-tag"> [{row.teamTag}]</span>}
                      </div>
                    </div>
                  </td>
                  <td className="leaderboard-stat" style={{ textAlign: 'center' }}>{row.played}</td>
                  <td className="leaderboard-stat" style={{ textAlign: 'center', color: 'var(--accent-green)' }}>{row.wins}</td>
                  <td className="leaderboard-stat" style={{ textAlign: 'center', color: 'var(--accent-pink)' }}>{row.losses}</td>
                  <td className="leaderboard-stat" style={{ textAlign: 'center' }}>{row.draws}</td>
                  <td className="leaderboard-stat" style={{ textAlign: 'center', color: row.scoreDifference >= 0 ? 'var(--accent-green)' : 'var(--accent-pink)' }}>
                    {row.scoreDifference > 0 ? `+${row.scoreDifference}` : row.scoreDifference}
                  </td>
                  <td className="leaderboard-points" style={{ textAlign: 'center' }}>{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
