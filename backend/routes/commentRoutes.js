const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { createComment, getPostComments, toggleLike, toggleDislike, deleteComment } = require('../controllers/commentController');

router.get('/:postId', getPostComments);

router.use(authMiddleware);
router.post('/', createComment);
router.put('/:id/like', toggleLike);
router.put('/:id/dislike', toggleDislike);
router.delete('/:id', deleteComment);

module.exports = router;
