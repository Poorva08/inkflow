const User = require('../models/User');
const Notification = require('../models/Notification');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
            .populate({ path: 'bookmarks', populate: { path: 'author', select: 'name' } });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, avatar } = req.body;
        const user = await User.findById(req.user.id);
        if (name) user.name = name;
        if (avatar) user.avatar = avatar;
        await user.save();
        res.status(200).json({ message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ recipient: req.user.id })
            .populate('sender', 'name avatar').populate('postId', 'title')
            .sort({ createdAt: -1 }).limit(20);
        const formattedNotifications = notifications.map((notification) => {
            const item = notification.toObject();
            const postTitle = item.postId?.title;

            if (postTitle && item.type === 'approved') {
                item.message = `Your post "${postTitle}" has been approved!`;
            }

            return item;
        });
        res.status(200).json(formattedNotifications);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const markNotificationRead = async (req, res) => {
    try {
        await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
        res.status(200).json({ message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const markAllNotificationsRead = async (req, res) => {
    try {
        await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });
        res.status(200).json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const submitDeletionRequest = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.isDeleted || user.deletionRequest?.status === 'approved') {
            return res.status(400).json({ message: 'Your account has already been deleted' });
        }
        if (user.deletionRequest?.status === 'pending') {
            return res.status(200).json({
                message: 'Your deletion request is already pending review',
                deletionRequest: user.deletionRequest,
            });
        }
        user.deletionRequest = {
            status: 'pending',
            requestedAt: new Date(),
        };
        await user.save();

        res.status(200).json({
            message: 'Deletion request submitted. An admin will review it shortly.',
            deletionRequest: user.deletionRequest,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteAccount = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.isDeleted || user.deletionRequest?.status === 'approved') {
            return res.status(400).json({ message: 'Your account is already deleted' });
        }

        user.deletionRequest = {
            status: 'pending',
            requestedAt: new Date(),
        };
        await user.save();

        res.status(200).json({
            message: 'Deletion request submitted. An admin will review it shortly.',
            deletionRequest: user.deletionRequest,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    submitDeletionRequest,
    deleteAccount,
};
