import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, IconButton, InputAdornment, Stepper, Step, StepLabel } from '@mui/material';
import { Eye, EyeOff, Send, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import GlobalBackground from '../components/GlobalBackground';

const RegisterPage = () => {
    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [usernameChecking, setUsernameChecking] = useState(false);
    const [usernameAvailable, setUsernameAvailable] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        otp: '',
        password: '',
        confirmPassword: '',
    });

    const passwordRequirements = [
        { regex: /.{6,}/, label: 'At least 6 characters' },
        { regex: /[A-Z]/, label: 'At least one uppercase letter' },
        { regex: /[a-z]/, label: 'At least one lowercase letter' },
        { regex: /[0-9]/, label: 'At least one digit' },
        { regex: /[^A-Za-z0-9]/, label: 'At least one special symbol' },
    ];

    const validateUsername = (username) => {
        if (!username) return false;
        if (username.length < 3 || username.length > 30) return false;
        return /^[a-z0-9_-]+$/.test(username);
    };

    const checkUsernameAvailability = async (username) => {
        if (!validateUsername(username)) {
            setUsernameAvailable(false);
            return;
        }

        setUsernameChecking(true);
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/check-username?username=${username}`);
            setUsernameAvailable(res.data.available);
        } catch (error) {
            setUsernameAvailable(null);
        } finally {
            setUsernameChecking(false);
        }
    };

    const handleUsernameChange = (e) => {
        const value = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '');
        setFormData({ ...formData, username: value });
        if (value) checkUsernameAvailability(value);
        else setUsernameAvailable(null);
    };

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const validatePassword = (pass) => {
        return passwordRequirements.every(req => req.regex.test(pass));
    };

    const getPasswordStrength = (pass) => {
        if (!pass) return null;
        const metRequirements = passwordRequirements.filter(req => req.regex.test(pass)).length;
        if (metRequirements <= 2) return { score: 25, label: 'Weak', color: '#ef4444' }; // Red
        if (metRequirements === 3) return { score: 50, label: 'Fine', color: '#f59e0b' }; // Orange/Yellow
        if (metRequirements === 4) return { score: 75, label: 'Strong', color: '#10b981' }; // Light Green
        return { score: 100, label: 'Very Strong', color: '#059669' }; // Dark Green
    };

    const strength = getPasswordStrength(formData.password);

    const steps = ['Verify Email', 'Enter OTP', 'Set Password'];

    const handleSendOTP = async () => {
        if (!formData.name) return toast.error('Full name is required');
        if (!formData.username) return toast.error('Username is required');
        if (!validateUsername(formData.username)) return toast.error('Username can only contain lowercase letters, numbers, underscores, and hyphens (3-30 characters)');
        if (usernameAvailable === false) return toast.error('Username is already taken');
        if (!formData.email) return toast.error('Email is required');
        if (!validateEmail(formData.email)) return toast.error('Please enter a valid email address containing @ and .');
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/send-otp`, { email: formData.email });
            toast.success(res.data.message);
            setActiveStep(1);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (!formData.otp) return toast.error('OTP is required');
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/verify-otp`, { 
                email: formData.email, 
                otp: formData.otp 
            });
            toast.success(res.data.message);
            setActiveStep(2);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!validatePassword(formData.password)) return toast.error('Password does not meet requirements');
        if (formData.password !== formData.confirmPassword) return toast.error('Passwords do not match');
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/register`, formData);
            toast.success('Registration successful!');
            setTimeout(() => navigate('/login'), 2000);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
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
                <Toaster position="top-center" reverseOrder={false} />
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
                            Create Account
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 5 }}>
                            Join the moderated publishing revolution.
                        </Typography>

                        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 6 }}>
                            {steps.map((label) => (
                                <Step key={label} sx={{ 
                                    '& .MuiStepLabel-label': { color: 'text.disabled' },
                                    '& .MuiStepLabel-label.Mui-active': { color: '#3b82f6', fontWeight: 700 },
                                    '& .MuiStepLabel-label.Mui-completed': { color: 'text.primary' },
                                    '& .MuiStepIcon-root': { color: 'action.disabled' },
                                    '& .MuiStepIcon-root.Mui-active': { color: '#3b82f6' },
                                    '& .MuiStepIcon-root.Mui-completed': { color: '#3b82f6' },
                                }}>
                                    <StepLabel>{label}</StepLabel>
                                </Step>
                            ))}
                        </Stepper>

                        {activeStep === 0 && (
                            <Box component="form" sx={{ textAlign: 'left' }}>
                                <TextField 
                                    fullWidth label="Full Name" sx={{ mb: 3 }}
                                    className="dark-input"
                                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                                <Box sx={{ mb: 3 }}>
                                    <TextField 
                                        fullWidth label="Username" sx={{ mb: 1 }}
                                        className="dark-input"
                                        value={formData.username} 
                                        onChange={handleUsernameChange}
                                        disabled={usernameChecking}
                                        helperText={usernameAvailable === true ? '✓ Username available' : usernameAvailable === false ? '✗ Username taken' : formData.username && !validateUsername(formData.username) ? 'Only lowercase, numbers, _, - (3-30 chars)' : ''}
                                        error={usernameAvailable === false || (formData.username && !validateUsername(formData.username))}
                                        FormHelperTextProps={{ sx: { color: usernameAvailable === true ? '#10b981' : usernameAvailable === false ? '#ef4444' : 'inherit' } }}
                                    />
                                </Box>
                                <TextField 
                                    fullWidth label="Email Address" sx={{ mb: 4 }}
                                    className="dark-input"
                                    value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                                />
                                <Button 
                                    fullWidth variant="contained" size="large" 
                                    onClick={handleSendOTP} disabled={loading || usernameAvailable === false || usernameChecking}
                                    className="btn-glow"
                                    endIcon={<Send size={18} />}
                                    sx={{ py: 1.5, borderRadius: 0, fontWeight: 700, textTransform: 'none' }}
                                >
                                    {loading ? 'Sending...' : 'Send Verification Code'}
                                </Button>
                            </Box>
                        )}

                        {activeStep === 1 && (
                            <Box sx={{ textAlign: 'left' }}>
                                <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>We've sent a code to {formData.email}</Typography>
                                <TextField 
                                    fullWidth label="Verification OTP" sx={{ mb: 4 }}
                                    className="dark-input"
                                    value={formData.otp} onChange={(e) => setFormData({...formData, otp: e.target.value})}
                                />
                                <Button 
                                    fullWidth variant="contained" size="large" 
                                    onClick={handleVerifyOTP} disabled={loading}
                                    className="btn-glow"
                                    sx={{ py: 1.5, borderRadius: 0, fontWeight: 700, textTransform: 'none' }}
                                >
                                    {loading ? 'Verifying...' : 'Verify OTP'}
                                </Button>
                            </Box>
                        )}

                        {activeStep === 2 && (
                            <Box sx={{ textAlign: 'left' }}>
                                <TextField 
                                    fullWidth label="Password" type={showPassword ? 'text' : 'password'} sx={{ mb: 3 }}
                                    className="dark-input"
                                    value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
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

                                {formData.password && strength && (
                                    <Box sx={{ mb: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                                STRENGTH: <span style={{ color: strength.color }}>{strength.label.toUpperCase()}</span>
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                                                {passwordRequirements.filter(req => req.regex.test(formData.password)).length} / {passwordRequirements.length}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ height: 6, width: '100%', bgcolor: 'action.hover', borderRadius: 0, overflow: 'hidden' }}>
                                            <Box sx={{ 
                                                height: '100%', 
                                                width: `${strength.score}%`, 
                                                bgcolor: strength.color, 
                                                transition: 'all 0.3s ease',
                                                boxShadow: `0 0 10px ${strength.color}`
                                            }} />
                                        </Box>
                                    </Box>
                                )}

                                <Box sx={{ mb: 3, p: 2, bgcolor: 'action.hover', borderRadius: 0, border: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block', fontWeight: 700 }}>PASSWORD REQUIREMENTS:</Typography>
                                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                                        {passwordRequirements.map((req, i) => (
                                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Box sx={{ 
                                                    width: 6, height: 6, borderRadius: '50%', 
                                                    bgcolor: req.regex.test(formData.password) ? '#10b981' : 'action.disabled',
                                                    boxShadow: req.regex.test(formData.password) ? '0 0 10px #10b981' : 'none'
                                                }} />
                                                <Typography variant="caption" sx={{ color: req.regex.test(formData.password) ? 'text.primary' : 'text.disabled', transition: 'all 0.3s' }}>
                                                    {req.label}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                                <TextField 
                                    fullWidth label="Confirm Password" type={showConfirmPassword ? 'text' : 'password'} sx={{ mb: 4 }}
                                    className="dark-input"
                                    value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} sx={{ color: 'text.secondary' }}>
                                                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                                <Button 
                                    fullWidth variant="contained" size="large" 
                                    onClick={handleRegister} disabled={loading}
                                    className="btn-glow"
                                    endIcon={<CheckCircle size={18} />}
                                    sx={{ py: 1.5, borderRadius: 0, fontWeight: 700, textTransform: 'none' }}
                                >
                                    {loading ? 'Registering...' : 'Complete Registration'}
                                </Button>
                            </Box>
                        )}

                        <Typography 
                            variant="body2" 
                            sx={{ mt: 4, cursor: 'pointer', color: 'text.secondary', textAlign: 'center' }} 
                            onClick={() => navigate('/login')}
                        >
                            Already have an account? <span style={{ color: '#3b82f6', fontWeight: 600 }}>Login here.</span>
                        </Typography>
                    </Paper>
                </Container>
            </Box>
        </GlobalBackground>
    );
};

export default RegisterPage;
