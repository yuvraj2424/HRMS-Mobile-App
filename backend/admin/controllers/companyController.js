const { pool } = require('../../config/database');

const getDepartments = async (req, res) => {
    try {
        const { id: employeeId, company_id: companyId, company_code: companyCode } = req.user;
        const [rows] = await pool.query(`SELECT id as department_id,department_name FROM company_departments WHERE status='active' and company_id=?`, [companyId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'department not found' });
        }

        res.json(rows);
    } catch (error) {
        console.error('Error fetching department:', error);
        res.status(500).json({ error: error.message });
    }
};

const getDesignation = async (req, res) => {
    try {
        const { id: employeeId, company_id: companyId, company_code: companyCode } = req.user;
        const [rows] = await pool.query(`SELECT id as designation_id,designation_name FROM company_designations WHERE status='active' AND company_id=?`, [companyId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'designation not found' });
        }

        res.json(rows);
    } catch (error) {
        console.error('Error fetching designation:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports={
    getDepartments,
    getDesignation
}