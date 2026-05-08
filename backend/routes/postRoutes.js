const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const upload = require('../middleware/multerMiddleware');
const smartFilter = require('../middleware/modMiddleware');
const { createPost, getApprovedPosts, getPostById, likePost, bookmarkPost, getMyPosts, updatePost, searchPosts, getDrafts, deletePostByUser, getBannedWords, getTrashPosts, restorePost, permanentlyDeletePost } = require('../controllers/postController');

// ── Public Routes ──
router.get('/banned-words', getBannedWords);
router.get('/', getApprovedPosts);
router.get('/search', searchPosts);

// ── Protected Routes (must come BEFORE /:id to avoid matching "user" as an id) ──
router.get('/user/me', authMiddleware, getMyPosts);
router.get('/user/drafts', authMiddleware, getDrafts);
router.get('/user/trash', authMiddleware, getTrashPosts);

router.post('/', authMiddleware, upload.array('images', 5), smartFilter, createPost);
router.put('/:id', authMiddleware, upload.array('images', 5), smartFilter, updatePost);
router.post('/like/:id', authMiddleware, likePost);
router.post('/bookmark/:id', authMiddleware, bookmarkPost);
router.put('/restore/:id', authMiddleware, restorePost);
router.delete('/delete/:id', authMiddleware, deletePostByUser);
router.delete('/permanent/:id', authMiddleware, permanentlyDeletePost);

// ── Public: Get single post (MUST be LAST so /user/me etc. aren't caught) ──
router.get('/:id', getPostById);

module.exports = router;
