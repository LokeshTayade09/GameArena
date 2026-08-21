/**
 * Helper transformations to map Supabase PostgreSQL snake_case columns
 * to the camelCase properties and _id references expected by the frontend.
 */

const formatUser = (user) => {
  if (!user) return null;
  return {
    _id: user.id,
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    gamingId: user.gaming_id,
    game: user.game,
    profileImage: user.profile_image || '',
    role: user.role || 'player',
    matchesPlayed: user.matches_played || 0,
    matchesWon: user.matches_won || 0,
    matchesLost: user.matches_lost || 0,
    tournamentWins: user.tournament_wins || 0,
    totalPoints: user.total_points || 0,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
};

const formatTeam = (team, members = [], captain = null) => {
  if (!team) return null;
  return {
    _id: team.id,
    id: team.id,
    teamName: team.team_name,
    teamTag: team.team_tag,
    game: team.game,
    captain: captain ? formatUser(captain) : team.captain_id,
    captain_id: team.captain_id,
    members: members.map((m) => (typeof m === 'object' && m.id ? formatUser(m) : m)),
    logo: team.logo || '',
    description: team.description || '',
    wins: team.wins || 0,
    losses: team.losses || 0,
    points: team.points || 0,
    tournamentsPlayed: team.tournaments_played || 0,
    tournamentsWon: team.tournaments_won || 0,
    createdAt: team.created_at,
    updatedAt: team.updated_at,
  };
};

const formatTournament = (tournament, participatingTeams = [], organizer = null) => {
  if (!tournament) return null;
  return {
    _id: tournament.id,
    id: tournament.id,
    title: tournament.title,
    description: tournament.description,
    game: tournament.game,
    tournamentType: tournament.tournament_type,
    mode: tournament.mode || 'Squad',
    maxTeams: Number(tournament.max_teams),
    entryFee: Number(tournament.entry_fee || 0),
    prize: Number(tournament.prize),
    startDate: tournament.start_date,
    endDate: tournament.end_date,
    registrationDeadline: tournament.registration_deadline,
    status: tournament.status,
    organizer: organizer ? formatUser(organizer) : tournament.organizer_id,
    organizer_id: tournament.organizer_id,
    participatingTeams: participatingTeams.map((t) =>
      typeof t === 'object' && t.id ? formatTeam(t) : t
    ),
    createdAt: tournament.created_at,
    updatedAt: tournament.updated_at,
  };
};

const formatMatch = (match, tournament = null, teamA = null, teamB = null, winner = null, submitter = null) => {
  if (!match) return null;
  return {
    _id: match.id,
    id: match.id,
    tournament: tournament ? formatTournament(tournament) : match.tournament_id,
    tournament_id: match.tournament_id,
    round: match.round,
    matchNumber: match.match_number,
    teamA: teamA ? formatTeam(teamA) : match.team_a_id,
    team_a_id: match.team_a_id,
    teamB: teamB ? formatTeam(teamB) : match.team_b_id,
    team_b_id: match.team_b_id,
    scheduledDate: match.scheduled_date,
    scheduledTime: match.scheduled_time,
    scoreA: match.score_a !== undefined && match.score_a !== null ? match.score_a : 0,
    scoreB: match.score_b !== undefined && match.score_b !== null ? match.score_b : 0,
    winner: winner ? formatTeam(winner) : match.winner_id,
    winner_id: match.winner_id,
    status: match.status,
    resultSubmittedBy: submitter ? formatUser(submitter) : match.result_submitted_by,
    result_submitted_by: match.result_submitted_by,
    resultVerified: Boolean(match.result_verified),
    createdAt: match.created_at,
    updatedAt: match.updated_at,
  };
};

module.exports = {
  formatUser,
  formatTeam,
  formatTournament,
  formatMatch,
};
