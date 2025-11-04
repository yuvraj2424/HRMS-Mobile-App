const { pool } = require('../config/database');

const getPayrollHistory = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { year, limit = 12 } = req.query;

    let query = `
      SELECT 
        id, month, year, basic_salary, hra, special_allowance, 
        medical_allowance, transport_allowance, other_allowances,
        gross_salary, pf_deduction, professional_tax, income_tax,
        other_deductions, total_deductions, net_salary,
        working_days, present_days, absent_days, overtime_hours,
        status, processed_at, created_at
      FROM payroll 
      WHERE employee_id = ?
    `;
    
    let params = [employeeId];

    if (year) {
      query += ' AND year = ?';
      params.push(year);
    }

    query += ' ORDER BY year DESC, month DESC LIMIT ?';
    params.push(parseInt(limit));

    const [payroll] = await pool.execute(query, params);

    res.json({
      success: true,
      data: payroll
    });

  } catch (error) {
    console.error('Get payroll history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getPayrollDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user.id;

    const [payroll] = await pool.execute(`
      SELECT 
        p.*,
        e.first_name,
        e.last_name,
        e.employee_id,
        d.department_name AS department,
        cd.designation_name AS designation,
        e.pan_number,
        e.bank_account
    FROM payroll p
    JOIN employees e ON p.employee_id = e.id
    JOIN company_departments d ON e.department_id = d.id
    JOIN company_designations cd ON e.designation_id = cd.id
    WHERE p.id = ? AND p.employee_id = ?
    `, [id, employeeId]);

    if (payroll.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payroll record not found'
      });
    }

    res.json({
      success: true,
      data: payroll[0]
    });

  } catch (error) {
    console.error('Get payroll details error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCurrentPayroll = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const [payroll] = await pool.execute(`
      SELECT 
          p.*,
          e.first_name,
          e.last_name,
          e.employee_id,
          d.department_name AS department,
          cd.designation_name AS designation,
          e.pan_number,
          e.bank_account
      FROM payroll p
      JOIN employees e 
          ON p.employee_id = e.id
      JOIN company_departments d 
          ON e.department_id = d.id
      JOIN company_designations cd 
          ON e.designation_id = cd.id
      WHERE p.employee_id = ? 
        AND p.month = ? 
        AND p.year = ?

    `, [employeeId, currentMonth, currentYear]);

    if (payroll.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Current month payroll not found'
      });
    }

    res.json({
      success: true,
      data: payroll[0]
    });

  } catch (error) {
    console.error('Get current payroll error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getYearToDateSummary = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const currentYear = req.query.year || new Date().getFullYear();

    const [summary] = await pool.execute(`
      SELECT 
        COUNT(*) as total_months,
        SUM(gross_salary) as total_gross,
        SUM(total_deductions) as total_deductions,
        SUM(net_salary) as total_net,
        AVG(net_salary) as avg_net,
        SUM(overtime_hours) as total_overtime,
        SUM(present_days) as total_present_days,
        SUM(working_days) as total_working_days
      FROM payroll 
      WHERE employee_id = ? AND year = ?
    `, [employeeId, currentYear]);

    res.json({
      success: true,
      data: {
        year: currentYear,
        summary: summary[0]
      }
    });

  } catch (error) {
    console.error('Get YTD summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const downloadPayslip = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user.id;

    // Verify payroll belongs to user
    const [payroll] = await pool.execute(
      'SELECT id FROM payroll WHERE id = ? AND employee_id = ?',
      [id, employeeId]
    );

    if (payroll.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payroll record not found'
      });
    }

    // In a real application, you would generate a PDF here
    // For now, we'll just return a success message
    res.json({
      success: true,
      message: 'Payslip download initiated',
      data: {
        download_url: `/api/payroll/${id}/download`,
        expires_at: new Date(Date.now() + 3600000) // 1 hour from now
      }
    });

  } catch (error) {
    console.error('Download payslip error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getPayrollHistory,
  getPayrollDetails,
  getCurrentPayroll,
  getYearToDateSummary,
  downloadPayslip
};