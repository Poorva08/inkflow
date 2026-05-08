import React, { useState, useEffect, useMemo } from 'react';
import { Box, Container, Typography, Chip, Avatar, Skeleton, Button, Tooltip, IconButton } from '@mui/material';
import { Heart, Bookmark, BookmarkCheck, Eye, ArrowLeft, Flag } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import PostCarousel from '../components/PostCarousel';
import CommentSection from '../components/CommentSection';
import ReportModal from '../components/ReportModal';

const PostDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookmarked, setBookmarked] = useState(false);
    const [likeAnimating, setLikeAnimating] = useState(false);
    const [bookmarkAnimating, setBookmarkAnimating] = useState(false);
    const [isReporting, setIsReporting] = useState(false);

    const isLiked = post?.likes?.some(like => {
        const likeId = typeof like === 'object' ? like._id : like;
        return likeId === user?.id || likeId === user?._id;
    });

    useEffect(() => {
        fetchPost();
        checkBookmarked();
    }, [id]);

    const checkBookmarked = async () => {
        if (!user) return;
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/check/${id}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setBookmarked(res.data.bookmarked);
        } catch (err) { }
    };

    const fetchPost = async () => {
        setLoading(true);
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/${id}`
            );
            setPost(res.data);
        } catch (error) {
            toast.error('Failed to load post');
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        if (!user) return toast.error('Please login to like');
        setLikeAnimating(true);

        const userId = user.id || user._id;

        setPost(prev => {
            const alreadyLiked = prev.likes?.some(like => {
                const lid = typeof like === 'object' ? like._id : like;
                return lid === userId;
            });

            return {
                ...prev,
                likes: alreadyLiked
                    ? prev.likes.filter(like => {
                        const lid = typeof like === 'object' ? like._id : like;
                        return lid !== userId;
                    })
                    : [...(prev.likes || []), userId],
            };
        });

        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/like/${id}`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
        } catch (error) {
            toast.error('Action failed');
            fetchPost();
        } finally {
            setTimeout(() => setLikeAnimating(false), 400);
        }
    };

    const handleBookmark = async () => {
        if (!user) return toast.error('Please login to bookmark');
        setBookmarkAnimating(true);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/bookmarks/toggle/${id}`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setBookmarked(res.data.bookmarked);
            toast.success(res.data.bookmarked ? 'Added to bookmarks' : 'Removed from bookmarks');
        } catch (error) {
            toast.error('Failed to update bookmark');
        } finally {
            setTimeout(() => setBookmarkAnimating(false), 400);
        }
    };

    const formatCount = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num?.toString() || '0';
    };

    // ✅ Fix unnecessary gaps from Quill-rendered paragraphs
    const processedContent = useMemo(() => {
        if (!post?.content) return '';

        const wrapper = document.createElement('div');
        wrapper.innerHTML = post.content;

        const paragraphs = wrapper.querySelectorAll('p');

        paragraphs.forEach((p) => {
            const html = p.innerHTML.replace(/&nbsp;/g, '').trim();
            const text = p.textContent?.replace(/\u00A0/g, '').trim();

            // Mark intentionally empty lines only
            if (html === '<br>' || text === '') {
                p.classList.add('ql-empty-line');
                p.innerHTML = '<br />';
            } else {
                p.classList.add('ql-normal-line');
            }
        });

        return wrapper.innerHTML;
    }, [post?.content]);

    if (loading) {
        return (
            <GlobalBackground>
                <Navbar />
                <Container maxWidth="md" sx={{ py: 6 }}>
                    <Skeleton
                        variant="rectangular"
                        height={380}
                        sx={{ borderRadius: '16px', mb: 4, bgcolor: 'action.hover' }}
                    />
                    <Skeleton
                        variant="text"
                        width="70%"
                        height={50}
                        sx={{ mb: 1, bgcolor: 'action.hover' }}
                    />
                    <Skeleton
                        variant="text"
                        width="40%"
                        height={25}
                        sx={{ mb: 4, bgcolor: 'action.hover' }}
                    />
                    <Skeleton
                        variant="rectangular"
                        height={300}
                        sx={{ borderRadius: '14px', bgcolor: 'action.hover' }}
                    />
                </Container>
            </GlobalBackground>
        );
    }

    if (!post) return null;

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />

            <style>{`
                @keyframes likePopIn {
                    0% { transform: scale(1); }
                    30% { transform: scale(1.4); }
                    60% { transform: scale(0.9); }
                    100% { transform: scale(1); }
                }

                @keyframes bookmarkSlide {
                    0% { transform: translateY(0); }
                    30% { transform: translateY(-5px); }
                    60% { transform: translateY(1px); }
                    100% { transform: translateY(0); }
                }

                @keyframes ripplePulse {
                    0% { box-shadow: 0 0 0 0 rgba(59,130,246,0.35); }
                    70% { box-shadow: 0 0 0 14px rgba(59,130,246,0); }
                    100% { box-shadow: 0 0 0 0 rgba(59,130,246,0); }
                }

                @keyframes fadeCountUp {
                    0% { opacity: 0.4; transform: translateY(3px); }
                    100% { opacity: 1; transform: translateY(0); }
                }

                .scroll-content::-webkit-scrollbar {
                    width: 5px;
                }

                .scroll-content::-webkit-scrollbar-track {
                    background: transparent;
                }

                .scroll-content::-webkit-scrollbar-thumb {
                    background: rgba(59,130,246,0.2);
                    border-radius: 10px;
                }

                .scroll-content::-webkit-scrollbar-thumb:hover {
                    background: rgba(59,130,246,0.4);
                }
            `}</style>

            <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
                <Button
                    startIcon={<ArrowLeft size={18} />}
                    onClick={() => navigate(-1)}
                    sx={{
                        color: 'text.secondary',
                        fontWeight: 600,
                        textTransform: 'none',
                        mb: 3,
                        px: 0,
                        fontSize: '0.9rem',
                        '&:hover': { color: '#3b82f6', bgcolor: 'transparent' },
                        transition: 'color 0.2s ease',
                    }}
                >
                    Back
                </Button>

                {(post.images && post.images.length > 0) ? (
                    <Box
                        sx={{
                            mb: 4,
                            borderRadius: '16px',
                            overflow: 'hidden',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
                        }}
                    >
                        <PostCarousel images={post.images} />
                    </Box>
                ) : post.image ? (
                    <Box
                        sx={{
                            mb: 4,
                            borderRadius: '16px',
                            overflow: 'hidden',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
                        }}
                    >
                        <img
                            src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.image}`}
                            alt={post.title}
                            style={{
                                width: '100%',
                                height: 'auto',
                                maxHeight: '460px',
                                objectFit: 'cover',
                                display: 'block'
                            }}
                            crossOrigin="anonymous"
                        />
                    </Box>
                ) : null}

                <Box sx={{ mb: 2.5, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {(Array.isArray(post.category) ? post.category : [post.category].filter(Boolean)).map((cat, idx) => (
                        <Chip
                            key={idx}
                            label={cat || 'General'}
                            size="small"
                            sx={{
                                bgcolor: 'rgba(59,130,246,0.1)',
                                color: '#3b82f6',
                                fontWeight: 700,
                                fontSize: '0.72rem',
                                letterSpacing: '0.5px',
                                border: '1px solid rgba(59,130,246,0.18)',
                                borderRadius: '8px',
                                height: 26,
                                textTransform: 'uppercase',
                            }}
                        />
                    ))}
                </Box>

                <Typography
                    variant="h1"
                    sx={{
                        fontWeight: 900,
                        color: 'text.primary',
                        mb: 3.5,
                        letterSpacing: '-0.03em',
                        lineHeight: 1.15,
                        fontSize: { xs: '1.85rem', sm: '2.3rem', md: '2.7rem' },
                        wordBreak: 'break-word',
                    }}
                >
                    {post.title}
                </Typography>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                        mb: 4,
                        pb: 4,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                            sx={{
                                width: 42,
                                height: 42,
                                bgcolor: 'rgba(59,130,246,0.12)',
                                color: '#3b82f6',
                                fontSize: '1rem',
                                fontWeight: 800,
                                border: '2px solid rgba(59,130,246,0.15)',
                            }}
                        >
                            {post.author?.name?.charAt(0) || 'A'}
                        </Avatar>

                        <Box>
                            <Typography
                                sx={{
                                    color: 'text.primary',
                                    fontWeight: 700,
                                    fontSize: '0.92rem',
                                    lineHeight: 1.2,
                                }}
                            >
                                {post.author?.name || 'Anonymous'}
                            </Typography>
                            <Typography
                                sx={{
                                    color: 'text.secondary',
                                    fontSize: '0.78rem',
                                    fontWeight: 500,
                                }}
                            >
                                {new Date(post.createdAt).toLocaleDateString('en-US', {
                                    month: 'long',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.7,
                                color: 'text.secondary',
                            }}
                        >
                            <Eye size={15} />
                            <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }}>
                                {formatCount(post.views || 0)}
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.7,
                                color: 'text.secondary',
                            }}
                        >
                            <Heart
                                size={15}
                                fill={isLiked ? '#ef4444' : 'none'}
                                color={isLiked ? '#ef4444' : 'currentColor'}
                            />
                            <Typography
                                sx={{
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    color: isLiked ? '#ef4444' : 'inherit',
                                }}
                            >
                                {formatCount(post.likes?.length || 0)}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                <Box
                    className="quill-content scroll-content"
                    sx={{
                        height: { xs: '420px', md: '520px' },   // fixed height
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        pr: { xs: 0.5, md: 1.5 },
                        mb: 4,
                        pb: 2,
                        color: 'text.primary',
                        lineHeight: 1.6,
                        fontSize: { xs: '1rem', md: '1.08rem' },
                        overflowWrap: 'break-word',
                        letterSpacing: '0.01em',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '14px',
                        background: 'background.paper',
                        px: { xs: 2, md: 3 },
                        py: { xs: 2, md: 2.5 },

                        '& p': {
                            margin: 0,
                        },
                        '& p.ql-normal-line + p.ql-normal-line': {
                            marginTop: '0.35em',
                        },
                        '& p.ql-empty-line': {
                            margin: 0,
                            minHeight: '1.1em',
                        },
                        '& p.ql-empty-line + p.ql-normal-line': {
                            marginTop: '0.65em',
                        },
                        '& p.ql-normal-line + p.ql-empty-line': {
                            marginTop: '0.15em',
                        },

                        '& h1': {
                            color: 'text.primary',
                            mt: 3,
                            mb: 1.5,
                            fontWeight: 800,
                            fontSize: { xs: '1.55rem', md: '1.9rem' },
                        },
                        '& h2': {
                            color: 'text.primary',
                            mt: 3,
                            mb: 1.2,
                            fontWeight: 800,
                            fontSize: { xs: '1.35rem', md: '1.6rem' },
                        },
                        '& h3': {
                            color: 'text.primary',
                            mt: 2.5,
                            mb: 1,
                            fontWeight: 700,
                            fontSize: { xs: '1.15rem', md: '1.35rem' },
                        },
                        '& img': {
                            maxWidth: '100%',
                            borderRadius: '12px',
                            my: 3,
                            boxShadow: '0 12px 35px rgba(0,0,0,0.1)',
                        },
                        '& blockquote': {
                            borderLeft: '3px solid #3b82f6',
                            pl: 3,
                            py: 1.5,
                            my: 3,
                            fontStyle: 'italic',
                            bgcolor: 'rgba(59,130,246,0.03)',
                            borderRadius: '0 10px 10px 0',
                            color: 'text.secondary',
                        },
                        '& ul, & ol': {
                            pl: 3,
                            mb: 2,
                            mt: 1,
                            color: 'text.secondary',
                        },
                        '& li': {
                            mb: 0.45,
                        },
                        '& a': {
                            color: '#3b82f6',
                            textDecoration: 'none',
                            '&:hover': {
                                textDecoration: 'underline',
                            },
                        },
                        '& pre': {
                            bgcolor: 'rgba(0,0,0,0.05)',
                            p: 2.5,
                            borderRadius: '10px',
                            overflow: 'auto',
                            my: 2,
                            fontSize: '0.88rem',
                        },
                        '& code': {
                            bgcolor: 'rgba(59,130,246,0.08)',
                            px: 0.8,
                            py: 0.2,
                            borderRadius: '4px',
                            fontSize: '0.88em',
                        },
                    }}
                    dangerouslySetInnerHTML={{ __html: processedContent }}
                />                <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 3 }}>
                    {user?.role !== 'admin' ? (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: 1.5,
                                mb: 4
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Tooltip title={!user ? 'Login to like' : isLiked ? 'Unlike' : 'Like this story'} arrow>
                                    <Box
                                        onClick={handleLike}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1,
                                            cursor: 'pointer',
                                            py: 1.2,
                                            px: 2.5,
                                            borderRadius: '12px',
                                            bgcolor: isLiked ? 'rgba(239,68,68,0.08)' : 'background.paper',
                                            border: '1px solid',
                                            borderColor: isLiked ? 'rgba(239,68,68,0.2)' : 'divider',
                                            transition: 'all 0.25s ease',
                                            animation: likeAnimating ? 'ripplePulse 0.5s ease-out' : 'none',
                                            '&:hover': {
                                                bgcolor: isLiked ? 'rgba(239,68,68,0.14)' : 'action.selected',
                                                borderColor: isLiked ? 'rgba(239,68,68,0.35)' : 'text.secondary',
                                                transform: 'translateY(-1px)',
                                            },
                                            userSelect: 'none',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                animation: likeAnimating ? 'likePopIn 0.4s ease-out' : 'none',
                                            }}
                                        >
                                            <Heart
                                                size={18}
                                                fill={isLiked ? '#ef4444' : 'none'}
                                                color={isLiked ? '#ef4444' : 'action.active'}
                                                strokeWidth={2}
                                            />
                                        </Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: isLiked ? '#ef4444' : 'text.secondary',
                                                fontSize: '0.85rem',
                                                animation: likeAnimating ? 'fadeCountUp 0.3s ease-out' : 'none',
                                            }}
                                        >
                                            {formatCount(post.likes?.length || 0)}{' '}
                                            {post.likes?.length === 1 ? 'Like' : 'Likes'}
                                        </Typography>
                                    </Box>
                                </Tooltip>

                                <Tooltip title={!user ? 'Login to bookmark' : bookmarked ? 'Remove bookmark' : 'Save story'} arrow>
                                    <Box
                                        onClick={handleBookmark}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1,
                                            cursor: 'pointer',
                                            py: 1.2,
                                            px: 2.5,
                                            borderRadius: '12px',
                                            bgcolor: bookmarked ? 'rgba(59,130,246,0.08)' : 'background.paper',
                                            border: '1px solid',
                                            borderColor: bookmarked ? 'rgba(59,130,246,0.2)' : 'divider',
                                            transition: 'all 0.25s ease',
                                            animation: bookmarkAnimating ? 'ripplePulse 0.5s ease-out' : 'none',
                                            '&:hover': {
                                                bgcolor: bookmarked ? 'rgba(59,130,246,0.14)' : 'action.selected',
                                                borderColor: bookmarked ? 'rgba(59,130,246,0.35)' : 'text.secondary',
                                                transform: 'translateY(-1px)',
                                            },
                                            userSelect: 'none',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                animation: bookmarkAnimating ? 'bookmarkSlide 0.4s ease-out' : 'none',
                                            }}
                                        >
                                            {bookmarked ? (
                                                <BookmarkCheck
                                                    size={18}
                                                    color="#3b82f6"
                                                    fill="rgba(59,130,246,0.25)"
                                                    strokeWidth={2}
                                                />
                                            ) : (
                                                <Bookmark
                                                    size={18}
                                                    color="action.active"
                                                    strokeWidth={2}
                                                />
                                            )}
                                        </Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                color: bookmarked ? '#3b82f6' : 'text.secondary',
                                                fontSize: '0.85rem',
                                                animation: bookmarkAnimating ? 'fadeCountUp 0.3s ease-out' : 'none',
                                            }}
                                        >
                                            {bookmarked ? 'Saved' : 'Save'}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        py: 1.2,
                                        px: 2.5,
                                        borderRadius: '12px',
                                        bgcolor: 'background.paper',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                    }}
                                >
                                    <Eye size={17} color="action.active" strokeWidth={2} sx={{ opacity: 0.6 }} />
                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                            color: 'text.secondary',
                                            fontSize: '0.85rem',
                                        }}
                                    >
                                        {formatCount(post.views || 0)} {post.views === 1 ? 'View' : 'Views'}
                                    </Typography>
                                </Box>

                                <Tooltip title="Report this post" arrow>
                                    <IconButton
                                        onClick={() => setIsReporting(true)}
                                        sx={{
                                            bgcolor: 'background.paper',
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            borderRadius: '12px',
                                            p: 1.4,
                                            color: 'text.secondary',
                                            '&:hover': { color: '#ef4444', bgcolor: 'rgba(239,68,68,0.05)', borderColor: 'rgba(239,68,68,0.2)' }
                                        }}
                                    >
                                        <Flag size={18} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                    ) : (
                        <Box sx={{ mb: 4, display: 'flex', gap: 3, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                                <Heart size={18} fill={post.likes?.length > 0 ? '#ef4444' : 'none'} color={post.likes?.length > 0 ? '#ef4444' : 'currentColor'} />
                                <Typography sx={{ fontWeight: 800 }}>{formatCount(post.likes?.length || 0)} Likes</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                                <Eye size={18} />
                                <Typography sx={{ fontWeight: 800 }}>{formatCount(post.views || 0)} Views</Typography>
                            </Box>
                        </Box>
                    )}

                    <CommentSection postId={id} />

                    <ReportModal
                        open={isReporting}
                        onClose={() => setIsReporting(false)}
                        targetType="post"
                        targetId={id}
                    />
                </Box>
            </Container>
        </GlobalBackground>
    );
};

export default PostDetailPage;