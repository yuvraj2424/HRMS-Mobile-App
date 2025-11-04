const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { validateAttendance } = require('../middleware/validation');
const {
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceStats
} = require('../controllers/attendanceController');

// POST /api/attendance/check-in
router.post('/check-in', authenticateToken, validateAttendance, checkIn);

// POST /api/attendance/check-out
router.post('/check-out', authenticateToken, checkOut);

// GET /api/attendance
router.get('/', authenticateToken, getAttendance);

// GET /api/attendance/stats
router.get('/stats', authenticateToken, getAttendanceStats);

module.exports = router;