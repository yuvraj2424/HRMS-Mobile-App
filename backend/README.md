# HRMS Backend API

A comprehensive Human Resource Management System (HRMS) backend built with Node.js, Express, and MySQL.

## New Features - Company-Based Management

- **Multi-Company Support**: Manage multiple companies in a single system
- **Company-Specific Data**: Departments, designations, leave types, holidays
- **Hierarchical Structure**: Companies → Departments → Designations → Employees
- **Company Settings**: Configurable policies and settings per company
- **Advanced Analytics**: Company-wise statistics and reporting

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Multi-Company Management**: Complete company hierarchy and employee assignment
- **Employee Management**: Complete employee profile management
- **Attendance Tracking**: Check-in/check-out with real-time tracking and reporting
- **Leave Management**: Leave applications, approvals, and balance tracking
- **Payroll System**: Salary calculations, payslips, and YTD summaries
- **Reimbursements**: Expense claim submissions with receipt uploads
- **Dashboard**: Real-time analytics and notifications
- **Announcements**: Company-wide and department-specific announcements

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator
- **Password Hashing**: bcryptjs

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hrms-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=hrms_db
   JWT_SECRET=your_super_secret_jwt_key
   PORT=3000
   ```

4. **Database Setup**
   ```bash
   # Create database and tables
   mysql -u root -p < scripts/database.sql
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/change-password` - Change password

### Dashboard
- `GET /api/dashboard` - Get dashboard data
- `GET /api/dashboard/announcements` - Get announcements
- `GET /api/dashboard/notifications` - Get notifications
- `PUT /api/dashboard/notifications/:id/read` - Mark notification as read

### Attendance
- `POST /api/attendance/check-in` - Check in
- `POST /api/attendance/check-out` - Check out
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/stats` - Get attendance statistics

### Leave Management
- `GET /api/leave/types` - Get leave types
- `GET /api/leave/balance` - Get leave balance
- `POST /api/leave/apply` - Apply for leave
- `GET /api/leave/applications` - Get leave applications
- `DELETE /api/leave/applications/:id` - Cancel leave application

### Payroll
- `GET /api/payroll/history` - Get payroll history
- `GET /api/payroll/current` - Get current month payroll
- `GET /api/payroll/:id` - Get payroll details
- `GET /api/payroll/ytd-summary` - Get year-to-date summary
- `GET /api/payroll/:id/download` - Download payslip

### Reimbursements
- `POST /api/reimbursement/submit` - Submit reimbursement
- `GET /api/reimbursement` - Get reimbursements
- `GET /api/reimbursement/:id` - Get reimbursement details
- `PUT /api/reimbursement/:id` - Update reimbursement
- `DELETE /api/reimbursement/:id` - Delete reimbursement
- `GET /api/reimbursement/stats` - Get reimbursement statistics

## Database Schema

### Key Tables
- **companies**: Company information and settings
- **company_departments**: Company-specific departments
- **company_designations**: Company-specific job roles
- **company_leave_types**: Company-specific leave policies
- **company_holidays**: Company-specific holiday calendar
- **company_settings**: Configurable company policies
- **employees**: Employee information and authentication
- **attendance**: Daily attendance records
- **leave_applications**: Leave requests and approvals
- **leave_balance**: Employee leave balances
- **payroll**: Monthly salary calculations
- **reimbursements**: Expense claims
- **notifications**: System notifications
- **announcements**: Company announcements

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: Prevent API abuse
- **CORS Protection**: Cross-origin request security
- **Helmet**: Security headers
- **Input Validation**: Request validation and sanitization

## File Upload

- **Receipt Upload**: Support for JPEG, PNG, PDF files
- **File Size Limit**: 5MB maximum
- **Secure Storage**: Files stored in protected directory

## Error Handling

- **Global Error Handler**: Centralized error processing
- **Validation Errors**: Detailed validation feedback
- **Database Errors**: Proper error messages for DB issues
- **Authentication Errors**: Clear auth failure messages

## Development

```bash
# Install nodemon for development
npm install -g nodemon

# Run in development mode
npm run dev

# Run database migrations
npm run migrate
```

## Production Deployment

1. **Environment Variables**: Set production environment variables
2. **Database**: Ensure MySQL is properly configured
3. **SSL**: Configure HTTPS in production
4. **Process Manager**: Use PM2 or similar for process management
5. **Monitoring**: Set up logging and monitoring

## API Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "message": "Response message",
  "data": {
    // Response data
  },
  "errors": [
    // Validation errors (if any)
  ]
}
```

## Default Login Credentials

### TechCorp Solutions (Company ID: 1)
- **Admin**: admin@techcorp.com / password
- **Sarah Johnson**: sarah.johnson@techcorp.com / demo123
- **Raj Patel**: raj.patel@techcorp.com / demo123
- **Priya Sharma**: priya.sharma@techcorp.com / demo123

### HealthCare Plus (Company ID: 2)
- **Admin**: admin@healthcareplus.com / password
- **Dr. John Smith**: dr.smith@healthcareplus.com / demo123

## Company Structure Examples

### TechCorp Solutions
- **Departments**: Engineering, HR, Finance, Marketing, Operations
- **Designations**: Software Developer I-III, Technical Lead, Engineering Manager
- **Leave Types**: Annual Leave (21 days), Sick Leave (12 days), Personal Leave (5 days)
- **Employees**: 4 active employees across different departments

### HealthCare Plus
- **Departments**: Medical, Nursing, Administration, Laboratory
- **Leave Types**: Annual Leave (18 days), Medical Leave (15 days), Emergency Leave (3 days)
- **Employees**: 2 active employees (doctors)

## New API Endpoints

### Company Management
- `GET /api/company` - Get all companies
- `GET /api/company/:id` - Get company details with departments and designations
- `GET /api/company/:id/employees` - Get company employees with filters
- `GET /api/company/:id/departments` - Get company departments
- `GET /api/company/:id/designations` - Get company designations
- `GET /api/company/:id/leave-types` - Get company leave types
- `GET /api/company/:id/holidays` - Get company holidays
- `GET /api/company/:id/settings` - Get company settings
- `GET /api/company/:id/stats` - Get company statistics

## Support

For support and questions, please contact the development team.