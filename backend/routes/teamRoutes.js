const express = require('express');
const router = express.Router();
const {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  addMember,
  removeMember,
  joinTeam,
  leaveTeam,
} = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createTeam)
  .get(getTeams);

router.route('/:id')
  .get(getTeamById)
  .put(protect, updateTeam)
  .delete(protect, deleteTeam);

router.post('/:id/members', protect, addMember);
router.delete('/:id/members/:userId', protect, removeMember);
router.post('/:id/join', protect, joinTeam);
router.post('/:id/leave', protect, leaveTeam);

module.exports = router;
