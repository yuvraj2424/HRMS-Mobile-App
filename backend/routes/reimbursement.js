const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { validateReimbursement } = require('../middleware/validation');
const {
  upload,
  submitReimbursement,
  getReimbursements,
  getReimbursementDetails,
  updateReimbursement,
  deleteReimbursement,
  getReimbursementStats
} = require('../controllers/reimbursementController');

// POST /api/reimbursement/submit
router.post('/submit', authenticateToken, upload.single('receipt'), validateReimbursement, submitReimbursement);

// GET /api/reimbursement
router.get('/', authenticateToken, getReimbursements);

// GET /api/reimbursement/stats
router.get('/stats', authenticateToken, getReimbursementStats);

// GET /api/reimbursement/:id
router.get('/:id', authenticateToken, getReimbursementDetails);

// PUT /api/reimbursement/:id
router.put('/:id', authenticateToken, upload.single('receipt'), validateReimbursement, updateReimbursement);

// DELETE /api/reimbursement/:id
router.delete('/:id', authenticateToken, deleteReimbursement);

module.exports = router;