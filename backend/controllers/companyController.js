const { pool } = require('../config/database');

const getCompanies = async (req, res) => {
  try {
    const [companies] = await pool.execute(`
      SELECT 
        c.id, c.company_code, c.company_name, c.industry, c.city, c.state, c.country,
        c.phone, c.email, c.website, c.employee_count, c.status, c.subscription_plan,
        c.established_date, c.created_at
      FROM companies c
      WHERE c.status = 'active'
      ORDER BY c.company_name
    `);

    res.json({
      success: true,
      data: companies
    });

  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const [company] = await pool.execute(`
      SELECT 
        c.*,
        COUNT(e.id) as actual_employee_count
      FROM companies c
      LEFT JOIN employees e ON c.id = e.company_id AND e.status = 'active'
      WHERE c.id = ?
      GROUP BY c.id
    `, [id]);

    if (company.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Get departments
    const [departments] = await pool.execute(`
      SELECT 
        d.id, d.department_code, d.department_name, d.description, d.budget,
        COUNT(e.id) as employee_count,
        CONCAT(head.first_name, ' ', head.last_name) as head_name
      FROM company_departments d
      LEFT JOIN employees e ON d.id = e.department_id AND e.status = 'active'
      LEFT JOIN employees head ON d.head_employee_id = head.id
      WHERE d.company_id = ? AND d.status = 'active'
      GROUP BY d.id
      ORDER BY d.department_name
    `, [id]);

    // Get designations
    const [designations] = await pool.execute(`
      SELECT 
        des.id, des.designation_code, des.designation_name, des.level,
        des.min_salary, des.max_salary, des.description,
        d.department_name,
        COUNT(e.id) as employee_count
      FROM company_designations des
      JOIN company_departments d ON des.department_id = d.id
      LEFT JOIN employees e ON des.id = e.designation_id AND e.status = 'active'
      WHERE des.company_id = ? AND des.status = 'active'
      GROUP BY des.id
      ORDER BY d.department_name, des.level
    `, [id]);

    res.json({
      success: true,
      data: {
        company: company[0],
        departments,
        designations
      }
    });

  } catch (error) {
    console.error('Get company details error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyEmployees = async (req, res) => {
  try {
    const { id } = req.params;
    const { department_id, designation_id, status = 'active', limit = 50 } = req.query;

    let query = `
      SELECT 
        e.id, e.employee_id, e.email, e.first_name, e.last_name, e.phone,
        e.date_of_joining, e.salary, e.status,
        d.department_name, des.designation_name,
        CONCAT(m.first_name, ' ', m.last_name) as manager_name
      FROM employees e
      LEFT JOIN company_departments d ON e.department_id = d.id
      LEFT JOIN company_designations des ON e.designation_id = des.id
      LEFT JOIN employees m ON e.manager_id = m.id
      WHERE e.company_id = ?
    `;
    
    let params = [id];

    if (department_id) {
      query += ' AND e.department_id = ?';
      params.push(department_id);
    }

    if (designation_id) {
      query += ' AND e.designation_id = ?';
      params.push(designation_id);
    }

    if (status) {
      query += ' AND e.status = ?';
      params.push(status);
    }

    query += ' ORDER BY e.first_name, e.last_name LIMIT ?';
    params.push(parseInt(limit));

    const [employees] = await pool.execute(query, params);

    res.json({
      success: true,
      data: employees
    });

  } catch (error) {
    console.error('Get company employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyDepartments = async (req, res) => {
  try {
    const { id } = req.params;

    const [departments] = await pool.execute(`
      SELECT 
        d.id, d.department_code, d.department_name, d.description, d.budget,
        COUNT(e.id) as employee_count,
        CONCAT(head.first_name, ' ', head.last_name) as head_name,
        head.email as head_email
      FROM company_departments d
      LEFT JOIN employees e ON d.id = e.department_id AND e.status = 'active'
      LEFT JOIN employees head ON d.head_employee_id = head.id
      WHERE d.company_id = ? AND d.status = 'active'
      GROUP BY d.id
      ORDER BY d.department_name
    `, [id]);

    res.json({
      success: true,
      data: departments
    });

  } catch (error) {
    console.error('Get company departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyDesignations = async (req, res) => {
  try {
    const { id } = req.params;
    const { department_id } = req.query;

    let query = `
      SELECT 
        des.id, des.designation_code, des.designation_name, des.level,
        des.min_salary, des.max_salary, des.description,
        d.department_name, d.id as department_id,
        COUNT(e.id) as employee_count
      FROM company_designations des
      JOIN company_departments d ON des.department_id = d.id
      LEFT JOIN employees e ON des.id = e.designation_id AND e.status = 'active'
      WHERE des.company_id = ? AND des.status = 'active'
    `;
    
    let params = [id];

    if (department_id) {
      query += ' AND des.department_id = ?';
      params.push(department_id);
    }

    query += ' GROUP BY des.id ORDER BY d.department_name, des.level';

    const [designations] = await pool.execute(query, params);

    res.json({
      success: true,
      data: designations
    });

  } catch (error) {
    console.error('Get company designations error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyLeaveTypes = async (req, res) => {
  try {
    const { id } = req.params;

    const [leaveTypes] = await pool.execute(`
      SELECT 
        id, name, code, days_allowed, carry_forward, max_carry_forward,
        applicable_after_months, gender_specific, status
      FROM company_leave_types
      WHERE company_id = ? AND status = 'active'
      ORDER BY name
    `, [id]);

    res.json({
      success: true,
      data: leaveTypes
    });

  } catch (error) {
    console.error('Get company leave types error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyHolidays = async (req, res) => {
  try {
    const { id } = req.params;
    const { year = new Date().getFullYear() } = req.query;

    const [holidays] = await pool.execute(`
      SELECT 
        id, holiday_name, holiday_date, holiday_type, description, is_optional
      FROM company_holidays
      WHERE company_id = ? AND YEAR(holiday_date) = ?
      ORDER BY holiday_date
    `, [id, year]);

    res.json({
      success: true,
      data: holidays
    });

  } catch (error) {
    console.error('Get company holidays error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanySettings = async (req, res) => {
  try {
    const { id } = req.params;

    const [settings] = await pool.execute(`
      SELECT setting_key, setting_value, setting_type, description
      FROM company_settings
      WHERE company_id = ?
      ORDER BY setting_key
    `, [id]);

    // Convert to key-value object
    const settingsObj = {};
    settings.forEach(setting => {
      let value = setting.setting_value;
      
      // Convert based on type
      switch (setting.setting_type) {
        case 'number':
          value = parseFloat(value);
          break;
        case 'boolean':
          value = value === 'true';
          break;
        case 'json':
          try {
            value = JSON.parse(value);
          } catch (e) {
            value = setting.setting_value;
          }
          break;
      }
      
      settingsObj[setting.setting_key] = {
        value,
        type: setting.setting_type,
        description: setting.description
      };
    });

    res.json({
      success: true,
      data: settingsObj
    });

  } catch (error) {
    console.error('Get company settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCompanyStats = async (req, res) => {
  try {
    const { id } = req.params;

    // Get basic stats
    const [basicStats] = await pool.execute(`
      SELECT 
        COUNT(CASE WHEN e.status = 'active' THEN 1 END) as active_employees,
        COUNT(CASE WHEN e.status = 'inactive' THEN 1 END) as inactive_employees,
        COUNT(CASE WHEN e.status = 'terminated' THEN 1 END) as terminated_employees,
        COUNT(DISTINCT e.department_id) as total_departments,
        AVG(e.salary) as average_salary,
        MIN(e.date_of_joining) as oldest_employee_join_date,
        MAX(e.date_of_joining) as newest_employee_join_date
      FROM employees e
      WHERE e.company_id = ?
    `, [id]);

    // Get department-wise stats
    const [departmentStats] = await pool.execute(`
      SELECT 
        d.department_name,
        COUNT(e.id) as employee_count,
        AVG(e.salary) as avg_salary,
        MAX(e.salary) as max_salary,
        MIN(e.salary) as min_salary
      FROM company_departments d
      LEFT JOIN employees e ON d.id = e.department_id AND e.status = 'active'
      WHERE d.company_id = ? AND d.status = 'active'
      GROUP BY d.id, d.department_name
      ORDER BY employee_count DESC
    `, [id]);

    // Get recent joinings (last 30 days)
    const [recentJoinings] = await pool.execute(`
      SELECT COUNT(*) as recent_joinings
      FROM employees
      WHERE company_id = ? AND date_of_joining >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    `, [id]);

    res.json({
      success: true,
      data: {
        basic_stats: basicStats[0],
        department_stats: departmentStats,
        recent_joinings: recentJoinings[0].recent_joinings
      }
    });

  } catch (error) {
    console.error('Get company stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getCompanies,
  getCompanyDetails,
  getCompanyEmployees,
  getCompanyDepartments,
  getCompanyDesignations,
  getCompanyLeaveTypes,
  getCompanyHolidays,
  getCompanySettings,
  getCompanyStats
};