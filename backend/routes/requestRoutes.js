const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getDonorRequests,
  getRequestById,
  decideRequest,
  cancelRequest,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

router.use(protect);

router.post('/', authorize('ngo'), createRequest);
router.get('/my', authorize('ngo'), getMyRequests);
router.get('/donor', authorize('donor'), getDonorRequests);
router.get('/:id', validateObjectId('id'), getRequestById);
router.patch(
  '/:id/decision',
  validateObjectId('id'),
  authorize('donor', 'admin'),
  decideRequest
);
router.patch(
  '/:id/cancel',
  validateObjectId('id'),
  authorize('ngo'),
  cancelRequest
);

module.exports = router;
