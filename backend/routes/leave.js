const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { validateLeaveApplication } = require('../middleware/validation');
const {
  getLeaveTypes,
  getLeaveBalance,
  applyLeave,
  getLeaveApplications,
  cancelLeaveApplication
} = require('../controllers/leaveController');

// GET /api/leave/types
router.get('/types', authenticateToken, getLeaveTypes);

// GET /api/leave/balance
router.get('/balance', authenticateToken, getLeaveBalance);

// POST /api/leave/apply
router.post('/apply', authenticateToken, validateLeaveApplication, applyLeave);

// GET /api/leave/applications
router.get('/applications', authenticateToken, getLeaveApplications);

// DELETE /api/leave/applications/:id
router.delete('/applications/:id', authenticateToken, cancelLeaveApplication);

module.exports = router;