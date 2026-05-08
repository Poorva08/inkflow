const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { getPendingPosts, approvePost, rejectPost, deletePost, getAdminDashboardStats, getAdminTrashPosts, restorePost, permanentlyDeletePost } = require('../controllers/adminController');

// All Admin Routes Restricted
router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/pending-posts', getPendingPosts);
router.post('/approve/:id', approvePost);
router.post('/reject/:id', rejectPost);
router.delete('/delete/:id', deletePost);
router.get('/trash', getAdminTrashPosts);
router.post('/restore/:id', restorePost);
router.delete('/permanent/:id', permanentlyDeletePost);
router.get('/dashboard-stats', getAdminDashboardStats);

module.exports = router;
