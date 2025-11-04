const API_BASE_URL = 'https://hrapi.barecms.com/api';

class ApiService {
  constructor() {
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token) {
      config.headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      return data;
    } catch (error) {
      console.error('API Error:', error);
      return error;
    }
  }

  // Auth APIs
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async changePassword(currentPassword, newPassword) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Dashboard APIs
  async getDashboardData() {
    return this.request('/dashboard');
  }

  async getAnnouncements(limit = 10) {
    return this.request(`/dashboard/announcements?limit=${limit}`);
  }

  async getNotifications(limit = 20, unreadOnly = false) {
    return this.request(`/dashboard/notifications?limit=${limit}&unread_only=${unreadOnly}`);
  }

  async markNotificationAsRead(id) {
    return this.request(`/dashboard/notifications/${id}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsAsRead() {
    return this.request('/dashboard/notifications/read-all', {
      method: 'PUT',
    });
  }

  // Attendance APIs
  async checkIn(date, location) {
    return this.request('/attendance/check-in', {
      method: 'POST',
      body: JSON.stringify({ date, location }),
    });
  }

  async checkOut() {
    return this.request('/attendance/check-out', {
      method: 'POST',
    });
  }

  async getAttendance(startDate, endDate, limit = 30) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('limit', limit);
    
    return this.request(`/attendance?${params.toString()}`);
  }

  async getAttendanceStats(period = 'month') {
    return this.request(`/attendance/stats?period=${period}`);
  }

  // Leave APIs
  async getLeaveTypes() {
    return this.request('/leave/types');
  }

  async getLeaveBalance(year) {
    const params = year ? `?year=${year}` : '';
    return this.request(`/leave/balance${params}`);
  }

  async applyLeave(leaveTypeId, fromDate, toDate, reason) {
    return this.request('/leave/apply', {
      method: 'POST',
      body: JSON.stringify({
        leave_type_id: leaveTypeId,
        from_date: fromDate,
        to_date: toDate,
        reason,
      }),
    });
  }

  async getLeaveApplications(status='', limit = 20) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('limit', limit);
    
    return this.request(`/leave/applications?${params.toString()}`);
  }

  async cancelLeaveApplication(id) {
    return this.request(`/leave/applications/${id}`, {
      method: 'DELETE',
    });
  }

  // Payroll APIs
  async getPayrollHistory(year, limit = 12) {
    const params = new URLSearchParams();
    if (year) params.append('year', year);
    params.append('limit', limit);
    
    return this.request(`/payroll/history?${params.toString()}`);
  }

  async getCurrentPayroll() {
    return this.request('/payroll/current');
  }

  async getPayrollDetails(id) {
    return this.request(`/payroll/${id}`);
  }

  async getYearToDateSummary(year) {
    const params = year ? `?year=${year}` : '';
    return this.request(`/payroll/ytd-summary${params}`);
  }

  async downloadPayslip(id) {
    return this.request(`/payroll/${id}/download`);
  }

  // Reimbursement APIs
  async submitReimbursement(formData) {
    return this.request('/reimbursement/submit', {
      method: 'POST',
      headers: {
        // Don't set Content-Type for FormData, let browser set it
        Authorization: this.token ? `Bearer ${this.token}` : undefined,
      },
      body: formData,
    });
  }

  async getReimbursements(status, category, limit = 20) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (category) params.append('category', category);
    params.append('limit', limit);
    
    return this.request(`/reimbursement?${params.toString()}`);
  }

  async getReimbursementDetails(id) {
    return this.request(`/reimbursement/${id}`);
  }

  async updateReimbursement(id, formData) {
    return this.request(`/reimbursement/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: this.token ? `Bearer ${this.token}` : undefined,
      },
      body: formData,
    });
  }

  async deleteReimbursement(id) {
    return this.request(`/reimbursement/${id}`, {
      method: 'DELETE',
    });
  }

  async getReimbursementStats(year) {
    const params = year ? `?year=${year}` : '';
    return this.request(`/reimbursement/stats${params}`);
  }
}

export default new ApiService();