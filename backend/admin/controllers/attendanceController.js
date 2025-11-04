const { pool } = require('../../config/database');

const getAttendanceByPeriod = async (req, res) => {
  try {
    const { month, year } = req.query;
    const { id: employeeId, company_id } = req.user;

    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0);
    const lastDay = endDate.getDate();
    const endDateStr = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

    const [employees] = await pool.query(
      `SELECT
        e.id,
        e.employee_id,
        e.first_name,
        e.last_name,
        e.full_name,
        e.job_location
      FROM employees e
      WHERE e.company_id = ? AND e.status = 'active'
      ORDER BY e.id`,
      [company_id]
    );

    const records = await Promise.all(
      employees.map(async (emp) => {
        const [attendance] = await pool.query(
          `SELECT * FROM attendance
           WHERE employee_id = ?
           AND date >= ?
           AND date <= ?
           AND status = 'present'`,
          [emp.id, startDate, endDateStr]
        );

        const paidDays = attendance.length;
        const totalDays = lastDay;
        const lossOfPayDays = totalDays - paidDays;

        return {
          ...emp,
          paid_days: paidDays,
          loss_of_pay_days: lossOfPayDays,
          attendance_count: attendance.length
        };
      })
    );

    res.json(records);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ error: error.message });
  }
};

const createAttendance = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { employee_id, month, year, paid_days} = req.body;
    const { id: employeeId, company_id } = req.user;

    for (let day = 1; day <= paid_days; day++) {
      const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      await connection.query(
        `INSERT INTO attendance
         (company_id, employee_id, date, check_in_time, check_out_time, total_hours, status, location)
         VALUES (?, ?, ?, '09:00:00', '18:00:00', 9, 'present', 'Office')
         ON DUPLICATE KEY UPDATE
         check_in_time = '09:00:00',
         check_out_time = '18:00:00',
         total_hours = 9,
         status = 'present'`,
        [company_id, employee_id, date]
      );
    }

    await connection.commit();
    res.status(201).json({ message: 'Attendance recorded successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating attendance:', error);
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
};

const bulkImportAttendance = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const attendanceRecords = req.body.attendance;
    let recordsProcessed = 0;

    for (const record of attendanceRecords) {
      const { employee_id, month, year, paid_days } = record;
      const { id: employeeId, company_id } = req.user;

      for (let day = 1; day <= paid_days; day++) {
        const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        await connection.query(
          `INSERT INTO attendance
           (company_id, employee_id, date, check_in_time, check_out_time, total_hours, status, location)
           VALUES (?, ?, ?, '09:00:00', '18:00:00', 9, 'present', 'Office')
           ON DUPLICATE KEY UPDATE
           check_in_time = '09:00:00',
           check_out_time = '18:00:00',
           total_hours = 9,
           status = 'present'`,
          [company_id, employee_id, date]
        );
      }
      recordsProcessed++;
    }

    await connection.commit();
    res.status(201).json({
      message: `Successfully imported attendance for ${recordsProcessed} employees`
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error bulk importing attendance:', error);
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
};

module.exports = {
  getAttendanceByPeriod,
  createAttendance,
  bulkImportAttendance
};
