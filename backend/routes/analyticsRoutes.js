const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { getUserAnalytics, getAdminAnalytics } = require('../controllers/analyticsController');

router.get('/user', authMiddleware, getUserAnalytics);
router.get('/admin', authMiddleware, adminMiddleware, getAdminAnalytics);

module.exports = router;
