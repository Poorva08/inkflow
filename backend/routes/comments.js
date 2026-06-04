const express = require('express');
const { authMiddleware } = require('../middleware/middleware');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Report = require('../models/Report');
const { sanitizeComment } = require('../utils/contentSanitizer');

const router = express.Router();

const createComment = async (req, res) => {
    try {
        const { content, postId, parentCommentId } = req.body;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const comment = new Comment({
            content, author: req.user.id, post: postId, parentComment: parentCommentId || null
        });
        await comment.save();
        await comment.populate('author', 'name avatar isDeleted deletionRequest');
        const serializedComment = sanitizeComment(comment);
        if (parentCommentId) {
            const parent = await Comment.findById(parentCommentId);
            if (parent && parent.author.toString() !== req.user.id) {
                await Notification.create({
                    recipient: parent.author, sender: req.user.id, type: 'reply', postId, commentId: comment._id,
                    message: `${req.user.name} replied to your comment`
                });
            }
        } else {
            if (post.author.toString() !== req.user.id) {
                await Notification.create({
                    recipient: post.author, sender: req.user.id, type: 'commented', postId, commentId: comment._id,
                    message: `${req.user.name} commented on your post`
                });
            }
        }
        res.status(201).json(serializedComment);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getPostComments = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .populate('author', 'name avatar isDeleted deletionRequest').sort({ createdAt: -1 });
        res.status(200).json(comments.map(sanitizeComment));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const toggleLike = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });
        const userId = req.user.id;
        const isLiked = comment.likes.includes(userId);
        if (isLiked) {
            comment.likes = comment.likes.filter(id => id.toString() !== userId);
            await Notification.findOneAndDelete({
                recipient: comment.author,
                sender: userId,
                type: 'comment_liked',
                commentId: comment._id
            });
        } else {
            comment.likes.push(userId);
            comment.dislikes = comment.dislikes.filter(id => id.toString() !== userId);
            if (comment.author.toString() !== userId) {
                await Notification.create({
                    recipient: comment.author, sender: userId, type: 'comment_liked', postId: comment.post, commentId: comment._id,
                    message: `${req.user.name} liked your comment`
                });
            }
        }
        await comment.save();
        res.status(200).json(comment);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const toggleDislike = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });
        const userId = req.user.id;
        const isDisliked = comment.dislikes.includes(userId);
        if (isDisliked) {
            comment.dislikes = comment.dislikes.filter(id => id.toString() !== userId);
        } else {
            comment.dislikes.push(userId);
            comment.likes = comment.likes.filter(id => id.toString() !== userId);
        }
        await comment.save();
        res.status(200).json(comment);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteCommentRecursive = async (commentId) => {
    const replies = await Comment.find({ parentComment: commentId });
    for (const reply of replies) await deleteCommentRecursive(reply._id);
    await Comment.findByIdAndDelete(commentId);
    await Notification.deleteMany({ commentId });
    await Report.updateMany(
        { targetId: commentId, status: 'pending' },
        { status: 'resolved' }
    );
};

const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });
        if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        await deleteCommentRecursive(req.params.id);
        res.status(200).json({ message: 'Comment deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

router.get('/:postId', getPostComments);
router.use(authMiddleware);
router.post('/', createComment);
router.put('/:id/like', toggleLike);
router.put('/:id/dislike', toggleDislike);
router.delete('/:id', deleteComment);

module.exports = router;
