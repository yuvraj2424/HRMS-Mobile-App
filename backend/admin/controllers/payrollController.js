const { pool } = require('../../config/database');
const utility = require("../../config/utility")

const getPayrollByPeriod = async (req, res) => {
    try {
        const { month, year, company_id = 1 } = req.query;

        const [payroll] = await pool.query(
            `SELECT
        p.*,
        e.employee_id,
        e.first_name,
        e.last_name,
        e.full_name,
        e.job_location,
        e.bank_account_number,
        e.ifsc_code,
        e.pan_number
      FROM payroll p
      JOIN employees e ON p.employee_id = e.id
      WHERE p.company_id = ?
      AND p.month = ?
      AND p.year = ?
      ORDER BY e.employee_id`,
            [company_id, month, year]
        );

        res.json(payroll);
    } catch (error) {
        console.error('Error fetching payroll:', error);
        res.status(500).json({ error: error.message });
    }
};

const getPayrollById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(
            `SELECT
        p.*,
        e.employee_id,
        e.first_name,
        e.last_name,
        e.full_name,
        e.job_location,
        e.bank_account_number,
        e.ifsc_code,
        e.pan_number,
        e.department,
        e.job_title
      FROM payroll p
      JOIN employees e ON p.employee_id = e.id
      WHERE p.id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Payroll record not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching payroll:', error);
        res.status(500).json({ error: error.message });
    }
};

const getPayrollByEmployeeAndPeriod = async (req, res) => {
    try {
        const { employee_id, month, year } = req.query;

        const [rows] = await pool.query(
            `SELECT
          p.*,
          e.employee_id,
          e.first_name,
          e.middle_name,
          e.last_name,
          e.full_name,
          e.job_location,
          e.bank_account_number,
          e.ifsc_code,
          e.pan_number,
          d.department_name AS department,
          des.designation_name AS job_title
        FROM payroll AS p
        JOIN employees AS e 
          ON e.id = p.employee_id
        LEFT JOIN company_departments AS d 
          ON d.id = e.department_id
        LEFT JOIN company_designations AS des 
          ON des.id = e.designation_id
        WHERE p.employee_id = ?
          AND p.month = ?
          AND p.year = ?`,
            [employee_id, month, year]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Payroll record not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching payroll:', error);
        res.status(500).json({ error: error.message });
    }
};

const processSalary = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { month, year } = req.body;
        const { id: employeeId, company_id } = req.user;

        const [settings] = await connection.query(
            `SELECT setting_key, setting_value
       FROM company_settings
       WHERE company_id = ?
       AND setting_key IN ('month_days', 'tds_rate', 'pf_rate', 'professional_tax')`,
            [company_id]
        );

        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.setting_key] = parseFloat(s.setting_value);
        });

        const monthDays = settingsObj.month_days || 30;
        const tdsRate = settingsObj.tds_rate || 1;
        const pfRate = settingsObj.pf_rate || 12;
        const professionalTax = settingsObj.professional_tax || 200;

        const [employees] = await connection.query(
            `SELECT * FROM employees
       WHERE company_id = ?
       AND status = 'active'
       AND ctc IS NOT NULL`,
            [company_id]
        );

        if (employees.length === 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'No active employees with CTC found' });
        }

        const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
        const endDate = new Date(year, month, 0);
        const lastDay = endDate.getDate();
        const endDateStr = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

        let processedCount = 0;

        for (const employee of employees) {
            const [attendance] = await connection.query(
                `SELECT COUNT(*) as count FROM attendance
         WHERE employee_id = ?
         AND date >= ?
         AND date <= ?
         AND status = 'present'`,
                [employee.id, startDate, endDateStr]
            );

            const paidDays = attendance[0].count;
            const totalDays = lastDay;
            const lossOfPayDays = totalDays - paidDays;

            const grossSalaryForPaidDays = (employee.ctc / monthDays) * paidDays;
            const tdsDeduction = (grossSalaryForPaidDays * tdsRate) / 100;
            const pfDeduction = (grossSalaryForPaidDays * pfRate) / 100;
            const ptDeduction = paidDays >= monthDays ? professionalTax : 0;
            const totalDeductions = tdsDeduction + pfDeduction + ptDeduction;
            const netSalary = grossSalaryForPaidDays - totalDeductions;

            await connection.query(
                `INSERT INTO payroll
         (company_id, employee_id, month, year, basic_salary, hra, special_allowance,
          medical_allowance, transport_allowance, gross_salary, pf_deduction,
          professional_tax, income_tax, tds_deduction, total_deductions, net_salary,
          working_days, present_days, paid_days, absent_days, loss_of_pay_days,
          status, processed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'processed', NOW())
         ON DUPLICATE KEY UPDATE
         basic_salary = VALUES(basic_salary),
         hra = VALUES(hra),
         special_allowance = VALUES(special_allowance),
         medical_allowance = VALUES(medical_allowance),
         transport_allowance = VALUES(transport_allowance),
         gross_salary = VALUES(gross_salary),
         pf_deduction = VALUES(pf_deduction),
         professional_tax = VALUES(professional_tax),
         tds_deduction = VALUES(tds_deduction),
         total_deductions = VALUES(total_deductions),
         net_salary = VALUES(net_salary),
         working_days = VALUES(working_days),
         present_days = VALUES(present_days),
         paid_days = VALUES(paid_days),
         absent_days = VALUES(absent_days),
         loss_of_pay_days = VALUES(loss_of_pay_days),
         status = 'processed',
         processed_at = NOW()`,
                [
                    company_id,
                    employee.id,
                    month,
                    year,
                    employee.ctc * 0.4,
                    employee.ctc * 0.3,
                    employee.ctc * 0.2,
                    employee.ctc * 0.05,
                    employee.ctc * 0.05,
                    grossSalaryForPaidDays,
                    pfDeduction,
                    ptDeduction,
                    tdsDeduction,
                    tdsDeduction,
                    totalDeductions,
                    netSalary,
                    totalDays,
                    paidDays,
                    paidDays,
                    lossOfPayDays,
                    lossOfPayDays
                ]
            );

            processedCount++;
        }

        await connection.commit();
        res.json({
            message: `Successfully processed salary for ${processedCount} employees`,
            count: processedCount
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error processing salary:', error);
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
};

const getCompanySettings = async (req, res) => {
    try {
        const company_id = req.query.company_id || 1;

        const [settings] = await pool.query(
            `SELECT setting_key, setting_value
       FROM company_settings
       WHERE company_id = ?
       AND setting_key IN ('month_days', 'tds_rate', 'pf_rate', 'professional_tax')`,
            [company_id]
        );

        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.setting_key] = parseFloat(s.setting_value);
        });

        res.json(settingsObj);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: error.message });
    }
};

const updateCompanySettings = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { settings } = req.body;
        const { id: employeeId, company_id } = req.user;

        for (const [key, value] of Object.entries(settings)) {
            await connection.query(
                `INSERT INTO company_settings (company_id, setting_key, setting_value, updated_at)
                VALUES (?, ?, ?, NOW())
                ON DUPLICATE KEY UPDATE
                setting_value = VALUES(setting_value),
                updated_at = NOW()`,
                [company_id, key, value]
            );
        }

        const [payrolls] = await pool.query(
            `SELECT * FROM payroll WHERE company_id=?`,
            [company_id]
        );

        if (payrolls.length > 0) {
            const month = new Date().getMonth() + 1;
            const year = new Date().getFullYear();

            for (const p of payrolls) {
                const updatedPayroll = utility.payrollProccess(settings, p.gross_salary, p.employee_id, company_id);
                await connection.query(
                    `UPDATE payroll SET
                        basic_salary = ?,
                        hra = ?,
                        special_allowance = ?,
                        medical_allowance = ?,
                        transport_allowance = ?,
                        other_allowances = ?,
                        gross_salary = ?,
                        pf_deduction = ?,
                        professional_tax = ?,
                        income_tax = ?,
                        other_deductions = ?,
                        total_deductions = ?,
                        net_salary = ?,
                        working_days = ?,
                        present_days = ?,
                        absent_days = ?,
                        overtime_hours = ?,
                        status = ?,
                        processed_at = ?,
                        updated_at = ?
                    WHERE company_id = ? AND employee_id = ? AND month = ? AND year = ?`,
                    [
                        updatedPayroll.basic_salary,
                        updatedPayroll.hra,
                        updatedPayroll.special_allowance,
                        updatedPayroll.medical_allowance,
                        updatedPayroll.transport_allowance,
                        updatedPayroll.other_allowances,
                        updatedPayroll.gross_salary,
                        updatedPayroll.pf_deduction,
                        updatedPayroll.professional_tax,
                        updatedPayroll.income_tax,
                        updatedPayroll.other_deductions,
                        updatedPayroll.total_deductions,
                        updatedPayroll.net_salary,
                        updatedPayroll.working_days,
                        updatedPayroll.present_days,
                        updatedPayroll.absent_days,
                        updatedPayroll.overtime_hours,
                        updatedPayroll.status,
                        updatedPayroll.processed_at,
                        updatedPayroll.updated_at,
                        company_id,
                        p.employee_id,
                        month,
                        year
                    ]
                );
            }

        }

        await connection.commit();
        res.json({
            message: 'Settings updated successfully',
            settings
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating settings:', error);
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
};

module.exports = {
    getPayrollByPeriod,
    getPayrollById,
    getPayrollByEmployeeAndPeriod,
    processSalary,
    getCompanySettings,
    updateCompanySettings
};
