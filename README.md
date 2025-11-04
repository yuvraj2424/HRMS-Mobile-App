keytool -genkey -v -keystore hrms.keystore -alias hrms -keyalg RSA -keysize 2048 -validity 10000





    // const payrollParams = {
    //     company_id: companyId,
    //     employee_id: insertedEmployeeId,
    //     month: new Date().getMonth() + 1,
    //     year: new Date().getFullYear(),
    //     basic_salary: employeeData.salary || 30000,
    //     hra: (employeeData.salary || 30000) * 0.4,
    //     special_allowance: (employeeData.salary || 30000) * 0.2,
    //     medical_allowance: 2000,
    //     transport_allowance: 1500,
    //     other_allowances: 1000,
    //     gross_salary:
    //         (employeeData.salary || 30000) +
    //         (employeeData.salary || 30000) * 0.4 +
    //         (employeeData.salary || 30000) * 0.2 +
    //         2000 +
    //         1500 +
    //         1000,
    //     pf_deduction: (employeeData.salary || 30000) * 0.12,
    //     professional_tax: 200,
    //     income_tax: (employeeData.salary || 30000) * 0.1,
    //     other_deductions: 500,
    //     total_deductions:
    //         (employeeData.salary || 30000) * 0.12 +
    //         (employeeData.salary || 30000) * 0.1 +
    //         200 +
    //         500,
    //     net_salary:
    //         ((employeeData.salary || 30000) +
    //             (employeeData.salary || 30000) * 0.4 +
    //             (employeeData.salary || 30000) * 0.2 +
    //             2000 +
    //             1500 +
    //             1000) -
    //         ((employeeData.salary || 30000) * 0.12 +
    //             (employeeData.salary || 30000) * 0.1 +
    //             200 +
    //             500),
    //     working_days: 30,
    //     present_days: 30,
    //     absent_days: 0,
    //     overtime_hours: 0,
    //     status: 'processed',
    //     processed_at: new Date(),
    //     created_at: new Date(),
    //     updated_at: new Date()
    // }