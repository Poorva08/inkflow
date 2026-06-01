import React, { useState, useEffect } from 'react';
import { Box, Container, Paper, Typography, Grid, Card, CardMedia, Button, Chip, TextField, IconButton, Skeleton, Divider, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { ShieldCheck, XCircle, AlertTriangle, Trash2, Users, FileText, CheckCircle, Layers, ExternalLink, RefreshCw, BarChart3 } from 'lucide-react';
import AdminAnalytics from '../components/AdminAnalytics';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { adminAPI, reportAPI } from '../services/api';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [pendingPosts, setPendingPosts] = useState([]);
    const [reports, setReports] = useState([]);
    const [trashPosts, setTrashPosts] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modComments, setModComments] = useState({});
    const [activeRejectId, setActiveRejectId] = useState(null);
    const [activeTab, setActiveTab] = useState(0);
    const [confirmDialog, setConfirmDialog] = useState({ open: false, title: '', message: '', action: null, userId: null, userName: '' });

    const pendingReports = reports.filter((report) => report.status === 'pending' && report.targetId && !report.targetId.isDeleted);

    const stripHtml = (html) => {
        if (!html) return '';
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    };

    const getDeletionStatusChip = (status) => {
        const statusMap = {
            none: { label: 'None', color: '#64748b', bgcolor: 'rgba(100,116,139,0.12)' },
            pending: { label: 'Pending', color: '#f59e0b', bgcolor: 'rgba(245,158,11,0.12)' },
            rejected: { label: 'Rejected', color: '#ef4444', bgcolor: 'rgba(239,68,68,0.12)' },
            approved: { label: 'Approved', color: '#10b981', bgcolor: 'rgba(16,185,129,0.12)' }
        };
        const resolved = statusMap[status] || statusMap.none;
        return <Chip label={resolved.label} sx={{ bgcolor: resolved.bgcolor, color: resolved.color, fontWeight: 900, borderRadius: 0, mr: 1 }} />;
    };

    const getAccountStatusChip = (user) => {
        if (user.isDeleted) {
            return <Chip label="Deleted" sx={{ bgcolor: 'rgba(239,68,68,0.12)', color: '#ef4444', fontWeight: 900, borderRadius: 0 }} />;
        }
        return <Chip label="Active" sx={{ bgcolor: 'rgba(16,185,129,0.12)', color: '#10b981', fontWeight: 900, borderRadius: 0 }} />;
    };

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/dashboard');
        } else {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        console.log('AdminDashboard: fetchData called');
        setLoading(true);
        try {
            const results = await Promise.allSettled([
                adminAPI.getDashboardStats(),
                adminAPI.getPendingPosts(),
                reportAPI.getAll(),
                adminAPI.getTrash(),
                adminAPI.getUsers()
            ]);
            
            console.log('AdminDashboard: API results:', results.map((r, i) => ({ index: i, status: r.status })));
            
            if (results[0].status === 'fulfilled') {
                console.log('Dashboard stats loaded:', results[0].value.data);
                setStats(results[0].value.data);
            } else {
                console.error('Dashboard stats failed:', results[0].reason);
                toast.error('Failed to load dashboard stats');
            }
            
            if (results[1].status === 'fulfilled') {
                console.log('Pending posts loaded:', results[1].value.data.length, 'posts');
                setPendingPosts(results[1].value.data);
            } else {
                console.error('Pending posts failed:', results[1].reason);
                toast.error('Failed to load pending posts');
            }
            
            if (results[2].status === 'fulfilled') {
                console.log('Reports loaded:', results[2].value.data.length, 'reports');
                setReports(results[2].value.data);
            } else {
                console.error('Reports failed:', results[2].reason);
                toast.error('Failed to load reports');
            }
            
            if (results[3].status === 'fulfilled') {
                console.log('Trash posts loaded:', results[3].value.data.length, 'posts');
                setTrashPosts(results[3].value.data);
            } else {
                console.error('Trash posts failed:', results[3].reason);
                toast.error('Failed to load trash posts');
            }

            if (results[4].status === 'fulfilled') {
                console.log('Users loaded:', results[4].value.data.length, 'users');
                setUsers(results[4].value.data.filter(u => !u.isDeleted));
            } else {
                console.error('Users failed:', results[4].reason);
                toast.error('Failed to load users');
            }
        } catch (error) {
            console.error('General error:', error);
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const handleModeration = async (id, status) => {
        try {
            if (status === 'approve') {
                await adminAPI.approvePost(id, modComments[id] || '');
            } else {
                await adminAPI.rejectPost(id, modComments[id] || '');
            }
            toast.success(`Post ${status === 'approve' ? 'approved' : 'rejected'}`);
            fetchData(); // Refresh
        } catch (error) {
            toast.error('Moderation action failed');
        }
    };

    const handleReportAction = async (reportId, action) => {
        try {
            if (action === 'delete') {
                if (!window.confirm('Are you sure you want to delete this content?')) return;
            }

            const nextStatus = action === 'delete' ? 'resolved' : action;
            setReports((currentReports) =>
                currentReports.map((report) =>
                    report._id === reportId ? { ...report, status: nextStatus } : report
                )
            );

            if (action === 'delete') {
                await reportAPI.deleteContent(reportId);
                toast.success('Content deleted');
            } else {
                await reportAPI.updateStatus(reportId, action);
                toast.success(`Report marked as ${action}`);
            }
            fetchData();
        } catch (error) {
            setReports((currentReports) =>
                currentReports.map((report) =>
                    report._id === reportId ? { ...report, status: 'pending' } : report
                )
            );
            toast.error('Action failed');
        }
    };

    const handleTrashAction = async (postId, action) => {
        try {
            if (action === 'restore') {
                await adminAPI.restorePost(postId);
                toast.success('Post restored');
            } else if (action === 'delete') {
                if (!window.confirm('Permanently delete this post?')) return;
                await adminAPI.permanentDelete(postId);
                toast.success('Post permanently deleted');
            }
            fetchData();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const openConfirmDialog = (action, user) => {
        const actionMap = {
            approve: {
                title: 'Approve deletion request',
                message: `Approve ${user.name}'s deletion request? This will soft delete the account.`,
            },
            reject: {
                title: 'Reject deletion request',
                message: `Reject ${user.name}'s deletion request? The account will remain active.`,
            },
            delete: {
                title: 'Soft delete user',
                message: `Soft delete ${user.name}'s account? Their content will remain with author anonymization.`,
            }
        };

        setConfirmDialog({
            open: true,
            title: actionMap[action].title,
            message: actionMap[action].message,
            action,
            userId: user._id,
            userName: user.name,
        });
    };

    const executeUserAction = async () => {
        const { action, userId } = confirmDialog;
        try {
            if (action === 'approve') {
                await adminAPI.approveDeletion(userId);
                toast.success('Deletion request approved');
            } else if (action === 'reject') {
                await adminAPI.rejectDeletion(userId);
                toast.success('Deletion request rejected');
            } else if (action === 'delete') {
                await adminAPI.deleteUser(userId);
                toast.success('User account soft deleted');
            }
            fetchData();
        } catch (error) {
            toast.error('User action failed');
        } finally {
            setConfirmDialog({ open: false, title: '', message: '', action: null, userId: null, userName: '' });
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
                    <Tab label={`User Reports (${pendingReports.length})`} icon={<AlertTriangle size={18} />} iconPosition="start" />
                    <Tab label={`Trash (${trashPosts.length})`} icon={<Trash2 size={18} />} iconPosition="start" />
                    <Tab label={`Manage Users (${users.filter(user => user.deletionRequest?.status === 'pending').length})`} icon={<Users size={18} />} iconPosition="start" />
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
                                ) : pendingReports.filter(r => r.targetId && !r.targetId.isDeleted).length > 0 ? (
                                    pendingReports.filter(r => r.targetId && !r.targetId.isDeleted).map((report) => (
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
                ) : activeTab === 3 ? (
                    <Paper sx={{ borderRadius: 0, bgcolor: 'transparent', border: '1px solid', borderColor: 'divider', boxShadow: 'none', overflow: 'hidden' }}>
                        <Table>
                            <TableHead sx={{ bgcolor: 'action.hover' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 800 }}>Name</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Email</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Role</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Account Status</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Deletion Request</TableCell>
                                    <TableCell sx={{ fontWeight: 800 }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    [1,2,3,4].map((i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={6}><Skeleton height={36} /></TableCell>
                                        </TableRow>
                                    ))
                                ) : users.length > 0 ? (
                                    users.map((user) => (
                                        <TableRow key={user._id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                            <TableCell>
                                                <Typography sx={{ fontWeight: 800 }}>{user.name}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography sx={{ color: 'text.secondary' }}>{user.email}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={user.role.toUpperCase()} sx={{ bgcolor: 'rgba(59,130,246,0.12)', color: 'primary.main', fontWeight: 800, borderRadius: 0 }} />
                                            </TableCell>
                                            <TableCell>{getAccountStatusChip(user)}</TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                                                    {getDeletionStatusChip(user.deletionRequest?.status || 'none')}
                                                    {user.deletionRequest?.requestedAt && !user.isDeleted && (
                                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                            Requested {new Date(user.deletionRequest.requestedAt).toLocaleDateString()}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                                    {user.deletionRequest?.status === 'pending' ? (
                                                        <>
                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' }, borderRadius: 0, fontWeight: 700 }}
                                                                onClick={() => openConfirmDialog('approve', user)}
                                                            >
                                                                Approve Delete
                                                            </Button>
                                                            <Button
                                                                size="small"
                                                                variant="outlined"
                                                                color="error"
                                                                sx={{ borderRadius: 0, fontWeight: 700 }}
                                                                onClick={() => openConfirmDialog('reject', user)}
                                                            >
                                                                Reject
                                                            </Button>
                                                        </>
                                                    ) : (
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="error"
                                                            disabled={user.isDeleted}
                                                            sx={{ borderRadius: 0, fontWeight: 700 }}
                                                            onClick={() => openConfirmDialog('delete', user)}
                                                        >
                                                            {user.isDeleted ? 'Deleted' : 'Delete User'}
                                                        </Button>
                                                    )}
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                            <Typography sx={{ color: 'text.secondary', fontStyle: 'italic' }}>No registered users found.</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Paper>
                ) : (
                    <AdminAnalytics stats={stats} />
                )}
            </Container>

            <Dialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false, title: '', message: '', action: null, userId: null, userName: '' })} PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.paper', backgroundImage: 'none', p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 900 }}>{confirmDialog.title}</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ fontWeight: 600 }}>{confirmDialog.message}</DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button onClick={() => setConfirmDialog({ open: false, title: '', message: '', action: null, userId: null, userName: '' })} sx={{ borderRadius: 0, fontWeight: 700, color: 'text.secondary' }}>Cancel</Button>
                    <Button onClick={executeUserAction} variant="contained" color="error" sx={{ borderRadius: 0, fontWeight: 700 }}>Confirm</Button>
                </DialogActions>
            </Dialog>
        </GlobalBackground>
    );
};

export default AdminDashboard;
