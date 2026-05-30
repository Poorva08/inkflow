const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/middleware');
const {
    getPendingPosts,
    approvePost,
    rejectPost,
    deletePost,
    getAdminTrashPosts,
    restorePost,
    permanentlyDeletePost,
    getAdminDashboardStats,
    getUsers,
    approveDeletionRequest,
    rejectDeletionRequest,
    softDeleteUser,
} = require('../controllers/adminController');

const router = express.Router();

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
router.get('/users', getUsers);
router.post('/users/:id/approve-deletion', approveDeletionRequest);
router.post('/users/:id/reject-deletion', rejectDeletionRequest);
router.delete('/users/:id', softDeleteUser);

module.exports = router;
