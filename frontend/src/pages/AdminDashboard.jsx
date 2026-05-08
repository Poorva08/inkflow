import React, { useState, useEffect } from 'react';
import { Box, Container, Paper, Typography, Grid, Card, CardMedia, Button, Chip, TextField, IconButton, Skeleton, Divider, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material';
import { ShieldCheck, XCircle, AlertTriangle, Trash2, Users, FileText, CheckCircle, Layers, ExternalLink, RefreshCw, BarChart3 } from 'lucide-react';
import AdminAnalytics from '../components/AdminAnalytics';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [pendingPosts, setPendingPosts] = useState([]);
    const [reports, setReports] = useState([]);
    const [trashPosts, setTrashPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modComments, setModComments] = useState({});
    const [activeRejectId, setActiveRejectId] = useState(null);
    const [activeTab, setActiveTab] = useState(0);

    const stripHtml = (html) => {
        if (!html) return '';
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    };

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/dashboard');
        } else {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const [statsRes, pendingRes, reportsRes, trashRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/dashboard-stats`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/pending-posts`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/reports/admin/all`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/trash`, { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setStats(statsRes.data);
            setPendingPosts(pendingRes.data);
            setReports(reportsRes.data);
            setTrashPosts(trashRes.data);
        } catch (error) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const handleModeration = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            const endpoint = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/${status}/${id}`;
            await axios.post(endpoint, { moderationComment: modComments[id] || '' }, { headers: { Authorization: `Bearer ${token}` } });
            toast.success(`Post ${status === 'approve' ? 'approved' : 'rejected'}`);
            fetchData(); // Refresh
        } catch (error) {
            toast.error('Moderation action failed');
        }
    };

    const handleReportAction = async (reportId, action) => {
        try {
            const token = localStorage.getItem('token');
            if (action === 'delete') {
                if (!window.confirm('Are you sure you want to delete this content?')) return;
                await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/reports/admin/${reportId}/content`, { headers: { Authorization: `Bearer ${token}` } });
                toast.success('Content deleted');
            } else {
                await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/reports/admin/${reportId}/status`, { status: action }, { headers: { Authorization: `Bearer ${token}` } });
                toast.success(`Report marked as ${action}`);
            }
            fetchData();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const handleTrashAction = async (postId, action) => {
        try {
            const token = localStorage.getItem('token');
            if (action === 'restore') {
                await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/restore/${postId}`, {}, { headers: { Authorization: `Bearer ${token}` } });
                toast.success('Post restored');
            } else if (action === 'delete') {
                if (!window.confirm('Permanently delete this post?')) return;
                await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/admin/permanent/${postId}`, { headers: { Authorization: `Bearer ${token}` } });
                toast.success('Post permanently deleted');
            }
            fetchData();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth="lg" sx={{ py: 6 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 6 }}>
                    <Box>
                        <Typography variant="h3" sx={{ fontWeight: 900, color: 'text.primary', mb: 1, letterSpacing: '-0.04em' }}>
                            Admin Hub
                        </Typography>
                        <Typography sx={{ color: 'text.secondary', fontSize: '1.1rem' }}>
                            Control center for InkFlow quality and community safety.
                        </Typography>
                    </Box>
                    <IconButton onClick={fetchData} sx={{ bgcolor: 'action.hover', p: 1.5, borderRadius: 0 }}>
                        <RefreshCw size={20} />
                    </IconButton>
                </Box>

                <Tabs
                    value={activeTab}
                    onChange={(e, v) => setActiveTab(v)}
                    sx={{
                        mb: 6,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '& .MuiTab-root': { fontWeight: 800, textTransform: 'none', minWidth: 160, fontSize: '1rem', py: 2 },
                        '& .Mui-selected': { color: 'primary.main' },
                        '& .MuiTabs-indicator': { height: 4, borderRadius: 0 }
                    }}
                >
                    <Tab label={`Moderation Queue (${pendingPosts.length})`} icon={<ShieldCheck size={18} />} iconPosition="start" />
                    <Tab label={`User Reports (${reports.filter(r => r.status === 'pending').length})`} icon={<AlertTriangle size={18} />} iconPosition="start" />
                    <Tab label={`Trash (${trashPosts.length})`} icon={<Trash2 size={18} />} iconPosition="start" />
                    <Tab label="Platform Analytics" icon={<BarChart3 size={18} />} iconPosition="start" />
                </Tabs>

                {activeTab === 0 ? (
                    <Grid container spacing={4}>
                        {loading ? (
                            [1, 2].map((i) => <Grid size={{ xs: 12 }} key={i}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: 0, bgcolor: 'action.hover' }} /></Grid>)
                        ) : (
                            pendingPosts.map((post) => (
                                <Grid size={{ xs: 12 }} key={post._id}>
                                    <Card className="ele-card" sx={{
                                        display: 'flex', flexWrap: { xs: 'wrap', md: 'nowrap' }, p: 4, gap: 5, bgcolor: 'transparent',
                                        opacity: 0,
                                        animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                    }}>
                                        {/* Image Preview */}
                                        <Box sx={{ width: { xs: '100%', md: 280 }, height: 280, borderRadius: 0, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                                            {(post.images?.[0] || post.image) ? (
                                                <img
                                                    src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                                                    alt={post.title}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    crossOrigin="anonymous"
                                                />
                                            ) : (
                                                <Box sx={{ height: '100%', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 900, fontSize: '1.5rem' }}>INKFLOW</Typography>
                                                </Box>
                                            )}
                                        </Box>

                                        {/* Content Info */}
                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                                                <Box>
                                                    <Typography
                                                        variant="h5"
                                                        onClick={() => navigate(`/posts/${post._id}`)}
                                                        sx={{
                                                            fontWeight: 800,
                                                            color: 'text.primary',
                                                            mb: 1,
                                                            cursor: 'pointer',
                                                            '&:hover': { color: 'primary.main' }
                                                        }}
                                                    >
                                                        {post.title}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                                                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                                            {post.author?.name} • {Array.isArray(post.category) ? post.category.join(', ') : post.category} • {new Date(post.createdAt).toLocaleDateString()}
                                                        </Typography>
                                                        {post.isFlagged && (
                                                            <Chip label="HIGH RISK" color="error" size="small" sx={{ fontWeight: 900, fontSize: '0.65rem' }} />
                                                        )}
                                                    </Box>
                                                </Box>
                                            </Box>

                                            <Divider sx={{ mb: 3, borderColor: 'divider' }} />

                                            <Typography sx={{ color: 'text.secondary', mb: 4, fontSize: '0.95rem', lineHeight: 1.8, maxHeight: 100, overflow: 'hidden' }}>
                                                {stripHtml(post.content)}
                                            </Typography>

                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                {!activeRejectId || activeRejectId !== post._id ? (
                                                    <>
                                                        <Button
                                                            variant="contained"
                                                            sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' }, borderRadius: 0, px: 3, fontWeight: 700 }}
                                                            onClick={() => handleModeration(post._id, 'approve')}
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            variant="outlined"
                                                            sx={{ borderRadius: 0, fontWeight: 700, color: 'text.secondary', borderColor: 'divider' }}
                                                            onClick={() => setActiveRejectId(post._id)}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Box sx={{ width: '100%' }}>
                                                        <TextField
                                                            fullWidth
                                                            multiline
                                                            rows={2}
                                                            placeholder="Reason for rejection..."
                                                            className="dark-input"
                                                            value={modComments[post._id] || ''}
                                                            onChange={(e) => setModComments({ ...modComments, [post._id]: e.target.value })}
                                                            sx={{ mb: 2 }}
                                                        />
                                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                                            <Button variant="contained" color="error" sx={{ borderRadius: 0 }} onClick={() => handleModeration(post._id, 'reject')}>Confirm Rejection</Button>
                                                            <Button variant="text" onClick={() => setActiveRejectId(null)}>Cancel</Button>
                                                        </Box>
                                                    </Box>
                                                )}
                                            </Box>
                                        </Box>
                                    </Card>
                                </Grid>
                            ))
                        )}
                        {pendingPosts.length === 0 && !loading && (
                            <Box sx={{ width: '100%', textAlign: 'center', py: 12 }}>
                                <Typography sx={{ color: 'text.disabled', fontSize: '1.2rem', fontWeight: 600 }}>Review queue is empty.</Typography>
                            </Box>
                        )}
                    </Grid>
                ) : activeTab === 1 ? (
                    <TableContainer component={Paper} sx={{ borderRadius: 0, bgcolor: 'transparent', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
                        <Table>
                            <TableHead sx={{ bgcolor: 'action.hover' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 800 }}>Target</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Reason</TableCell>
                                    {/*<TableCell sx={{ fontWeight: 800 }}>Reporter</TableCell>*/}
                                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    [1, 2, 3].map(i => (
                                        <TableRow key={i}><TableCell colSpan={5}><Skeleton height={50} /></TableCell></TableRow>
                                    ))
                                ) : reports.filter(r => r.status === 'pending' && r.targetId && !r.targetId.isDeleted).length > 0 ? (
                                    reports.filter(r => r.status === 'pending' && r.targetId && !r.targetId.isDeleted).map((report) => (
                                        <TableRow key={report._id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Chip label={report.targetType.toUpperCase()} size="small" sx={{ fontWeight: 800, fontSize: '0.6rem', height: 20 }} />
                                                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                                        {report.targetId?.title || report.targetId?.content?.substring(0, 40) + '...'}
                                                    </Typography>
                                                    <IconButton size="small" onClick={() => {
                                                        const targetPost = report.targetType === 'post' ? report.targetId : report.targetId?.post;
                                                        const postId = typeof targetPost === 'object' && targetPost !== null ? targetPost?._id : targetPost;
                                                        const hash = report.targetType === 'comment' ? `#comment-${report.targetId?._id}` : '';
                                                        if (postId) navigate(`/posts/${postId}${hash}`);
                                                        else toast.error('Post no longer exists');
                                                    }}>
                                                        <ExternalLink size={14} />
                                                    </IconButton>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>{report.reason}</Typography>
                                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{report.description}</Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    label={report.status}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 800,
                                                        textTransform: 'uppercase',
                                                        fontSize: '0.6rem',
                                                        bgcolor: 'rgba(255,193,7,0.1)',
                                                        color: '#ffc107'
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <Tooltip title="Ignore Report">
                                                        <IconButton size="small" color="inherit" onClick={() => handleReportAction(report._id, 'ignored')}>
                                                            <XCircle size={16} />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Mark Resolved">
                                                        <IconButton size="small" color="success" onClick={() => handleReportAction(report._id, 'resolved')}>
                                                            <CheckCircle size={16} />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                            <Typography sx={{ color: 'text.secondary', fontStyle: 'italic' }}>No reports found.</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : activeTab === 2 ? (
                    <Grid container spacing={4}>
                        {loading ? (
                            [1, 2].map((i) => <Grid size={{ xs: 12 }} key={i}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: 0, bgcolor: 'action.hover' }} /></Grid>)
                        ) : trashPosts.length > 0 ? (
                            trashPosts.map((post) => (
                                <Grid size={{ xs: 12 }} key={post._id}>
                                    <Card className="ele-card" sx={{
                                        display: 'flex', flexWrap: { xs: 'wrap', md: 'nowrap' }, p: 4, gap: 5, bgcolor: 'transparent',
                                        opacity: 0,
                                        animation: 'pageSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                                    }}>
                                        <Box sx={{ width: { xs: '100%', md: 280 }, height: 280, borderRadius: 0, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                                            {(post.images?.[0] || post.image) ? (
                                                <img
                                                    src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${post.images?.[0] || post.image}`}
                                                    alt={post.title}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
                                                    crossOrigin="anonymous"
                                                />
                                            ) : (
                                                <Box sx={{ height: '100%', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 900, fontSize: '1.5rem' }}>INKFLOW</Typography>
                                                </Box>
                                            )}
                                        </Box>

                                        <Box sx={{ flex: 1 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                                                <Box>
                                                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>{post.title}</Typography>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                                                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                                            {post.author?.name} • {Array.isArray(post.category) ? post.category.join(', ') : post.category} • {new Date(post.deletedAt).toLocaleDateString()}
                                                        </Typography>
                                                        <Chip label="DELETED" color="error" size="small" sx={{ fontWeight: 900, fontSize: '0.65rem' }} />
                                                    </Box>
                                                </Box>
                                            </Box>

                                            <Divider sx={{ mb: 3, borderColor: 'divider' }} />

                                            <Typography sx={{ color: 'text.secondary', mb: 4, fontSize: '0.95rem', lineHeight: 1.8, maxHeight: 100, overflow: 'hidden' }}>
                                                {stripHtml(post.content)}
                                            </Typography>

                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                <Button
                                                    variant="contained"
                                                    sx={{ bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' }, borderRadius: 0, px: 3, fontWeight: 700 }}
                                                    onClick={() => handleTrashAction(post._id, 'restore')}
                                                >
                                                    Restore
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    color="error"
                                                    sx={{ borderRadius: 0, fontWeight: 700 }}
                                                    onClick={() => handleTrashAction(post._id, 'delete')}
                                                >
                                                    Delete Permanently
                                                </Button>
                                            </Box>
                                        </Box>
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Box sx={{ width: '100%', textAlign: 'center', py: 12 }}>
                                <Typography sx={{ color: 'text.disabled', fontSize: '1.2rem', fontWeight: 600 }}>Trash is empty.</Typography>
                            </Box>
                        )}
                    </Grid>
                ) : (
                    <AdminAnalytics stats={stats} />
                )}
            </Container>
        </GlobalBackground>
    );
};

export default AdminDashboard;
