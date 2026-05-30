const express = require('express');
const { authMiddleware } = require('../middleware/middleware');
const {
    getProfile,
    updateProfile,
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    submitDeletionRequest,
} = require('../controllers/userController');

const router = express.Router();

router.use(authMiddleware);
router.get('/profile', getProfile);
router.post('/profile', updateProfile);
router.post('/profile/deletion-request', submitDeletionRequest);
router.get('/notifications', getNotifications);
router.post('/notifications/read-all', markAllNotificationsRead);
router.post('/notifications/read/:id', markNotificationRead);

module.exports = router;
