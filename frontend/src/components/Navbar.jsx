import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, IconButton, Badge, Menu, MenuItem, ListItemText, Divider, Avatar, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, Bookmark, Settings, LogOut, LayoutDashboard, PlusCircle, Shield, FileText, Check, Trash2, User as UserIcon } from 'lucide-react';
import logo from '../assets/logo.png';
import axios from 'axios';
import ThemeToggle from './ThemeToggle';
import { formatRelativeTime } from '../utils/dateUtils';

const Navbar = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [anchorEl, setAnchorEl] = useState(null);
    const [notifAnchor, setNotifAnchor] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        if (user) {
            fetchProfile();
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/users/notifications`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(res.data);
        } catch (error) {
            console.error('Failed to fetch notifications');
        }
    };

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/users/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProfile(res.data);
        } catch (error) {
            console.error('Failed to fetch profile');
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/users/notifications/read-all`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (error) {
            console.error('Failed to mark all as read');
        }
    };

    const handleNotificationClick = async (notif) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/users/notifications/read/${notif._id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifAnchor(null);
            
            // Navigate based on notification type
            let navigationPath = '/dashboard';
            
            switch (notif.type) {
                // Account deletion related notifications
                case 'approved':
                case 'rejected':
                    navigationPath = '/profile';
                    break;
                
                // Post interaction notifications
                case 'liked':
                case 'commented':
                case 'reply':
                case 'comment_liked':
                    const postId = typeof notif.postId === 'object' ? notif.postId?._id : notif.postId;
                    if (postId) {
                        navigationPath = `/posts/${postId}${notif.commentId ? `#comment-${notif.commentId}` : ''}`;
                    }
                    break;
                
                // Admin-related notifications
                case 'pending':
                case 'reported':
                    navigationPath = user?.role === 'admin' ? '/admin' : '/profile';
                    break;
                
                default:
                    navigationPath = '/dashboard';
            }
            
            navigate(navigationPath);
            fetchNotifications();
        } catch (error) {
            console.error('Failed to mark notification as read');
        }
    };

    const navBtnStyle = {
        fontWeight: 600,
        textTransform: 'none',
        px: 2,
        color: 'text.secondary',
        '&:hover': {
            color: 'text.primary',
            bgcolor: 'action.hover'
        }
    };

    const getNotificationMessage = (notification) => {
        const postTitle = typeof notification.postId === 'object' ? notification.postId?.title : '';

        if (notification.type === 'approved' && postTitle) {
            return `Your post "${postTitle}" has been approved!`;
        }

        return notification.message?.replace('undefined', notification.sender?.name || 'Someone');
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <AppBar position="sticky" elevation={0} sx={{
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            opacity: 0.95,
            zIndex: 1100,
            top: 0
        }}>
            <Container maxWidth="lg">
                <Toolbar disableGutters sx={{ py: 1 }}>
                    <Box
                        onClick={() => navigate('/')}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.2,
                            cursor: 'pointer',
                            transition: 'opacity 0.25s ease',
                            '&:hover': { opacity: 0.85 }
                        }}
                    >
                        <img src={logo} alt="InkFlow" style={{ height: 40, width: 'auto' }} />
                        <Typography
                            variant="h5"
                            sx={{
                                fontWeight: 900,
                                letterSpacing: '-0.04em',
                                color: 'text.primary',
                                display: 'block',
                                lineHeight: 1,
                                fontFamily: 'var(--heading)'
                            }}
                        >
                            InkFlow
                        </Typography>
                    </Box>

                    <Box sx={{ flexGrow: 1 }} />

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {user ? (
                            <>
                                <Button
                                    onClick={() => navigate('/dashboard')}
                                    startIcon={<LayoutDashboard size={18} />}
                                    sx={navBtnStyle}
                                >
                                    Explore
                                </Button>
                                {user.role !== 'admin' && (
                                    <>
                                        <Button
                                            onClick={() => navigate('/create')}
                                            startIcon={<PlusCircle size={18} />}
                                            sx={navBtnStyle}
                                        >
                                            Write
                                        </Button>
                                        {/* Removed My Profile button as requested */}
                                    </>
                                )}

                                {user.role === 'admin' && (
                                    <Button
                                        onClick={() => navigate('/admin')}
                                        startIcon={<Shield size={18} />}
                                        sx={{
                                            ...navBtnStyle,
                                            color: 'primary.main',
                                            '&:hover': { bgcolor: 'rgba(59,130,246,0.08)', color: 'primary.dark' }
                                        }}
                                    >
                                        Admin
                                    </Button>
                                )}

                                {/* Removed ThemeToggle as requested */}

                                <IconButton onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ color: 'text.secondary' }}>
                                    <Badge badgeContent={unreadCount} color="error" sx={{ '& .MuiBadge-badge': { fontWeight: 900, fontSize: '0.65rem' } }}>
                                        <Bell size={20} />
                                    </Badge>
                                </IconButton>

                                <IconButton
                                    onClick={(e) => setAnchorEl(e.currentTarget)}
                                    sx={{
                                        p: 0.5,
                                        border: '2px solid',
                                        borderColor: 'divider',
                                        transition: 'all 0.3s ease',
                                        '&:hover': { borderColor: 'primary.main', transform: 'scale(1.05)' }
                                    }}
                                >
                                    <Avatar
                                        sx={{
                                            width: 32,
                                            height: 32,
                                            fontSize: '0.875rem',
                                            fontWeight: 800,
                                            bgcolor: 'primary.main',
                                            color: '#fff',
                                            textTransform: 'uppercase'
                                        }}
                                    >
                                        {profile?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                                    </Avatar>
                                </IconButton>

                                {/* Notification Dropdown */}
                                <Menu
                                    anchorEl={notifAnchor}
                                    open={Boolean(notifAnchor)}
                                    onClose={() => setNotifAnchor(null)}
                                    PaperProps={{
                                        sx: {
                                            width: 320,
                                            maxHeight: 480,
                                            mt: 1.5,
                                            borderRadius: 0,
                                            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                                            bgcolor: 'background.paper',
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            overflow: 'hidden'
                                        }
                                    }}
                                >
                                    <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'action.hover' }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Notifications</Typography>
                                        {unreadCount > 0 && (
                                            <Button size="small" onClick={handleMarkAllRead} sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'none' }}>
                                                Mark all read
                                            </Button>
                                        )}
                                    </Box>
                                    <Divider />
                                    <Box sx={{ overflowY: 'auto', maxHeight: 400 }}>
                                        {notifications.length > 0 ? (
                                            notifications.map((n) => (
                                                <MenuItem
                                                    key={n._id}
                                                    onClick={() => handleNotificationClick(n)}
                                                    sx={{
                                                        py: 1.5,
                                                        px: 2,
                                                        borderBottom: '1px solid',
                                                        borderColor: 'divider',
                                                        bgcolor: n.isRead ? 'transparent' : 'rgba(59,130,246,0.04)',
                                                        '&:hover': { bgcolor: 'action.hover' },
                                                        whiteSpace: 'normal'
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', gap: 1.5, width: '100%' }}>
                                                        <Avatar src={n.sender?.avatar} sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                                                            {n.sender?.name?.charAt(0) || 'U'}
                                                        </Avatar>
                                                        <Box sx={{ flex: 1 }}>
                                                            <Typography variant="body2" sx={{ fontWeight: n.isRead ? 500 : 700, color: 'text.primary', lineHeight: 1.3 }}>
                                                                {getNotificationMessage(n)}
                                                            </Typography>
                                                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                                                                {formatRelativeTime(n.createdAt)}
                                                            </Typography>
                                                        </Box>
                                                        {!n.isRead && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', mt: 1 }} />}
                                                    </Box>
                                                </MenuItem>
                                            ))
                                        ) : (
                                            <Box sx={{ py: 6, textAlign: 'center' }}>
                                                <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>No notifications yet</Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Menu>

                                {/* User Menu */}
                                <Menu
                                    anchorEl={anchorEl}
                                    open={Boolean(anchorEl)}
                                    onClose={() => setAnchorEl(null)}
                                    PaperProps={{
                                        sx: {
                                            width: 240,
                                            mt: 1.5,
                                            borderRadius: 0,
                                            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                                            bgcolor: 'background.paper',
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            color: 'text.primary',
                                            overflow: 'hidden'
                                        }
                                    }}
                                >
                                    <Box sx={{ px: 2.5, py: 2, bgcolor: 'action.hover' }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{profile?.name || 'User'}</Typography>
                                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>{profile?.email || user?.email}</Typography>
                                    </Box>
                                    <Divider />

                                    {user.role !== 'admin' && (
                                        <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null) }} sx={{ py: 1.5 }}>
                                            <UserIcon size={18} style={{ marginRight: 12, color: 'var(--text-secondary)' }} />
                                            <Typography variant="body2" fontWeight={600}>My Profile</Typography>
                                        </MenuItem>
                                    )}
                                    <Divider />
                                    <MenuItem
                                        onClick={() => { logout(); navigate('/'); setAnchorEl(null) }}
                                        sx={{
                                            py: 1.5,
                                            color: '#ef4444',
                                            '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.05)' }
                                        }}
                                    >
                                        <LogOut size={18} style={{ marginRight: 12 }} />
                                        <Typography variant="body2" fontWeight={700}>Logout</Typography>
                                    </MenuItem>
                                </Menu>
                            </>
                        ) : (
                            <>
                                <Button
                                    onClick={() => navigate('/login')}
                                    sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        '&:hover': { bgcolor: 'action.hover' }
                                    }}
                                >
                                    Login
                                </Button>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => navigate('/register')}
                                    sx={{
                                        borderRadius: 0,
                                        fontWeight: 700,
                                        boxShadow: 'none',
                                        '&:hover': { boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)' }
                                    }}
                                >
                                    Sign Up
                                </Button>
                            </>
                        )}
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Navbar;
