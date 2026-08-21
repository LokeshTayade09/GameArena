const express = require('express');
const router = express.Router();
const {
  createTournament,
  getTournaments,
  getTournamentById,
  updateTournament,
  deleteTournament,
  registerTeam,
  removeTeam,
  startTournament,
  completeTournament,
} = require('../controllers/tournamentController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.route('/')
  .post(protect, admin, createTournament)
  .get(getTournaments);

router.route('/:id')
  .get(getTournamentById)
  .put(protect, admin, updateTournament)
  .delete(protect, admin, deleteTournament);

router.post('/:id/register', protect, registerTeam);
router.delete('/:id/teams/:teamId', protect, removeTeam);
router.post('/:id/start', protect, admin, startTournament);
router.post('/:id/complete', protect, admin, completeTournament);

module.exports = router;
