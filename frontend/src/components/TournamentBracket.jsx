import React from 'react';
import '../styles/Tournament.css';

export const TournamentBracket = ({ matches = [] }) => {
  if (!matches || matches.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        No bracket matches generated yet. Start the tournament to generate brackets.
      </div>
    );
  }

  // Group matches by round
  const roundsMap = {};
  matches.forEach((match) => {
    const r = match.round || 1;
    if (!roundsMap[r]) {
      roundsMap[r] = [];
    }
    roundsMap[r].push(match);
  });

  // Sort rounds chronologically
  const roundNumbers = Object.keys(roundsMap).map(Number).sort((a, b) => a - b);
  const totalRounds = roundNumbers.length;

  const getRoundName = (roundNum, maxRound) => {
    const diff = maxRound - roundNum;
    if (diff === 0) return 'Final';
    if (diff === 1) return 'Semi Finals';
    if (diff === 2) return 'Quarter Finals';
    return `Round ${roundNum}`;
  };

  const isWinner = (match, teamId) => {
    if (match.status !== 'Completed' || !match.winner) return false;
    const winnerId = match.winner._id ? match.winner._id.toString() : match.winner.toString();
    const targetId = teamId._id ? teamId._id.toString() : teamId.toString();
    return winnerId === targetId;
  };

  return (
    <div className="bracket-wrapper">
      <div className="bracket-container">
        {roundNumbers.map((roundNum) => {
          const roundMatches = roundsMap[roundNum].sort((a, b) => a.matchNumber - b.matchNumber);
          return (
            <div key={roundNum} className="bracket-round">
              <h3 className="bracket-round-title">
                {getRoundName(roundNum, totalRounds)}
              </h3>
              {roundMatches.map((match) => (
                <div key={match._id} className="bracket-match">
                  {/* Team A */}
                  <div className={`bracket-team ${match.teamA && isWinner(match, match.teamA) ? 'winner' : ''}`}>
                    <span className="bracket-team-name">
                      {match.teamA?.teamName || 'TBD'}
                    </span>
                    {match.teamA && (
                      <span className="bracket-score">
                        {match.status === 'Completed' || match.status === 'Live' ? match.scoreA : '-'}
                      </span>
                    )}
                  </div>

                  {/* Team B */}
                  {match.teamB ? (
                    <div className={`bracket-team ${isWinner(match, match.teamB) ? 'winner' : ''}`}>
                      <span className="bracket-team-name">
                        {match.teamB?.teamName}
                      </span>
                      <span className="bracket-score">
                        {match.status === 'Completed' || match.status === 'Live' ? match.scoreB : '-'}
                      </span>
                    </div>
                  ) : (
                    <div className="bracket-team" style={{ color: 'var(--text-muted)' }}>
                      <span className="bracket-team-name">BYE</span>
                      <span className="bracket-score">-</span>
                    </div>
                  )}

                  <div className="bracket-match-meta">
                    Match #{match.matchNumber} {match.status === 'Live' ? '• LIVE' : ''}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TournamentBracket;
