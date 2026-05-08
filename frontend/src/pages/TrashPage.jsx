import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, IconButton, Skeleton, Button, Tooltip, Chip } from '@mui/material';
import { Trash2, RotateCcw, Clock, ArrowLeft, Layers, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/dateUtils';

const TrashPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrashPosts();
    }, []);

    const fetchTrashPosts = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/user/trash`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data);
        } catch (error) {
            toast.error('Failed to load trash');
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/restore/${id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Post restored');
            setPosts(posts.filter(p => p._id !== id));
        } catch (error) {
            toast.error('Failed to restore post');
        }
    };

    const handlePermanentDelete = async (id) => {
        if (!window.confirm('This action is permanent and cannot be undone. Delete forever?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/permanent/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Post permanently deleted');
            setPosts(posts.filter(p => p._id !== id));
        } catch (error) {
            toast.error('Failed to delete post');
        }
    };

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <Box sx={{ mb: 6 }}>
                    <Button
                        startIcon={<ArrowLeft size={18} />}
                        onClick={() => navigate('/my-posts')}
                        sx={{ mb: 2, color: 'text.secondary', fontWeight: 600, textTransform: 'none', '&:hover': { color: 'text.primary' } }}
                    >
                        Back to My Posts
                    </Button>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 900,
                                color: 'text.primary',
                                letterSpacing: '-0.04em',
                                fontSize: { xs: '2rem', md: '3rem' }
                            }}
                        >
                            Trash
                        </Typography>
                        <Chip 
                            icon={<AlertCircle size={14} />} 
                            label="Items here are hidden from public" 
                            variant="outlined" 
                            sx={{ borderRadius: 0, fontWeight: 700, borderColor: 'rgba(239, 68, 68, 0.2)', color: 'text.secondary' }} 
                        />
                    </Box>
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
                                            bgcolor: 'rgba(239, 68, 68, 0.02)',
                                            overflow: 'hidden',
                                            position: 'relative',
                                            opacity: 0,
                                            animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                            animationDelay: `${posts.indexOf(post) * 0.08}s`,
                                            border: '1px solid',
                                            borderColor: 'rgba(239, 68, 68, 0.1)',
                                            '&:hover': { borderColor: 'rgba(239, 68, 68, 0.2)' }
                                        }}
                                    >
                                        <Box sx={{ position: 'relative', height: 180 }}>
                                            {(post.images?.[0] || post.image) ? (
                                                <img
                                                    src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                                                    alt={post.title}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.5) brightness(0.7)' }}
                                                    crossOrigin="anonymous"
                                                />
                                            ) : (
                                                <Box sx={{ height: '100%', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 900, fontSize: '1.2rem' }}>INKFLOW TRASH</Typography>
                                                </Box>
                                            )}
                                            <Box sx={{
                                                position: 'absolute',
                                                top: 12,
                                                right: 12,
                                                display: 'flex',
                                                gap: 1,
                                            }}>
                                                <Tooltip title="Restore Post">
                                                    <IconButton
                                                        size="small"
                                                        sx={{ bgcolor: 'rgba(0,0,0,0.6)', color: '#fff', '&:hover': { bgcolor: '#10b981' } }}
                                                        onClick={() => handleRestore(post._id)}
                                                    >
                                                        <RotateCcw size={16} />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete Permanently">
                                                    <IconButton
                                                        size="small"
                                                        sx={{ bgcolor: 'rgba(0,0,0,0.6)', color: '#fff', '&:hover': { bgcolor: '#ef4444' } }}
                                                        onClick={() => handlePermanentDelete(post._id)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </Box>
                                        <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="h6" sx={{
                                                mb: 2,
                                                fontWeight: 800,
                                                color: 'text.secondary',
                                                lineHeight: 1.3,
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden'
                                            }}>
                                                {post.title}
                                            </Typography>

                                            <Box sx={{ mt: 'auto', pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.disabled' }}>
                                                    <Trash2 size={14} />
                                                    <Typography variant="caption" fontWeight={600}>
                                                        Deleted {formatRelativeTime(post.deletedAt)}
                                                    </Typography>
                                                </Box>
                                                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                                                    Created {new Date(post.createdAt).toLocaleDateString()}
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Box sx={{ py: 12, textAlign: 'center', width: '100%' }}>
                                <Box sx={{ mb: 3, opacity: 0.2 }}>
                                    <Trash2 size={80} style={{ margin: '0 auto' }} />
                                </Box>
                                <Typography sx={{ color: 'text.secondary', fontSize: '1.2rem', fontWeight: 600 }}>
                                    Your trash is empty.
                                </Typography>
                            </Box>
                        )
                    )}
                </Grid>
            </Container>
        </GlobalBackground>
    );
};

export default TrashPage;
