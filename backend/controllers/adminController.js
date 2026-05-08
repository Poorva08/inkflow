const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Get All Pending Posts
exports.getPendingPosts = async (req, res) => {
    try {
        const posts = await Post.find({ status: 'pending', isDeleted: false })
            .populate('author', 'name email')
            .sort({ createdAt: -1 });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Approve Post
exports.approvePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        post.status = 'approved';
        post.moderationComment = req.body.moderationComment || 'Approved by admin';
        await post.save();

        // Notify Author
        const notification = new Notification({
            recipient: post.author,
            sender: req.user.id,
            type: 'approved',
            postId: post._id,
            message: `Your post "${post.title}" has been approved!`
        });
        await notification.save();

        res.status(200).json({ message: 'Post approved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Reject Post
exports.rejectPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        post.status = 'rejected';
        post.moderationComment = req.body.moderationComment || 'Rejected by admin';
        await post.save();

        // Notify Author
        const notification = new Notification({
            recipient: post.author,
            sender: req.user.id,
            type: 'rejected',
            postId: post._id,
            message: `Your post "${post.title}" has been rejected. Reason: ${req.body.moderationComment}`
        });
        await notification.save();

        res.status(200).json({ message: 'Post rejected' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Move post to trash (soft delete)
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        post.isDeleted = true;
        post.deletedAt = new Date();
        await post.save();

        res.status(200).json({ message: 'Post moved to trash' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Admin Trash (Deleted Posts)
exports.getAdminTrashPosts = async (req, res) => {
    try {
        const posts = await Post.find({ isDeleted: true })
            .populate('author', 'name email')
            .sort({ deletedAt: -1 });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Restore Post
exports.restorePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        post.isDeleted = false;
        post.deletedAt = null;
        await post.save();

        res.status(200).json({ message: 'Post restored successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Permanently Delete Post
exports.permanentlyDeletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        await Post.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Post permanently deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Admin Dashboard Summary
exports.getAdminDashboardStats = async (req, res) => {
    try {
        const totalPosts = await Post.countDocuments({ isDeleted: false });
        const pendingPosts = await Post.countDocuments({ status: 'pending', isDeleted: false });
        const approvedPosts = await Post.countDocuments({ status: 'approved', isDeleted: false });
        const flaggedPosts = await Post.countDocuments({ isFlagged: true, isDeleted: false });
        const totalUsers = await User.countDocuments({ role: 'user' });

        res.status(200).json({
            totalPosts,
            pendingPosts,
            approvedPosts,
            flaggedPosts,
            totalUsers
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
