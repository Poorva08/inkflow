const express = require('express');
const { authMiddleware } = require('../middleware/middleware');
const Bookmark = require('../models/Bookmark');
const Post = require('../models/Post');
const { sanitizePost } = require('../utils/contentSanitizer');

const router = express.Router();

const toggleBookmark = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.id;
        const existingBookmark = await Bookmark.findOne({ user: userId, post: postId });
        if (existingBookmark) {
            await Bookmark.findByIdAndDelete(existingBookmark._id);
            return res.status(200).json({ message: 'Bookmark removed', bookmarked: false });
        } else {
            const newBookmark = new Bookmark({ user: userId, post: postId });
            await newBookmark.save();
            return res.status(201).json({ message: 'Post bookmarked', bookmarked: true });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getMyBookmarks = async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({ user: req.user.id })
            .populate({ path: 'post', populate: { path: 'author', select: 'name avatar isDeleted deletionRequest' } })
            .sort({ createdAt: -1 });
        const validBookmarks = bookmarks.filter(b => b.post !== null);
        res.status(200).json(validBookmarks.map(b => sanitizePost(b.post)));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const checkBookmark = async (req, res) => {
    try {
        const bookmark = await Bookmark.findOne({ user: req.user.id, post: req.params.postId });
        res.status(200).json({ bookmarked: !!bookmark });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

router.use(authMiddleware);
router.post('/:postId', toggleBookmark);
router.get('/', getMyBookmarks);
router.get('/check/:postId', checkBookmark);

module.exports = router;
