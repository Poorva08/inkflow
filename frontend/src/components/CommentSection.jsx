import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, TextField, Button, Avatar, IconButton, Divider, CircularProgress, Tooltip } from '@mui/material';
import { ThumbsUp, ThumbsDown, MessageSquare, Flag, Trash2, Send, CornerDownRight } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import ReportModal from './ReportModal';
import { formatRelativeTime } from '../utils/dateUtils';

const getId = (value) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return String(value._id || value.id || value);
};

const CommentItem = ({ comment, allComments, onReply, onLike, onDislike, onDelete, depth = 0 }) => {
    const { user } = useAuth();
    const [isReporting, setIsReporting] = useState(false);
    const [showReplyInput, setShowReplyInput] = useState(false);
    const [replyContent, setReplyContent] = useState('');
    const commentRef = useRef(null);
    const location = useLocation();

    const currentUserId = getId(user);
    const authorId = getId(comment.author);
    const canDelete = Boolean(currentUserId && currentUserId === authorId) || user?.role === 'admin';
    const hasLiked = comment.likes?.some(id => getId(id) === currentUserId);
    const hasDisliked = comment.dislikes?.some(id => getId(id) === currentUserId);

    useEffect(() => {
        if (location.hash === `#comment-${comment._id}`) {
            const timer = setTimeout(() => {
                if (commentRef.current) {
                    commentRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    commentRef.current.classList.add('highlight-comment');
                    setTimeout(() => {
                        commentRef.current?.classList.remove('highlight-comment');
                    }, 3000);
                }
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [location.hash, comment._id]);

    const handleReplySubmit = () => {
        if (!replyContent.trim()) return;
        onReply(comment._id, replyContent);
        setReplyContent('');
        setShowReplyInput(false);
    };

    const replies = allComments.filter(c => c.parentComment === comment._id);

    return (
        <Box
            ref={commentRef}
            id={`comment-${comment._id}`}
            sx={{
                mb: 2,
                ml: depth > 0 ? { xs: 2, md: 4 } : 0,
                position: 'relative',
                transition: 'all 0.5s ease',
                p: 1,
                borderRadius: '8px'
            }}
        >
            <style>{`
                .highlight-comment {
                    background-color: rgba(59, 130, 246, 0.1);
                    border-left: 3px solid #3b82f6;
                }
            `}</style>
            <Box sx={{ display: 'flex', gap: 2 }}>
                <Avatar
                    src={comment.author?.avatar}
                    sx={{ width: depth > 0 ? 32 : 40, height: depth > 0 ? 32 : 40, bgcolor: 'primary.main', fontSize: depth > 0 ? '0.75rem' : '1rem' }}
                >
                    {comment.author?.name?.charAt(0) || 'U'}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1 }}>
                                {comment.author?.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {formatRelativeTime(comment.createdAt)}
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                            {canDelete && (
                                <IconButton size="small" onClick={() => onDelete(comment._id)} sx={{ color: 'text.disabled', '&:hover': { color: '#ef4444' } }}>
                                    <Trash2 size={14} />
                                </IconButton>
                            )}
                            {user?.role !== 'admin' && (
                                <IconButton size="small" onClick={() => setIsReporting(true)} sx={{ color: 'text.disabled', '&:hover': { color: '#ef4444' } }}>
                                    <Flag size={14} />
                                </IconButton>
                            )}
                        </Box>
                    </Box>

                    <Typography variant="body2" sx={{ mt: 1, color: 'text.primary', lineHeight: 1.6 }}>
                        {comment.content}
                    </Typography>

                    {user?.role !== 'admin' ? (
                        <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <IconButton
                                    size="small"
                                    onClick={() => onLike(comment._id)}
                                    sx={{ color: hasLiked ? 'primary.main' : 'text.secondary' }}
                                >
                                    <ThumbsUp size={16} />
                                </IconButton>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: hasLiked ? 'primary.main' : 'text.secondary' }}>
                                    {comment.likes?.length || 0}
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <IconButton
                                    size="small"
                                    onClick={() => onDislike(comment._id)}
                                    sx={{ color: hasDisliked ? '#ef4444' : 'text.secondary' }}
                                >
                                    <ThumbsDown size={16} />
                                </IconButton>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: hasDisliked ? '#ef4444' : 'text.secondary' }}>
                                    {comment.dislikes?.length || 0}
                                </Typography>
                            </Box>

                            <Button
                                size="small"
                                startIcon={<MessageSquare size={14} />}
                                onClick={() => setShowReplyInput(!showReplyInput)}
                                sx={{ textTransform: 'none', fontWeight: 700, color: 'text.secondary', px: 1 }}
                            >
                                Reply
                            </Button>
                        </Box>
                    ) : (
                        <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, color: 'text.secondary' }}>
                                <ThumbsUp size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>{comment.likes?.length || 0}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, color: 'text.secondary' }}>
                                <ThumbsDown size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>{comment.dislikes?.length || 0}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, color: 'text.secondary' }}>
                                <MessageSquare size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>{allComments.filter(c => c.parentComment === comment._id).length}</Typography>
                            </Box>
                        </Box>
                    )}

                    {showReplyInput && (
                        <Box sx={{ mt: 2, display: 'flex', gap: 1.5 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Write a reply..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                className="dark-input"
                                autoFocus
                            />
                            <IconButton color="primary" onClick={handleReplySubmit}>
                                <Send size={18} />
                            </IconButton>
                        </Box>
                    )}
                </Box>
            </Box>

            {replies.length > 0 && (
                <Box sx={{ mt: 1 }}>
                    {replies.map(reply => (
                        <CommentItem
                            key={reply._id}
                            comment={reply}
                            allComments={allComments}
                            depth={depth + 1}
                            onLike={onLike}
                            onDislike={onDislike}
                            onDelete={onDelete}
                            onReply={onReply}
                        />
                    ))}
                </Box>
            )}

            <ReportModal
                open={isReporting}
                onClose={() => setIsReporting(false)}
                targetType="comment"
                targetId={comment._id}
            />
        </Box>
    );
};

const CommentSection = ({ postId }) => {
    const { user } = useAuth();
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const fetchComments = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/comments/${postId}`);
            setComments(res.data);
        } catch (error) {
            console.error('Failed to fetch comments');
        } finally {
            setLoading(false);
        }
    };

    const handleAddComment = async () => {
        if (!user) return toast.error('Please login to comment');
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/comments`, {
                content: newComment,
                postId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments([res.data, ...comments]);
            setNewComment('');
            toast.success('Comment added');
        } catch (error) {
            toast.error('Failed to add comment');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReply = async (parentCommentId, content) => {
        if (!user) return toast.error('Please login to reply');
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/comments`, {
                content,
                postId,
                parentCommentId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments([...comments, res.data]);
            toast.success('Reply added');
        } catch (error) {
            toast.error('Failed to add reply');
        }
    };

    const handleLike = async (id) => {
        if (!user) return toast.error('Please login to like');
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/comments/${id}/like`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments(comments.map(c => c._id === id ? res.data : c));
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const handleDislike = async (id) => {
        if (!user) return toast.error('Please login to dislike');
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/comments/${id}/dislike`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments(comments.map(c => c._id === id ? res.data : c));
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/comments/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Recursive removal from local state
            const removeRecursive = (list, parentId) => {
                const children = list.filter(c => c.parentComment === parentId);
                let newList = list.filter(c => c._id !== parentId);
                children.forEach(child => {
                    newList = removeRecursive(newList, child._id);
                });
                return newList;
            };

            setComments(prev => removeRecursive(prev, id));
            toast.success('Deleted');
        } catch (error) {
            toast.error('Failed to delete');
        }
    };

    // Organize comments: Top-level ones first
    const mainComments = comments.filter(c => !c.parentComment);

    return (
        <Box sx={{ mt: 8, pt: 8, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h5" sx={{ fontWeight: 900, mb: 4, letterSpacing: '-0.02em' }}>
                Comments ({comments.length})
            </Typography>

            {user?.role !== 'admin' && (
                <Box sx={{ mb: 6 }}>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 800 }}>{user?.name?.charAt(0) || '?'}</Avatar>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder={user ? "Join the conversation..." : "Login to join the conversation"}
                            disabled={!user}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="dark-input"
                        />
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="contained"
                            disabled={!user || submitting || !newComment.trim()}
                            onClick={handleAddComment}
                            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <Send size={18} />}
                            sx={{ borderRadius: 0, fontWeight: 700, px: 4, py: 1 }}
                        >
                            Post Comment
                        </Button>
                    </Box>
                </Box>
            )}

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
            ) : (
                <Box>
                    {mainComments.length > 0 ? (
                        mainComments.map(comment => (
                            <CommentItem
                                key={comment._id}
                                comment={comment}
                                allComments={comments}
                                onLike={handleLike}
                                onDislike={handleDislike}
                                onDelete={handleDelete}
                                onReply={handleReply}
                            />
                        ))
                    ) : (
                        <Box sx={{ textAlign: 'center', py: 8, bgcolor: 'background.paper', border: '1px dashed', borderColor: 'divider' }}>
                            <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>No comments yet. Be the first to start the discussion!</Typography>
                        </Box>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default CommentSection;
