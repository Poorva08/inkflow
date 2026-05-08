const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { toggleBookmark, getMyBookmarks, checkBookmark } = require('../controllers/bookmarkController');

router.use(authMiddleware);

router.post('/toggle/:postId', toggleBookmark);
router.get('/my', getMyBookmarks);
router.get('/check/:postId', checkBookmark);

module.exports = router;
