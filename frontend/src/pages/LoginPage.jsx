import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, IconButton, InputAdornment } from '@mui/material';
import { Eye, EyeOff, LogIn, Key, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlobalBackground from '../components/GlobalBackground';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isForgot, setIsForgot] = useState(false);
    const [otpStep, setOtpStep] = useState(0); // 0: email, 1: otp+password

    const [form, setForm] = useState({
        email: '',
        password: '',
        otp: '',
        newPassword: '',
        confirmNewPassword: '',
    });

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!validateEmail(form.email)) return toast.error('Please enter a valid email address');
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/login`, {
                email: form.email,
                password: form.password
            });
            login(res.data.token, res.data.user);
            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotSendOTP = async () => {
        if (!validateEmail(form.email)) return toast.error('Please enter a valid email address');
        setLoading(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/forgot-password`, { email: form.email });
            toast.success('OTP sent to email');
            setOtpStep(1);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (form.newPassword !== form.confirmNewPassword) return toast.error('Passwords do not match');
        setLoading(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/reset-password`, {
                email: form.email,
                otp: form.otp,
                password: form.newPassword
            });
            toast.success('Password reset successfully!');
            setIsForgot(false);
            setOtpStep(0);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Reset failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <GlobalBackground useImage>
            <Box 
                sx={{ 
                    minHeight: '100vh', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    py: 10
                }}
            >
                <Toaster position="top-center" />
                <Container maxWidth="sm">
                    <Paper 
                        className="ele-card-glow"
                        sx={{ 
                            p: { xs: 4, md: 6 }, 
                            textAlign: 'center',
                            bgcolor: 'transparent'
                        }}
                    >
                        <Typography variant="h4" sx={{ fontWeight: 900, color: 'text.primary', mb: 1, letterSpacing: '-0.02em' }}>
                            {isForgot ? 'Reset Password' : 'InkFlow Login'}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 5 }}>
                            {isForgot ? "We'll send you an OTP to your email." : "Manage your publications & interact."}
                        </Typography>

                        {!isForgot ? (
                            /* Login Form */
                            <Box component="form" onSubmit={handleLogin} sx={{ textAlign: 'left' }}>
                                <TextField 
                                    fullWidth label="Email Address" sx={{ mb: 3 }}
                                    className="dark-input"
                                    value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
                                />
                                <TextField 
                                    fullWidth label="Password" type={showPassword ? 'text' : 'password'} sx={{ mb: 2 }}
                                    className="dark-input"
                                    value={form.password} onChange={(e) => setForm({...form, password: e.target.value})}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)} sx={{ color: 'text.secondary' }}>
                                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />

                                <Typography 
                                    variant="caption" 
                                    sx={{ mb: 4, display: 'block', cursor: 'pointer', color: '#3b82f6', textAlign: 'right', fontWeight: 600 }}
                                    onClick={() => setIsForgot(true)}
                                >
                                    Forgot Password?
                                </Typography>
                                <Button 
                                    fullWidth variant="contained" size="large" type="submit"
                                    className="btn-glow"
                                    disabled={loading} endIcon={<LogIn size={18} />}
                                    sx={{ py: 1.5, borderRadius: 0, fontWeight: 700, textTransform: 'none', fontSize: '1rem' }}
                                >
                                    {loading ? 'Logging in...' : 'Sign In'}
                                </Button>
                                <Typography variant="body2" sx={{ mt: 4, cursor: 'pointer', textAlign: 'center', color: 'text.secondary' }} onClick={() => navigate('/register')}>
                                    New user? <span style={{ color: '#3b82f6', fontWeight: 600 }}>Create an account.</span>
                                </Typography>
                            </Box>
                        ) : (
                            /* Forgot Password Layout */
                            <Box sx={{ textAlign: 'left' }}>
                                <Button 
                                    startIcon={<ArrowLeft size={16}/>} 
                                    onClick={() => {setIsForgot(false); setOtpStep(0)}} 
                                    sx={{ mb: 3, color: 'text.secondary', textTransform: 'none' }}
                                >
                                    Back to Login
                                </Button>
                                
                                {otpStep === 0 ? (
                                    <>
                                        <TextField 
                                            fullWidth label="Registered Email" sx={{ mb: 4 }}
                                            className="dark-input"
                                            value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
                                        />
                                        <Button 
                                            fullWidth variant="contained" size="large" onClick={handleForgotSendOTP} 
                                            disabled={loading} className="btn-glow"
                                            sx={{ py: 1.5, borderRadius: 0, fontWeight: 700, textTransform: 'none' }}
                                        >
                                            {loading ? 'Sending...' : 'Send Reset Code'}
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <TextField 
                                            fullWidth label="Verification OTP" sx={{ mb: 3 }}
                                            className="dark-input"
                                            value={form.otp} onChange={(e) => setForm({...form, otp: e.target.value})}
                                        />
                                        <TextField 
                                            fullWidth label="New Password" type={showNewPassword ? 'text' : 'password'} sx={{ mb: 3 }}
                                            className="dark-input"
                                            value={form.newPassword} onChange={(e) => setForm({...form, newPassword: e.target.value})}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => setShowNewPassword(!showNewPassword)} sx={{ color: 'text.secondary' }}>
                                                            {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                        <TextField 
                                            fullWidth label="Confirm New Password" type={showConfirmNewPassword ? 'text' : 'password'} sx={{ mb: 4 }}
                                            className="dark-input"
                                            value={form.confirmNewPassword} onChange={(e) => setForm({...form, confirmNewPassword: e.target.value})}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)} sx={{ color: 'text.secondary' }}>
                                                            {showConfirmNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                        <Button 
                                            fullWidth variant="contained" size="large" onClick={handleResetPassword} 
                                            disabled={loading} endIcon={<Key size={18}/>} className="btn-glow"
                                            sx={{ py: 1.5, borderRadius: 0, fontWeight: 700, textTransform: 'none' }}
                                        >
                                            {loading ? 'Resetting...' : 'Update Password'}
                                        </Button>
                                    </>
                                )}
                            </Box>
                        )}
                    </Paper>
                </Container>
            </Box>
        </GlobalBackground>
    );
};

export default LoginPage;
