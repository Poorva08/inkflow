const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const BannedWord = require('../models/BannedWord');

// ─── AUTH MIDDLEWARE ───
const authMiddleware = async (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    console.log('Auth middleware - token present:', !!token);
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('JWT decoded:', decoded);
        const User = require('../models/User');
        const user = await User.findById(decoded.id).select('name role isDeleted deletedAt deletionRequest');
        console.log('User found:', user ? { id: user._id, name: user.name, role: user.role, isDeleted: user.isDeleted, deletionStatus: user.deletionRequest?.status } : null);
        if (!user) return res.status(401).json({ message: 'User no longer exists' });
        if (user.isDeleted || user.deletionRequest?.status === 'approved') {
            return res.status(403).json({ message: 'Your account has been deleted and is no longer accessible' });
        }
        req.user = { id: user._id.toString(), name: user.name, role: user.role };
        next();
    } catch (err) {
        console.error('Auth error:', err);
        res.status(401).json({ message: 'Token is not valid' });
    }
};

const adminMiddleware = (req, res, next) => {
    console.log('Admin middleware check - user:', req.user);
    if (req.user && req.user.role === 'admin') {
        console.log('Admin access granted');
        next();
    } else {
        console.log('Admin access denied');
        res.status(403).json({ message: 'Access denied, admin only' });
    }
};

// ─── CONTENT MODERATION MIDDLEWARE ───
const smartFilter = async (req, res, next) => {
    if (!req.body) return next();
    const { title, content } = req.body;
    let foundWords = [];
    try {
        const bannedWords = await BannedWord.find({});
        const wordList = bannedWords.map(bw => bw.word.toLowerCase());
        const checkText = (text) => {
            if (!text) return;
            const cleanText = text.replace(/<[^>]*>/g, ' ');
            wordList.forEach(word => {
                if (!word) return;
                const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const fuzzyPattern = escaped.split('').join('[^a-z0-9]*');
                const regex = new RegExp(`\\b${fuzzyPattern}\\b`, 'gi');
                if (regex.test(cleanText)) foundWords.push(word);
            });
        };
        checkText(title);
        checkText(content);
        req.isFlagged = foundWords.length > 0;
        req.flaggedWords = [...new Set(foundWords)];
        next();
    } catch (error) {
        console.error('Moderation Error:', error);
        next();
    }
};

// ─── FILE UPLOAD MIDDLEWARE ───
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const isImageMime = file.mimetype.startsWith('image/');
        const extname = path.extname(file.originalname).toLowerCase();
        const isImageExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(extname);
        if (isImageMime || isImageExt) return cb(null, true);
        const error = new Error(`Only image files are allowed! Your file type: ${file.mimetype}`);
        error.status = 400;
        cb(error);
    }
});

module.exports = { authMiddleware, adminMiddleware, smartFilter, upload };
