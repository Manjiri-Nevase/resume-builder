// ============================================================
// Auth Routes — Register, Login, Profile, Theme
// ============================================================
const express = require('express');
const router = express.Router();
const { register, login, getMe, updateTheme, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.put('/theme', protect, updateTheme);
router.put('/profile', protect, updateProfile);

module.exports = router;
