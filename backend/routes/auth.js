const express = require('express');
const router = express.Router();
const { validateLogin } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const { login, getProfile, changePassword, generatePassword } = require('../controllers/authController');

// POST /api/auth/login
router.post('/login', validateLogin, login);

// GET /api/auth/profile
router.get('/profile', authenticateToken, getProfile);

router.post('/generate-password', generatePassword);
// POST /api/auth/change-password
router.post('/change-password', authenticateToken, changePassword);

module.exports = router;