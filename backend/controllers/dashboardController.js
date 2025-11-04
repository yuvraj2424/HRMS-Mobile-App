const { pool } = require('../config/database');
const moment = require('moment');

const getDashboardData = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = moment().format('YYYY-MM-DD');
    const currentMonth = moment().month() + 1;
    const currentYear = moment().year();

    // Get today's attendance
    const [todayAttendance] = await pool.execute(
      'SELECT check_in_time, check_out_time, total_hours, status FROM attendance WHERE employee_id = ? AND date = ?',
      [employeeId, today]
    );

    // Get this week's stats
    const weekStart = moment().startOf('week').format('YYYY-MM-DD');
    const weekEnd = moment().endOf('week').format('YYYY-MM-DD');
    
    const [weekStats] = await pool.execute(`
      SELECT 
        COUNT(*) as days_worked,
        SUM(total_hours) as total_hours,
        AVG(total_hours) as avg_hours
      FROM attendance 
      WHERE employee_id = ? AND date BETWEEN ? AND ? AND status = 'present'
    `, [employeeId, weekStart, weekEnd]);

    // Get leave balance
    const [leaveBalance] = await pool.execute(`
      SELECT 
        lt.name as leave_type,
        lb.remaining_days
      FROM leave_balance lb
      JOIN leave_types lt ON lb.leave_type_id = lt.id
      WHERE lb.employee_id = ? AND lb.year = ?
      ORDER BY lb.remaining_days DESC
      LIMIT 1
    `, [employeeId, currentYear]);

    // Get pending reimbursements count
    const [pendingClaims] = await pool.execute(
      'SELECT COUNT(*) as count FROM reimbursements WHERE employee_id = ? AND status = "pending"',
      [employeeId]
    );

    // Get recent notifications
    const [notifications] = await pool.execute(
      'SELECT title, message, type, created_at FROM notifications WHERE employee_id = ? ORDER BY created_at DESC LIMIT 5',
      [employeeId]
    );

    // Get current month payroll
    const [currentPayroll] = await pool.execute(
      'SELECT net_salary, status FROM payroll WHERE employee_id = ? AND month = ? AND year = ?',
      [employeeId, currentMonth, currentYear]
    );

    res.json({
      success: true,
      data: {
        today_attendance: todayAttendance[0] || null,
        week_stats: weekStats[0],
        leave_balance: leaveBalance[0] || null,
        pending_claims: pendingClaims[0].count,
        current_payroll: currentPayroll[0] || null,
        notifications: notifications
      }
    });

  } catch (error) {
    console.error('Get dashboard data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const company_id = req.user.company_id;

    const [announcements] = await pool.execute(`
      SELECT 
        a.id, a.title, a.description, a.type, a.is_urgent, a.created_at,
        CONCAT(e.first_name, ' ', e.last_name) as created_by_name
      FROM announcements a
      JOIN employees e ON a.created_by = e.id
      WHERE a.is_active = TRUE 
      AND a.target_audience = 'all' and a.company_id = ?
      ORDER BY a.is_urgent DESC, a.created_at DESC
      LIMIT ?
    `, [company_id, parseInt(limit)]);

    res.json({
      success: true,
      data: announcements
    });

  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getNotifications = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { limit = 20, unread_only = false } = req.query;

    let query = `
      SELECT id, title, message, type, is_read, priority, created_at
      FROM notifications 
      WHERE employee_id = ?
    `;
    let params = [employeeId];

    if (unread_only === 'true') {
      query += ' AND is_read = FALSE';
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const [notifications] = await pool.execute(query, params);

    // Get unread count
    const [unreadCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM notifications WHERE employee_id = ? AND is_read = FALSE',
      [employeeId]
    );

    res.json({
      success: true,
      data: {
        notifications,
        unread_count: unreadCount[0].count
      }
    });

  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user.id;

    await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    res.json({
      success: true,
      message: 'Notification marked as read'
    });

  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const markAllNotificationsAsRead = async (req, res) => {
  try {
    const employeeId = req.user.id;

    await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE employee_id = ? AND is_read = FALSE',
      [employeeId]
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });

  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getDashboardData,
  getAnnouncements,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
};