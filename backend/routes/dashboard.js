const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getDashboardData,
  getAnnouncements,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} = require('../controllers/dashboardController');

// GET /api/dashboard
router.get('/', authenticateToken, getDashboardData);

// GET /api/dashboard/announcements
router.get('/announcements', authenticateToken, getAnnouncements);

// GET /api/dashboard/notifications
router.get('/notifications', authenticateToken, getNotifications);

// PUT /api/dashboard/notifications/:id/read
router.put('/notifications/:id/read', authenticateToken, markNotificationAsRead);

// PUT /api/dashboard/notifications/read-all
router.put('/notifications/read-all', authenticateToken, markAllNotificationsAsRead);

module.exports = router;