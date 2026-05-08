import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, CardMedia, Skeleton, Button, IconButton } from '@mui/material';
import { Bookmark, Eye, Heart, Clock, ArrowLeft, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';

const SavedPostsPage = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookmarks();
    }, []);

    const fetchBookmarks = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/my`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data);
        } catch (error) {
            toast.error('Failed to load saved posts');
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (postId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/toggle/${postId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Removed from bookmarks');
            fetchBookmarks();
        } catch (error) {
            toast.error('Failed to remove bookmark');
        }
    };

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <Box sx={{ mb: 6 }}>
                    <Button 
                        startIcon={<ArrowLeft size={18}/>} 
                        onClick={() => navigate('/dashboard')} 
                        sx={{ mb: 2, color: 'text.secondary', fontWeight: 600, textTransform: 'none', '&:hover': { color: 'text.primary' } }}
                    >
                        Back to Dashboard
                    </Button>
                    <Typography variant="h3" sx={{ fontWeight: 900, color: 'text.primary', letterSpacing: '-0.04em' }}>
                        Saved Stories
                    </Typography>
                </Box>

                <Grid container spacing={4}>
                    {loading ? (
                        [1, 2, 3].map((i) => (
                            <Grid size={{ xs: 12, md: 4 }} key={i}>
                                <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 0, mb: 2, bgcolor: 'action.hover' }} />
                            </Grid>
                        ))
                    ) : (
                        posts.length > 0 ? (
                            posts.map((post) => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={post._id}>
                                    <Card className="ele-card" sx={{
                                        height: '100%', cursor: 'pointer', position: 'relative',
                                        opacity: 0,
                                        animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                        animationDelay: `${posts.indexOf(post) * 0.08}s`,
                                        overflow: 'hidden',
                                        bgcolor: 'transparent',
                                        '& .saved-image': { transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' },
                                        '&:hover .saved-image': { transform: 'scale(1.05)' },
                                    }}>
                                        <Box onClick={() => navigate(`/posts/${post._id}`)}>
                                            {(post.images?.[0] || post.image) ? (
                                                <CardMedia
                                                    className="saved-image"
                                                    component="img"
                                                    height="200"
                                                    image={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                                                    alt={post.title}
                                                    crossOrigin="anonymous"
                                                />
                                            ) : (
                                                <Box sx={{ height: 200, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 900, fontSize: '1.5rem' }}>INKFLOW</Typography>
                                                </Box>
                                            )}
                                        </Box>
                                        <IconButton 
                                            size="small" 
                                            onClick={() => handleRemove(post._id)}
                                            sx={{ position: 'absolute', top: 12, right: 12, bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', '&:hover': { bgcolor: '#ef4444', color: '#fff' } }}
                                        >
                                            <Trash2 size={16}/>
                                        </IconButton>
                                        <CardContent sx={{ p: 3 }}>
                                            <Typography variant="overline" sx={{ color: '#3b82f6', fontWeight: 800, mb: 1, display: 'block' }}>{Array.isArray(post.category) ? post.category.join(' · ') : post.category}</Typography>
                                            <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 800, mb: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.title}</Typography>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>{post.author?.name}</Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                                                    <Eye size={12}/> <Typography variant="caption">{post.views}</Typography>
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Box sx={{ py: 12, textAlign: 'center', width: '100%' }}>
                                <Typography sx={{ color: 'text.disabled', fontSize: '1.2rem', fontWeight: 600 }}>No saved stories yet.</Typography>
                            </Box>
                        )
                    )}
                </Grid>
            </Container>
        </GlobalBackground>
    );
};

export default SavedPostsPage;
