const { pool } = require('../config/database');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'receipt-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and PDF files are allowed'));
    }
  }
});

const submitReimbursement = async (req, res) => {
  try {
    const { category, amount, description, date_incurred } = req.body;
    const employeeId = req.user.id;
    const receiptUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.execute(`
      INSERT INTO reimbursements 
      (employee_id, category, amount, description, receipt_url, date_incurred) 
      VALUES (?, ?, ?, ?, ?, ?)
    `, [employeeId, category, amount, description, receiptUrl, date_incurred]);

    res.json({
      success: true,
      message: 'Reimbursement submitted successfully',
      data: {
        id: result.insertId,
        receipt_url: receiptUrl
      }
    });

  } catch (error) {
    console.error('Submit reimbursement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getReimbursements = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { status, category, limit = 20 } = req.query;

    let query = `
      SELECT 
        r.id, r.category, r.amount, r.description, r.receipt_url,
        r.date_incurred, r.status, r.comments, r.created_at,
        CONCAT(e.first_name, ' ', e.last_name) as approved_by_name,
        r.approved_at
      FROM reimbursements r
      LEFT JOIN employees e ON r.approved_by = e.id
      WHERE r.employee_id = ?
    `;
    
    let params = [employeeId];

    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    if (category) {
      query += ' AND r.category = ?';
      params.push(category);
    }

    query += ' ORDER BY r.created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const [reimbursements] = await pool.execute(query, params);

    res.json({
      success: true,
      data: reimbursements
    });

  } catch (error) {
    console.error('Get reimbursements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getReimbursementDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user.id;

    const [reimbursement] = await pool.execute(`
      SELECT 
        r.*,
        CONCAT(e.first_name, ' ', e.last_name) as approved_by_name
      FROM reimbursements r
      LEFT JOIN employees e ON r.approved_by = e.id
      WHERE r.id = ? AND r.employee_id = ?
    `, [id, employeeId]);

    if (reimbursement.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reimbursement not found'
      });
    }

    res.json({
      success: true,
      data: reimbursement[0]
    });

  } catch (error) {
    console.error('Get reimbursement details error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const updateReimbursement = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, description, date_incurred } = req.body;
    const employeeId = req.user.id;

    // Check if reimbursement exists and is pending
    const [existing] = await pool.execute(
      'SELECT status FROM reimbursements WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reimbursement not found'
      });
    }

    if (existing[0].status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only update pending reimbursements'
      });
    }

    const receiptUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    
    let query = 'UPDATE reimbursements SET category = ?, amount = ?, description = ?, date_incurred = ?, updated_at = NOW()';
    let params = [category, amount, description, date_incurred];

    if (receiptUrl) {
      query += ', receipt_url = ?';
      params.push(receiptUrl);
    }

    query += ' WHERE id = ? AND employee_id = ?';
    params.push(id, employeeId);

    await pool.execute(query, params);

    res.json({
      success: true,
      message: 'Reimbursement updated successfully'
    });

  } catch (error) {
    console.error('Update reimbursement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const deleteReimbursement = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user.id;

    // Check if reimbursement exists and is pending
    const [existing] = await pool.execute(
      'SELECT status FROM reimbursements WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reimbursement not found'
      });
    }

    if (existing[0].status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only delete pending reimbursements'
      });
    }

    await pool.execute(
      'DELETE FROM reimbursements WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    res.json({
      success: true,
      message: 'Reimbursement deleted successfully'
    });

  } catch (error) {
    console.error('Delete reimbursement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getReimbursementStats = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const year = req.query.year || new Date().getFullYear();

    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_claims,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_claims,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_claims,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_claims,
        SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_claims,
        SUM(CASE WHEN status IN ('approved', 'paid') THEN amount ELSE 0 END) as total_approved_amount,
        SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) as pending_amount
      FROM reimbursements 
      WHERE employee_id = ? AND YEAR(created_at) = ?
    `, [employeeId, year]);

    const [categoryStats] = await pool.execute(`
      SELECT 
        category,
        COUNT(*) as count,
        SUM(amount) as total_amount
      FROM reimbursements 
      WHERE employee_id = ? AND YEAR(created_at) = ?
      GROUP BY category
      ORDER BY total_amount DESC
    `, [employeeId, year]);

    res.json({
      success: true,
      data: {
        year,
        overall_stats: stats[0],
        category_breakdown: categoryStats
      }
    });

  } catch (error) {
    console.error('Get reimbursement stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  upload,
  submitReimbursement,
  getReimbursements,
  getReimbursementDetails,
  updateReimbursement,
  deleteReimbursement,
  getReimbursementStats
};