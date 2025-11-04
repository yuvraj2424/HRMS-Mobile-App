const { pool } = require('../config/database');
const moment = require('moment');

const checkIn = async (req, res) => {
  try {
    const { date, location } = req.body;
    const { id: employeeId, company_id: companyId } = req.user;
    const checkInTime = moment().format('HH:mm:ss');
    const attendanceDate = date || moment().format('YYYY-MM-DD');

    // Check if already checked in today
    const [existing] = await pool.execute(
      'SELECT id, check_in_time FROM attendance WHERE company_id = ? AND employee_id = ? AND date = ?',
      [companyId, employeeId, attendanceDate]
    );

    if (existing.length > 0 && existing[0].check_in_time) {
      return res.status(400).json({
        success: false,
        message: 'Already checked in today'
      });
    }

    if (existing.length > 0) {
      // Update existing record
      await pool.execute(
        'UPDATE attendance SET check_in_time = ?, location = ?, status = ?, updated_at = NOW() WHERE id = ?',
        [checkInTime, location || 'Office', 'present', existing[0].id]
      );
    } else {
      // Create new record
      await pool.execute(
        `INSERT INTO attendance (company_id, employee_id, date, check_in_time, location, status) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [companyId, employeeId, attendanceDate, checkInTime, location || 'Office', 'present']
      );
    }

    res.json({
      success: true,
      message: 'Checked in successfully',
      data: {
        check_in_time: checkInTime,
        date: attendanceDate,
        location: location || 'Office'
      }
    });

  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const checkOut = async (req, res) => {
  try {
    const { id: employeeId, company_id: companyId } = req.user;
    const checkOutTime = moment().format('HH:mm:ss');
    const today = moment().format('YYYY-MM-DD');

    // Find today's attendance record
    const [attendance] = await pool.execute(
      'SELECT id, check_in_time FROM attendance WHERE company_id = ? AND employee_id = ? AND date = ?',
      [companyId, employeeId, today]
    );

    if (attendance.length === 0 || !attendance[0].check_in_time) {
      return res.status(400).json({
        success: false,
        message: 'Please check in first'
      });
    }

    // Calculate total hours
    const checkInTime = moment(attendance[0].check_in_time, 'HH:mm:ss');
    const checkOutMoment = moment(checkOutTime, 'HH:mm:ss');
    const totalHours = checkOutMoment.diff(checkInTime, 'hours', true);

    await pool.execute(
      'UPDATE attendance SET check_out_time = ?, total_hours = ?, updated_at = NOW() WHERE id = ?',
      [checkOutTime, totalHours.toFixed(2), attendance[0].id]
    );

    res.json({
      success: true,
      message: 'Checked out successfully',
      data: {
        check_out_time: checkOutTime,
        total_hours: totalHours.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getAttendance = async (req, res) => {
  try {
    const { id: employeeId, company_id: companyId } = req.user;
    const { startDate, endDate, limit = 30 } = req.query;

    let query = `
      SELECT date, check_in_time, check_out_time, total_hours, status, location, notes
      FROM attendance 
      WHERE company_id = ? AND employee_id = ?
    `;
    let params = [companyId, employeeId];

    if (startDate && endDate) {
      query += ' AND date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    query += ' ORDER BY date DESC LIMIT ?';
    params.push(parseInt(limit));

    const [attendance] = await pool.execute(query, params);

    res.json({
      success: true,
      data: attendance
    });

  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getAttendanceStats = async (req, res) => {
  try {
    const { id: employeeId, company_id: companyId } = req.user;
    const { period = 'month' } = req.query;

    let startDate, endDate;
    
    switch (period) {
      case 'week':
        startDate = moment().startOf('week').format('YYYY-MM-DD');
        endDate = moment().endOf('week').format('YYYY-MM-DD');
        break;
      case 'month':
        startDate = moment().startOf('month').format('YYYY-MM-DD');
        endDate = moment().endOf('month').format('YYYY-MM-DD');
        break;
      case 'quarter':
        startDate = moment().startOf('quarter').format('YYYY-MM-DD');
        endDate = moment().endOf('quarter').format('YYYY-MM-DD');
        break;
      case 'year':
        startDate = moment().startOf('year').format('YYYY-MM-DD');
        endDate = moment().endOf('year').format('YYYY-MM-DD');
        break;
      default:
        startDate = moment().startOf('month').format('YYYY-MM-DD');
        endDate = moment().endOf('month').format('YYYY-MM-DD');
    }

    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days,
        SUM(CASE WHEN status = 'half_day' THEN 1 ELSE 0 END) as half_days,
        ROUND(AVG(total_hours), 2) as avg_hours,
        ROUND(SUM(total_hours), 2) as total_hours
      FROM attendance 
      WHERE company_id = ? AND employee_id = ? AND date BETWEEN ? AND ?
    `, [companyId, employeeId, startDate, endDate]);

    const [todayAttendance] = await pool.execute(
      'SELECT check_in_time, check_out_time, total_hours, status FROM attendance WHERE company_id = ? AND employee_id = ? AND date = ?',
      [companyId, employeeId, moment().format('YYYY-MM-DD')]
    );

    res.json({
      success: true,
      data: {
        period,
        start_date: startDate,
        end_date: endDate,
        stats: stats[0],
        today: todayAttendance[0] || null
      }
    });

  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceStats
};