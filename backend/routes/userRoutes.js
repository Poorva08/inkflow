const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { getProfile, updateProfile, getNotifications, markNotificationRead, markAllNotificationsRead } = require('../controllers/userController');

router.use(authMiddleware);

router.get('/profile', getProfile);
router.post('/profile', updateProfile);
router.delete('/profile', require('../controllers/userController').deleteAccount);
router.get('/notifications', getNotifications);
router.post('/notifications/read-all', markAllNotificationsRead);
router.post('/notifications/read/:id', markNotificationRead);

module.exports = router;
