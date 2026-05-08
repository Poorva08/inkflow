const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');
const BannedWord = require('../models/BannedWord');
const jwt = require('jsonwebtoken');

const notifyAdmins = async ({ senderId, postId, message, type = 'pending', commentId = null }) => {
    const admins = await User.find({ role: 'admin' });
    if (!admins.length) return;

    const notifications = admins.map((admin) => ({
        recipient: admin._id,
        sender: senderId,
        type,
        postId,
        commentId,
        message
    }));

    await Notification.insertMany(notifications);
};

// Create Post
exports.createPost = async (req, res) => {
    try {
        console.log('--- POST CREATION ATTEMPT ---');
        console.log('Body:', req.body);
        console.log('User:', req.user);
        console.log('Files received:', req.files ? req.files.length : 0);
        if (req.files && req.files.length > 0) {
            console.log('File details:', req.files.map(f => ({ name: f.originalname, size: f.size })));
        }

        const { title, content, status } = req.body;
        let { category } = req.body;

        // Parse category if it's a JSON string (from FormData)
        if (typeof category === 'string') {
            try {
                category = JSON.parse(category);
            } catch (e) {
                // If not valid JSON, treat as a single category
                category = [category];
            }
        }
        if (!Array.isArray(category)) category = [category].filter(Boolean);

        if (!title || !content || !category || category.length === 0) {
            console.log('Missing Required Fields');
            return res.status(400).json({ message: 'Title, content, and at least one category are required' });
        }

        const image = req.files && req.files.length > 0 ? `/uploads/${req.files[0].filename}` : '';
        const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
        console.log('Image Paths:', images);

        const newPost = new Post({
            title,
            content,
            category,
            image,
            images,
            author: req.user.id || req.user._id, // Try both just in case
            status: status || 'draft',
            isFlagged: req.isFlagged || false,
            flaggedWords: req.flaggedWords || [],
        });

        console.log('Post Object Prepared, saving...');
        await newPost.save();
        console.log('Post Saved Successfully:', newPost._id);

        // Notify admins if post is pending approval
        if (newPost.status === 'pending') {
            await notifyAdmins({
                senderId: req.user.id || req.user._id,
                postId: newPost._id,
                message: `New post pending approval: "${newPost.title}"`
            });
        }

        res.status(201).json({
            message: 'Post created successfully',
            post: newPost
        });
    } catch (error) {
        console.error('CRITICAL_ERROR_CREATE_POST:', error);

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Post validation failed',
                errors: Object.values(error.errors).map(err => err.message)
            });
        }

        res.status(500).json({
            message: 'Server error during post creation',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

// Get Approved Posts (Public)
exports.getApprovedPosts = async (req, res) => {
    try {
        const { category } = req.query;
        let query = { status: 'approved', isDeleted: false };

        if (category) {
            const cats = category.split(',').map(c => c.trim()).filter(Boolean);
            if (cats.length === 1) {
                query.category = cats[0];
            }
        }

        let posts = await Post.find(query)
            .populate('author', 'name avatar')
            .sort({ createdAt: -1 });

        // Multi-category filter: show posts matching ANY selected category
        if (category) {
            const cats = category.split(',').map(c => c.trim()).filter(Boolean);
            if (cats.length > 1) {
                posts = posts.filter(post => {
                    const postCats = Array.isArray(post.category) ? post.category : [post.category];
                    return postCats.some(pc => cats.includes(pc));
                });
            }
        }

        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Search Posts
exports.searchPosts = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(200).json([]);

        const posts = await Post.find({
            status: 'approved',
            isDeleted: false,
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { content: { $regex: q, $options: 'i' } },
                { category: { $regex: q, $options: 'i' } }
            ]
        })
            .populate('author', 'name avatar')
            .sort({ createdAt: -1 });

        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Post by ID (Incremental View Count)
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'name avatar')
            .populate('likes', 'name');

        if (!post || post.isDeleted) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Only allow viewing approved posts unless requester is author or admin
        if (post.status !== 'approved') {
            const token = req.header('Authorization')?.split(' ')[1];
            let canView = false;
            if (token) {
                try {
                    const decoded = jwt.verify(token, process.env.JWT_SECRET);
                    const user = await User.findById(decoded.id);
                    if (user && (user._id.toString() === post.author._id.toString() || user.role === 'admin')) {
                        canView = true;
                    }
                } catch (err) {}
            }
            if (!canView) return res.status(403).json({ message: 'Post not available' });
        }

        // Increment Views
        post.views += 1;
        await post.save();

        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Like Post
exports.likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        if (post.likes.includes(req.user.id)) {
            // Unlike
            post.likes = post.likes.filter(id => id.toString() !== req.user.id);
        } else {
            // Like
            post.likes.push(req.user.id);
            // Notify Author
            if (post.author.toString() !== req.user.id) {
                await Notification.create({
                    recipient: post.author,
                    sender: req.user.id,
                    type: 'liked',
                    postId: post._id,
                    message: `${req.user.name} liked your post`
                });
            }
        }

        await post.save();
        res.status(200).json({ message: 'Like updated', likesCount: post.likes.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Bookmark Post
exports.bookmarkPost = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (user.bookmarks.includes(req.params.id)) {
            user.bookmarks = user.bookmarks.filter(id => id.toString() !== req.params.id);
        } else {
            user.bookmarks.push(req.params.id);
        }
        await user.save();
        res.status(200).json({ message: 'Bookmark updated', bookmarks: user.bookmarks });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get User's own posts
exports.getMyPosts = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.user.id, isDeleted: false }).sort({ createdAt: -1 });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get User's drafts
exports.getDrafts = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.user.id, status: 'draft', isDeleted: false }).sort({ createdAt: -1 });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete Post (User Side)
exports.deletePostByUser = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        // Ownership check
        if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        post.isDeleted = true;
        post.deletedAt = new Date();
        await post.save();
        res.status(200).json({ message: 'Post moved to trash' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update Post
exports.updatePost = async (req, res) => {
    try {
        const { title, content } = req.body;
        let { category } = req.body;

        // Parse category if it's a JSON string (from FormData)
        if (typeof category === 'string') {
            try {
                category = JSON.parse(category);
            } catch (e) {
                category = [category];
            }
        }
        if (category && !Array.isArray(category)) category = [category].filter(Boolean);
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check ownership
        if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to edit this post' });
        }

        // Update fields
        if (title) post.title = title;
        if (content) post.content = content;
        if (category) post.category = category;

        // Parse existingImages if provided
        let existingImages = req.body.existingImages;
        if (typeof existingImages === 'string') {
            try {
                existingImages = JSON.parse(existingImages);
            } catch (e) {
                existingImages = [];
            }
        }

        // Update image if new ones are uploaded or existing ones are changed
        if ((req.files && req.files.length > 0) || existingImages) {
            const newImages = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
            const mergedImages = [...(Array.isArray(existingImages) ? existingImages : []), ...newImages];
            
            post.images = mergedImages.slice(0, 5); // Ensure 5 max
            post.image = post.images.length > 0 ? post.images[0] : '';
        }

        // Re-run moderation
        post.isFlagged = req.isFlagged || false;
        post.flaggedWords = req.flaggedWords || [];

        const previousStatus = post.status;
        // Update status logic:
        // 1. If user explicitly sends 'draft', keep as draft.
        // 2. If user sends 'pending', set to pending.
        // 3. Otherwise, if not admin, default to pending for re-approval.
        if (req.body.status === 'draft') {
            post.status = 'draft';
        } else if (req.body.status === 'pending') {
            post.status = 'pending';
        } else if (req.user.role !== 'admin') {
            post.status = 'pending';
        }

        await post.save();

        if (post.status === 'pending' && previousStatus !== 'pending' && req.user.role !== 'admin') {
            await notifyAdmins({
                senderId: req.user.id,
                postId: post._id,
                message: `Post submitted for review: "${post.title}"`
            });
        }

        res.status(200).json({ message: 'Post updated successfully', post });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Banned Words for Frontend
exports.getBannedWords = async (req, res) => {
    try {
        const words = await BannedWord.find({});
        res.status(200).json(words.map(w => w.word));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get User's trash posts
exports.getTrashPosts = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.user.id, isDeleted: true }).sort({ deletedAt: -1 });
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

        if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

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

        if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Post.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Post permanently deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
