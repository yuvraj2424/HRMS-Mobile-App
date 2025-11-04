const { pool } = require('../config/database');
const moment = require('moment');

const getLeaveTypes = async (req, res) => {
  try {
    const [leaveTypes] = await pool.execute(
      'SELECT id, name, days_allowed, carry_forward FROM leave_types ORDER BY name'
    );

    res.json({
      success: true,
      data: leaveTypes
    });

  } catch (error) {
    console.error('Get leave types error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getLeaveBalance = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const year = req.query.year || new Date().getFullYear();

    const [balance] = await pool.execute(`
      SELECT 
        lb.id,
        lt.name as leave_type,
        lb.allocated_days,
        lb.used_days,
        lb.remaining_days,
        lb.year
      FROM leave_balance lb
      JOIN leave_types lt ON lb.leave_type_id = lt.id
      WHERE lb.employee_id = ? AND lb.year = ?
      ORDER BY lt.name
    `, [employeeId, year]);

    res.json({
      success: true,
      data: balance
    });

  } catch (error) {
    console.error('Get leave balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const applyLeave = async (req, res) => {
  try {
    const { leave_type_id, from_date, to_date, reason } = req.body;
    const employeeId = req.user.id;

    // Calculate days requested
    const fromDate = moment(from_date);
    const toDate = moment(to_date);
    const daysRequested = toDate.diff(fromDate, 'days') + 1;

    // Check leave balance
    const [balance] = await pool.execute(
      'SELECT remaining_days FROM leave_balance WHERE employee_id = ? AND leave_type_id = ? AND year = ?',
      [employeeId, leave_type_id, new Date().getFullYear()]
    );

    if (balance.length === 0 || balance[0].remaining_days < daysRequested) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient leave balance'
      });
    }

    // Check for overlapping leave applications
    const [overlapping] = await pool.execute(`
      SELECT id FROM leave_applications 
      WHERE employee_id = ? 
      AND status IN ('pending', 'approved')
      AND (
        (from_date <= ? AND to_date >= ?) OR
        (from_date <= ? AND to_date >= ?) OR
        (from_date >= ? AND to_date <= ?)
      )
    `, [employeeId, from_date, from_date, to_date, to_date, from_date, to_date]);

    if (overlapping.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Leave application overlaps with existing application'
      });
    }

    // Create leave application
    const [result] = await pool.execute(`
      INSERT INTO leave_applications 
      (employee_id, leave_type_id, from_date, to_date, days_requested, reason) 
      VALUES (?, ?, ?, ?, ?, ?)
    `, [employeeId, leave_type_id, from_date, to_date, daysRequested, reason]);

    res.json({
      success: true,
      message: 'Leave application submitted successfully',
      data: {
        id: result.insertId,
        days_requested: daysRequested
      }
    });

  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getLeaveApplications = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { status, limit = 20 } = req.query;

    let query = `
      SELECT 
        la.id,
        lt.name as leave_type,
        la.from_date,
        la.to_date,
        la.days_requested,
        la.reason,
        la.status,
        la.comments,
        la.created_at,
        CONCAT(e.first_name, ' ', e.last_name) as approved_by_name,
        la.approved_at
      FROM leave_applications la
      JOIN leave_types lt ON la.leave_type_id = lt.id
      LEFT JOIN employees e ON la.approved_by = e.id
      WHERE la.employee_id = ?
    `;
    
    let params = [employeeId];

    if (status) {
      query += ' AND la.status = ?';
      params.push(status);
    }

    query += ' ORDER BY la.created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const [applications] = await pool.execute(query, params);

    res.json({
      success: true,
      data: applications
    });

  } catch (error) {
    console.error('Get leave applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const cancelLeaveApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user.id;

    // Check if application exists and belongs to user
    const [application] = await pool.execute(
      'SELECT status FROM leave_applications WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    if (application.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Leave application not found'
      });
    }

    if (application[0].status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only cancel pending applications'
      });
    }

    // Update status to cancelled (we'll add this status to enum)
    await pool.execute(
      'DELETE FROM leave_applications WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    res.json({
      success: true,
      message: 'Leave application cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel leave application error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getLeaveTypes,
  getLeaveBalance,
  applyLeave,
  getLeaveApplications,
  cancelLeaveApplication
};