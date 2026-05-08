import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Tabs, Tab, Grid, Card, CardContent, CardMedia, IconButton, Button, Skeleton, Chip, Divider, Switch, Avatar, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, TextField } from '@mui/material';
import { Edit, Trash2, Clock, CheckCircle, XCircle, FileText, Bookmark, RotateCcw, Eye, Settings, LogOut, Moon, Sun, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';
import { formatRelativeTime } from '../utils/dateUtils';
import UserAnalytics from '../components/UserAnalytics';
import { BarChart2 } from 'lucide-react';

const ProfilePage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const { mode, toggleTheme } = useAppTheme();

    const queryParams = new URLSearchParams(location.search);
    const initialTab = parseInt(queryParams.get('tab') || '0');

    const [activeTab, setActiveTab] = useState(initialTab);
    const [loading, setLoading] = useState(true);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [deleteConfirmation, setDeleteConfirmation] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const tab = parseInt(queryParams.get('tab') || '0');
        setActiveTab(tab);
    }, [location.search]);

    const [data, setData] = useState({
        posts: [],
        drafts: [],
        saved: [],
        trash: []
    });

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const [postsRes, draftsRes, savedRes, trashRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/user/me`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/user/drafts`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/my`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/user/trash`, { headers: { Authorization: `Bearer ${token}` } })
            ]);

            setData({
                posts: postsRes.data.filter(p => p.status !== 'draft'),
                drafts: draftsRes.data,
                saved: savedRes.data,
                trash: trashRes.data
            });
        } catch (error) {
            toast.error('Failed to load profile data');
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        navigate(`/profile?tab=${newValue}`, { replace: true });
    };

    const handleDeletePost = async (id, isPermanent = false) => {
        if (isPermanent && !window.confirm('Permanently delete this post?')) return;
        if (!isPermanent && !window.confirm('Move this post to trash?')) return;

        try {
            const token = localStorage.getItem('token');
            const url = isPermanent
                ? `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/permanent/${id}`
                : `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/delete/${id}`;

            await axios.delete(url, { headers: { Authorization: `Bearer ${token}` } });
            toast.success(isPermanent ? 'Post permanently deleted' : 'Post moved to trash');
            fetchAllData();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const handleRestorePost = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/restore/${id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Post restored');
            fetchAllData();
        } catch (error) {
            toast.error('Failed to restore post');
        }
    };

    const handleRemoveBookmark = async (postId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/toggle/${postId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Removed from saved stories');
            fetchAllData();
        } catch (error) {
            toast.error('Failed to remove bookmark');
        }
    };

    const handlePublishDraft = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('status', 'pending');

            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/${id}`, formData, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Submitted for moderation');
            fetchAllData();
        } catch (error) {
            toast.error('Failed to publish draft');
        }
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirmation !== 'DELETE') return;
        setIsDeleting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/users/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Account successfully deleted');
            logout();
            navigate('/');
        } catch (error) {
            toast.error('Failed to delete account');
        } finally {
            setIsDeleting(false);
            setOpenDeleteModal(false);
        }
    };

    const getStatusChip = (status) => {
        const statusStyles = {
            approved: { color: '#10b981', bgcolor: 'rgba(16, 185, 129, 0.1)', icon: <CheckCircle size={14} /> },
            pending: { color: '#f59e0b', bgcolor: 'rgba(245, 158, 11, 0.1)', icon: <Clock size={14} /> },
            rejected: { color: '#ef4444', bgcolor: 'rgba(239, 68, 68, 0.1)', icon: <XCircle size={14} /> },
            draft: { color: 'text.secondary', bgcolor: 'action.hover', icon: <FileText size={14} /> }
        };
        const style = statusStyles[status] || statusStyles.draft;
        return (
            <Chip
                icon={style.icon}
                label={status.toUpperCase()}
                sx={{
                    bgcolor: style.bgcolor,
                    color: style.color,
                    fontWeight: 900,
                    fontSize: '0.65rem',
                    borderRadius: 0,
                    height: 24,
                    '& .MuiChip-icon': { color: 'inherit' }
                }}
            />
        );
    };

    const EmptyState = ({ message, actionLabel, onAction }) => (
        <Box sx={{ py: 12, textAlign: 'center', width: '100%' }}>
            <Typography sx={{ color: 'text.disabled', fontSize: '1.2rem', fontWeight: 600, mb: 3 }}>
                {message}
            </Typography>
            {onAction && (
                <Button
                    variant="outlined"
                    onClick={onAction}
                    sx={{ borderRadius: 0, color: 'primary.main', borderColor: 'divider', px: 4 }}
                >
                    {actionLabel}
                </Button>
            )}
        </Box>
    );

    const PostCard = ({ post, actions }) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card className="ele-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'transparent', overflow: 'hidden', position: 'relative' }}>
                <Box
                    sx={{ position: 'relative', height: 160, cursor: (post.status === 'approved' && !post.isDeleted) ? 'pointer' : 'default' }}
                    onClick={() => (post.status === 'approved' && !post.isDeleted) && navigate(`/posts/${post._id}`)}
                >
                    {(post.images?.[0] || post.image) ? (
                        <img
                            src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                            alt={post.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: post.isDeleted ? 'grayscale(0.5) brightness(0.7)' : 'brightness(0.9)' }}
                            crossOrigin="anonymous"
                        />
                    ) : (
                        <Box sx={{ height: '100%', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 900, fontSize: '1.2rem' }}>INKFLOW</Typography>
                        </Box>
                    )}

                    <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
                        {post.isDeleted ? <Chip label="TRASH" color="error" size="small" sx={{ fontWeight: 900, borderRadius: 0 }} /> : getStatusChip(post.status)}
                    </Box>

                    <Box sx={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 1 }}>
                        {actions}
                    </Box>
                </Box>

                <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, mb: 1, display: 'block' }}>
                        {Array.isArray(post.category) ? post.category.join(' · ') : post.category || 'General'}
                    </Typography>
                    <Typography
                        variant="h6"
                        onClick={() => (post.status === 'approved' && !post.isDeleted) && navigate(`/posts/${post._id}`)}
                        sx={{
                            color: 'text.primary',
                            fontWeight: 800,
                            mb: 2,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            lineHeight: 1.3,
                            cursor: (post.status === 'approved' && !post.isDeleted) ? 'pointer' : 'default',
                            '&:hover': { color: (post.status === 'approved' && !post.isDeleted) ? 'primary.main' : 'inherit' }
                        }}
                    >
                        {post.title}
                    </Typography>

                    <Box sx={{ mt: 'auto', pt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                            <Clock size={14} />
                            <Typography variant="caption" fontWeight={600}>
                                {post.isDeleted ? formatRelativeTime(post.deletedAt) : new Date(post.createdAt).toLocaleDateString()}
                            </Typography>
                        </Box>
                        {!post.isDeleted && post.views !== undefined && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                                <Eye size={12} />
                                <Typography variant="caption">{post.views}</Typography>
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </Grid>
    );

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <Box sx={{ mb: 6, display: 'flex', alignItems: 'center', gap: 3 }}>
                    <Avatar
                        sx={{
                            width: 80,
                            height: 80,
                            bgcolor: 'primary.main',
                            fontSize: '2rem',
                            fontWeight: 900,
                            boxShadow: '0 10px 20px rgba(59, 130, 246, 0.2)'
                        }}
                    >
                        {user?.name?.charAt(0)}
                    </Avatar>
                    <Box>
                        <Typography variant="h3" sx={{ fontWeight: 900, color: 'text.primary', letterSpacing: '-0.04em' }}>
                            {user?.name || 'My Profile'}
                        </Typography>
                        <Typography sx={{ color: 'text.secondary', fontWeight: 500 }}>
                            {user?.email} • Member since {new Date().getFullYear()}
                        </Typography>
                    </Box>
                </Box>

                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                        mb: 6,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '& .MuiTab-root': { fontWeight: 800, textTransform: 'none', minWidth: 120, fontSize: '1rem', py: 2, px: 3 },
                        '& .Mui-selected': { color: 'primary.main' },
                        '& .MuiTabs-indicator': { height: 4, borderRadius: 0 }
                    }}
                >
                    <Tab label="My Posts" icon={<FileText size={18} />} iconPosition="start" />
                    <Tab label="Analytics" icon={<BarChart2 size={18} />} iconPosition="start" />
                    <Tab label="Drafts" icon={<Edit size={18} />} iconPosition="start" />
                    <Tab label="Saved Stories" icon={<Bookmark size={18} />} iconPosition="start" />
                    <Tab label="Trash" icon={<Trash2 size={18} />} iconPosition="start" />
                    <Tab label="Settings" icon={<Settings size={18} />} iconPosition="start" />
                </Tabs>

                {loading ? (
                    <Grid container spacing={4}>
                        {[1, 2, 3].map(i => (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                                <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 0, mb: 2 }} />
                                <Skeleton width="60%" height={24} sx={{ mb: 1 }} />
                                <Skeleton width="40%" height={20} />
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <Box>
                        {activeTab === 0 && (
                            <Grid container spacing={4}>
                                {data.posts.length > 0 ? data.posts.map(post => (
                                    <PostCard
                                        key={post._id}
                                        post={post}
                                        actions={
                                            <>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: 'primary.main' } }} onClick={() => navigate(`/edit/${post._id}`)}>
                                                    <Edit size={14} />
                                                </IconButton>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#ef4444' } }} onClick={() => handleDeletePost(post._id)}>
                                                    <Trash2 size={14} />
                                                </IconButton>
                                            </>
                                        }
                                    />
                                )) : <EmptyState message="You haven't published any stories yet." actionLabel="Write Your First Post" onAction={() => navigate('/create')} />}
                            </Grid>
                        )}

                        {activeTab === 1 && <UserAnalytics />}

                        {activeTab === 2 && (
                            <Grid container spacing={4}>
                                {data.drafts.length > 0 ? data.drafts.map(post => (
                                    <PostCard
                                        key={post._id}
                                        post={post}
                                        actions={
                                            <>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: 'primary.main' } }} onClick={() => navigate(`/edit/${post._id}`)}>
                                                    <Edit size={14} />
                                                </IconButton>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#10b981' } }} onClick={() => handlePublishDraft(post._id)}>
                                                    <CheckCircle size={14} />
                                                </IconButton>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#ef4444' } }} onClick={() => handleDeletePost(post._id)}>
                                                    <Trash2 size={14} />
                                                </IconButton>
                                            </>
                                        }
                                    />
                                )) : <EmptyState message="No drafts found." actionLabel="Create New Draft" onAction={() => navigate('/create')} />}
                            </Grid>
                        )}

                        {activeTab === 3 && (
                            <Grid container spacing={4}>
                                {data.saved.length > 0 ? data.saved.map(post => (
                                    <PostCard
                                        key={post._id}
                                        post={post}
                                        actions={
                                            <IconButton size="small" sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', '&:hover': { bgcolor: '#ef4444', color: '#fff' } }} onClick={() => handleRemoveBookmark(post._id)}>
                                                <Trash2 size={14} />
                                            </IconButton>
                                        }
                                    />
                                )) : <EmptyState message="No saved stories yet." actionLabel="Explore Stories" onAction={() => navigate('/dashboard')} />}
                            </Grid>
                        )}

                        {activeTab === 4 && (
                            <Grid container spacing={4}>
                                {data.trash.length > 0 ? data.trash.map(post => (
                                    <PostCard
                                        key={post._id}
                                        post={post}
                                        actions={
                                            <>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#10b981' } }} onClick={() => handleRestorePost(post._id)}>
                                                    <RotateCcw size={14} />
                                                </IconButton>
                                                <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#ef4444' } }} onClick={() => handleDeletePost(post._id, true)}>
                                                    <Trash2 size={14} />
                                                </IconButton>
                                            </>
                                        }
                                    />
                                )) : <EmptyState message="Your trash is empty." />}
                            </Grid>
                        )}

                        {activeTab === 5 && (
                            <Box sx={{ maxWidth: 600 }}>
                                <Typography variant="h5" sx={{ fontWeight: 800, mb: 4 }}>Theme</Typography>
                                <Card sx={{ p: 3, borderRadius: 0, bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            {mode === 'dark' ? <Moon size={24} /> : <Sun size={24} />}
                                            <Box>
                                                <Typography sx={{ fontWeight: 700 }}>Dark Mode</Typography>
                                                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Adjust the look of InkFlow to reduce eye strain</Typography>
                                            </Box>
                                        </Box>
                                        <Switch
                                            checked={mode === 'dark'}
                                            onChange={toggleTheme}
                                            color="primary"
                                        />
                                    </Box>
                                </Card>

                                <Divider sx={{ my: 6 }} />

                                <Typography variant="h5" sx={{ fontWeight: 800, mb: 4, color: '#ef4444' }}>Danger Zone</Typography>
                                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        startIcon={<Trash2 size={18} />}
                                        onClick={() => setOpenDeleteModal(true)}
                                        sx={{ borderRadius: 0, fontWeight: 700, px: 4, py: 1.5, textTransform: 'none', bgcolor: '#ef4444', '&:hover': { bgcolor: '#dc2626' } }}
                                    >
                                        Delete Account
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </Box>
                )}
            </Container>

            {/* Account Deletion Modal */}
            <Dialog
                open={openDeleteModal}
                onClose={() => !isDeleting && setOpenDeleteModal(false)}
                PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.paper', backgroundImage: 'none', p: 1 } }}
            >
                <DialogTitle sx={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 1.5, color: '#ef4444' }}>
                    <AlertTriangle size={24} />
                    Delete Account
                </DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 3, fontWeight: 600 }}>
                        Are you sure you want to delete your account? This action is <strong style={{ color: '#ef4444' }}>irreversible</strong> and will permanently delete all your posts, drafts, saved stories, and personal data.
                    </DialogContentText>
                    <Typography variant="body2" sx={{ mb: 1, fontWeight: 700 }}>
                        Type <strong style={{ color: '#ef4444' }}>DELETE</strong> to confirm.
                    </Typography>
                    <TextField
                        autoFocus
                        fullWidth
                        variant="outlined"
                        value={deleteConfirmation}
                        onChange={(e) => setDeleteConfirmation(e.target.value)}
                        disabled={isDeleting}
                        sx={{
                            '& .MuiOutlinedInput-root': { borderRadius: 0 },
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button
                        onClick={() => setOpenDeleteModal(false)}
                        disabled={isDeleting}
                        sx={{ borderRadius: 0, fontWeight: 700, color: 'text.secondary' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteAccount}
                        variant="contained"
                        color="error"
                        disabled={deleteConfirmation !== 'DELETE' || isDeleting}
                        sx={{ borderRadius: 0, fontWeight: 700 }}
                    >
                        {isDeleting ? 'Deleting...' : 'Permanently Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </GlobalBackground>
    );
};

export default ProfilePage;
