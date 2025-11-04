const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticateToken } = require('../../middleware/auth');

router.get('/',authenticateToken, employeeController.getAllEmployees);
router.get('/:id',authenticateToken, employeeController.getEmployeeById);
router.post('/',authenticateToken, employeeController.createEmployees);
router.post('/bulk',authenticateToken, employeeController.createEmployees);
router.patch('/:id',authenticateToken, employeeController.updateEmployee);
router.delete('/:id',authenticateToken, employeeController.deleteEmployee);

module.exports = router;
