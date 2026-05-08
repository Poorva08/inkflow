import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Chip, IconButton, Skeleton, Button } from '@mui/material';
import { Edit, Trash2, Clock, CheckCircle, XCircle, FileText, ArrowLeft, Layers } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const MyPostsPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyPosts();
    }, []);

    const fetchMyPosts = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/user/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data);
        } catch (error) {
            toast.error('Failed to load your posts');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this post?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Post deleted');
            fetchMyPosts();
        } catch (error) {
            toast.error('Failed to delete post');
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
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.8,
                px: 1.5,
                py: 0.5,
                borderRadius: 0,
                bgcolor: style.bgcolor,
                color: style.color,
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: 0.5,
                textTransform: 'uppercase'
            }}>
                {style.icon} {status}
            </Box>
        );
    };

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Box>
                        <Button
                            startIcon={<ArrowLeft size={18} />}
                            onClick={() => navigate('/dashboard')}
                            sx={{ mb: 2, color: 'text.secondary', fontWeight: 600, textTransform: 'none', '&:hover': { color: 'text.primary' } }}
                        >
                            Back to Dashboard
                        </Button>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 900,
                                color: 'text.primary',
                                letterSpacing: '-0.04em',
                                fontSize: { xs: '2rem', md: '3rem' }
                            }}
                        >
                            My Publications
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        className="btn-glow"
                        onClick={() => navigate('/create')}
                        sx={{ borderRadius: 0, fontWeight: 700, px: 3, py: 1.2, textTransform: 'none' }}
                    >
                        New Post
                    </Button>
                </Box>

                <Grid container spacing={4}>
                    {loading ? (
                        [1, 2, 3, 4].map((i) => (
                            <Grid size={{ xs: 12, md: 6 }} key={i}>
                                <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 0, mb: 2, bgcolor: 'action.hover' }} />
                                <Skeleton width="40%" height={20} sx={{ mb: 1, bgcolor: 'action.hover' }} />
                                <Skeleton width="90%" height={30} sx={{ mb: 1, bgcolor: 'action.hover' }} />
                            </Grid>
                        ))
                    ) : (
                        posts.length > 0 ? (
                            posts.map((post) => (
                                <Grid size={{ xs: 12, md: 6 }} key={post._id}>
                                    <Card
                                        className="ele-card"
                                        sx={{
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            bgcolor: 'transparent',
                                            overflow: 'hidden',
                                            position: 'relative',
                                            opacity: 0,
                                            animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                            animationDelay: `${posts.indexOf(post) * 0.08}s`,
                                            '& .post-image': {
                                                transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                                            },
                                            '&:hover .post-image': {
                                                transform: 'scale(1.05)',
                                            },
                                        }}
                                    >
                                        <Box sx={{ position: 'relative', height: 200 }}>
                                            {(post.images?.[0] || post.image) ? (
                                                <img
                                                    className="post-image"
                                                    src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                                                    alt={post.title}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.9)' }}
                                                    crossOrigin="anonymous"
                                                />
                                            ) : (
                                                <Box sx={{ height: '100%', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 900, fontSize: '1.5rem' }}>INKFLOW</Typography>
                                                </Box>
                                            )}
                                            <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
                                                {getStatusChip(post.status)}
                                            </Box>
                                            {post.images && post.images.length > 1 && (
                                                <Box sx={{ 
                                                    position: 'absolute', 
                                                    bottom: 12, 
                                                    left: 12, 
                                                    bgcolor: 'rgba(0,0,0,0.6)', 
                                                    color: '#fff', 
                                                    px: 1, 
                                                    py: 0.4, 
                                                    borderRadius: '4px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.6,
                                                    fontSize: '0.7rem',
                                                    fontWeight: 700,
                                                    backdropFilter: 'blur(4px)'
                                                }}>
                                                    <Layers size={12} /> {post.images.length}
                                                </Box>
                                            )}
                                            <Box sx={{
                                                position: 'absolute',
                                                top: 12,
                                                right: 12,
                                                display: 'flex',
                                                gap: 1,
                                                opacity: 0.8,
                                                transition: 'opacity 0.3s',
                                                '&:hover': { opacity: 1 }
                                            }}>
                                                <IconButton
                                                    size="small"
                                                    sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#3b82f6' } }}
                                                    onClick={() => navigate(`/edit/${post._id}`)}
                                                >
                                                    <Edit size={16} />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', '&:hover': { bgcolor: '#ef4444' } }}
                                                    onClick={() => handleDelete(post._id)}
                                                >
                                                    <Trash2 size={16} />
                                                </IconButton>
                                            </Box>
                                        </Box>
                                        <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="overline" sx={{ color: '#3b82f6', fontWeight: 800, mb: 1, display: 'block' }}>
                                                {Array.isArray(post.category) ? post.category.join(' · ') : post.category || 'General'}
                                            </Typography>
                                            <Typography variant="h6" sx={{
                                                mb: 2,
                                                fontWeight: 800,
                                                color: 'text.primary',
                                                lineHeight: 1.3,
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden'
                                            }}>
                                                {post.title}
                                            </Typography>

                                            <Box sx={{ mt: 'auto', pt: 2, display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', borderTop: '1px solid', borderColor: 'divider' }}>
                                                <Clock size={14} />
                                                <Typography variant="caption" fontWeight={600}>
                                                    {new Date(post.createdAt).toLocaleDateString()}
                                                </Typography>
                                            </Box>
                                            {post.status === 'rejected' && post.moderationComment && (
                                                <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(239, 68, 68, 0.05)', borderRadius: 0, borderLeft: '3px solid #ef4444' }}>
                                                    <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 800, display: 'block', mb: 0.5, textTransform: 'uppercase' }}>
                                                        Rejection Reason:
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                                                        {post.moderationComment}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Box sx={{ py: 12, textAlign: 'center', width: '100%' }}>
                                <Typography sx={{ color: 'text.secondary', fontSize: '1.2rem', fontWeight: 600, mb: 3 }}>
                                    You haven't written anything yet.
                                </Typography>
                                <Button
                                    variant="outlined"
                                    onClick={() => navigate('/create')}
                                    sx={{ borderRadius: 0, color: '#3b82f6', borderColor: 'rgba(59, 130, 246, 0.3)', px: 4 }}
                                >
                                    Write Your First Post
                                </Button>
                            </Box>
                        )
                    )}
                </Grid>
            </Container>
        </GlobalBackground>
    );
};

export default MyPostsPage;
