const bcrypt = require('bcryptjs');
const { supabase, isSupabaseConfigured } = require('../config/supabase');
const User = require('../models/User');
const { formatUser } = require('../utils/supabaseHelper');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    if (isSupabaseConfigured()) {
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return res.status(200).json({
        success: true,
        data: (users || []).map(formatUser),
      });
    }

    // Fallback MongoDB Flow
    const users = await User.find({}).select('-password');
    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error || !user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      return res.status(200).json({
        success: true,
        data: formatUser(user),
      });
    }

    // Fallback MongoDB Flow
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: existingUser, error: fetchErr } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (fetchErr || !existingUser) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Verify permission: User updating themselves OR Admin
      if (req.user.id !== existingUser.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this profile',
        });
      }

      const updates = {};
      if (req.body.name) updates.name = req.body.name;
      if (req.body.username) updates.username = req.body.username;
      if (req.body.email) updates.email = req.body.email.toLowerCase();
      if (req.body.gamingId) updates.gaming_id = req.body.gamingId;
      if (req.body.game) updates.game = req.body.game;
      if (req.body.profileImage !== undefined) updates.profile_image = req.body.profileImage;

      // Admin only overrides
      if (req.user.role === 'admin') {
        if (req.body.role) updates.role = req.body.role;
        if (req.body.matchesPlayed !== undefined) updates.matches_played = Number(req.body.matchesPlayed);
        if (req.body.matchesWon !== undefined) updates.matches_won = Number(req.body.matchesWon);
        if (req.body.matchesLost !== undefined) updates.matches_lost = Number(req.body.matchesLost);
        if (req.body.tournamentWins !== undefined) updates.tournament_wins = Number(req.body.tournamentWins);
        if (req.body.totalPoints !== undefined) updates.total_points = Number(req.body.totalPoints);
      }

      if (req.body.password) {
        if (req.body.password.length < 6) {
          return res.status(400).json({
            success: false,
            message: 'Password must be at least 6 characters long',
          });
        }
        const salt = await bcrypt.genSalt(10);
        updates.password_hash = await bcrypt.hash(req.body.password, salt);
      }

      updates.updated_at = new Date().toISOString();

      const { data: updatedUser, error: updateErr } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select('*')
        .single();

      if (updateErr) {
        throw updateErr;
      }

      return res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: formatUser(updatedUser),
      });
    }

    // Fallback MongoDB Flow
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (req.user.id !== user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile',
      });
    }

    user.name = req.body.name || user.name;
    user.username = req.body.username || user.username;
    user.email = req.body.email || user.email;
    user.gamingId = req.body.gamingId || user.gamingId;
    user.game = req.body.game || user.game;
    user.profileImage = req.body.profileImage || user.profileImage;

    if (req.user.role === 'admin') {
      user.role = req.body.role || user.role;
      if (req.body.matchesPlayed !== undefined) user.matchesPlayed = req.body.matchesPlayed;
      if (req.body.matchesWon !== undefined) user.matchesWon = req.body.matchesWon;
      if (req.body.matchesLost !== undefined) user.matchesLost = req.body.matchesLost;
      if (req.body.tournamentWins !== undefined) user.tournamentWins = req.body.tournamentWins;
      if (req.body.totalPoints !== undefined) user.totalPoints = req.body.totalPoints;
    }

    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long',
        });
      }
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
        gamingId: updatedUser.gamingId,
        game: updatedUser.game,
        profileImage: updatedUser.profileImage,
        role: updatedUser.role,
        matchesPlayed: updatedUser.matchesPlayed,
        matchesWon: updatedUser.matchesWon,
        matchesLost: updatedUser.matchesLost,
        tournamentWins: updatedUser.tournamentWins,
        totalPoints: updatedUser.totalPoints,
      },
    });
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (isSupabaseConfigured()) {
      const { data: existingUser, error: fetchErr } = await supabase
        .from('users')
        .select('id')
        .eq('id', userId)
        .maybeSingle();

      if (fetchErr || !existingUser) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      if (req.user.id !== existingUser.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this user',
        });
      }

      const { error: deleteErr } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (deleteErr) {
        throw deleteErr;
      }

      return res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    }

    // Fallback MongoDB Flow
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (req.user.id !== user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this user',
      });
    }

    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
