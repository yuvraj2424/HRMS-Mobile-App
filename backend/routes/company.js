const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getCompanies,
  getCompanyDetails,
  getCompanyEmployees,
  getCompanyDepartments,
  getCompanyDesignations,
  getCompanyLeaveTypes,
  getCompanyHolidays,
  getCompanySettings,
  getCompanyStats
} = require('../controllers/companyController');

// GET /api/company - Get all companies
router.get('/', authenticateToken, getCompanies);

// GET /api/company/:id - Get company details
router.get('/:id', authenticateToken, getCompanyDetails);

// GET /api/company/:id/employees - Get company employees
router.get('/:id/employees', authenticateToken, getCompanyEmployees);

// GET /api/company/:id/departments - Get company departments
router.get('/:id/departments', authenticateToken, getCompanyDepartments);

// GET /api/company/:id/designations - Get company designations
router.get('/:id/designations', authenticateToken, getCompanyDesignations);

// GET /api/company/:id/leave-types - Get company leave types
router.get('/:id/leave-types', authenticateToken, getCompanyLeaveTypes);

// GET /api/company/:id/holidays - Get company holidays
router.get('/:id/holidays', authenticateToken, getCompanyHolidays);

// GET /api/company/:id/settings - Get company settings
router.get('/:id/settings', authenticateToken, getCompanySettings);

// GET /api/company/:id/stats - Get company statistics
router.get('/:id/stats', authenticateToken, getCompanyStats);

module.exports = router;