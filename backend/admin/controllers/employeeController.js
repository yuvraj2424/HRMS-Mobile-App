const { pool } = require('../../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const utility = require("../../config/utility")

const getAllEmployees = async (req, res) => {
    try {
        // const companyId = req.query.company_id || 1;
        const { id: employeeId, company_id: companyId, company_code: companyCode } = req.user;
        const [rows] = await pool.query(
            `SELECT 
        e.id,
        e.company_id,
        e.employee_id,
        e.email,
        e.first_name,
        e.middle_name,
        e.last_name,
        e.full_name,
        e.display_name,
        e.mobile_phone as  phone,
        e.date_of_birth,
        e.date_of_joining,
        e.department_id,
        e.designation_id,
        p.basic_salary AS ctc,
        e.manager_id,
        e.status,
        e.profile_image,
        e.pan_number,
        e.bank_account,
        e.emergency_contact_name,
        e.emergency_contact_phone,
        e.blood_group,
        e.marital_status,
        e.created_at,
        e.updated_at,
        e.work_email,
        e.gender,
        e.marriage_date,
        e.physically_handicapped,
        e.nationality,
        e.mobile_phone,
        e.work_phone,
        e.home_phone,
        e.personal_email,
        e.current_address_line1,
        e.current_address_line2,
        e.current_address_city,
        e.current_address_state,
        e.current_address_zip,
        e.current_address_country,
        e.permanent_address_line1,
        e.permanent_address_line2,
        e.permanent_address_city,
        e.permanent_address_state,
        e.permanent_address_zip,
        e.permanent_address_country,
        e.father_name,
        e.mother_name,
        e.spouse_name,
        e.children_names,
        e.job_location,
        e.job_location_state,
        e.business_unit,
        e.sub_department,
        e.job_title,
        e.secondary_job_title,
        e.reporting_to,
        e.reporting_manager_employee_id,
        e.worker_type,
        e.notice_period,
        e.aadhaar_number,
        e.pf_number,
        e.uan_number,
        e.exit_date,
        e.comments,
        e.bank_name,
        e.bank_account_number,
        e.ifsc_code,
        e.bank_branch_name,
        d.department_name AS department,
        CONCAT(c.address, ' ', c.city, ' ', c.state, ' ', c.country) AS job_location_full
      FROM employees AS e
      LEFT JOIN companies AS c 
        ON c.id = e.company_id
      LEFT JOIN company_departments AS d 
        ON d.id = e.department_id
       Left JOIN payroll as p ON p.employee_id = e.id
      WHERE e.company_id = ? and e.status='active' and e.role='employee'
      ORDER BY e.created_at DESC;
`,
            [companyId]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ error: error.message });
    }
};

const getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching employee:', error);
        res.status(500).json({ error: error.message });
    }
};

async function processEmployee(connection, employeeData, companyCode, settingsObj) {
    const filteredData = {};
    const insertableFields = [
        "employee_id", "first_name", "middle_name", "last_name", "full_name", "display_name",
        "email", "work_email", "personal_email", "mobile_phone", "work_phone", "home_phone", "date_of_birth",
        "gender", "marital_status", "marriage_date", "blood_group", "physically_handicapped", "nationality",
        "current_address_line1", "current_address_line2", "current_address_city", "current_address_state",
        "current_address_zip", "current_address_country", "permanent_address_line1", "permanent_address_line2",
        "permanent_address_city", "permanent_address_state", "permanent_address_zip", "permanent_address_country",
        "father_name", "mother_name", "spouse_name", "children_names", "job_location", "job_location_state",
        "business_unit", "sub_department", "job_title", "secondary_job_title",
        "reporting_to", "reporting_manager_employee_id", "worker_type", "notice_period",
        "pan_number", "aadhaar_number", "pf_number", "uan_number", "exit_date", "comments",
        "bank_name", "bank_account_number", "ifsc_code", "bank_branch_name", "department_id", "designation_id", "manager_id",
        "status", "profile_image", "date_of_joining"
    ];

    let companyId;

    const [cmpRows] = await connection.query(
        'SELECT id FROM companies WHERE company_code = ?',
        [companyCode]
    );

    if (cmpRows.length > 0) {
        companyId = cmpRows[0].id;
    } else {
        const [resultCmp] = await connection.query(
            `INSERT INTO companies (
                company_code, company_name, industry, address, city, state, country, postal_code, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                companyCode,
                employeeData?.company_name || "Unknown Company",
                employeeData?.industry || "General",
                employeeData?.address || "",
                employeeData?.city || "",
                employeeData?.state || "",
                employeeData?.country || "",
                employeeData?.postal_code || "",
                "active",
            ]
        );

        companyId = resultCmp.insertId;
    }

    filteredData["company_id"] = companyId;
    for (const field of insertableFields) {
        if (field in employeeData && employeeData[field] !== undefined) {
            filteredData[field] = employeeData[field];
        }
    }
    filteredData["department_id"] = filteredData["department_id"] || 1;
    filteredData["designation_id"] = filteredData["designation_id"] || 1;
    const pass_res = await generatePassword("User@123");
    filteredData["password"] = pass_res;
    filteredData["role"] = "employee";

    const [existingEmp] = await connection.query(
        'SELECT id FROM employees WHERE company_id = ? AND employee_id = ?',
        [filteredData.company_id, filteredData.employee_id]
    );

    if (existingEmp.length > 0) {
        console.warn(
            `Skipping duplicate: employee_id ${filteredData.employee_id} already exists in company_id ${filteredData.company_id}`
        );
        return null;
    }

    const [result] = await connection.query('INSERT INTO employees SET ?', [filteredData]);

    const insertedEmployeeId = result.insertId;

    const payrollParams = utility.payrollProccess(settingsObj, employeeData.ctc, insertedEmployeeId, companyId)
    return payrollParams
}

// ✅ Unified controller (handles single or multiple)
const createEmployees = async (req, res) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    try {

        const data = req.body.employees || [req.body]; // supports single or multiple
        const payrollList = [];
        const { id: employeeId, company_id: companyId, company_code: companyCode } = req.user;

        const [settings] = await connection.query(
            `SELECT setting_key, setting_value
                FROM company_settings
                WHERE company_id = ?
                AND setting_key IN ('month_days', 'tds_rate', 'pf_rate', 'professional_tax')`,
            [companyId]
        );

        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.setting_key] = parseFloat(s.setting_value);
        });

        for (const emp of data) {
            const payroll = await processEmployee(connection, emp, companyCode, settingsObj);
            if (payroll) payrollList.push(payroll);
        }

        const insertPayrollQuery = `
        INSERT INTO payroll (
            company_id, employee_id, month, year,
            basic_salary, hra, special_allowance, medical_allowance, transport_allowance,
            other_allowances, gross_salary,
            pf_deduction, professional_tax, income_tax, other_deductions,
            total_deductions, net_salary,
            working_days, present_days, absent_days, overtime_hours,
            status, processed_at, created_at, updated_at
        ) VALUES ?
        `;

        const payrollValues = payrollList.filter(p => p).map(p => p && [
            p.company_id, p.employee_id, p.month, p.year,
            p.basic_salary, p.hra, p.special_allowance, p.medical_allowance, p.transport_allowance,
            p.other_allowances, p.gross_salary,
            p.pf_deduction, p.professional_tax, p.income_tax, p.other_deductions,
            p.total_deductions, p.net_salary,
            p.working_days, p.present_days, p.absent_days, p.overtime_hours,
            p.status, p.processed_at, p.created_at, p.updated_at
        ]);

        await connection.query(insertPayrollQuery, [payrollValues]);

        await connection.commit();

        res.status(201).json({
            message:
                data.length > 1
                    ? `Successfully imported ${data.length} employees`
                    : "Employee created successfully",
            //   data: insertedEmployees.length === 1 ? insertedEmployees[0] : insertedEmployees,
        });
    } catch (error) {
        await connection.rollback();
        console.error("Error creating employees:", error);
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
};

const updateEmployee = async (req, res) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction()
    try {
        const { id } = req.params;
        const employeeData = req.body;
        const { id: employeeId, company_id } = req.user;

        // All allowed updatable columns in the table
        const allowedFields = [
            "employee_id", "first_name", "middle_name", "last_name", "full_name", "display_name",
            "email", "work_email", "personal_email", "mobile_phone", "work_phone", "home_phone", "date_of_birth",
            "gender", "marital_status", "marriage_date", "blood_group", "physically_handicapped", "nationality",
            "current_address_line1", "current_address_line2", "current_address_city", "current_address_state",
            "current_address_zip", "current_address_country", "permanent_address_line1", "permanent_address_line2",
            "permanent_address_city", "permanent_address_state", "permanent_address_zip", "permanent_address_country",
            "father_name", "mother_name", "spouse_name", "children_names", "job_location", "job_location_state",
            "business_unit", "sub_department", "job_title", "secondary_job_title",
            "reporting_to", "reporting_manager_employee_id", "worker_type", "notice_period",
            "pan_number", "aadhaar_number", "pf_number", "uan_number", "exit_date", "comments",
            "bank_name", "bank_account_number", "ifsc_code", "bank_branch_name", "department_id", "designation_id", "manager_id",
            "status", "profile_image", "date_of_joining"
        ];

        // Filter only allowed fields & ignore undefined
        const filteredData = {};
        allowedFields.forEach(field => {
            if (field in employeeData) {
                filteredData[field] = employeeData[field];
            }
        });

        if (Object.keys(filteredData).length === 0) {
            return res.status(400).json({ error: 'No valid fields provided for update' });
        }

        // Perform the update
        const [result] = await connection.query(
            'UPDATE employees SET ? WHERE id = ?',
            [filteredData, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        if (employeeData?.ctc) {
            const month = new Date().getMonth() + 1;
            const year = new Date().getFullYear();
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

            const updatedPayroll = utility.payrollProccess(settingsObj, employeeData.ctc, id, company_id);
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
                    id,
                    month,
                    year
                ]
            );
        }

        const [updatedEmployee] = await connection.query(
            'SELECT * FROM employees WHERE id = ?',
            [id]
        );
         await connection.commit();
        res.json(updatedEmployee[0]);
    } catch (error) {
        console.error('Error updating employee:', error);
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
};

const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM employees WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        console.error('Error deleting employee:', error);
        res.status(500).json({ error: error.message });
    }
};

const generatePassword = async (newPassword) => {
    try {
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        return hashedNewPassword

    } catch (error) {
        console.error('Change password error:', error);
        return null
    }
};

module.exports = {
    getAllEmployees,
    getEmployeeById,
    createEmployees,
    updateEmployee,
    deleteEmployee
};
