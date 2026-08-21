const { supabase, isSupabaseConfigured } = require('../config/supabase');
const Team = require('../models/Team');
const User = require('../models/User');
const { formatTeam, formatUser } = require('../utils/supabaseHelper');

// Helper to populate team with captain and members from Supabase
const populateSupabaseTeam = async (team) => {
  if (!team) return null;

  // 1. Fetch Captain
  const { data: captain } = await supabase
    .from('users')
    .select('*')
    .eq('id', team.captain_id)
    .maybeSingle();

  // 2. Fetch Members via team_members join table
  const { data: memberRows } = await supabase
    .from('team_members')
    .select('user_id, users (*)')
    .eq('team_id', team.id);

  const members = (memberRows || []).map((row) => row.users).filter(Boolean);

  return formatTeam(team, members, captain);
};

// @desc    Create a team
// @route   POST /api/teams
// @access  Private
const createTeam = async (req, res) => {
  try {
    const { teamName, teamTag, game, description, logo } = req.body;

    if (!teamName || !teamTag || !game) {
      return res.status(400).json({
        success: false,
        message: 'Please provide team name, tag, and game',
      });
    }

    if (isSupabaseConfigured()) {
      // Check if user is already a captain
      const { data: captainOf } = await supabase
        .from('teams')
        .select('id')
        .eq('captain_id', req.user.id)
        .maybeSingle();

      // Check if user is already a member
      const { data: memberOf } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (captainOf || memberOf) {
        return res.status(400).json({
          success: false,
          message: 'You are already in a team. You must leave or delete your current team first.',
        });
      }

      // Check team name uniqueness
      const { data: existingName } = await supabase
        .from('teams')
        .select('id')
        .ilike('team_name', teamName)
        .maybeSingle();

      if (existingName) {
        return res.status(400).json({
          success: false,
          message: 'Team name is already taken',
        });
      }

      // Create team
      const { data: newTeam, error: insertError } = await supabase
        .from('teams')
        .insert([
          {
            team_name: teamName,
            team_tag: teamTag,
            game,
            description: description || '',
            logo: logo || '',
            captain_id: req.user.id,
          },
        ])
        .select('*')
        .single();

      if (insertError || !newTeam) {
        throw insertError || new Error('Failed to create team');
      }

      // Add captain to team_members
      await supabase.from('team_members').insert([
        {
          team_id: newTeam.id,
          user_id: req.user.id,
        },
      ]);

      const populated = await populateSupabaseTeam(newTeam);

      return res.status(201).json({
        success: true,
        message: 'Team created successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const existingTeam = await Team.findOne({
      $or: [{ captain: req.user._id }, { members: req.user._id }],
    });

    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: 'You are already in a team. You must leave or delete your current team first.',
      });
    }

    const nameExists = await Team.findOne({ teamName });
    if (nameExists) {
      return res.status(400).json({
        success: false,
        message: 'Team name is already taken',
      });
    }

    const team = await Team.create({
      teamName,
      teamTag,
      game,
      description: description || '',
      logo: logo || '',
      captain: req.user._id,
      members: [req.user._id],
    });

    return res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: team,
    });
  } catch (error) {
    console.error('Create team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get all teams (with search/filter)
// @route   GET /api/teams
// @access  Public
const getTeams = async (req, res) => {
  try {
    const { search, game } = req.query;

    if (isSupabaseConfigured()) {
      let query = supabase.from('teams').select('*').order('created_at', { ascending: false });

      if (game) {
        query = query.eq('game', game);
      }

      if (search) {
        query = query.or(`team_name.ilike.%${search}%,team_tag.ilike.%${search}%`);
      }

      const { data: teams, error } = await query;
      if (error) throw error;

      // Populate each team
      const populatedTeams = await Promise.all((teams || []).map(populateSupabaseTeam));

      return res.status(200).json({
        success: true,
        data: populatedTeams,
      });
    }

    // Fallback MongoDB Flow
    let query = {};
    if (search) {
      query.$or = [
        { teamName: { $regex: search, $options: 'i' } },
        { teamTag: { $regex: search, $options: 'i' } },
      ];
    }
    if (game) {
      query.game = game;
    }

    const teams = await Team.find(query)
      .populate('captain', 'name username email gamingId')
      .populate('members', 'name username gamingId');

    return res.status(200).json({
      success: true,
      data: teams,
    });
  } catch (error) {
    console.error('Get teams error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get team by ID
// @route   GET /api/teams/:id
// @access  Public
const getTeamById = async (req, res) => {
  try {
    const teamId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: team, error } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .maybeSingle();

      if (error || !team) {
        return res.status(404).json({
          success: false,
          message: 'Team not found',
        });
      }

      const populated = await populateSupabaseTeam(team);

      return res.status(200).json({
        success: true,
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const team = await Team.findById(teamId)
      .populate('captain', 'name username email gamingId profileImage')
      .populate('members', 'name username email gamingId profileImage role matchesPlayed matchesWon matchesLost tournamentWins totalPoints');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: team,
    });
  } catch (error) {
    console.error('Get team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Update team details
// @route   PUT /api/teams/:id
// @access  Private
const updateTeam = async (req, res) => {
  try {
    const teamId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: team, error: fetchErr } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .maybeSingle();

      if (fetchErr || !team) {
        return res.status(404).json({
          success: false,
          message: 'Team not found',
        });
      }

      // Verify captain or admin
      if (team.captain_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only the captain or an admin can update team details',
        });
      }

      const updates = {};
      if (req.body.teamName && req.body.teamName !== team.team_name) {
        const { data: nameExists } = await supabase
          .from('teams')
          .select('id')
          .ilike('team_name', req.body.teamName)
          .neq('id', teamId)
          .maybeSingle();

        if (nameExists) {
          return res.status(400).json({
            success: false,
            message: 'Team name is already taken',
          });
        }
        updates.team_name = req.body.teamName;
      }

      if (req.body.teamTag) updates.team_tag = req.body.teamTag;
      if (req.body.game) updates.game = req.body.game;
      if (req.body.description !== undefined) updates.description = req.body.description;
      if (req.body.logo !== undefined) updates.logo = req.body.logo;

      if (req.user.role === 'admin') {
        if (req.body.wins !== undefined) updates.wins = Number(req.body.wins);
        if (req.body.losses !== undefined) updates.losses = Number(req.body.losses);
        if (req.body.points !== undefined) updates.points = Number(req.body.points);
        if (req.body.tournamentsPlayed !== undefined) updates.tournaments_played = Number(req.body.tournamentsPlayed);
        if (req.body.tournamentsWon !== undefined) updates.tournaments_won = Number(req.body.tournamentsWon);
      }

      updates.updated_at = new Date().toISOString();

      const { data: updatedTeam, error: updateErr } = await supabase
        .from('teams')
        .update(updates)
        .eq('id', teamId)
        .select('*')
        .single();

      if (updateErr) throw updateErr;

      const populated = await populateSupabaseTeam(updatedTeam);

      return res.status(200).json({
        success: true,
        message: 'Team updated successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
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
        message: 'Only the captain or an admin can update team details',
      });
    }

    if (req.body.teamName && req.body.teamName !== team.teamName) {
      const nameExists = await Team.findOne({ teamName: req.body.teamName });
      if (nameExists) {
        return res.status(400).json({
          success: false,
          message: 'Team name is already taken',
        });
      }
      team.teamName = req.body.teamName;
    }

    team.teamTag = req.body.teamTag || team.teamTag;
    team.game = req.body.game || team.game;
    team.description = req.body.description !== undefined ? req.body.description : team.description;
    team.logo = req.body.logo !== undefined ? req.body.logo : team.logo;

    if (req.user.role === 'admin') {
      if (req.body.wins !== undefined) team.wins = req.body.wins;
      if (req.body.losses !== undefined) team.losses = req.body.losses;
      if (req.body.points !== undefined) team.points = req.body.points;
      if (req.body.tournamentsPlayed !== undefined) team.tournamentsPlayed = req.body.tournamentsPlayed;
      if (req.body.tournamentsWon !== undefined) team.tournamentsWon = req.body.tournamentsWon;
    }

    const updatedTeam = await team.save();

    return res.status(200).json({
      success: true,
      message: 'Team updated successfully',
      data: updatedTeam,
    });
  } catch (error) {
    console.error('Update team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Delete team
// @route   DELETE /api/teams/:id
// @access  Private
const deleteTeam = async (req, res) => {
  try {
    const teamId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: team, error: fetchErr } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .maybeSingle();

      if (fetchErr || !team) {
        return res.status(404).json({
          success: false,
          message: 'Team not found',
        });
      }

      if (team.captain_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only the captain or an admin can delete the team',
        });
      }

      const { error: deleteErr } = await supabase
        .from('teams')
        .delete()
        .eq('id', teamId);

      if (deleteErr) throw deleteErr;

      return res.status(200).json({
        success: true,
        message: 'Team deleted successfully',
      });
    }

    // Fallback MongoDB Flow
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
        message: 'Only the captain or an admin can delete the team',
      });
    }

    await Team.findByIdAndDelete(teamId);

    return res.status(200).json({
      success: true,
      message: 'Team deleted successfully',
    });
  } catch (error) {
    console.error('Delete team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Add member to team
// @route   POST /api/teams/:id/members
// @access  Private
const addMember = async (req, res) => {
  try {
    const teamId = req.params.id;
    const { userId, username } = req.body;

    if (isSupabaseConfigured()) {
      let targetUserId = userId;

      if (!targetUserId && username) {
        const { data: userFound } = await supabase
          .from('users')
          .select('id')
          .ilike('username', username)
          .maybeSingle();

        if (!userFound) {
          return res.status(404).json({
            success: false,
            message: `User with username "${username}" not found`,
          });
        }
        targetUserId = userFound.id;
      }

      if (!targetUserId) {
        return res.status(400).json({
          success: false,
          message: 'Please provide user ID or username to add',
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

      // Verify captain or admin
      if (team.captain_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only the captain can add members to the team',
        });
      }

      // Check team size limit (max 6 members)
      const { count } = await supabase
        .from('team_members')
        .select('*', { count: 'exact', head: true })
        .eq('team_id', teamId);

      if (count >= 6) {
        return res.status(400).json({
          success: false,
          message: 'Team is already full (maximum 6 members)',
        });
      }

      // Check if target user is already in any team
      const { data: alreadyCaptain } = await supabase
        .from('teams')
        .select('id')
        .eq('captain_id', targetUserId)
        .maybeSingle();

      const { data: alreadyMember } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (alreadyCaptain || alreadyMember) {
        return res.status(400).json({
          success: false,
          message: 'User is already a member of a team',
        });
      }

      // Add to team_members
      await supabase.from('team_members').insert([
        {
          team_id: teamId,
          user_id: targetUserId,
        },
      ]);

      const populated = await populateSupabaseTeam(team);

      return res.status(200).json({
        success: true,
        message: 'Member added successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    let targetUserId = userId;
    if (!targetUserId && username) {
      const userFound = await User.findOne({ username });
      if (!userFound) {
        return res.status(404).json({
          success: false,
          message: `User with username "${username}" not found`,
        });
      }
      targetUserId = userFound._id;
    }

    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user ID or username to add',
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
        message: 'Only the captain can add members to the team',
      });
    }

    if (team.members.length >= 6) {
      return res.status(400).json({
        success: false,
        message: 'Team is already full (maximum 6 members)',
      });
    }

    const alreadyInTeam = await Team.findOne({
      $or: [{ captain: targetUserId }, { members: targetUserId }],
    });

    if (alreadyInTeam) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of a team',
      });
    }

    team.members.push(targetUserId);
    await team.save();

    return res.status(200).json({
      success: true,
      message: 'Member added successfully',
      data: team,
    });
  } catch (error) {
    console.error('Add member error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Remove member from team (Captain only)
// @route   DELETE /api/teams/:id/members/:userId
// @access  Private
const removeMember = async (req, res) => {
  try {
    const teamId = req.params.id;
    const userIdToRemove = req.params.userId;

    if (isSupabaseConfigured()) {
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
          message: 'Only the captain can remove members from the team',
        });
      }

      if (team.captain_id === userIdToRemove) {
        return res.status(400).json({
          success: false,
          message: 'Cannot remove the captain. To leave, delete the team or transfer captaincy.',
        });
      }

      await supabase
        .from('team_members')
        .delete()
        .eq('team_id', teamId)
        .eq('user_id', userIdToRemove);

      const populated = await populateSupabaseTeam(team);

      return res.status(200).json({
        success: true,
        message: 'Member removed successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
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
        message: 'Only the captain can remove members from the team',
      });
    }

    if (team.captain.toString() === userIdToRemove) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the captain. To leave, delete the team or transfer captaincy.',
      });
    }

    team.members = team.members.filter((memberId) => memberId.toString() !== userIdToRemove);
    await team.save();

    return res.status(200).json({
      success: true,
      message: 'Member removed successfully',
      data: team,
    });
  } catch (error) {
    console.error('Remove member error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Join team
// @route   POST /api/teams/:id/join
// @access  Private
const joinTeam = async (req, res) => {
  try {
    const teamId = req.params.id;

    if (isSupabaseConfigured()) {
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

      const { count } = await supabase
        .from('team_members')
        .select('*', { count: 'exact', head: true })
        .eq('team_id', teamId);

      if (count >= 6) {
        return res.status(400).json({
          success: false,
          message: 'Team is already full',
        });
      }

      const { data: alreadyCaptain } = await supabase
        .from('teams')
        .select('id')
        .eq('captain_id', req.user.id)
        .maybeSingle();

      const { data: alreadyMember } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (alreadyCaptain || alreadyMember) {
        return res.status(400).json({
          success: false,
          message: 'You are already in a team. Leave your current team first.',
        });
      }

      await supabase.from('team_members').insert([
        {
          team_id: teamId,
          user_id: req.user.id,
        },
      ]);

      const populated = await populateSupabaseTeam(team);

      return res.status(200).json({
        success: true,
        message: 'Joined team successfully',
        data: populated,
      });
    }

    // Fallback MongoDB Flow
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    if (team.members.length >= 6) {
      return res.status(400).json({
        success: false,
        message: 'Team is already full',
      });
    }

    const alreadyInTeam = await Team.findOne({
      $or: [{ captain: req.user._id }, { members: req.user._id }],
    });

    if (alreadyInTeam) {
      return res.status(400).json({
        success: false,
        message: 'You are already in a team. Leave your current team first.',
      });
    }

    team.members.push(req.user._id);
    await team.save();

    return res.status(200).json({
      success: true,
      message: 'Joined team successfully',
      data: team,
    });
  } catch (error) {
    console.error('Join team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Leave team
// @route   POST /api/teams/:id/leave
// @access  Private
const leaveTeam = async (req, res) => {
  try {
    const teamId = req.params.id;

    if (isSupabaseConfigured()) {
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

      const { data: membership } = await supabase
        .from('team_members')
        .select('*')
        .eq('team_id', teamId)
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (!membership) {
        return res.status(400).json({
          success: false,
          message: 'You are not a member of this team',
        });
      }

      // Check if captain
      if (team.captain_id === req.user.id) {
        const { data: otherMembers } = await supabase
          .from('team_members')
          .select('user_id')
          .eq('team_id', teamId)
          .neq('user_id', req.user.id);

        if (!otherMembers || otherMembers.length === 0) {
          // Delete entire team
          await supabase.from('teams').delete().eq('id', teamId);
          return res.status(200).json({
            success: true,
            message: 'Left team. Team deleted since you were the last member.',
          });
        } else {
          // Transfer captaincy to next member
          const newCaptainId = otherMembers[0].user_id;
          await supabase
            .from('teams')
            .update({ captain_id: newCaptainId, updated_at: new Date().toISOString() })
            .eq('id', teamId);

          await supabase
            .from('team_members')
            .delete()
            .eq('team_id', teamId)
            .eq('user_id', req.user.id);

          const { data: updatedTeam } = await supabase
            .from('teams')
            .select('*')
            .eq('id', teamId)
            .single();

          const populated = await populateSupabaseTeam(updatedTeam);

          return res.status(200).json({
            success: true,
            message: 'Left team. Captaincy transferred.',
            data: populated,
          });
        }
      } else {
        // Normal member
        await supabase
          .from('team_members')
          .delete()
          .eq('team_id', teamId)
          .eq('user_id', req.user.id);

        const populated = await populateSupabaseTeam(team);

        return res.status(200).json({
          success: true,
          message: 'Left team successfully',
          data: populated,
        });
      }
    }

    // Fallback MongoDB Flow
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    const isMember = team.members.some((memberId) => memberId.toString() === req.user.id);
    if (!isMember) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this team',
      });
    }

    if (team.captain.toString() === req.user.id) {
      if (team.members.length === 1) {
        await Team.findByIdAndDelete(teamId);
        return res.status(200).json({
          success: true,
          message: 'Left team. Team deleted since you were the last member.',
        });
      } else {
        team.members = team.members.filter((memberId) => memberId.toString() !== req.user.id);
        team.captain = team.members[0];
        await team.save();
        return res.status(200).json({
          success: true,
          message: 'Left team. Captaincy transferred to ' + team.captain,
          data: team,
        });
      }
    } else {
      team.members = team.members.filter((memberId) => memberId.toString() !== req.user.id);
      await team.save();
      return res.status(200).json({
        success: true,
        message: 'Left team successfully',
        data: team,
      });
    }
  } catch (error) {
    console.error('Leave team error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  addMember,
  removeMember,
  joinTeam,
  leaveTeam,
};
