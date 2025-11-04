const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getPayrollHistory,
  getPayrollDetails,
  getCurrentPayroll,
  getYearToDateSummary,
  downloadPayslip
} = require('../controllers/payrollController');

// GET /api/payroll/history
router.get('/history', authenticateToken, getPayrollHistory);

// GET /api/payroll/current
router.get('/current', authenticateToken, getCurrentPayroll);

// GET /api/payroll/ytd-summary
router.get('/ytd-summary', authenticateToken, getYearToDateSummary);

// GET /api/payroll/:id
router.get('/:id', authenticateToken, getPayrollDetails);

// GET /api/payroll/:id/download
router.get('/:id/download', authenticateToken, downloadPayslip);

module.exports = router;