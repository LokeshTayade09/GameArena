const express = require('express');
const router = express.Router();
const { getTournamentLeaderboard } = require('../controllers/leaderboardController');

router.get('/:tournamentId', getTournamentLeaderboard);

module.exports = router;
