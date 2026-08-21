const { supabase, isSupabaseConfigured } = require('../config/supabase');
const Tournament = require('../models/Tournament');
const { calculateLeaderboard } = require('../utils/leaderboard');

// @desc    Get leaderboard for a tournament
// @route   GET /api/leaderboard/:tournamentId
// @access  Public
const getTournamentLeaderboard = async (req, res) => {
  try {
    const tournamentId = req.params.tournamentId;

    if (isSupabaseConfigured()) {
      const { data: tournament, error } = await supabase
        .from('tournaments')
        .select('id')
        .eq('id', tournamentId)
        .maybeSingle();

      if (error || !tournament) {
        return res.status(404).json({
          success: false,
          message: 'Tournament not found',
        });
      }

      const leaderboard = await calculateLeaderboard(tournamentId, []);

      return res.status(200).json({
        success: true,
        data: leaderboard,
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

    const leaderboard = await calculateLeaderboard(
      tournament._id,
      tournament.participatingTeams
    );

    return res.status(200).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = { getTournamentLeaderboard };
