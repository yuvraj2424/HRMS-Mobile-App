

function payrollProccess(settingsObj,ctc,employee_id,company_id) {
    const monthDays = settingsObj.month_days || 30;
    const tdsRate = settingsObj.tds_rate || 0;
    const pfRate = settingsObj.pf_rate || 0;
    const professionalTax = settingsObj.professional_tax || 0;

    const paidDays = 30;
    const totalDays = 30;
    const lossOfPayDays = totalDays - paidDays;

    const grossSalaryForPaidDays = (ctc / monthDays) * paidDays;
    const tdsDeduction = (grossSalaryForPaidDays * tdsRate) / 100;
    const pfDeduction = (grossSalaryForPaidDays * pfRate) / 100;
    const ptDeduction = paidDays >= monthDays ? professionalTax : 0;
    const totalDeductions = tdsDeduction + pfDeduction + ptDeduction;
    const netSalary = grossSalaryForPaidDays - totalDeductions;

    const payrollParams = {
        company_id,
        employee_id,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        basic_salary: ctc || 0,
        hra: 0,
        special_allowance: 0,
        medical_allowance: 0,
        transport_allowance: 0,
        other_allowances: 0,
        gross_salary: grossSalaryForPaidDays || 0,
        pf_deduction: pfDeduction,
        professional_tax: ptDeduction,
        income_tax: tdsDeduction,
        other_deductions: 0,
        total_deductions: totalDeductions,
        net_salary: netSalary || 0,
        working_days: paidDays,
        present_days: paidDays,
        absent_days: lossOfPayDays,
        overtime_hours: 0,
        status: 'processed',
        processed_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
    }
    return payrollParams
}

module.exports = {
    payrollProccess
}