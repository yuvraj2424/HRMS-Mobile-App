const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const [users] = await pool.execute(
      `SELECT e.id, e.company_id, e.employee_id, e.email, e.password, e.first_name, e.last_name, 
              e.status, d.department_name, des.designation_name,
              c.company_name, c.company_code
       FROM employees as e
       LEFT JOIN company_departments d ON e.department_id = d.id
       LEFT JOIN company_designations des ON e.designation_id = des.id
       LEFT JOIN companies c ON e.company_id = c.id
       WHERE e.email = ? AND e.status = 'active'`,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = users[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    // Remove password from response
    delete user.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const [users] = await pool.execute(
      `SELECT e.id, e.company_id, e.employee_id, e.email, e.first_name, e.last_name, 
              e.phone, e.address, e.date_of_birth, e.date_of_joining, e.salary,
              e.pan_number, e.bank_account, e.profile_image, e.status, e.created_at,
              e.emergency_contact_name, e.emergency_contact_phone, e.blood_group, e.marital_status,
              d.department_name, des.designation_name, c.company_name, c.company_code,
              CONCAT(m.first_name, ' ', m.last_name) as manager_name
       FROM employees as e
       LEFT JOIN company_departments d ON e.department_id = d.id
       LEFT JOIN company_designations des ON e.designation_id = des.id
       LEFT JOIN companies c ON e.company_id = c.id
       LEFT JOIN employees m ON e.manager_id = m.id
       WHERE e.id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: users[0]
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get current password
    const [users] = await pool.execute(
      'SELECT password FROM employees WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, users[0].password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.execute(
      'UPDATE employees SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedNewPassword, req.user.id]
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const generatePassword = async (req, res) => {
  try {
    const {  newPassword } = req.body;
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    res.json({
      success: true,
      password: hashedNewPassword
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  login,
  getProfile,
  changePassword,
  generatePassword
};