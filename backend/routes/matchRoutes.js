const express = require('express');
const router = express.Router();
const {
  createMatch,
  getMatches,
  getMatchById,
  updateMatch,
  submitResult,
  verifyResult,
} = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.route('/')
  .post(protect, admin, createMatch)
  .get(getMatches);

router.route('/:id')
  .get(getMatchById)
  .put(protect, admin, updateMatch);

router.post('/:id/result', protect, submitResult);
router.post('/:id/verify', protect, admin, verifyResult);

module.exports = router;
