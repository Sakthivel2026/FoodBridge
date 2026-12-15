const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  switchRole,
} = require('../controllers/authController');
const { protect, loginRateLimiter } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', loginRateLimiter, login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.patch('/change-password', protect, changePassword);
router.post('/switch-role', protect, switchRole);

module.exports = router;
