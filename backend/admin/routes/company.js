const express = require('express');
const router = express.Router();
const companyController = require("../controllers/companyController");
const { authenticateToken } = require('../../middleware/auth');

router.get("/departments",authenticateToken,companyController.getDepartments)
router.get("/designations",authenticateToken,companyController.getDesignation)

module.exports = router