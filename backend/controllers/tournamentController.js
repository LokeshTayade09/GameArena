const { supabase, isSupabaseConfigured } = require('../config/supabase');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Match = require('../models/Match');
const User = require('../models/User');
const { formatTournament, formatTeam, formatUser } = require('../utils/supabaseHelper');

// Helper to populate tournament from Supabase
const populateSupabaseTournament = async (tournament, deepPopulate = false) => {
  if (!tournament) return null;

  // 1. Fetch Organizer
  const { data: organizer } = await supabase
    .from('users')
    .select('*')
    .eq('id', tournament.organizer_id)
    .maybeSingle();

  // 2. Fetch Participating Teams via tournament_teams
  const { data: teamRows } = await supabase
    .from('tournament_teams')
    .select('team_id, teams (*)')
    .eq('tournament_id', tournament.id);

  let participatingTeams = (teamRows || []).map((row) => row.teams).filter(Boolean);

  if (deepPopulate) {
    participatingTeams = await Promise.all(
      participatingTeams.map(async (team) => {
        const { data: captain } = await supabase
          .from('users')
          .select('id, name, username, gaming_id')
          .eq('id', team.captain_id)
          .maybeSingle();

        const { data: memberRows } = await supabase
          .from('team_members')
          .select('user_id, users (id, name, username, gaming_id)')
          .eq('team_id', team.id);

        const members = (memberRows || []).map((r) => r.users).filter(Boolean);
        return formatTeam(team, members, captain);
      })
    );
  }

  return formatTournament(tournament, participatingTeams, organizer);
};

// @desc    Create a tournament
// @route   POST /api/tournaments
// @access  Private/Admin
const createTournament = async (req, res) => {
  try {
    const {
      title,
      description,
      game,
      tournamentType,
      mode,
      maxTeams,
      entryFee,
      prize,
      startDate,
      endDate,
      registrationDeadline,
    } = req.body;

    if (!title || !description || !game || !tournamentType || !maxTeams || !prize || !startDate || !endDate || !registrationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    if (isSupabaseConfigured()) {
      const { data: tournament, error } = await supabase
        .from('tournaments')
        .insert([
          {
            title,
            description,
            game,
            tournament_type: tournamentType,
            mode: mode || 'Squad',
            max_teams: Number(maxTeams),
            entry_fee: Number(entryFee || 0),
            prize: Number(prize),
            start_date: new Date(startDate).toISOString(),
            end_date: new Date(endDate).toISOString(),
            registration_deadline: new Date(registrationDeadline).toISOString(),
            organizer_id: req.user.id,
            status: 'Registration Open',
          },
        ])
        .select('*')
        .single();

      if (error || !tournament) {
        throw error || new Error('Failed to create tournament');
      }

      const populated = await populateSupabaseTournament(tournament);

      return res.status(201).json({
        success: true,
        message: 'Tournament created successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.create({
      title,
      description,
      game,
      tournamentType,
      mode: mode || 'Squad',
      maxTeams: Number(maxTeams),
      entryFee: Number(entryFee || 0),
      prize: Number(prize),
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      registrationDeadline: new Date(registrationDeadline),
      organizer: req.user._id,
      status: 'Registration Open',
    });

    return res.status(201).json({
      success: true,
      message: 'Tournament created successfully',
      data: tournament,
    });
  } catch (error) {
    console.error('Create tournament error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get all tournaments (with filters)
// @route   GET /api/tournaments
// @access  Public
const getTournaments = async (req, res) => {
  try {
    const { search, game, status, type } = req.query;

    if (isSupabaseConfigured()) {
      let query = supabase.from('tournaments').select('*').order('created_at', { ascending: false });

      if (game) query = query.eq('game', game);
      if (status) query = query.eq('status', status);
      if (type) query = query.eq('tournament_type', type);
      if (search) query = query.ilike('title', `%${search}%`);

      const { data: tournaments, error } = await query;
      if (error) throw error;

      const populated = await Promise.all((tournaments || []).map((t) => populateSupabaseTournament(t, false)));

      return res.status(200).json({
        success: true,
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    let query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (game) query.game = game;
    if (status) query.status = status;
    if (type) query.tournamentType = type;

    const tournaments = await Tournament.find(query)
      .populate('organizer', 'name username email')
      .populate('participatingTeams', 'teamName teamTag logo');

    return res.status(200).json({
      success: true,
      data: tournaments,
    });
  } catch (error) {
    console.error('Get tournaments error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get tournament by ID
// @route   GET /api/tournaments/:id
// @access  Public
const getTournamentById = async (req, res) => {
  try {
    const tournamentId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: tournament, error } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (error || !tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      const populated = await populateSupabaseTournament(tournament, true);

      return res.status(200).json({
        success: true,
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId)
      .populate('organizer', 'name username email')
      .populate({
        path: 'participatingTeams',
        populate: [
          { path: 'captain', select: 'name username gamingId' },
          { path: 'members', select: 'name username gamingId' },
        ],
      });

    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: tournament,
    });
  } catch (error) {
    console.error('Get tournament by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Update tournament
// @route   PUT /api/tournaments/:id
// @access  Private/Admin
const updateTournament = async (req, res) => {
  try {
    const tournamentId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: tournament, error: fetchErr } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (fetchErr || !tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      if (tournament.organizer_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this tournament',
        });
      }

      const updates = {};
      if (req.body.title) updates.title = req.body.title;
      if (req.body.description) updates.description = req.body.description;
      if (req.body.game) updates.game = req.body.game;
      if (req.body.tournamentType) updates.tournament_type = req.body.tournamentType;
      if (req.body.mode) updates.mode = req.body.mode;
      if (req.body.maxTeams !== undefined) updates.max_teams = Number(req.body.maxTeams);
      if (req.body.entryFee !== undefined) updates.entry_fee = Number(req.body.entryFee);
      if (req.body.prize !== undefined) updates.prize = Number(req.body.prize);
      if (req.body.startDate) updates.start_date = new Date(req.body.startDate).toISOString();
      if (req.body.endDate) updates.end_date = new Date(req.body.endDate).toISOString();
      if (req.body.registrationDeadline) updates.registration_deadline = new Date(req.body.registrationDeadline).toISOString();
      if (req.body.status) updates.status = req.body.status;

      updates.updated_at = new Date().toISOString();

      const { data: updated, error: updateErr } = await supabase
        .from('tournaments')
        .update(updates)
        .eq('id', tournamentId)
        .select('*')
        .single();

      if (updateErr) throw updateErr;

      const populated = await populateSupabaseTournament(updated);

      return res.status(200).json({
        success: true,
        message: 'Tournament updated successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    if (tournament.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this tournament',
      });
    }

    tournament.title = req.body.title || tournament.title;
    tournament.description = req.body.description || tournament.description;
    tournament.game = req.body.game || tournament.game;
    tournament.tournamentType = req.body.tournamentType || tournament.tournamentType;
    tournament.mode = req.body.mode || tournament.mode;
    tournament.maxTeams = req.body.maxTeams !== undefined ? Number(req.body.maxTeams) : tournament.maxTeams;
    tournament.entryFee = req.body.entryFee !== undefined ? Number(req.body.entryFee) : tournament.entryFee;
    tournament.prize = req.body.prize !== undefined ? Number(req.body.prize) : tournament.prize;
    tournament.startDate = req.body.startDate ? new Date(req.body.startDate) : tournament.startDate;
    tournament.endDate = req.body.endDate ? new Date(req.body.endDate) : tournament.endDate;
    tournament.registrationDeadline = req.body.registrationDeadline ? new Date(req.body.registrationDeadline) : tournament.registrationDeadline;
    tournament.status = req.body.status || tournament.status;

    const updatedTournament = await tournament.save();

    return res.status(200).json({
      success: true,
      message: 'Tournament updated successfully',
      data: updatedTournament,
    });
  } catch (error) {
    console.error('Update tournament error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Delete tournament
// @route   DELETE /api/tournaments/:id
// @access  Private/Admin
const deleteTournament = async (req, res) => {
  try {
    const tournamentId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: tournament, error: fetchErr } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (fetchErr || !tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      if (tournament.organizer_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this tournament',
        });
      }

      // Associated matches and registrations cascade delete automatically via foreign keys
      const { error: deleteErr } = await supabase
        .from('tournaments')
        .delete()
        .eq('id', tournamentId);

      if (deleteErr) throw deleteErr;

      return res.status(200).json({
        success: true,
        message: 'Tournament and its matches deleted successfully',
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    if (tournament.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this tournament',
      });
    }

    await Match.deleteMany({ tournament: tournamentId });
    await Tournament.findByIdAndDelete(tournamentId);

    return res.status(200).json({
      success: true,
      message: 'Tournament and its matches deleted successfully',
    });
  } catch (error) {
    console.error('Delete tournament error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Register a team for a tournament
// @route   POST /api/tournaments/:id/register
// @access  Private
const registerTeam = async (req, res) => {
  try {
    const tournamentId = req.params.id;
    const { teamId } = req.body;

    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'Please select a team to register',
      });
    }

    if (isSupabaseConfigured()) {
      const { data: tournament } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (!tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      if (tournament.status !== 'Registration Open') {
        return res.status(400).json({
          success: false,
          message: `Registration is closed. Current status: ${tournament.status}`,
        });
      }

      if (new Date() > new Date(tournament.registration_deadline)) {
        await supabase
          .from('tournaments')
          .update({ status: 'Registration Closed', updated_at: new Date().toISOString() })
          .eq('id', tournamentId);

        return res.status(400).json({
          success: false,
          message: 'Registration deadline has passed',
        });
      }

      const { count } = await supabase
        .from('tournament_teams')
        .select('*', { count: 'exact', head: true })
        .eq('tournament_id', tournamentId);

      if (count >= tournament.max_teams) {
        return res.status(400).json({
          success: false,
          message: 'Tournament has reached maximum team capacity',
        });
      }

      const { data: team } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .maybeSingle();

      if (!team) {
        return res.status(404).json({
          success: false,
          message: 'Team not found',
        });
      }

      if (team.captain_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only the team captain can register the team for a tournament',
        });
      }

      if (team.game.toLowerCase() !== tournament.game.toLowerCase()) {
        return res.status(400).json({
          success: false,
          message: `Team game (${team.game}) does not match tournament game (${tournament.game})`,
        });
      }

      // Check if already registered
      const { data: alreadyReg } = await supabase
        .from('tournament_teams')
        .select('id')
        .eq('tournament_id', tournamentId)
        .eq('team_id', teamId)
        .maybeSingle();

      if (alreadyReg) {
        return res.status(400).json({
          success: false,
          message: 'Team is already registered for this tournament',
        });
      }

      // Register
      await supabase.from('tournament_teams').insert([
        {
          tournament_id: tournamentId,
          team_id: teamId,
        },
      ]);

      // Increment team's tournaments_played
      await supabase
        .from('teams')
        .update({
          tournaments_played: (team.tournaments_played || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', teamId);

      const populated = await populateSupabaseTournament(tournament);

      return res.status(200).json({
        success: true,
        message: 'Team registered for tournament successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    if (tournament.status !== 'Registration Open') {
      return res.status(400).json({
        success: false,
        message: `Registration is closed. Current status: ${tournament.status}`,
      });
    }

    if (new Date() > new Date(tournament.registrationDeadline)) {
      tournament.status = 'Registration Closed';
      await tournament.save();
      return res.status(400).json({
        success: false,
        message: 'Registration deadline has passed',
      });
    }

    if (tournament.participatingTeams.length >= tournament.maxTeams) {
      return res.status(400).json({
        success: false,
        message: 'Tournament has reached maximum team capacity',
      });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    if (team.captain.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the team captain can register the team for a tournament',
      });
    }

    if (team.game.toLowerCase() !== tournament.game.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: `Team game (${team.game}) does not match tournament game (${tournament.game})`,
      });
    }

    const alreadyRegistered = tournament.participatingTeams.some(
      (id) => id.toString() === teamId
    );
    if (alreadyRegistered) {
      return res.status(400).json({
        success: false,
        message: 'Team is already registered for this tournament',
      });
    }

    tournament.participatingTeams.push(teamId);
    await tournament.save();

    team.tournamentsPlayed += 1;
    await team.save();

    return res.status(200).json({
      success: true,
      message: 'Team registered for tournament successfully',
      data: tournament,
    });
  } catch (error) {
    console.error('Register team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Remove team from tournament
// @route   DELETE /api/tournaments/:id/teams/:teamId
// @access  Private
const removeTeam = async (req, res) => {
  try {
    const tournamentId = req.params.id;
    const teamId = req.params.teamId;

    if (isSupabaseConfigured()) {
      const { data: tournament } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (!tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      const { data: team } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .maybeSingle();

      if (!team) {
        return res.status(404).json({
          success: false,
          message: 'Team not found',
        });
      }

      if (
        tournament.organizer_id !== req.user.id &&
        req.user.role !== 'admin' &&
        team.captain_id !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to remove this team',
        });
      }

      if (tournament.status === 'Ongoing' || tournament.status === 'Completed') {
        return res.status(400).json({
          success: false,
          message: 'Cannot remove teams once the tournament has started or completed',
        });
      }

      await supabase
        .from('tournament_teams')
        .delete()
        .eq('tournament_id', tournamentId)
        .eq('team_id', teamId);

      if (team.tournaments_played > 0) {
        await supabase
          .from('teams')
          .update({
            tournaments_played: team.tournaments_played - 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', teamId);
      }

      const populated = await populateSupabaseTournament(tournament);

      return res.status(200).json({
        success: true,
        message: 'Team removed from tournament successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    if (
      tournament.organizer.toString() !== req.user.id &&
      req.user.role !== 'admin' &&
      team.captain.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to remove this team',
      });
    }

    if (tournament.status === 'Ongoing' || tournament.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove teams once the tournament has started or completed',
      });
    }

    tournament.participatingTeams = tournament.participatingTeams.filter(
      (id) => id.toString() !== teamId
    );
    await tournament.save();

    if (team.tournamentsPlayed > 0) {
      team.tournamentsPlayed -= 1;
      await team.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Team removed from tournament successfully',
      data: tournament,
    });
  } catch (error) {
    console.error('Remove team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Start tournament & generate matches
// @route   POST /api/tournaments/:id/start
// @access  Private/Admin
const startTournament = async (req, res) => {
  try {
    const tournamentId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: tournament } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (!tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      if (tournament.organizer_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to start this tournament',
        });
      }

      if (tournament.status !== 'Upcoming' && tournament.status !== 'Registration Open' && tournament.status !== 'Registration Closed') {
        return res.status(400).json({
          success: false,
          message: `Tournament cannot be started. Current status is ${tournament.status}`,
        });
      }

      const { data: regRows } = await supabase
        .from('tournament_teams')
        .select('team_id')
        .eq('tournament_id', tournamentId);

      const teamIds = (regRows || []).map((r) => r.team_id);

      if (teamIds.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Tournament needs at least 2 teams to start',
        });
      }

      const matchesToCreate = [];

      if (tournament.tournament_type === 'Knockout') {
        const teams = [...teamIds];
        // Shuffle
        for (let i = teams.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [teams[i], teams[j]] = [teams[j], teams[i]];
        }

        let matchNum = 1;
        for (let i = 0; i < teams.length; i += 2) {
          if (i + 1 < teams.length) {
            matchesToCreate.push({
              tournament_id: tournamentId,
              round: 1,
              match_number: matchNum++,
              team_a_id: teams[i],
              team_b_id: teams[i + 1],
              scheduled_date: tournament.start_date,
              scheduled_time: '18:00',
              status: 'Scheduled',
            });
          } else {
            // Bye
            matchesToCreate.push({
              tournament_id: tournamentId,
              round: 1,
              match_number: matchNum++,
              team_a_id: teams[i],
              team_b_id: null,
              scheduled_date: tournament.start_date,
              scheduled_time: '18:00',
              status: 'Completed',
              score_a: 1,
              score_b: 0,
              winner_id: teams[i],
              result_verified: true,
            });
          }
        }
      } else {
        // League / Round Robin
        let matchNum = 1;
        for (let i = 0; i < teamIds.length; i++) {
          for (let j = i + 1; j < teamIds.length; j++) {
            matchesToCreate.push({
              tournament_id: tournamentId,
              round: 1,
              match_number: matchNum++,
              team_a_id: teamIds[i],
              team_b_id: teamIds[j],
              scheduled_date: tournament.start_date,
              scheduled_time: '19:00',
              status: 'Scheduled',
            });
          }
        }
      }

      const { error: insertErr } = await supabase.from('matches').insert(matchesToCreate);
      if (insertErr) throw insertErr;

      const { data: updatedTourney } = await supabase
        .from('tournaments')
        .update({ status: 'Ongoing', updated_at: new Date().toISOString() })
        .eq('id', tournamentId)
        .select('*')
        .single();

      const populated = await populateSupabaseTournament(updatedTourney);

      return res.status(200).json({
        success: true,
        message: 'Tournament started and matches generated successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    if (tournament.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to start this tournament',
      });
    }

    if (tournament.status !== 'Upcoming' && tournament.status !== 'Registration Open' && tournament.status !== 'Registration Closed') {
      return res.status(400).json({
        success: false,
        message: `Tournament cannot be started. Current status is ${tournament.status}`,
      });
    }

    const teamCount = tournament.participatingTeams.length;
    if (teamCount < 2) {
      return res.status(400).json({
        success: false,
        message: 'Tournament needs at least 2 teams to start',
      });
    }

    const matchesToCreate = [];

    if (tournament.tournamentType === 'Knockout') {
      const teams = [...tournament.participatingTeams];
      for (let i = teams.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [teams[i], teams[j]] = [teams[j], teams[i]];
      }

      let matchNum = 1;
      for (let i = 0; i < teams.length; i += 2) {
        if (i + 1 < teams.length) {
          matchesToCreate.push({
            tournament: tournament._id,
            round: 1,
            matchNumber: matchNum++,
            teamA: teams[i],
            teamB: teams[i + 1],
            scheduledDate: tournament.startDate,
            scheduledTime: '18:00',
            status: 'Scheduled',
          });
        } else {
          matchesToCreate.push({
            tournament: tournament._id,
            round: 1,
            matchNumber: matchNum++,
            teamA: teams[i],
            teamB: null,
            scheduledDate: tournament.startDate,
            scheduledTime: '18:00',
            status: 'Completed',
            scoreA: 1,
            scoreB: 0,
            winner: teams[i],
            resultVerified: true,
          });
        }
      }
    } else {
      const teams = tournament.participatingTeams;
      let matchNum = 1;
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          matchesToCreate.push({
            tournament: tournament._id,
            round: 1,
            matchNumber: matchNum++,
            teamA: teams[i],
            teamB: teams[j],
            scheduledDate: tournament.startDate,
            scheduledTime: '19:00',
            status: 'Scheduled',
          });
        }
      }
    }

    await Match.insertMany(matchesToCreate);
    tournament.status = 'Ongoing';
    await tournament.save();

    return res.status(200).json({
      success: true,
      message: 'Tournament started and matches generated successfully',
      data: tournament,
    });
  } catch (error) {
    console.error('Start tournament error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Complete tournament & declare winner
// @route   POST /api/tournaments/:id/complete
// @access  Private/Admin
const completeTournament = async (req, res) => {
  try {
    const tournamentId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: tournament } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .maybeSingle();

      if (!tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      if (tournament.organizer_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to complete this tournament',
        });
      }

      if (tournament.status !== 'Ongoing') {
        return res.status(400).json({
          success: false,
          message: `Tournament must be Ongoing to complete. Current status: ${tournament.status}`,
        });
      }

      // Check pending matches
      const { count: pendingCount } = await supabase
        .from('matches')
        .select('*', { count: 'exact', head: true })
        .eq('tournament_id', tournamentId)
        .neq('status', 'Completed');

      if (pendingCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot complete tournament. There are still ${pendingCount} pending matches.`,
        });
      }

      let winningTeamId = null;

      if (tournament.tournament_type === 'Knockout') {
        const { data: finalMatch } = await supabase
          .from('matches')
          .select('*')
          .eq('tournament_id', tournamentId)
          .order('round', { ascending: false })
          .order('match_number', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (finalMatch && finalMatch.winner_id) {
          winningTeamId = finalMatch.winner_id;
        }
      } else {
        // Round Robin points calculation
        const { data: matches } = await supabase
          .from('matches')
          .select('*')
          .eq('tournament_id', tournamentId)
          .eq('status', 'Completed')
          .eq('result_verified', true);

        const { data: regRows } = await supabase
          .from('tournament_teams')
          .select('team_id')
          .eq('tournament_id', tournamentId);

        const teamStats = {};
        (regRows || []).forEach((r) => {
          teamStats[r.team_id] = { teamId: r.team_id, wins: 0, losses: 0, draws: 0, points: 0, scoreDiff: 0 };
        });

        (matches || []).forEach((m) => {
          const idA = m.team_a_id;
          const idB = m.team_b_id;

          if (!idB) {
            if (teamStats[idA]) {
              teamStats[idA].wins += 1;
              teamStats[idA].points += 3;
              teamStats[idA].scoreDiff += 1;
            }
            return;
          }

          const scoreA = m.score_a || 0;
          const scoreB = m.score_b || 0;

          if (scoreA > scoreB) {
            if (teamStats[idA]) {
              teamStats[idA].wins += 1;
              teamStats[idA].points += 3;
              teamStats[idA].scoreDiff += (scoreA - scoreB);
            }
            if (teamStats[idB]) {
              teamStats[idB].losses += 1;
              teamStats[idB].scoreDiff += (scoreB - scoreA);
            }
          } else if (scoreB > scoreA) {
            if (teamStats[idB]) {
              teamStats[idB].wins += 1;
              teamStats[idB].points += 3;
              teamStats[idB].scoreDiff += (scoreB - scoreA);
            }
            if (teamStats[idA]) {
              teamStats[idA].losses += 1;
              teamStats[idA].scoreDiff += (scoreA - scoreB);
            }
          } else {
            if (teamStats[idA]) {
              teamStats[idA].draws += 1;
              teamStats[idA].points += 1;
            }
            if (teamStats[idB]) {
              teamStats[idB].draws += 1;
              teamStats[idB].points += 1;
            }
          }
        });

        const sortedStats = Object.values(teamStats).sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          if (b.wins !== a.wins) return b.wins - a.wins;
          return b.scoreDiff - a.scoreDiff;
        });

        if (sortedStats.length > 0) {
          winningTeamId = sortedStats[0].teamId;
        }
      }

      if (!winningTeamId) {
        return res.status(400).json({
          success: false,
          message: 'Could not determine a winning team for this tournament',
        });
      }

      // Update winning team stats
      const { data: winningTeam } = await supabase
        .from('teams')
        .select('*')
        .eq('id', winningTeamId)
        .single();

      if (winningTeam) {
        await supabase
          .from('teams')
          .update({
            tournaments_won: (winningTeam.tournaments_won || 0) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', winningTeamId);

        // Update members tournament_wins
        const { data: members } = await supabase
          .from('team_members')
          .select('user_id, users (tournament_wins)')
          .eq('team_id', winningTeamId);

        for (const m of members || []) {
          const currentWins = m.users?.tournament_wins || 0;
          await supabase
            .from('users')
            .update({
              tournament_wins: currentWins + 1,
              updated_at: new Date().toISOString(),
            })
            .eq('id', m.user_id);
        }
      }

      const { data: completedTourney } = await supabase
        .from('tournaments')
        .update({ status: 'Completed', updated_at: new Date().toISOString() })
        .eq('id', tournamentId)
        .select('*')
        .single();

      const populated = await populateSupabaseTournament(completedTourney);

      return res.status(200).json({
        success: true,
        message: 'Tournament completed successfully',
        data: {
          tournament: populated,
          winner: winningTeam ? formatTeam(winningTeam) : null,
        },
      });
    }

    // Fallback MongoDB Flow
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({
        success: false,
        message: 'Tournament not found',
      });
    }

    if (tournament.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this tournament',
      });
    }

    if (tournament.status !== 'Ongoing') {
      return res.status(400).json({
        success: false,
        message: `Tournament must be Ongoing to complete. Current status: ${tournament.status}`,
      });
    }

    const pendingMatches = await Match.countDocuments({
      tournament: tournament._id,
      status: { $ne: 'Completed' },
    });

    if (pendingMatches > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot complete tournament. There are still ${pendingMatches} pending matches.`,
      });
    }

    let winningTeamId = null;

    if (tournament.tournamentType === 'Knockout') {
      const finalMatch = await Match.findOne({ tournament: tournament._id })
        .sort({ round: -1, matchNumber: -1 });

      if (finalMatch && finalMatch.winner) {
        winningTeamId = finalMatch.winner;
      }
    } else {
      const matches = await Match.find({ tournament: tournament._id, status: 'Completed', resultVerified: true });
      const teamStats = {};

      tournament.participatingTeams.forEach((tId) => {
        teamStats[tId.toString()] = { teamId: tId, wins: 0, losses: 0, draws: 0, points: 0, scoreDiff: 0 };
      });

      matches.forEach((m) => {
        const idA = m.teamA.toString();
        const idB = m.teamB ? m.teamB.toString() : null;

        if (!idB) {
          if (teamStats[idA]) {
            teamStats[idA].wins += 1;
            teamStats[idA].points += 3;
            teamStats[idA].scoreDiff += 1;
          }
          return;
        }

        const scoreA = m.scoreA || 0;
        const scoreB = m.scoreB || 0;

        if (scoreA > scoreB) {
          if (teamStats[idA]) {
            teamStats[idA].wins += 1;
            teamStats[idA].points += 3;
            teamStats[idA].scoreDiff += (scoreA - scoreB);
          }
          if (teamStats[idB]) {
            teamStats[idB].losses += 1;
            teamStats[idB].scoreDiff += (scoreB - scoreA);
          }
        } else if (scoreB > scoreA) {
          if (teamStats[idB]) {
            teamStats[idB].wins += 1;
            teamStats[idB].points += 3;
            teamStats[idB].scoreDiff += (scoreB - scoreA);
          }
          if (teamStats[idA]) {
            teamStats[idA].losses += 1;
            teamStats[idA].scoreDiff += (scoreA - scoreB);
          }
        } else {
          if (teamStats[idA]) {
            teamStats[idA].draws += 1;
            teamStats[idA].points += 1;
          }
          if (teamStats[idB]) {
            teamStats[idB].draws += 1;
            teamStats[idB].points += 1;
          }
        }
      });

      const sortedStats = Object.values(teamStats).sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return b.scoreDiff - a.scoreDiff;
      });

      if (sortedStats.length > 0) {
        winningTeamId = sortedStats[0].teamId;
      }
    }

    if (!winningTeamId) {
      return res.status(400).json({
        success: false,
        message: 'Could not determine a winning team for this tournament',
      });
    }

    const winningTeam = await Team.findById(winningTeamId);
    if (winningTeam) {
      winningTeam.tournamentsWon += 1;
      await winningTeam.save();

      await User.updateMany(
        { _id: { $in: winningTeam.members } },
        { $inc: { tournamentWins: 1 } }
      );
    }

    tournament.status = 'Completed';
    await tournament.save();

    return res.status(200).json({
      success: true,
      message: 'Tournament completed successfully',
      data: {
        tournament,
        winner: winningTeam,
      },
    });
  } catch (error) {
    console.error('Complete tournament error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = {
  createTournament,
  getTournaments,
  getTournamentById,
  updateTournament,
  deleteTournament,
  registerTeam,
  removeTeam,
  startTournament,
  completeTournament,
};
