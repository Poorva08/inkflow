const User = require('../models/User');
const OTP = require('../models/OTP');
const generateOTP = require('../utils/otpGenerator');
const sendEmail = require('../utils/emailService');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Send Verification Code
exports.sendOTP = async (req, res) => {
    const { email } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();
    if (!validateEmail(normalizedEmail)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }
    try {
        const user = await User.findOne({ email: normalizedEmail });
        if (user && user.isVerified) {
            return res.status(400).json({ message: 'User already exists and is verified' });
        }

        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 5 mins

        await OTP.findOneAndUpdate(
            { email: normalizedEmail },
            { otp, expiresAt },
            { upsert: true, new: true }
        );

        const emailSent = await sendEmail(
            normalizedEmail,
            'InkFlow - Email Verification Code',
            `Your verification code is: ${otp}`,
            `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd;">
                <h2>InkFlow Verification</h2>
                <p>Use the following OTP to verify your email. Valid for 15 minutes.</p>
                <h1 style="color: #1a73e8; letter-spacing: 5px;">${otp}</h1>
            </div>`
        );

        if (!emailSent) {
            return res.status(500).json({ message: 'Failed to send OTP' });
        }

        res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();
    try {
        const otpRecord = await OTP.findOne({ email: normalizedEmail, otp });
        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (new Date() > otpRecord.expiresAt) {
            return res.status(400).json({ message: 'OTP expired' });
        }

        res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Register
exports.register = async (req, res) => {
    const { name, email, password, otp, username } = req.body;
    try {
        const normalizedEmail = email?.toLowerCase().trim();

        if (!normalizedEmail || !validateEmail(normalizedEmail)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // Validate username
        if (!username) {
            return res.status(400).json({ message: 'Username is required' });
        }
        if (username.length < 3 || username.length > 30) {
            return res.status(400).json({ message: 'Username must be 3-30 characters' });
        }
        if (!/^[a-z0-9_-]+$/.test(username)) {
            return res.status(400).json({ message: 'Username can only contain lowercase letters, numbers, underscores, and hyphens' });
        }

        // Check if username already exists
        const existingUsername = await User.findOne({ username: username.toLowerCase() });
        if (existingUsername) {
            return res.status(400).json({ message: 'Username already taken' });
        }

        const otpRecord = await OTP.findOne({ email: normalizedEmail, otp });
        if (!otpRecord || new Date() > otpRecord.expiresAt) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const existingEmailUser = await User.findOne({ email: normalizedEmail });
        if (existingEmailUser) {
            return res.status(400).json({ message: 'Email already taken' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            username: username.toLowerCase(),
            email: normalizedEmail,
            password: hashedPassword,
            isVerified: true
        });

        await user.save();
        await OTP.deleteOne({ email });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '365d' });

        await OTP.deleteOne({ email: normalizedEmail });

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: { id: user._id, name: user.name, username: user.username, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Login
exports.login = async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();
    if (!validateEmail(normalizedEmail)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }
    try {
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        if (!process.env.JWT_SECRET) {
            console.error('CRITICAL_ERROR: JWT_SECRET is missing from .env');
            return res.status(500).json({ message: 'Server configuration error' });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '365d' });

        res.status(200).json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, username: user.username, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('LOGIN_DEBUG_ERROR:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Forgot Password - Send OTP
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();
    if (!validateEmail(normalizedEmail)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }
    try {
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

        await OTP.findOneAndUpdate({ email: normalizedEmail }, { otp, expiresAt }, { upsert: true, new: true });

        await sendEmail(
            normalizedEmail,
            'InkFlow - Reset Password OTP',
            `Your reset password verification code is: ${otp}`,
            `<h2>Reset Password OTP</h2><p>Verification code is: <b>${otp}</b></p>`
        );

        res.status(200).json({ message: 'OTP sent to your email' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Reset Password
exports.resetPassword = async (req, res) => {
    const { email, otp, password } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();
    try {
        const otpRecord = await OTP.findOne({ email: normalizedEmail, otp });
        if (!otpRecord || new Date() > otpRecord.expiresAt) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.password = await bcrypt.hash(password, 10);
        await user.save();
        await OTP.deleteOne({ email: normalizedEmail });

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Check Username Availability
exports.checkUsername = async (req, res) => {
    const { username } = req.query;
    
    try {
        if (!username) {
            return res.status(400).json({ message: 'Username is required' });
        }

        if (username.length < 3 || username.length > 30) {
            return res.status(400).json({ message: 'Username must be 3-30 characters' });
        }

        if (!/^[a-z0-9_-]+$/.test(username)) {
            return res.status(400).json({ message: 'Username can only contain lowercase letters, numbers, underscores, and hyphens' });
        }

        const existingUser = await User.findOne({ username: username.toLowerCase() });
        
        res.status(200).json({ 
            available: !existingUser,
            username: username.toLowerCase()
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
