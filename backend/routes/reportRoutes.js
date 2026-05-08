const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { createReport, getReports, updateReportStatus, deleteReportedContent } = require('../controllers/reportController');

router.use(authMiddleware);

router.post('/', createReport);

// Admin only
router.get('/admin/all', adminMiddleware, getReports);
router.put('/admin/:id/status', adminMiddleware, updateReportStatus);
router.delete('/admin/:id/content', adminMiddleware, deleteReportedContent);

module.exports = router;
