const express = require('express');
const router = express.Router();
const {
  getMyTasks,
  getOpportunities,
  acceptOpportunity,
  getEarnings,
  getTaskById,
  updateTaskStatus,
} = require('../controllers/volunteerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

router.use(protect, authorize('volunteer'));

router.get('/opportunities', getOpportunities);
router.get('/earnings', getEarnings);
router.get('/tasks', getMyTasks);
router.post('/tasks/:id/accept', validateObjectId('id'), acceptOpportunity);
router.get('/tasks/:id', validateObjectId('id'), getTaskById);
router.patch('/tasks/:id/status', validateObjectId('id'), updateTaskStatus);

module.exports = router;
