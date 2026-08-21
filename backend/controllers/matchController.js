const { supabase, isSupabaseConfigured } = require('../config/supabase');
const Match = require('../models/Match');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const User = require('../models/User');
const { formatMatch, formatTeam, formatTournament, formatUser } = require('../utils/supabaseHelper');

// Helper to populate a match from Supabase
const populateSupabaseMatch = async (match, deep = false) => {
  if (!match) return null;

  // 1. Tournament
  const { data: tourney } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', match.tournament_id)
    .maybeSingle();

  // 2. Team A
  const { data: teamA } = await supabase
    .from('teams')
    .select('*')
    .eq('id', match.team_a_id)
    .maybeSingle();

  // 3. Team B
  let teamB = null;
  if (match.team_b_id) {
    const { data: tb } = await supabase
      .from('teams')
      .select('*')
      .eq('id', match.team_b_id)
      .maybeSingle();
    teamB = tb;
  }

  // 4. Winner
  let winner = null;
  if (match.winner_id) {
    const { data: w } = await supabase
      .from('teams')
      .select('*')
      .eq('id', match.winner_id)
      .maybeSingle();
    winner = w;
  }

  // 5. Result submitter
  let submitter = null;
  if (match.result_submitted_by) {
    const { data: sub } = await supabase
      .from('users')
      .select('*')
      .eq('id', match.result_submitted_by)
      .maybeSingle();
    submitter = sub;
  }

  return formatMatch(match, tourney, teamA, teamB, winner, submitter);
};

// Supabase Helper to update player and team statistics
const updateSupabaseStatsForMatch = async (match) => {
  const scoreA = match.score_a || 0;
  const scoreB = match.score_b || 0;

  const { data: teamA } = await supabase.from('teams').select('*').eq('id', match.team_a_id).single();
  let teamB = null;
  if (match.team_b_id) {
    const { data: tb } = await supabase.from('teams').select('*').eq('id', match.team_b_id).single();
    teamB = tb;
  }

  let winnerId = null;

  if (scoreA > scoreB) {
    winnerId = match.team_a_id;
    // Team A wins
    if (teamA) {
      await supabase
        .from('teams')
        .update({
          wins: (teamA.wins || 0) + 1,
          points: (teamA.points || 0) + 3,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamA.id);

      const { data: membersA } = await supabase
        .from('team_members')
        .select('user_id, users (*)')
        .eq('team_id', teamA.id);

      for (const m of membersA || []) {
        const u = m.users;
        if (u) {
          await supabase
            .from('users')
            .update({
              matches_played: (u.matches_played || 0) + 1,
              matches_won: (u.matches_won || 0) + 1,
              total_points: (u.total_points || 0) + 3,
              updated_at: new Date().toISOString(),
            })
            .eq('id', u.id);
        }
      }
    }

    if (teamB) {
      await supabase
        .from('teams')
        .update({
          losses: (teamB.losses || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamB.id);

      const { data: membersB } = await supabase
        .from('team_members')
        .select('user_id, users (*)')
        .eq('team_id', teamB.id);

      for (const m of membersB || []) {
        const u = m.users;
        if (u) {
          await supabase
            .from('users')
            .update({
              matches_played: (u.matches_played || 0) + 1,
              matches_lost: (u.matches_lost || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq('id', u.id);
        }
      }
    }
  } else if (scoreB > scoreA) {
    winnerId = match.team_b_id;
    if (teamB) {
      await supabase
        .from('teams')
        .update({
          wins: (teamB.wins || 0) + 1,
          points: (teamB.points || 0) + 3,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamB.id);

      const { data: membersB } = await supabase
        .from('team_members')
        .select('user_id, users (*)')
        .eq('team_id', teamB.id);

      for (const m of membersB || []) {
        const u = m.users;
        if (u) {
          await supabase
            .from('users')
            .update({
              matches_played: (u.matches_played || 0) + 1,
              matches_won: (u.matches_won || 0) + 1,
              total_points: (u.total_points || 0) + 3,
              updated_at: new Date().toISOString(),
            })
            .eq('id', u.id);
        }
      }
    }

    if (teamA) {
      await supabase
        .from('teams')
        .update({
          losses: (teamA.losses || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamA.id);

      const { data: membersA } = await supabase
        .from('team_members')
        .select('user_id, users (*)')
        .eq('team_id', teamA.id);

      for (const m of membersA || []) {
        const u = m.users;
        if (u) {
          await supabase
            .from('users')
            .update({
              matches_played: (u.matches_played || 0) + 1,
              matches_lost: (u.matches_lost || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq('id', u.id);
        }
      }
    }
  } else {
    // Draw
    winnerId = null;
    if (teamA) {
      await supabase
        .from('teams')
        .update({
          points: (teamA.points || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamA.id);

      const { data: membersA } = await supabase
        .from('team_members')
        .select('user_id, users (*)')
        .eq('team_id', teamA.id);

      for (const m of membersA || []) {
        const u = m.users;
        if (u) {
          await supabase
            .from('users')
            .update({
              matches_played: (u.matches_played || 0) + 1,
              total_points: (u.total_points || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq('id', u.id);
        }
      }
    }

    if (teamB) {
      await supabase
        .from('teams')
        .update({
          points: (teamB.points || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamB.id);

      const { data: membersB } = await supabase
        .from('team_members')
        .select('user_id, users (*)')
        .eq('team_id', teamB.id);

      for (const m of membersB || []) {
        const u = m.users;
        if (u) {
          await supabase
            .from('users')
            .update({
              matches_played: (u.matches_played || 0) + 1,
              total_points: (u.total_points || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq('id', u.id);
        }
      }
    }
  }

  await supabase
    .from('matches')
    .update({ winner_id: winnerId, updated_at: new Date().toISOString() })
    .eq('id', match.id);
};

// Supabase Helper for bracket progression
const checkAndAdvanceSupabaseKnockout = async (tournamentId, round) => {
  const { data: tournament } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', tournamentId)
    .maybeSingle();

  if (!tournament || tournament.tournament_type !== 'Knockout') return;

  const { data: roundMatches } = await supabase
    .from('matches')
    .select('*')
    .eq('tournament_id', tournamentId)
    .eq('round', round);

  if (!roundMatches || roundMatches.length === 0) return;

  const allVerified = roundMatches.every((m) => m.status === 'Completed' && m.result_verified);
  if (!allVerified) return;

  // Final match
  if (roundMatches.length === 1) {
    const finalMatch = roundMatches[0];
    if (finalMatch.winner_id) {
      await supabase
        .from('tournaments')
        .update({ status: 'Completed', updated_at: new Date().toISOString() })
        .eq('id', tournamentId);

      const { data: winningTeam } = await supabase
        .from('teams')
        .select('*')
        .eq('id', finalMatch.winner_id)
        .single();

      if (winningTeam) {
        await supabase
          .from('teams')
          .update({
            tournaments_won: (winningTeam.tournaments_won || 0) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', winningTeam.id);

        const { data: members } = await supabase
          .from('team_members')
          .select('user_id, users (*)')
          .eq('team_id', winningTeam.id);

        for (const m of members || []) {
          const u = m.users;
          if (u) {
            await supabase
              .from('users')
              .update({
                tournament_wins: (u.tournament_wins || 0) + 1,
                updated_at: new Date().toISOString(),
              })
              .eq('id', u.id);
          }
        }
      }
    }
    return;
  }

  // Next round matches
  const nextRound = round + 1;
  const roundMatchesSorted = [...roundMatches].sort((a, b) => a.match_number - b.match_number);
  const winners = roundMatchesSorted.map((m) => m.winner_id).filter(Boolean);

  const nextMatches = [];
  let matchNum = 1;
  const baseDate = new Date(roundMatchesSorted[0].scheduled_date || tournament.start_date);
  const nextScheduledDate = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000).toISOString();

  for (let i = 0; i < winners.length; i += 2) {
    if (i + 1 < winners.length) {
      nextMatches.push({
        tournament_id: tournamentId,
        round: nextRound,
        match_number: matchNum++,
        team_a_id: winners[i],
        team_b_id: winners[i + 1],
        scheduled_date: nextScheduledDate,
        scheduled_time: '18:00',
        status: 'Scheduled',
      });
    } else {
      nextMatches.push({
        tournament_id: tournamentId,
        round: nextRound,
        match_number: matchNum++,
        team_a_id: winners[i],
        team_b_id: null,
        scheduled_date: nextScheduledDate,
        scheduled_time: '18:00',
        status: 'Completed',
        score_a: 1,
        score_b: 0,
        winner_id: winners[i],
        result_verified: true,
      });
    }
  }

  if (nextMatches.length > 0) {
    await supabase.from('matches').insert(nextMatches);
  }
};

// Fallback MongoDB helpers
const updateStatsForMatch = async (match) => {
  const teamA = await Team.findById(match.teamA);
  const teamB = match.teamB ? await Team.findById(match.teamB) : null;

  const scoreA = match.scoreA || 0;
  const scoreB = match.scoreB || 0;

  if (scoreA > scoreB) {
    match.winner = match.teamA;
    if (teamA) {
      teamA.wins += 1;
      teamA.points += 3;
      await teamA.save();
      await User.updateMany(
        { _id: { $in: teamA.members } },
        { $inc: { matchesPlayed: 1, matchesWon: 1, totalPoints: 3 } }
      );
    }
    if (teamB) {
      teamB.losses += 1;
      await teamB.save();
      await User.updateMany(
        { _id: { $in: teamB.members } },
        { $inc: { matchesPlayed: 1, matchesLost: 1 } }
      );
    }
  } else if (scoreB > scoreA) {
    match.winner = match.teamB;
    if (teamB) {
      teamB.wins += 1;
      teamB.points += 3;
      await teamB.save();
      await User.updateMany(
        { _id: { $in: teamB.members } },
        { $inc: { matchesPlayed: 1, matchesWon: 1, totalPoints: 3 } }
      );
    }
    if (teamA) {
      teamA.losses += 1;
      await teamA.save();
      await User.updateMany(
        { _id: { $in: teamA.members } },
        { $inc: { matchesPlayed: 1, matchesLost: 1 } }
      );
    }
  } else {
    match.winner = null;
    if (teamA) {
      teamA.points += 1;
      await teamA.save();
      await User.updateMany(
        { _id: { $in: teamA.members } },
        { $inc: { matchesPlayed: 1, totalPoints: 1 } }
      );
    }
    if (teamB) {
      teamB.points += 1;
      await teamB.save();
      await User.updateMany(
        { _id: { $in: teamB.members } },
        { $inc: { matchesPlayed: 1, totalPoints: 1 } }
      );
    }
  }
  await match.save();
};

const checkAndAdvanceKnockout = async (tournamentId, round) => {
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament || tournament.tournamentType !== 'Knockout') return;

  const roundMatches = await Match.find({ tournament: tournamentId, round });
  const allVerified = roundMatches.every((m) => m.status === 'Completed' && m.resultVerified);
  if (!allVerified) return;

  if (roundMatches.length === 1) {
    const finalMatch = roundMatches[0];
    if (finalMatch.winner) {
      tournament.status = 'Completed';
      await tournament.save();

      const winningTeam = await Team.findById(finalMatch.winner);
      if (winningTeam) {
        winningTeam.tournamentsWon += 1;
        await winningTeam.save();

        await User.updateMany(
          { _id: { $in: winningTeam.members } },
          { $inc: { tournamentWins: 1 } }
        );
      }
    }
    return;
  }

  const nextRound = round + 1;
  const roundMatchesSorted = roundMatches.sort((a, b) => a.matchNumber - b.matchNumber);
  const winners = roundMatchesSorted.map((m) => m.winner).filter((w) => w !== null && w !== undefined);

  const nextMatches = [];
  let matchNum = 1;
  const baseDate = roundMatchesSorted[0].scheduledDate || tournament.startDate;
  const nextScheduledDate = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);

  for (let i = 0; i < winners.length; i += 2) {
    if (i + 1 < winners.length) {
      nextMatches.push({
        tournament: tournamentId,
        round: nextRound,
        matchNumber: matchNum++,
        teamA: winners[i],
        teamB: winners[i + 1],
        scheduledDate: nextScheduledDate,
        scheduledTime: '18:00',
        status: 'Scheduled',
      });
    } else {
      nextMatches.push({
        tournament: tournamentId,
        round: nextRound,
        matchNumber: matchNum++,
        teamA: winners[i],
        teamB: null,
        scheduledDate: nextScheduledDate,
        scheduledTime: '18:00',
        status: 'Completed',
        scoreA: 1,
        scoreB: 0,
        winner: winners[i],
        resultVerified: true,
      });
    }
  }

  if (nextMatches.length > 0) {
    await Match.insertMany(nextMatches);
  }
};

// @desc    Create a match manually (Admin only)
// @route   POST /api/matches
// @access  Private/Admin
const createMatch = async (req, res) => {
  try {
    const { tournament, round, matchNumber, teamA, teamB, scheduledDate, scheduledTime } = req.body;

    if (!tournament || !round || !matchNumber || !teamA || !scheduledDate || !scheduledTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    if (isSupabaseConfigured()) {
      const { data: match, error } = await supabase
        .from('matches')
        .insert([
          {
            tournament_id: tournament,
            round: Number(round),
            match_number: Number(matchNumber),
            team_a_id: teamA,
            team_b_id: teamB || null,
            scheduled_date: new Date(scheduledDate).toISOString(),
            scheduled_time: scheduledTime,
            status: 'Scheduled',
          },
        ])
        .select('*')
        .single();

      if (error) throw error;

      const populated = await populateSupabaseMatch(match);

      return res.status(201).json({
        success: true,
        message: 'Match created successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const match = await Match.create({
      tournament,
      round: Number(round),
      matchNumber: Number(matchNumber),
      teamA,
      teamB: teamB || null,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      status: 'Scheduled',
    });

    return res.status(201).json({
      success: true,
      message: 'Match created successfully',
      data: match,
    });
  } catch (error) {
    console.error('Create match error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get all matches (with query filters)
// @route   GET /api/matches
// @access  Public
const getMatches = async (req, res) => {
  try {
    const { tournament, team, status } = req.query;

    if (isSupabaseConfigured()) {
      let query = supabase.from('matches').select('*').order('round', { ascending: true }).order('match_number', { ascending: true });

      if (tournament) query = query.eq('tournament_id', tournament);
      if (status) query = query.eq('status', status);
      if (team) query = query.or(`team_a_id.eq.${team},team_b_id.eq.${team}`);

      const { data: matches, error } = await query;
      if (error) throw error;

      const populated = await Promise.all((matches || []).map((m) => populateSupabaseMatch(m)));

      return res.status(200).json({
        success: true,
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    let query = {};
    if (tournament) query.tournament = tournament;
    if (team) query.$or = [{ teamA: team }, { teamB: team }];
    if (status) query.status = status;

    const matches = await Match.find(query)
      .populate('tournament', 'title game tournamentType status')
      .populate('teamA', 'teamName teamTag logo')
      .populate('teamB', 'teamName teamTag logo')
      .populate('winner', 'teamName teamTag logo')
      .sort({ round: 1, matchNumber: 1 });

    return res.status(200).json({
      success: true,
      data: matches,
    });
  } catch (error) {
    console.error('Get matches error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get match by ID
// @route   GET /api/matches/:id
// @access  Public
const getMatchById = async (req, res) => {
  try {
    const matchId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: match, error } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .maybeSingle();

      if (error || !match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found',
        });
      }

      const populated = await populateSupabaseMatch(match, true);

      return res.status(200).json({
        success: true,
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const match = await Match.findById(matchId)
      .populate('tournament', 'title game tournamentType status organizer')
      .populate('teamA', 'teamName teamTag logo captain members')
      .populate('teamB', 'teamName teamTag logo captain members')
      .populate('winner', 'teamName teamTag logo')
      .populate('resultSubmittedBy', 'name username');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: match,
    });
  } catch (error) {
    console.error('Get match error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Update match schedule (Admin only)
// @route   PUT /api/matches/:id
// @access  Private/Admin
const updateMatch = async (req, res) => {
  try {
    const matchId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: match, error: fetchErr } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .maybeSingle();

      if (fetchErr || !match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found',
        });
      }

      const updates = {};
      if (req.body.scheduledDate) updates.scheduled_date = new Date(req.body.scheduledDate).toISOString();
      if (req.body.scheduledTime) updates.scheduled_time = req.body.scheduledTime;
      if (req.body.status) updates.status = req.body.status;
      if (req.body.round !== undefined) updates.round = Number(req.body.round);
      if (req.body.matchNumber !== undefined) updates.match_number = Number(req.body.matchNumber);
      if (req.body.teamA) updates.team_a_id = req.body.teamA;
      if (req.body.teamB) updates.team_b_id = req.body.teamB;

      updates.updated_at = new Date().toISOString();

      const { data: updated, error: updateErr } = await supabase
        .from('matches')
        .update(updates)
        .eq('id', matchId)
        .select('*')
        .single();

      if (updateErr) throw updateErr;

      const populated = await populateSupabaseMatch(updated);

      return res.status(200).json({
        success: true,
        message: 'Match updated successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    match.scheduledDate = req.body.scheduledDate ? new Date(req.body.scheduledDate) : match.scheduledDate;
    match.scheduledTime = req.body.scheduledTime || match.scheduledTime;
    match.status = req.body.status || match.status;
    match.round = req.body.round !== undefined ? Number(req.body.round) : match.round;
    match.matchNumber = req.body.matchNumber !== undefined ? Number(req.body.matchNumber) : match.matchNumber;

    if (req.body.teamA) match.teamA = req.body.teamA;
    if (req.body.teamB) match.teamB = req.body.teamB;

    const updatedMatch = await match.save();

    return res.status(200).json({
      success: true,
      message: 'Match updated successfully',
      data: updatedMatch,
    });
  } catch (error) {
    console.error('Update match error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Submit match result (Captains or Admin)
// @route   POST /api/matches/:id/result
// @access  Private
const submitResult = async (req, res) => {
  try {
    const matchId = req.params.id;
    const { scoreA, scoreB } = req.body;

    if (scoreA === undefined || scoreB === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide scores for both teams',
      });
    }

    if (isSupabaseConfigured()) {
      const { data: match, error: fetchErr } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .maybeSingle();

      if (fetchErr || !match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found',
        });
      }

      if (match.status === 'Completed' && match.result_verified) {
        return res.status(400).json({
          success: false,
          message: 'Match result is already verified and finalized',
        });
      }

      const { data: teamA } = await supabase.from('teams').select('*').eq('id', match.team_a_id).maybeSingle();
      let teamB = null;
      if (match.team_b_id) {
        const { data: tb } = await supabase.from('teams').select('*').eq('id', match.team_b_id).maybeSingle();
        teamB = tb;
      }

      const isCaptainA = teamA && teamA.captain_id === req.user.id;
      const isCaptainB = teamB && teamB.captain_id === req.user.id;
      const isAdmin = req.user.role === 'admin';

      if (!isCaptainA && !isCaptainB && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Only the team captains or an admin can submit match results',
        });
      }

      const updates = {
        score_a: Number(scoreA),
        score_b: Number(scoreB),
        result_submitted_by: req.user.id,
        status: 'Completed',
        result_verified: isAdmin,
        updated_at: new Date().toISOString(),
      };

      const { data: updatedMatch, error: updateErr } = await supabase
        .from('matches')
        .update(updates)
        .eq('id', matchId)
        .select('*')
        .single();

      if (updateErr) throw updateErr;

      if (isAdmin) {
        await updateSupabaseStatsForMatch(updatedMatch);
        await checkAndAdvanceSupabaseKnockout(updatedMatch.tournament_id, updatedMatch.round);
      }

      const populated = await populateSupabaseMatch(updatedMatch);

      return res.status(200).json({
        success: true,
        message: isAdmin ? 'Result submitted and verified successfully' : 'Result submitted successfully, pending admin verification',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.status === 'Completed' && match.resultVerified) {
      return res.status(400).json({
        success: false,
        message: 'Match result is already verified and finalized',
      });
    }

    const teamA = await Team.findById(match.teamA);
    const teamB = match.teamB ? await Team.findById(match.teamB) : null;

    const isCaptainA = teamA && teamA.captain.toString() === req.user.id;
    const isCaptainB = teamB && teamB.captain.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCaptainA && !isCaptainB && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the team captains or an admin can submit match results',
      });
    }

    match.scoreA = Number(scoreA);
    match.scoreB = Number(scoreB);
    match.resultSubmittedBy = req.user._id;
    match.status = 'Completed';
    match.resultVerified = false;

    if (isAdmin) {
      match.resultVerified = true;
      await updateStatsForMatch(match);
      await checkAndAdvanceKnockout(match.tournament, match.round);
    } else {
      await match.save();
    }

    return res.status(200).json({
      success: true,
      message: isAdmin ? 'Result submitted and verified successfully' : 'Result submitted successfully, pending admin verification',
      data: match,
    });
  } catch (error) {
    console.error('Submit result error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Verify match result (Admin only)
// @route   POST /api/matches/:id/verify
// @access  Private/Admin
const verifyResult = async (req, res) => {
  try {
    const matchId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: match, error: fetchErr } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .maybeSingle();

      if (fetchErr || !match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found',
        });
      }

      if (match.result_verified) {
        return res.status(400).json({
          success: false,
          message: 'Match result is already verified',
        });
      }

      const { data: updatedMatch, error: updateErr } = await supabase
        .from('matches')
        .update({
          result_verified: true,
          status: 'Completed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', matchId)
        .select('*')
        .single();

      if (updateErr) throw updateErr;

      await updateSupabaseStatsForMatch(updatedMatch);
      await checkAndAdvanceSupabaseKnockout(updatedMatch.tournament_id, updatedMatch.round);

      const populated = await populateSupabaseMatch(updatedMatch);

      return res.status(200).json({
        success: true,
        message: 'Match result verified and stats updated successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found',
      });
    }

    if (match.resultVerified) {
      return res.status(400).json({
        success: false,
        message: 'Match result is already verified',
      });
    }

    match.resultVerified = true;
    match.status = 'Completed';

    await updateStatsForMatch(match);
    await checkAndAdvanceKnockout(match.tournament, match.round);

    return res.status(200).json({
      success: true,
      message: 'Match result verified and stats updated successfully',
      data: match,
    });
  } catch (error) {
    console.error('Verify result error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = {
  createMatch,
  getMatches,
  getMatchById,
  updateMatch,
  submitResult,
  verifyResult,
};
