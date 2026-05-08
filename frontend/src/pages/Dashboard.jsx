import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, CardMedia, Chip, Divider, Skeleton, TextField, InputAdornment, IconButton, Avatar, MenuItem, Select, FormControl } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { Eye, Heart, User, Clock, ChevronRight, Search, Bookmark, PenTool, Layers } from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../utils/dateUtils';

const categories = ['Fitness', 'Tech', 'Movies', 'Food', 'Travel', 'Culture', 'Health', 'Business', 'Lifestyle', 'Entertainment'];

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('Latest');

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchPosts();
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [selectedCategories, searchQuery]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            let url = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts`;
            if (searchQuery) {
                url = `${url}/search?q=${searchQuery}`;
            } else if (selectedCategories.length > 0) {
                url = `${url}?category=${selectedCategories.join(',')}`;
            }

            const res = await axios.get(url);
            setPosts(res.data);
        } catch (error) {
            console.error('Error fetching posts', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (postId) => {
        if (!window.confirm('Are you sure you want to delete this post?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/delete/${postId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Post deleted');
            setPosts(posts.filter(p => p._id !== postId));
        } catch (error) {
            toast.error('Failed to delete post');
        }
    };

    // Find the most liked post to be featured
    const featuredPost = posts.length > 0 
        ? [...posts].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))[0]
        : null;
    
    // Sort posts based on selected criteria
    const sortedPosts = [...posts].sort((a, b) => {
        switch (sortBy) {
            case 'Oldest':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'Most Liked':
                return (b.likes?.length || 0) - (a.likes?.length || 0);
            case 'Most Viewed':
                return (b.views || 0) - (a.views || 0);
            case 'Latest':
            default:
                return new Date(b.createdAt) - new Date(a.createdAt);
        }
    });

    // Remaining posts (excluding the featured one)
    const otherPosts = featuredPost 
        ? sortedPosts.filter(p => p._id !== featuredPost._id) 
        : sortedPosts;

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                {/* Minimalist Header */}
                <Box sx={{ mb: 6 }}>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 900,
                            color: 'text.primary',
                            mb: 1,
                            letterSpacing: '-0.04em',
                            fontSize: { xs: '2rem', md: '3rem' }
                        }}
                    >
                        Explore Stories
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', fontSize: '1.1rem' }}>
                        Curated insights and stories from our verified community.
                    </Typography>
                </Box>

                {/* Search Bar - Full Width */}
                <Box sx={{ mb: 6 }}>
                    <TextField
                        fullWidth
                        className="dark-input"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={20} color="action.active" sx={{ opacity: 0.5 }} />
                                </InputAdornment>
                            ),
                        }}
                    />
                </Box>

                {/* Featured Post - Premium Hero Style */}
                {!loading && featuredPost && (
                    <Card
                        onClick={() => navigate(`/posts/${featuredPost._id}`)}
                        className="ele-card-glow"
                        sx={{
                            mb: 10,
                            cursor: 'pointer',
                            overflow: 'hidden',
                            minHeight: { md: (featuredPost.images?.[0] || featuredPost.image) ? 450 : 280 },
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider'
                        }}
                    >
                        {(featuredPost.images?.[0] || featuredPost.image) ? (
                            <Box sx={{ width: { xs: '100%', md: '55%' }, position: 'relative' }}>
                                <img
                                    src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${featuredPost.images?.[0] || featuredPost.image}`}
                                    alt={featuredPost.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
                                    crossOrigin="anonymous"
                                    onMouseOver={(e) => e.target.style.transform = 'scale(1.03)'}
                                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                                />
                                <Box sx={{ position: 'absolute', top: 20, left: 20 }}>
                                    <Chip
                                        label="FEATURED"
                                        sx={{
                                            bgcolor: 'primary.main',
                                            color: '#fff',
                                            fontWeight: 900,
                                            fontSize: '0.7rem',
                                            letterSpacing: 1
                                        }}
                                    />
                                </Box>
                                {featuredPost.images && featuredPost.images.length > 1 && (
                                    <Box sx={{
                                        position: 'absolute',
                                        bottom: 20,
                                        right: 20,
                                        bgcolor: 'rgba(0,0,0,0.6)',
                                        color: '#fff',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        backdropFilter: 'blur(4px)'
                                    }}>
                                        <Layers size={14} /> {featuredPost.images.length}
                                    </Box>
                                )}
                            </Box>
                        ) : (
                            <Box sx={{
                                width: { xs: '100%', md: '40%' },
                                background: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(59,130,246,0.03) 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                position: 'relative',
                                minHeight: { xs: 180, md: 'auto' },
                            }}>
                                <Box sx={{
                                    width: 80, height: 80, borderRadius: '20px',
                                    bgcolor: 'rgba(59,130,246,0.1)',
                                    border: '1px solid rgba(59,130,246,0.15)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <PenTool size={36} color="#3b82f6" strokeWidth={1.5} />
                                </Box>
                                <Box sx={{ position: 'absolute', top: 20, left: 20 }}>
                                    <Chip
                                        label="FEATURED"
                                        sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 900, fontSize: '0.7rem', letterSpacing: 1 }}
                                    />
                                </Box>
                            </Box>
                        )}
                        <CardContent sx={{
                            flex: 1,
                            p: { xs: 4, md: 6 },
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center'
                        }}>
                            <Typography variant="overline" sx={{ color: '#3b82f6', fontWeight: 800, letterSpacing: 1.5, mb: 2 }}>
                                {Array.isArray(featuredPost.category) ? featuredPost.category.join(' · ') : featuredPost.category || 'General'}
                            </Typography>
                            <Typography variant="h2" sx={{
                                color: 'text.primary',
                                fontWeight: 900,
                                mb: 3,
                                lineHeight: 1.1,
                                fontSize: { xs: '1.8rem', md: '2.5rem' }
                            }}>
                                {featuredPost.title}
                            </Typography>

                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <User size={16} color="#3b82f6" />
                                        <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 700 }}>{featuredPost.author?.name}</Typography>
                                    </Box>
                                    <Divider orientation="vertical" flexItem sx={{ borderColor: 'divider' }} />
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Clock size={16} color="text.secondary" sx={{ opacity: 0.5 }} />
                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{formatRelativeTime(featuredPost.createdAt)}</Typography>
                                    </Box>
                                </Box>
                                {user?.role === 'admin' && (
                                    <IconButton
                                        color="error"
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(featuredPost._id);
                                        }}
                                        sx={{
                                            bgcolor: 'rgba(239, 68, 68, 0.1)',
                                            borderRadius: 0,
                                            '&:hover': { bgcolor: '#ef4444', color: '#fff' }
                                        }}
                                    >
                                        <Trash2 size={20} />
                                    </IconButton>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                )}

                {/* Minimal Category Navigation and Sort */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 8,
                    pb: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    flexWrap: 'wrap',
                    gap: 2
                }}>
                    <Box sx={{
                        display: 'flex',
                        gap: 1.5,
                        overflowX: 'auto',
                        '&::-webkit-scrollbar': { display: 'none' },
                        flexWrap: 'wrap',
                        flex: 1
                    }}>
                        <Chip
                            label="All Stories"
                            onClick={() => setSelectedCategories([])}
                            sx={{
                                fontWeight: 700,
                                fontSize: '0.82rem',
                                cursor: 'pointer',
                                border: '1px solid',
                                borderColor: selectedCategories.length === 0 ? '#3b82f6' : 'divider',
                                bgcolor: selectedCategories.length === 0 ? 'rgba(59,130,246,0.15)' : 'transparent',
                                color: selectedCategories.length === 0 ? '#3b82f6' : 'text.secondary',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    bgcolor: selectedCategories.length === 0 ? 'rgba(59,130,246,0.2)' : 'action.hover',
                                    color: selectedCategories.length === 0 ? '#60a5fa' : 'text.primary',
                                },
                            }}
                        />
                        {categories.map((cat) => {
                            const isActive = selectedCategories.includes(cat);
                            return (
                                <Chip
                                    key={cat}
                                    label={cat}
                                    onClick={() => {
                                        setSelectedCategories(prev =>
                                            isActive
                                                ? prev.filter(c => c !== cat)
                                                : [...prev, cat]
                                        );
                                    }}
                                    sx={{
                                        fontWeight: 700,
                                        fontSize: '0.82rem',
                                        cursor: 'pointer',
                                        border: '1px solid',
                                        borderColor: isActive ? '#3b82f6' : 'divider',
                                        bgcolor: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                                        color: isActive ? '#3b82f6' : 'text.secondary',
                                        transition: 'all 0.25s ease',
                                        '&:hover': {
                                            bgcolor: isActive ? 'rgba(59,130,246,0.2)' : 'action.hover',
                                            borderColor: isActive ? '#3b82f6' : 'divider',
                                            color: isActive ? '#60a5fa' : 'text.primary',
                                        },
                                    }}
                                />
                            );
                        })}
                    </Box>
                    <Box sx={{ minWidth: 160 }}>
                        <FormControl size="small" fullWidth>
                            <Select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                displayEmpty
                                sx={{
                                    borderRadius: '8px',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    color: 'text.secondary',
                                    '.MuiOutlinedInput-notchedOutline': {
                                        borderColor: 'divider',
                                    },
                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: '#3b82f6',
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: '#3b82f6',
                                    }
                                }}
                            >
                                <MenuItem value="Latest" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>Latest</MenuItem>
                                <MenuItem value="Oldest" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>Oldest</MenuItem>
                                <MenuItem value="Most Liked" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>Most Liked</MenuItem>
                                <MenuItem value="Most Viewed" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>Most Viewed</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Box>

                {/* Post Grid - 3 Columns */}
                <Grid container spacing={4}>
                    {loading ? (
                        [1, 2, 3, 4, 5, 6].map((i) => (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                                <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 0, mb: 2, bgcolor: 'background.paper' }} />
                                <Skeleton width="40%" height={20} sx={{ mb: 1, bgcolor: 'background.paper' }} />
                                <Skeleton width="90%" height={30} sx={{ mb: 1, bgcolor: 'background.paper' }} />
                            </Grid>
                        ))
                    ) : (
                        otherPosts.length > 0 ? (
                            otherPosts.map((post) => (
                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={post._id}>
                                    <Card
                                        className="ele-card"
                                        onClick={() => navigate(`/posts/${post._id}`)}
                                        sx={{
                                            height: '100%',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            bgcolor: 'transparent',
                                            overflow: 'hidden',
                                            opacity: 0,
                                            animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                            animationDelay: `${(otherPosts.indexOf(post) % 6) * 0.06}s`,
                                            '& .card-image': {
                                                transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                                            },
                                            '&:hover .card-image': {
                                                transform: 'scale(1.05)',
                                            },
                                        }}
                                    >
                                        {(post.images?.[0] || post.image) ? (
                                            <Box sx={{ position: 'relative' }}>
                                                <CardMedia
                                                    className="card-image"
                                                    component="img"
                                                    height="260"
                                                    image={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                                                    alt={post.title}
                                                    sx={{ filter: 'brightness(0.9)' }}
                                                    crossOrigin="anonymous"
                                                />
                                                {post.images && post.images.length > 1 && (
                                                    <Box sx={{
                                                        position: 'absolute',
                                                        top: 12,
                                                        right: 12,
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
                                                        backdropFilter: 'blur(4px)',
                                                        zIndex: 2
                                                    }}>
                                                        <Layers size={12} /> {post.images.length}
                                                    </Box>
                                                )}
                                            </Box>
                                        ) : (
                                        <Box sx={{
                                            height: 260,
                                            background: 'linear-gradient(145deg, rgba(59,130,246,0.08) 0%, rgba(15,20,35,0.95) 60%)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 2,
                                            position: 'relative',
                                            overflow: 'hidden',
                                        }}>
                                            {/* Decorative circle */}
                                            <Box sx={{
                                                position: 'absolute',
                                                top: -30, right: -30,
                                                width: 120, height: 120, borderRadius: '50%',
                                                bgcolor: 'rgba(59,130,246,0.04)',
                                                border: '1px solid rgba(59,130,246,0.06)',
                                            }} />
                                            <Box sx={{
                                                width: 56, height: 56, borderRadius: '14px',
                                                bgcolor: 'rgba(59,130,246,0.08)',
                                                border: '1px solid rgba(59,130,246,0.12)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <PenTool size={26} color="#3b82f6" strokeWidth={1.5} />
                                            </Box>
                                            <Typography sx={{
                                                color: 'rgba(59,130,246,0.5)',
                                                fontWeight: 800,
                                                fontSize: '0.7rem',
                                                letterSpacing: 2,
                                                textTransform: 'uppercase',
                                            }}>
                                                {Array.isArray(post.category) ? post.category.join(' · ') : post.category || 'Story'}
                                            </Typography>
                                        </Box>
                                        )}
                                        <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="overline" sx={{ color: '#3b82f6', fontWeight: 800, mb: 1.5, display: 'block' }}>
                                                {Array.isArray(post.category) ? post.category.join(' · ') : post.category}
                                            </Typography>
                                            <Typography variant="h6" sx={{
                                                mb: 2,
                                                fontWeight: 800,
                                                color: 'text.primary',
                                                lineHeight: 1.3,
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                minHeight: '2.6em'
                                            }}>
                                                {post.title}
                                            </Typography>

                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                                                        <Eye size={14} /> <Typography variant="caption" fontWeight={600}>{post.views}</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                                                        <Heart size={14} fill={post.likes?.length > 0 ? '#3b82f6' : 'none'} color={post.likes?.length > 0 ? '#3b82f6' : 'currentColor'} />
                                                        <Typography variant="caption" fontWeight={600}>{post.likes?.length || 0}</Typography>
                                                    </Box>
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            const token = localStorage.getItem('token');
                                                            axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/toggle/${post._id}`, {}, {
                                                                headers: { Authorization: `Bearer ${token}` }
                                                            }).then(() => toast.success('Bookmark updated'));
                                                        }}
                                                        sx={{ color: 'text.secondary', '&:hover': { color: '#3b82f6' } }}
                                                    >
                                                        <Bookmark size={14} />
                                                    </IconButton>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                        <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 700 }}>
                                                            {post.author?.name || 'Anonymous'}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', opacity: 0.7 }}>
                                                            <Clock size={12} />
                                                            <Typography variant="caption" sx={{ fontSize: '0.65rem' }}>
                                                                {formatRelativeTime(post.createdAt)}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                    {user?.role === 'admin' && (
                                                        <IconButton
                                                            color="error"
                                                            size="small"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDelete(post._id);
                                                            }}
                                                            sx={{
                                                                bgcolor: 'rgba(239, 68, 68, 0.1)',
                                                                borderRadius: 0,
                                                                '&:hover': { bgcolor: '#ef4444', color: '#fff' }
                                                            }}
                                                        >
                                                            <Trash2 size={16} />
                                                        </IconButton>
                                                    )}
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))
                        ) : !featuredPost && (
                            <Box sx={{ textAlign: 'center', width: '100%', py: 12 }}>
                                <Typography sx={{ color: 'text.secondary', fontSize: '1.2rem', fontWeight: 600 }}>
                                    No stories found.
                                </Typography>
                            </Box>
                        )
                    )}
                </Grid>
            </Container>
        </GlobalBackground>
    );
};

export default Dashboard;
