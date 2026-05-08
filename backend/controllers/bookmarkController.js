const Bookmark = require('../models/Bookmark');
const Post = require('../models/Post');

// Toggle Bookmark
exports.toggleBookmark = async (req, res) => {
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

// Get My Bookmarks
exports.getMyBookmarks = async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({ user: req.user.id })
            .populate({
                path: 'post',
                populate: { path: 'author', select: 'name avatar' }
            })
            .sort({ createdAt: -1 });

        // Filter out those where post might have been deleted
        const validBookmarks = bookmarks.filter(b => b.post !== null);
        
        res.status(200).json(validBookmarks.map(b => b.post));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Check if post is bookmarked
exports.checkBookmark = async (req, res) => {
    try {
        const bookmark = await Bookmark.findOne({ user: req.user.id, post: req.params.postId });
        res.status(200).json({ bookmarked: !!bookmark });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
