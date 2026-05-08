const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// Create Comment
exports.createComment = async (req, res) => {
    try {
        const { content, postId, parentCommentId } = req.body;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const comment = new Comment({
            content,
            author: req.user.id,
            post: postId,
            parentComment: parentCommentId || null
        });

        await comment.save();
        await comment.populate('author', 'name avatar');

        // Create Notification
        if (parentCommentId) {
            const parent = await Comment.findById(parentCommentId);
            if (parent && parent.author.toString() !== req.user.id) {
                await Notification.create({
                    recipient: parent.author,
                    sender: req.user.id,
                    type: 'reply',
                    postId,
                    commentId: comment._id,
                    message: `${req.user.name} replied to your comment`
                });
            }
        } else {
            if (post.author.toString() !== req.user.id) {
                await Notification.create({
                    recipient: post.author,
                    sender: req.user.id,
                    type: 'commented',
                    postId,
                    commentId: comment._id,
                    message: `${req.user.name} commented on your post`
                });
            }
        }

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Comments for Post
exports.getPostComments = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .populate('author', 'name avatar')
            .sort({ createdAt: -1 });
        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Toggle Like
exports.toggleLike = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });

        const userId = req.user.id;
        const isLiked = comment.likes.includes(userId);

        if (isLiked) {
            comment.likes = comment.likes.filter(id => id.toString() !== userId);
        } else {
            comment.likes.push(userId);
            comment.dislikes = comment.dislikes.filter(id => id.toString() !== userId);

            // Notify
            if (comment.author.toString() !== userId) {
                await Notification.create({
                    recipient: comment.author,
                    sender: userId,
                    type: 'comment_liked',
                    postId: comment.post,
                    commentId: comment._id,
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

// Toggle Dislike
exports.toggleDislike = async (req, res) => {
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

// Helper for recursive deletion
const deleteCommentAndDescendants = async (commentId) => {
    const replies = await Comment.find({ parentComment: commentId });
    for (const reply of replies) {
        await deleteCommentAndDescendants(reply._id);
    }
    await Comment.findByIdAndDelete(commentId);
};

// Delete Comment
exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });

        if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        await deleteCommentAndDescendants(req.params.id);

        res.status(200).json({ message: 'Comment deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
