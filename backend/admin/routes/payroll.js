const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const { authenticateToken } = require('../../middleware/auth');

router.get('/',authenticateToken, payrollController.getPayrollByPeriod);
router.get('/salary-slip',authenticateToken, payrollController.getPayrollByEmployeeAndPeriod);
router.get('/settings',authenticateToken, payrollController.getCompanySettings);
router.get('/:id',authenticateToken, payrollController.getPayrollById);
router.post('/process',authenticateToken, payrollController.processSalary);
router.put('/settings',authenticateToken, payrollController.updateCompanySettings);

module.exports = router;
