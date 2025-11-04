const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticateToken } = require('../../middleware/auth');

router.get('/',authenticateToken, attendanceController.getAttendanceByPeriod);
router.post('/',authenticateToken, attendanceController.createAttendance);
router.post('/bulk',authenticateToken, attendanceController.bulkImportAttendance);

module.exports = router;
