const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getUserById,
  toggleUserStatus,
  updateUserRole,
  createAdmin,
  getAllDonations,
  deleteDonation,
  getAllRequests,
  getVolunteers,
  assignVolunteer,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.post('/users/create-admin', createAdmin);
router.get('/users/:id', validateObjectId('id'), getUserById);
router.patch('/users/:id/status', validateObjectId('id'), toggleUserStatus);
router.patch('/users/:id/role', validateObjectId('id'), updateUserRole);
router.get('/donations', getAllDonations);
router.delete('/donations/:id', validateObjectId('id'), deleteDonation);
router.get('/requests', getAllRequests);
router.get('/volunteers', getVolunteers);
router.patch(
  '/requests/:id/assign-volunteer',
  validateObjectId('id'),
  assignVolunteer
);

module.exports = router;
