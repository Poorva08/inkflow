const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Fetch user from DB to get the latest info (name, role, etc.)
        const User = require('../models/User');
        const user = await User.findById(decoded.id).select('name role');
        if (!user) return res.status(401).json({ message: 'User no longer exists' });
        
        req.user = {
            id: user._id.toString(),
            name: user.name,
            role: user.role
        };
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied, admin only' });
    }
};

module.exports = { authMiddleware, adminMiddleware };
