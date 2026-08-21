const { supabase, isSupabaseConfigured } = require('../config/supabase');
const Match = require('../models/Match');
const Team = require('../models/Team');

/**
 * Calculates the leaderboard for a specific tournament.
 * @param {string} tournamentId - The ID of the tournament.
 * @param {Array} participatingTeams - List of team objects or IDs.
 * @returns {Promise<Array>} - Ranked list of team statistics.
 */
const calculateLeaderboard = async (tournamentId, participatingTeams = []) => {
  if (isSupabaseConfigured()) {
    // 1. Fetch participating teams for this tournament
    const { data: regRows } = await supabase
      .from('tournament_teams')
      .select('team_id, teams (*)')
      .eq('tournament_id', tournamentId);

    const statsMap = {};

    (regRows || []).forEach((row) => {
      const team = row.teams;
      if (team) {
        statsMap[team.id] = {
          teamId: team.id,
          _id: team.id,
          teamName: team.team_name,
          teamTag: team.team_tag,
          logo: team.logo || '',
          played: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          points: 0,
          scoreDifference: 0,
        };
      }
    });

    // 2. Fetch completed verified matches
    const { data: matches } = await supabase
      .from('matches')
      .select('*')
      .eq('tournament_id', tournamentId)
      .eq('status', 'Completed')
      .eq('result_verified', true);

    (matches || []).forEach((match) => {
      const idA = match.team_a_id;
      const idB = match.team_b_id;

      const scoreA = match.score_a || 0;
      const scoreB = match.score_b || 0;

      if (statsMap[idA]) {
        statsMap[idA].played += 1;
        statsMap[idA].scoreDifference += (scoreA - scoreB);
      }

      if (idB && statsMap[idB]) {
        statsMap[idB].played += 1;
        statsMap[idB].scoreDifference += (scoreB - scoreA);
      }

      if (!idB) {
        if (statsMap[idA]) {
          statsMap[idA].wins += 1;
          statsMap[idA].points += 3;
          statsMap[idA].scoreDifference += 1;
        }
        return;
      }

      if (scoreA > scoreB) {
        if (statsMap[idA]) {
          statsMap[idA].wins += 1;
          statsMap[idA].points += 3;
        }
        if (statsMap[idB]) {
          statsMap[idB].losses += 1;
        }
      } else if (scoreB > scoreA) {
        if (statsMap[idB]) {
          statsMap[idB].wins += 1;
          statsMap[idB].points += 3;
        }
        if (statsMap[idA]) {
          statsMap[idA].losses += 1;
        }
      } else {
        if (statsMap[idA]) {
          statsMap[idA].draws += 1;
          statsMap[idA].points += 1;
        }
        if (statsMap[idB]) {
          statsMap[idB].draws += 1;
          statsMap[idB].points += 1;
        }
      }
    });

    const sortedLeaderboard = Object.values(statsMap).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.scoreDifference - a.scoreDifference;
    });

    return sortedLeaderboard.map((item, index) => ({
      rank: index + 1,
      ...item,
    }));
  }

  // Fallback MongoDB Flow
  const matches = await Match.find({
    tournament: tournamentId,
    status: 'Completed',
    resultVerified: true,
  });

  const statsMap = {};

  participatingTeams.forEach((team) => {
    const teamId = team._id ? team._id.toString() : team.toString();
    const teamObj = team.teamName ? team : null;

    statsMap[teamId] = {
      teamId,
      _id: teamId,
      teamName: teamObj ? teamObj.teamName : '',
      teamTag: teamObj ? teamObj.teamTag : '',
      logo: teamObj ? teamObj.logo : '',
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      scoreDifference: 0,
    };
  });

  const teamIds = Object.keys(statsMap);
  const populatedTeams = await Team.find({ _id: { $in: teamIds } });
  populatedTeams.forEach((team) => {
    const teamId = team._id.toString();
    if (statsMap[teamId]) {
      statsMap[teamId].teamName = team.teamName;
      statsMap[teamId].teamTag = team.teamTag;
      statsMap[teamId].logo = team.logo;
    }
  });

  matches.forEach((match) => {
    const idA = match.teamA.toString();
    const idB = match.teamB ? match.teamB.toString() : null;

    const scoreA = match.scoreA || 0;
    const scoreB = match.scoreB || 0;

    if (statsMap[idA]) {
      statsMap[idA].played += 1;
      statsMap[idA].scoreDifference += (scoreA - scoreB);
    }

    if (idB && statsMap[idB]) {
      statsMap[idB].played += 1;
      statsMap[idB].scoreDifference += (scoreB - scoreA);
    }

    if (!idB) {
      if (statsMap[idA]) {
        statsMap[idA].wins += 1;
        statsMap[idA].points += 3;
        statsMap[idA].scoreDifference += 1;
      }
      return;
    }

    if (scoreA > scoreB) {
      if (statsMap[idA]) {
        statsMap[idA].wins += 1;
        statsMap[idA].points += 3;
      }
      if (statsMap[idB]) {
        statsMap[idB].losses += 1;
      }
    } else if (scoreB > scoreA) {
      if (statsMap[idB]) {
        statsMap[idB].wins += 1;
        statsMap[idB].points += 3;
      }
      if (statsMap[idA]) {
        statsMap[idA].losses += 1;
      }
    } else {
      if (statsMap[idA]) {
        statsMap[idA].draws += 1;
        statsMap[idA].points += 1;
      }
      if (statsMap[idB]) {
        statsMap[idB].draws += 1;
        statsMap[idB].points += 1;
      }
    }
  });

  const sortedLeaderboard = Object.values(statsMap).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.scoreDifference - a.scoreDifference;
  });

  return sortedLeaderboard.map((item, index) => ({
    rank: index + 1,
    ...item,
  }));
};

module.exports = { calculateLeaderboard };
