import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Container, Grid, Card, CardContent, Divider, Skeleton, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, PenTool, UserCheck, ShieldCheck, Globe, Zap, ArrowRight, Star } from 'lucide-react';
import GlobalBackground from '../components/GlobalBackground';
import axios from 'axios';
import logo from '../assets/logo.png';

const LandingPage = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    const steps = [
        { icon: <UserCheck />, title: 'Create Account', text: 'Create your account to join the community.' },
        { icon: <PenTool />, title: 'Submit Post', text: 'Write and submit your post for review.' },
        { icon: <ShieldCheck />, title: 'Verified Review', text: 'Content gets reviewed for quality and authenticity.' },
        { icon: <Globe />, title: 'Live Engagement', text: 'Approved posts go live on the dashboard for likes and comments.' }
    ];

    const fetchPosts = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts`);
            // Only show approved posts, limit to 4
            const approvedPosts = res.data.filter(p => p.status === 'approved').slice(0, 4);
            setPosts(approvedPosts);
        } catch (error) {
            console.error('Error fetching posts:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    return (
        <GlobalBackground useImage>
            <Box sx={{ py: 10 }}>
                <Container maxWidth="lg" sx={{ textAlign: 'center', mb: 16 }}>
                    {/* Branding Above Headline */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 2.5,
                            mb: 6,
                            opacity: 1,
                            pointerEvents: 'none'
                        }}
                    >
                        <img src={logo} alt="InkFlow" style={{ height: 60, width: 'auto', display: 'block' }} />
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 900,
                                letterSpacing: '0.02em',
                                color: 'text.primary',
                            }}
                        >
                            InkFlow
                        </Typography>
                    </Box>

                    <Box sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 2,
                        py: 0.5,
                        borderRadius: 10,
                        bgcolor: 'rgba(59, 130, 246, 0.1)',
                        border: '1px solid rgba(59, 130, 246, 0.2)',
                        mb: 4
                    }}>
                        <Zap size={14} color="#3b82f6" />
                        <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 700, letterSpacing: 1 }}>
                            THE FUTURE OF PUBLISHING
                        </Typography>
                    </Box>

                    <Typography
                        variant="h1"
                        sx={{
                            fontSize: { xs: '2.2rem', md: '3.5rem' },
                            fontWeight: 900,
                            letterSpacing: '-0.01em',
                            lineHeight: 1.1,
                            mb: 3,
                            color: 'text.primary',
                        }}
                    >
                        Write with Purpose. <br />
                        Publish with Approval.
                    </Typography>

                    <Typography
                        variant="h6"
                        sx={{
                            color: 'text.secondary',
                            mb: 6,
                            maxWidth: 700,
                            mx: 'auto',
                            fontWeight: 400,
                            lineHeight: 1.6,
                        }}
                    >
                        InkFlow is a modern content publishing platform where every post is reviewed,
                        ensuring quality, authenticity, and meaningful engagement.
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                        <Button
                            variant="contained"
                            size="large"
                            onClick={() => navigate('/register')}
                            className="btn-glow btn-rounded"
                            sx={{ px: 4, py: 1.5, borderRadius: 3, fontWeight: 700, textTransform: 'none', fontSize: '1.1rem' }}
                        >
                            Get Started
                        </Button>
                        <Button
                            variant="outlined"
                            size="large"
                            onClick={() => navigate('/login')}
                            className="btn-rounded"
                            sx={{
                                px: 4,
                                py: 1.5,
                                fontWeight: 600,
                                color: 'text.primary',
                                borderColor: 'divider',
                                border: '1px solid',
                                textTransform: 'none',
                                fontSize: '1.1rem',
                                '&:hover': {
                                    borderColor: 'text.primary',
                                    bgcolor: 'action.hover'
                                }
                            }}
                        >
                            Explore Posts
                        </Button>
                    </Box>
                </Container>

                {/* Steps Section - Horizontal Layout */}
                <Container maxWidth="lg" sx={{ mb: 20 }}>
                    <Box sx={{ textAlign: 'center', mb: 10 }}>
                        <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.primary', mb: 2, letterSpacing: '-0.02em' }}>How It Works</Typography>
                        <Typography sx={{ color: 'text.secondary', fontSize: '1.1rem' }}>Simple steps to start your publishing journey</Typography>
                    </Box>

                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: { xs: 2, md: 0 },
                        flexWrap: { xs: 'wrap', md: 'nowrap' }
                    }}>
                        {steps.map((step, idx) => (
                            <React.Fragment key={idx}>
                                <Box sx={{ flex: 1, minWidth: 240, maxWidth: 320, opacity: 0, animation: 'pageSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards', animationDelay: `${idx * 0.12}s` }}>
                                    <Card className="ele-card ele-card-rounded" sx={{ p: 4, height: '100%', bgcolor: theme.palette.mode === 'light' ? 'background.paper' : 'transparent' }}>
                                        <Box sx={{
                                            width: 52,
                                            height: 52,
                                            borderRadius: 2.5,
                                            bgcolor: 'rgba(59, 130, 246, 0.12)',
                                            border: '1px solid rgba(59, 130, 246, 0.2)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#3b82f6',
                                            mb: 3
                                        }}>
                                            {React.cloneElement(step.icon, { size: 26 })}
                                        </Box>
                                        <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 800, mb: 1.5, fontSize: '1.1rem' }}>
                                            {step.title}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, display: 'block' }}>
                                            {step.text}
                                        </Typography>
                                    </Card>
                                </Box>
                                {idx < steps.length - 1 && (
                                    <Box sx={{
                                        display: { xs: 'none', md: 'flex' },
                                        alignItems: 'center',
                                        mx: 2,
                                        color: 'rgba(59, 130, 246, 0.6)',
                                        filter: 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.3))',
                                    }}>
                                        <ChevronRight size={36} strokeWidth={2.5} />
                                    </Box>
                                )}
                            </React.Fragment>
                        ))}
                    </Box>
                </Container>

                {/* Dynamic Posts Section */}
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
                        <Box>
                            <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.primary', mb: 1, letterSpacing: '-0.02em' }}>Latest Verified Stories</Typography>
                            <Typography sx={{ color: 'text.secondary' }}>Editorially reviewed content from our community</Typography>
                        </Box>
                        <Button
                            color="inherit"
                            onClick={() => navigate('/register')}
                            endIcon={<ArrowRight size={18} />}
                            sx={{ color: '#3b82f6', fontWeight: 700, '&:hover': { color: '#60a5fa' } }}
                        >
                            View All
                        </Button>
                    </Box>

                    {loading ? (
                        <Box sx={{ display: 'flex', gap: 3, overflow: 'hidden' }}>
                            {[...Array(4)].map((_, i) => (
                                <Skeleton key={i} variant="rectangular" width={280} height={280} sx={{ borderRadius: 3, bgcolor: theme.palette.mode === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.03)', flexShrink: 0 }} />
                            ))}
                        </Box>
                    ) : (
                        <Box sx={{
                            display: 'flex',
                            gap: 3,
                            overflowX: 'auto',
                            pb: 4,
                            px: 1,
                            '&::-webkit-scrollbar': { height: 4 },
                            '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
                            scrollSnapType: 'x mandatory',
                            '& > *': { scrollSnapAlign: 'start' },
                        }}>
                            {posts.length > 0 ? (
                                posts.map((post) => (
                                    <Card
                                        key={post._id}
                                        className="ele-card ele-card-rounded square-post"
                                        onClick={() => navigate('/register')}
                                        sx={{
                                            minWidth: 280,
                                            maxWidth: 280,
                                            flexShrink: 0,
                                            cursor: 'pointer',
                                            p: 3,
                                            bgcolor: theme.palette.mode === 'light' ? 'background.paper' : 'transparent',
                                            opacity: 0,
                                            animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                            animationDelay: `${posts.indexOf(post) * 0.1}s`,
                                        }}
                                    >
                                        <Box>
                                            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                                <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800, textTransform: 'uppercase' }}>
                                                    {Array.isArray(post.category) ? post.category.join(' · ') : post.category || 'General'}
                                                </Typography>
                                            </Box>
                                            <Typography variant="h6" sx={{
                                                color: 'text.primary',
                                                fontWeight: 800,
                                                lineHeight: 1.3,
                                                display: '-webkit-box',
                                                WebkitLineClamp: 3,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden'
                                            }}>
                                                {post.title}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ mt: 'auto', pt: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                            <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <UserCheck size={16} color="#3b82f6" />
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 700, display: 'block' }}>{post.author?.name || 'Anonymous'}</Typography>
                                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{new Date(post.createdAt).toLocaleDateString()}</Typography>
                                            </Box>
                                        </Box>
                                    </Card>
                                ))
                            ) : (
                                <Typography sx={{ color: 'text.secondary', py: 4 }}>No verified stories available yet.</Typography>
                            )}
                        </Box>
                    )}
                </Container>
            </Box>
        </GlobalBackground>
    );
};

export default LandingPage;
