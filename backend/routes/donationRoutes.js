const express = require('express');
const router = express.Router();
const {
  createDonation,
  getAvailableDonations,
  getPublicDonations,
  getPublicStats,
  getMyDonations,
  getDonationById,
  updateDonation,
  cancelDonation,
} = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

router.get('/public', getPublicDonations);
router.get('/stats', getPublicStats);

router.use(protect);

router.post('/', authorize('donor'), createDonation);
router.get('/available', authorize('ngo', 'admin'), getAvailableDonations);
router.get('/my', authorize('donor'), getMyDonations);
router.get('/:id', validateObjectId('id'), getDonationById);
router.put('/:id', validateObjectId('id'), authorize('donor'), updateDonation);
router.patch(
  '/:id/cancel',
  validateObjectId('id'),
  authorize('donor'),
  cancelDonation
);

module.exports = router;
