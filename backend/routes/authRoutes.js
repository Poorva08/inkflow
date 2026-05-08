const express = require('express');
const router = express.Router();
const { sendOTP, verifyOTP, register, login, forgotPassword, resetPassword, checkUsername } = require('../controllers/authController');

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/check-username', checkUsername);

module.exports = router;
