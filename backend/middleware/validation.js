const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const validateLeaveApplication = [
  body('leave_type_id').isInt({ min: 1 }).withMessage('Valid leave type is required'),
  body('from_date').isDate().withMessage('Valid from date is required'),
  body('to_date').isDate().withMessage('Valid to date is required'),
  body('reason').isLength({ min: 10 }).withMessage('Reason must be at least 10 characters'),
  handleValidationErrors
];

const validateReimbursement = [
  body('category').isIn(['travel', 'medical', 'food', 'accommodation', 'other']).withMessage('Valid category is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Valid amount is required'),
  body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('date_incurred').isDate().withMessage('Valid date is required'),
  handleValidationErrors
];

const validateAttendance = [
  body('date').isDate().withMessage('Valid date is required'),
  body('check_in_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/).withMessage('Valid check-in time is required'),
  body('check_out_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/).withMessage('Valid check-out time is required'),
  handleValidationErrors
];

module.exports = {
  validateLogin,
  validateLeaveApplication,
  validateReimbursement,
  validateAttendance,
  handleValidationErrors
};