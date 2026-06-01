const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Comment = require('../models/Comment');
const { sanitizePost, sanitizeComment } = require('../utils/contentSanitizer');

const getPendingPosts = async (req, res) => {
    try {
        const posts = await Post.find({ status: 'pending', isDeleted: false })
            .populate('author', 'name email avatar isDeleted deletionRequest')
            .sort({ createdAt: -1 });
        res.status(200).json(posts.map(sanitizePost));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const approvePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        post.status = 'approved';
        post.moderationComment = req.body.moderationComment || 'Approved by admin';
        await post.save();
        await Notification.create({
            recipient: post.author, sender: req.user.id, type: 'approved', postId: post._id,
            message: `Your post "${post.title}" has been approved!`
        });
        res.status(200).json({ message: 'Post approved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const rejectPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        post.status = 'rejected';
        post.moderationComment = req.body.moderationComment || 'Rejected by admin';
        await post.save();
        await Notification.create({
            recipient: post.author, sender: req.user.id, type: 'rejected', postId: post._id,
            message: `Your post "${post.title}" has been rejected. Reason: ${req.body.moderationComment || 'Rejected by admin'}`
        });
        res.status(200).json({ message: 'Post rejected' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deletePost = async (req, res) => {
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

const getAdminTrashPosts = async (req, res) => {
    try {
        const posts = await Post.find({ isDeleted: true })
            .populate('author', 'name email').sort({ deletedAt: -1 });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const restorePost = async (req, res) => {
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

const permanentlyDeletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        await Post.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Post permanently deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getAdminDashboardStats = async (req, res) => {
    try {
        const totalPosts = await Post.countDocuments({ isDeleted: false });
        const pendingPosts = await Post.countDocuments({ status: 'pending', isDeleted: false });
        const approvedPosts = await Post.countDocuments({ status: 'approved', isDeleted: false });
        const flaggedPosts = await Post.countDocuments({ isFlagged: true, isDeleted: false });
        // Count only active users
        const totalUsers = await User.countDocuments({ isDeleted: false });
        res.status(200).json({ totalPosts, pendingPosts, approvedPosts, flaggedPosts, totalUsers });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find({ isDeleted: { $ne: true } })
            .sort({ createdAt: -1 })
            .select('name email role isDeleted deletedAt deletionRequest createdAt avatar');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const approveDeletionRequest = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Archive original email and set deleted email
        user.originalEmail = user.email;
        user.email = `deleted__${user._id}@deleted.local`;
        
        user.deletionRequest = {
            status: 'approved',
            requestedAt: user.deletionRequest?.requestedAt || new Date(),
        };
        user.isDeleted = true;
        user.deletedAt = new Date();
        await user.save();

        await Notification.create({
            recipient: user._id, sender: req.user.id, type: 'approved',
            message: 'Your account deletion request was approved. Your account has been removed from active access.'
        });

        res.status(200).json({ message: 'Deletion request approved and account soft deleted', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const rejectDeletionRequest = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.deletionRequest = {
            status: 'rejected',
            requestedAt: user.deletionRequest?.requestedAt || new Date(),
        };
        user.isDeleted = false;
        user.deletedAt = null;
        await user.save();

        await Notification.create({
            recipient: user._id, sender: req.user.id, type: 'rejected',
            message: 'Your account deletion request was rejected. Your account remains active.'
        });

        res.status(200).json({ message: 'Deletion request rejected', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const softDeleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Archive original email and set deleted email
        user.originalEmail = user.email;
        user.email = `deleted__${user._id}@deleted.local`;
        
        user.isDeleted = true;
        user.deletedAt = new Date();
        user.deletionRequest = {
            status: 'approved',
            requestedAt: user.deletionRequest?.requestedAt || new Date(),
        };
        await user.save();

        await Notification.create({
            recipient: user._id, sender: req.user.id, type: 'approved',
            message: 'Your account has been deleted by an administrator.'
        });

        res.status(200).json({ message: 'User account soft deleted', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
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
};
